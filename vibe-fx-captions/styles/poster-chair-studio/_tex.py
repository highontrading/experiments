#!/usr/bin/env python3
"""Texture generator for the poster-chair-studio collection.
Writes tileable textures into assets/tex/poster-chair-studio/ (each <= 1024 px, <= 400 KB).
Run: python3 styles/poster-chair-studio/_tex.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "assets", "tex", "poster-chair-studio")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def fbm(n, beta=2.0, seed=0, aniso=(1.0, 1.0)):
    """Periodic 1/f^beta noise (tileable), normalised 0..1."""
    r = np.random.default_rng(seed)
    fy = np.fft.fftfreq(n)[:, None] * aniso[1]
    fx = np.fft.fftfreq(n)[None, :] * aniso[0]
    f = np.sqrt(fx * fx + fy * fy)
    f[0, 0] = 1
    spec = (r.normal(size=(n, n)) + 1j * r.normal(size=(n, n))) / f ** (beta / 2)
    spec[0, 0] = 0
    a = np.real(np.fft.ifft2(spec))
    a -= a.min()
    a /= a.max()
    return a


def save(arr, name, mode="L", q=88):
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    im = Image.fromarray(arr, mode)
    p = os.path.join(OUT, name)
    if name.endswith(".jpg"):
        im.save(p, quality=q, optimize=True)
    else:
        im.save(p, optimize=True)
    print(name, os.path.getsize(p) // 1024, "KB")


# 1. film grain: mid-grey, tileable, slightly clumped (for overlay / soft-light)
g = rng.normal(size=(512, 512))
g = 0.75 * g + 0.25 * np.array(Image.fromarray(((g - g.min()) / np.ptp(g) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), float) / 255 * 6
g = (g - g.mean()) / g.std()
save(128 + g * 34, "grain.png")

# 2. warm paper: fibres + low frequency mottling (RGB)
n = 1024
mott = fbm(n, 2.6, 1)
fib = fbm(n, 1.2, 2, aniso=(1.0, 6.0))
fine = rng.normal(size=(n, n))
base = 0.5 * mott + 0.35 * fib + 0.04 * fine
base = (base - base.mean()) / base.std()
paper = np.stack([243 + base * 4.0, 239 + base * 4.2, 230 + base * 4.6], -1)
save(paper, "paper.jpg", "RGB", 86)

# 3. marble: white with grey/graphite veins (RGB)
x = np.linspace(0, 1, n, endpoint=False)
X, Y = np.meshgrid(x, x)
turb = fbm(n, 4.0, 3)
turb2 = fbm(n, 3.6, 4)
v = np.sin((X * 1.0 + Y * 2.0) * np.pi * 2 + turb * 8.0 + turb2 * 2.0)
vein = np.exp(-np.abs(v) * 7.0) * 0.55 + np.exp(-np.abs(v) * 40.0) * 0.45
vein2 = np.exp(-np.abs(np.sin((X * 2 - Y * 1) * np.pi * 2 + turb2 * 9)) * 22) * 0.5
fine = fbm(n, 2.0, 15)
cloud = fbm(n, 3.0, 5)
lum = 240 - vein * (55 + fine * 50) - vein2 * 38 - cloud * 16 + rng.normal(size=(n, n)) * 1.2
marble = np.stack([lum - 2, lum, lum + 3], -1)
save(marble, "marble.jpg", "RGB", 84)

# 4. cloud noise: billowy (abs-sum) noise for cloud letters / sky, greyscale
c1 = fbm(n, 2.7, 6)
c2 = fbm(n, 2.2, 7)
billow = 0.65 * c1 + 0.35 * (1 - np.abs(c2 * 2 - 1))
billow = (billow - billow.min()) / np.ptp(billow)
save(np.array(Image.fromarray((billow * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS), float), "cloudnoise.jpg", "L", 90)

# 5. plaster / stone: fine pits and low-frequency tone (greyscale, mid 200)
pits = rng.random((n, n))
pits = (pits > 0.996).astype(float)
pits = np.array(Image.fromarray((pits * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), float) / 255
pl = 200 + (fbm(n, 2.4, 8) - 0.5) * 22 + (fbm(n, 1.0, 9) - 0.5) * 10 - pits * 90
save(pl, "plaster.jpg", "L", 86)

# 6. sky: soft blue gradient with cumulus (RGB, 768x1024, not tiled)
w, h = 768, 1024
cn = np.array(Image.fromarray((billow * 255).astype(np.uint8)).resize((w, h)), float) / 255
cn2 = np.array(Image.fromarray((fbm(n, 3.0, 10) * 255).astype(np.uint8)).resize((w, h)), float) / 255
yy = np.linspace(0, 1, h)[:, None]
cov = np.clip((cn * 0.45 + cn2 * 0.75) - 0.58 + yy * 0.35, 0, 1)
cov = np.clip(cov * 3.2, 0, 1) ** 1.5
cov = np.array(Image.fromarray((cov * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5)), float) / 255
top = np.array([62, 128, 214], float)
bot = np.array([168, 206, 240], float)
sky = top * (1 - yy[..., None]) + bot * yy[..., None]
sky = np.broadcast_to(sky, (h, w, 3)).copy()
shade = 0.86 + 0.14 * cn2[..., None]
cl = np.array([250, 251, 253], float) * shade
sky = sky * (1 - cov[..., None]) + cl * cov[..., None]
save(sky, "sky.jpg", "RGB", 84)

# 7. paint roller: horizontal streaky coverage (greyscale alpha-ish, white = full paint)
st = fbm(n, 1.8, 11, aniso=(0.08, 1.0))
st2 = fbm(n, 1.0, 12, aniso=(0.2, 1.0))
sp = rng.random((n, n))
paint = 0.78 + (st - 0.5) * 0.5 + (st2 - 0.5) * 0.25
paint = np.where(sp > 0.985, paint * 0.55, paint)
paint = np.clip(paint, 0, 1)
save(paint * 255, "roller.jpg", "L", 88)

# 8. stamp grunge: speckle / worn ink coverage (greyscale, white = ink)
sg = fbm(n, 1.5, 13)
sk = rng.random((n, n))
ink = np.clip((sg - 0.25) * 3.0, 0, 1)
ink = np.where(sk > 0.93, ink * 0.2, ink)
ink = np.array(Image.fromarray((ink * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)).resize((512, 512), Image.LANCZOS), float)
save(ink, "grunge.jpg", "L", 86)

# 9. silk: vertical folds height (greyscale) for draped banners
x = np.linspace(0, 1, 512, endpoint=False)[None, :]
y = np.linspace(0, 1, 512, endpoint=False)[:, None]
silk = (0.55 * np.sin(x * np.pi * 2 * 4 + 0.9 * np.sin(y * np.pi * 2) + 0.4) +
        0.30 * np.sin(x * np.pi * 2 * 9 + 1.7 + 0.6 * np.sin(y * np.pi * 2 * 2 + 1)) +
        0.15 * np.sin(x * np.pi * 2 * 17 + 0.3))
silk = 0.5 + 0.5 * silk / 1.0
save(silk * 255, "silk.jpg", "L", 90)
