#!/usr/bin/env python3
"""Mottled, spot-lit green studio backdrop (original, procedural). Writes assets/img/backdrop.jpg (2560x1440)
and assets/img/paper.png (mint paper texture for full-screen cards)."""
import numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(7)
W, H = 2560, 1440
def noise(scale, seed):
    r = np.random.default_rng(seed)
    small = r.random((max(2, H // scale), max(2, W // scale)))
    return np.asarray(Image.fromarray((small * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), dtype=float) / 255
n = 0.45 * noise(180, 1) + 0.3 * noise(60, 2) + 0.15 * noise(18, 3) + 0.1 * noise(5, 4)
n = (n - n.mean()) / n.std()
yy, xx = np.mgrid[0:H, 0:W].astype(float)
# key light: bright pool upper-centre, falling off to dark corners
d = np.sqrt(((xx - W * 0.5) / (W * 0.55)) ** 2 + ((yy - H * 0.30) / (H * 0.75)) ** 2)
light = np.clip(1.15 - d, 0, 1) ** 1.3
v = np.clip(0.18 + 0.95 * light + 0.075 * n, 0, 1.2)
dark = np.array([0, 38, 26]); mid = np.array([1, 132, 66]); hi = np.array([10, 225, 112])
def lerp(a, b, t): return a + (b - a) * t[..., None]
img = np.where((v < 0.6)[..., None], lerp(dark, mid, np.clip(v / 0.6, 0, 1)), lerp(mid, hi, np.clip((v - 0.6) / 0.6, 0, 1)))
img += rng.normal(0, 2.0, img.shape)  # film grain
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)).save('assets/img/backdrop.jpg', quality=92)
# mint paper for cards
W2, H2 = 1280, 720
p = np.random.default_rng(9).normal(0, 1, (H2, W2))
p = np.asarray(Image.fromarray(((p * 20) + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)), float) - 128
base = np.array([222, 247, 233], float)
paper = base + p[..., None] * np.array([0.5, 0.45, 0.5])
Image.fromarray(paper.clip(0, 255).astype(np.uint8)).save('assets/img/paper.png')
print('ok')
