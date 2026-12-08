#!/usr/bin/env python3
"""Texture generator for the poster-blush-pink collection.
Writes into assets/tex/poster-blush-pink/. Deterministic (fixed seeds).
  python3 styles/poster-blush-pink/_tex.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "assets", "tex", "poster-blush-pink")
os.makedirs(OUT, exist_ok=True)


def tile_noise(n, scale, rng):
    """tileable smooth noise via FFT-filtered white noise"""
    w = rng.standard_normal((n, n))
    f = np.fft.fft2(w)
    ky = np.fft.fftfreq(n)[:, None]
    kx = np.fft.fftfreq(n)[None, :]
    k = np.sqrt(kx * kx + ky * ky)
    f *= np.exp(-(k * scale) ** 2)
    r = np.real(np.fft.ifft2(f))
    r -= r.min(); r /= r.max()
    return r


def fbm(n, rng, octaves=5):
    acc = np.zeros((n, n)); amp = 1.0; tot = 0
    sc = n / 6
    for _ in range(octaves):
        acc += amp * tile_noise(n, sc, rng); tot += amp
        amp *= 0.5; sc /= 2
    acc /= tot
    acc -= acc.min(); acc /= acc.max()
    return acc


rng = np.random.default_rng(7)

# 1. film grain tile (gray noise, slightly clumped)
g = rng.standard_normal((256, 256))
g = ndimage.gaussian_filter(g, 0.6, mode="wrap")
g = (g - g.mean()) / g.std()
g = np.clip(128 + g * 46, 0, 255).astype(np.uint8)
Image.fromarray(g, "L").save(os.path.join(OUT, "grain.png"))

# 2. fbm noise (smooth, tileable) for clouds, fuzz, folds
f = fbm(512, rng)
Image.fromarray((f * 255).astype(np.uint8), "L").save(os.path.join(OUT, "fbm.png"))

# 3. cream paper with fibres
n = 768
base = fbm(n, rng, 6)
fib = np.zeros((n, n))
for _ in range(900):
    x, y = rng.uniform(0, n, 2); a = rng.uniform(0, np.pi); L = rng.uniform(8, 40)
    xs = (x + np.cos(a) * np.linspace(0, L, 40)).astype(int) % n
    ys = (y + np.sin(a) * np.linspace(0, L, 40)).astype(int) % n
    fib[ys, xs] += rng.uniform(0.3, 1.0)
fib = ndimage.gaussian_filter(fib, 0.7, mode="wrap")
v = 0.93 + 0.05 * (base - 0.5) - 0.06 * np.clip(fib, 0, 1) + rng.normal(0, 0.012, (n, n))
rgb = np.stack([v * 252, v * 246, v * 236], -1)
Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(OUT, "paper.jpg"), quality=86)

# 4. glitter tile (multicolour flakes with alpha, tileable)
n = 256
gl = np.zeros((n, n, 4))
cols = np.array([[255, 196, 214], [255, 255, 255], [250, 220, 150], [214, 190, 245], [255, 140, 180], [200, 240, 225]])
for _ in range(2600):
    x, y = rng.integers(0, n, 2); c = cols[rng.integers(0, len(cols))]
    b = rng.uniform(0.35, 1.0); s = rng.integers(1, 3)
    for dy in range(s):
        for dx in range(s):
            gl[(y + dy) % n, (x + dx) % n, :3] = c * b
            gl[(y + dy) % n, (x + dx) % n, 3] = 255
# a few big sparkle flakes
gl[..., 3] = np.maximum(gl[..., 3], 0)
Image.fromarray(gl.astype(np.uint8), "RGBA").save(os.path.join(OUT, "glitter.png"))

# 5. blossom field: densely packed five-petal flowers, shaded, on a leafy-pink bed
n = 768
img = Image.new("RGB", (n, n), (240, 170, 185))
bed = fbm(n, rng, 5)
bedrgb = np.stack([226 + 20 * bed, 140 + 40 * bed, 160 + 30 * bed], -1)
img = Image.fromarray(np.clip(bedrgb, 0, 255).astype(np.uint8))
palette = [((255, 236, 240), (236, 150, 172)), ((255, 250, 238), (240, 200, 170)), ((255, 214, 226), (214, 80, 120)),
           ((252, 232, 150), (226, 170, 60)), ((210, 30, 60), (130, 10, 30)), ((226, 206, 250), (160, 120, 210)),
           ((255, 190, 210), (200, 70, 110))]
centres = [(250, 200, 70), (255, 230, 120), (160, 60, 40), (255, 245, 200)]


def flower(sz, petal, edge, centre, k, rot, rr):
    """analytic five-petal blossom: notched petals, shaded from a deep centre to a pale rim"""
    S = sz * 2
    yy, xx = np.mgrid[0:S, 0:S].astype(float)
    dx = xx - S / 2; dy = yy - S / 2
    r = np.sqrt(dx * dx + dy * dy) / (S / 2)
    th = np.arctan2(dy, dx) - rot
    ph = np.mod(th * k / (2 * np.pi), 1.0)          # 0..1 across one petal
    q = np.abs(ph - 0.5) * 2                          # 0 centre of petal .. 1 seam
    R = 0.80 * np.sqrt(np.clip(1 - q ** 2.2, 0, 1)) * (1 - 0.13 * np.exp(-(q / 0.12) ** 2)) + 0.16
    a = np.clip((R - r) * S * 0.25, 0, 1)
    t = np.clip(r / np.maximum(R, 1e-3), 0, 1)
    pe = np.array(petal, float); ed = np.array(edge, float)
    col = ed[None, None, :] * (1 - t[..., None] ** 0.6) + pe[None, None, :] * (t[..., None] ** 0.6)
    shade = 1 - 0.28 * np.exp(-((q - 1) / 0.18) ** 2) * (t < 0.98) - 0.06 * np.sin(ph * np.pi * 6) * t
    shade += 0.08 * np.clip(-dx - dy, -S, S) / S
    col *= shade[..., None]
    cm = np.clip((0.2 - r) * S * 0.3, 0, 1)
    cc = np.array(centre, float)
    dots = (np.sin(th * 23) > 0.6) * (np.abs(r - 0.16) < 0.04)
    col = col * (1 - cm[..., None]) + cc[None, None, :] * cm[..., None]
    col[dots] = col[dots] * 0.55
    rgba = np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA").resize((sz, sz), Image.LANCZOS)


for layer in range(3):
    cnt = [70, 110, 160][layer]
    for _ in range(cnt):
        sz = int(rng.uniform([110, 80, 56][layer], [170, 120, 90][layer]))
        petal, edge = palette[rng.integers(0, len(palette))]
        fl = flower(sz, petal, edge, centres[rng.integers(0, len(centres))], int(rng.choice([5, 5, 5, 6])), rng.uniform(0, 6.3), rng)
        sh = Image.new("RGBA", fl.size, (90, 20, 40, 0)); sh.putalpha(fl.split()[3].point(lambda a: int(a * 0.35)))
        sh = sh.filter(ImageFilter.GaussianBlur(4))
        x, y = int(rng.uniform(-sz / 2, n - sz / 2)), int(rng.uniform(-sz / 2, n - sz / 2))
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                img.paste(sh, (x + ox + 3, y + oy + 5), sh)
                img.paste(fl, (x + ox, y + oy), fl)
img.save(os.path.join(OUT, "blossoms.jpg"), quality=84)

# 6. kraft / recycled scrapbook paper (pinkish card with flecks)
n = 512
b = fbm(n, rng, 6)
fl = (rng.random((n, n)) > 0.997).astype(float)
fl = ndimage.gaussian_filter(fl, 0.8, mode="wrap") * 6
v = 0.9 + 0.08 * (b - 0.5) - 0.25 * np.clip(fl, 0, 1)
rgb = np.stack([v * 214, v * 178, v * 140], -1)
Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(OUT, "kraft.jpg"), quality=86)

for fn in sorted(os.listdir(OUT)):
    print(fn, os.path.getsize(os.path.join(OUT, fn)) // 1024, "KB")
