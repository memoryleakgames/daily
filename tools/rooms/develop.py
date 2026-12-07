"""Turn a clean render into a found snapshot: faded blacks, warm cast, soft vignette, film grain."""
import sys

import numpy as np
from PIL import Image, ImageFilter


def develop(src, dst, seed=1, size=None, quality=80):
    im = Image.open(src).convert("RGB")
    if size:
        im = im.resize(size, Image.LANCZOS)
    glow = np.asarray(im.filter(ImageFilter.GaussianBlur(im.width / 90)), float) / 255
    a = np.asarray(im, float) / 255
    a = 1 - (1 - a) * (1 - 0.16 * np.clip(glow - 0.45, 0, 1) * 2)      # halation round the bright bits
    h, w = a.shape[:2]
    y, x = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
    a *= (1 - 0.30 * np.clip(x * x * 0.75 + y * y * 0.75, 0, 1.5) ** 1.5)[..., None]
    a = np.array([0.055, 0.045, 0.06]) + a * np.array([0.965, 0.915, 0.835])   # lifted blacks, yellowed whites
    rng = np.random.default_rng(seed)
    g = Image.fromarray((rng.normal(0, 1, (h, w)) * 40 + 128).clip(0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.7))
    a += ((np.asarray(g, float) - 128) / 40 * 0.035)[..., None]
    Image.fromarray((a.clip(0, 1) * 255).astype("uint8")).save(dst, quality=quality)


if __name__ == "__main__":
    develop(sys.argv[1], sys.argv[2])
