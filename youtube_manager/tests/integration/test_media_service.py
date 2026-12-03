"""Image upload validation and sanitising."""

from __future__ import annotations

import io
from dataclasses import replace

import pytest
from PIL import Image

from config.settings import PROJECT_ROOT, get_settings
from core.exceptions import ValidationError
from services import media_service
from services.media_service import MediaService


@pytest.fixture
def media(tmp_path, monkeypatch) -> MediaService:
    assets = tmp_path / "assets"
    monkeypatch.setattr(media_service, "ASSETS_DIR", assets)
    return MediaService(replace(get_settings(), upload_dir=assets / "uploads", max_upload_mb=1))


def image_bytes(fmt: str = "PNG", size: tuple[int, int] = (64, 48), mode: str = "RGB", **save) -> bytes:  # noqa: ANN003
    buffer = io.BytesIO()
    Image.new(mode, size, (20, 200, 120) if mode == "RGB" else (20, 200, 120, 128)).save(buffer, fmt, **save)
    return buffer.getvalue()


def open_stored(media: MediaService, public_path: str) -> Image.Image:
    return Image.open(media_service.ASSETS_DIR / public_path)


@pytest.mark.parametrize("fmt", ["PNG", "JPEG", "WEBP"])
def test_allowed_formats_are_reencoded_to_webp(media, fmt):
    path = media.save_image(image_bytes(fmt))
    assert path.startswith("uploads/news/") and path.endswith(".webp")
    stored = open_stored(media, path)
    assert stored.format == "WEBP" and stored.size == (64, 48)


def test_metadata_is_removed_and_orientation_applied(media):
    exif = Image.Exif()
    exif[0x0112] = 6  # rotate 90°
    exif[0x8825] = {1: "N"}  # GPS block
    path = media.save_image(image_bytes("JPEG", (80, 40), exif=exif.tobytes()))
    stored = open_stored(media, path)
    assert stored.size == (40, 80)
    assert not stored.getexif()


def test_large_images_are_downscaled_and_alpha_kept(media):
    path = media.save_image(image_bytes("PNG", (4000, 1000), mode="RGBA"))
    stored = open_stored(media, path)
    assert stored.size == (1920, 480) and stored.mode == "RGBA"


@pytest.mark.parametrize(
    ("data", "key"),
    [
        (b"", "validation.file_invalid"),
        (None, "validation.file_invalid"),
        (b"<?php echo 'x'; ?>", "validation.file_invalid"),
        (b"GIF89a" + b"\x00" * 50, "validation.file_invalid"),
        (image_bytes("PNG")[:40], "validation.file_invalid"),  # truncated
    ],
)
def test_invalid_files_are_rejected(media, data, key):
    with pytest.raises(ValidationError) as exc:
        media.save_image(data, field="cover")
    assert exc.value.field_errors == {"cover": key}


def test_other_real_formats_are_rejected(media):
    gif = io.BytesIO()
    Image.new("RGB", (10, 10)).save(gif, "GIF")
    with pytest.raises(ValidationError) as exc:
        media.save_image(gif.getvalue())
    assert exc.value.field_errors == {"image": "validation.file_type"}


def test_size_limit(media):
    with pytest.raises(ValidationError) as exc:
        media.save_image(b"0" * (1024 * 1024 + 1))
    assert exc.value.field_errors == {"image": "validation.file_size"}


def test_decompression_bomb_is_rejected(media):
    buffer = io.BytesIO()
    Image.new("1", (10_000, 5_000)).save(buffer, "PNG")  # 50 MP, compresses to a few KB
    bomb = buffer.getvalue()
    assert len(bomb) < 1024 * 1024
    with pytest.raises(ValidationError):
        media.save_image(bomb)


def test_delete_only_inside_upload_dir(media, tmp_path):
    path = media.save_image(image_bytes())
    outside = media_service.ASSETS_DIR / "images" / "logo.png"
    outside.parent.mkdir(parents=True)
    outside.write_bytes(b"x")
    media.delete("images/logo.png")
    media.delete("../../../etc/passwd")
    assert outside.exists()
    media.delete(path)
    assert not (media_service.ASSETS_DIR / path).exists()
    media.delete(None)


def test_upload_dir_must_be_inside_assets(monkeypatch):
    from config import settings as settings_module

    monkeypatch.setenv("UPLOAD_DIR", str(PROJECT_ROOT / "data" / "uploads"))
    with pytest.raises(settings_module.SettingsError):
        settings_module.load_settings()
