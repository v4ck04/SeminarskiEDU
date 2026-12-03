"""Image uploads: validation, sanitising re-encode and storage.

Every upload is decoded with Pillow and written again as WebP, so only real
images are stored, metadata (EXIF/GPS) is removed and polyglot files cannot
survive. Files live under UPLOAD_DIR (inside `assets/`, served as static files).
"""

from __future__ import annotations

import io
import secrets
import warnings
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError

from config.settings import PROJECT_ROOT, Settings
from core.exceptions import ValidationError
from core.logger import get_logger

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp"]
MAX_PIXELS = 40_000_000  # refuse decompression bombs
MAX_SIDE = 1920
WEBP_QUALITY = 85
ASSETS_DIR = PROJECT_ROOT / "assets"

log = get_logger("media")


class MediaService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    @property
    def root(self) -> Path:
        return self.settings.upload_dir

    def public_path(self, absolute: Path) -> str:
        """Path relative to `assets/`, usable as an image `src`."""
        return absolute.resolve().relative_to(ASSETS_DIR.resolve()).as_posix()

    def save_image(self, data: bytes | None, folder: str = "news", field: str = "image") -> str:
        """Validate, re-encode and store an image; returns its public path (e.g. 'uploads/news/2026/12/x.webp')."""
        if not data:
            raise ValidationError({field: "validation.file_invalid"})
        if len(data) > self.settings.max_upload_bytes:
            raise ValidationError({field: "validation.file_size"})
        image = self._decode(data, field)

        image = ImageOps.exif_transpose(image)
        image.thumbnail((MAX_SIDE, MAX_SIDE), Image.Resampling.LANCZOS)
        has_alpha = image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info)
        image = image.convert("RGBA" if has_alpha else "RGB")

        now = datetime.now(timezone.utc)
        directory = self.root / folder / f"{now:%Y}" / f"{now:%m}"
        directory.mkdir(parents=True, exist_ok=True)
        target = directory / f"{secrets.token_urlsafe(12)}.webp"
        image.save(target, "WEBP", quality=WEBP_QUALITY, method=4)  # no exif/icc passed -> metadata dropped
        return self.public_path(target)

    def _decode(self, data: bytes, field: str) -> Image.Image:
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("error", Image.DecompressionBombWarning)
                probe = Image.open(io.BytesIO(data))
                if probe.format not in ALLOWED_FORMATS:
                    raise ValidationError({field: "validation.file_type"})
                if probe.width * probe.height > MAX_PIXELS:
                    raise ValidationError({field: "validation.file_invalid"})
                probe.verify()  # structural check; the image must be reopened afterwards
                image = Image.open(io.BytesIO(data))
                image.load()
                return image
        except ValidationError:
            raise
        except (UnidentifiedImageError, OSError, SyntaxError, ValueError, Image.DecompressionBombError,
                Image.DecompressionBombWarning) as exc:
            log.info("Rejected upload: %s", exc.__class__.__name__)
            raise ValidationError({field: "validation.file_invalid"}) from exc

    def delete(self, public_path: str | None) -> None:
        """Remove a stored upload; ignores paths outside UPLOAD_DIR."""
        if not public_path:
            return
        target = (ASSETS_DIR / public_path).resolve()
        if not target.is_relative_to(self.root.resolve()):
            log.warning("Refusing to delete a file outside the upload directory")
            return
        try:
            target.unlink(missing_ok=True)
        except OSError:
            log.warning("Could not delete upload %s", public_path)
