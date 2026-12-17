"""Design-token checks: WCAG contrast for text and controls in both themes."""

import pytest

from ui.theme import DARK, LIGHT, build_theme


def _luminance(hex_color: str) -> float:
    hex_color = hex_color.lstrip("#")
    channels = [int(hex_color[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def contrast(a: str, b: str) -> float:
    la, lb = sorted((_luminance(a), _luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


@pytest.mark.parametrize("p", [DARK, LIGHT], ids=["dark", "light"])
def test_text_contrast(p):
    for ground in (p.bg, p.surface, p.surface_2):
        assert contrast(p.ink, ground) >= 7, ground
        assert contrast(p.ink_2, ground) >= 4.5, ground


@pytest.mark.parametrize("p", [DARK, LIGHT], ids=["dark", "light"])
def test_accent_contrast(p):
    assert contrast(p.on_accent, p.accent) >= 4.5  # text on primary buttons
    assert contrast(p.accent, p.bg) >= 4.5  # accent-colored links/labels
    assert contrast(p.on_accent_container, p.accent_container) >= 4.5
    assert contrast(p.error, p.bg) >= 4.5
    assert contrast(p.on_error_container, p.error_container) >= 4.5


def test_themes_build():
    assert build_theme(DARK).color_scheme.primary == DARK.accent
    assert build_theme(LIGHT).color_scheme.primary == LIGHT.accent
