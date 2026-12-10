#!/usr/bin/env python3
"""Texture generator for the poster-violet collection (pvi-*).
Writes into assets/tex/poster-violet/. Run from the project root:  python3 styles/poster-violet/_tex.py
Everything is seeded, so the output is reproducible."""
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "assets", "tex", "poster-violet")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def fbm(n, octaves=6, base=4, seed=0, tile=True):
    """tileable fractal value noise in 0..1, shape (n, n)"""
    r = np.random.default_rng(seed)
    out = np.zeros((n, n), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        f = base * (2 ** o)
        g = r.random((f, f)).astype(np.float32)
        if tile:
            g = np.pad(g, ((0, 1), (0, 1)), mode="wrap")
        up = ndimage.zoom(g, (n + n / f) / g.shape[0], order=3)[:n, :n]
        out += amp * up
        tot += amp
        amp *= 0.5
    out /= tot
    out -= out.min(); out /= out.max()
    return out


def save(arr, name, mode=None, q=88):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode)
    p = os.path.join(OUT, name)
    if name.endswith(".jpg"):
        im.convert("RGB").save(p, quality=q, optimize=True)
    else:
        im.save(p, optimize=True)
    print(name, os.path.getsize(p) // 1024, "KB")


def hexrgb(h):
    h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def ramp(t, stops):
    """t 0..1 -> rgb via colour stops [(pos, '#hex'), ...]"""
    pos = np.array([s[0] for s in stops]); cols = np.array([hexrgb(s[1]) for s in stops])
    out = np.zeros(t.shape + (3,), np.float32)
    for k in range(3):
        out[..., k] = np.interp(t, pos, cols[:, k])
    return out


# 1. film grain: neutral grey noise (overlay blend)
g = rng.normal(128, 34, (512, 512)).astype(np.float32)
g = ndimage.gaussian_filter(g, 0.55, mode="wrap")
g = (g - 128) * 1.6 + 128
save(g, "grain.png", "L")

# 2. cumulus puff sprites (2x2 sheet of 256 px puffs), white lit from the top, lavender shade below
sheet = np.zeros((512, 512, 4), np.float32)
yy, xx = np.mgrid[0:256, 0:256].astype(np.float32)
for k in range(4):
    r = np.random.default_rng(100 + k)
    d = np.zeros((256, 256), np.float32)
    for b in range(9):
        cx, cy = r.uniform(70, 186), r.uniform(90, 170)
        rad = r.uniform(32, 62)
        d = np.maximum(d, 1 - ((xx - cx) ** 2 + (yy - cy) ** 2) / rad ** 2)
    n = fbm(256, 5, 8, seed=200 + k)
    dens = np.clip(d + (n - 0.5) * 0.55, 0, 1)
    edge = 1 - ((xx - 128) ** 2 + (yy - 128) ** 2) / 124 ** 2
    dens *= np.clip(edge * 3, 0, 1)
    alpha = np.clip((dens - 0.08) * 2.6, 0, 1)
    alpha = ndimage.gaussian_filter(alpha, 1.2)
    # lighting: gradient of a blurred density -> top-lit
    hb = ndimage.gaussian_filter(dens, 7)
    gy = np.gradient(hb, axis=0)
    lit = np.clip(0.72 - gy * 22 + (n - 0.5) * 0.35 + hb * 0.25, 0, 1)
    col = ramp(lit, [(0, "#7d6fc4"), (0.35, "#b8acec"), (0.7, "#f1ecff"), (1, "#ffffff")])
    oy, ox = (k // 2) * 256, (k % 2) * 256
    sheet[oy:oy + 256, ox:ox + 256, :3] = col
    sheet[oy:oy + 256, ox:ox + 256, 3] = alpha * 255
save(sheet, "puff.png", "RGBA")

# 3. nebula / deep space (indigo, magenta, tangerine, mint) with stars
n1 = fbm(1024, 7, 3, seed=11); n2 = fbm(1024, 7, 4, seed=12); n3 = fbm(1024, 6, 5, seed=13)
gas = np.clip((n1 - 0.3) * 2.0, 0, 1) ** 1.2
col = ramp(n2, [(0, "#120a3a"), (0.3, "#3b1c8c"), (0.5, "#a12a9c"), (0.65, "#ff5aa8"), (0.8, "#ff9a4a"), (1, "#ffe08a")])
base = ramp(n3, [(0, "#05030f"), (1, "#1a1046")])
neb = base * (1 - gas[..., None]) + col * gas[..., None]
mint = np.clip((n3 - 0.72) * 4, 0, 1)[..., None] * hexrgb("#5af0c8") * 0.35
neb = neb + mint
stars = rng.random((1024, 1024)) > 0.9975
sl = ndimage.gaussian_filter(stars.astype(np.float32), 0.7) * 900
big = rng.random((1024, 1024)) > 0.99985
sl += ndimage.gaussian_filter(big.astype(np.float32), 2.2) * 6000
neb = neb + np.clip(sl, 0, 255)[..., None]
save(neb, "nebula.jpg", q=86)

# 4. tie-dye spiral
yy, xx = np.mgrid[0:1024, 0:1024].astype(np.float32)
dx, dy = xx - 512, yy - 512
rr = np.sqrt(dx * dx + dy * dy) + 1
th = np.arctan2(dy, dx)
nz = fbm(1024, 6, 4, seed=21)
ph = (th / (2 * np.pi)) * 5 + np.log(rr) * 1.35 + (nz - 0.5) * 1.1
band = (ph % 1.0)
cols = ["#ffe600", "#ff8a1f", "#ff2e88", "#7a2cff", "#2de0c4"]
idx = np.floor(ph % len(cols)).astype(int) % len(cols)
# soft bleed between bands
nxt = (idx + 1) % len(cols)
cA = np.stack([hexrgb(c) for c in cols])
mix = np.clip((band - 0.72) / 0.28, 0, 1)[..., None]
td = cA[idx] * (1 - mix) + cA[nxt] * mix
crinkle = fbm(1024, 6, 16, seed=22)
white = np.clip((np.abs(np.sin(ph * np.pi * 2 + crinkle * 6)) - 0.93) * 10, 0, 1)
td = td * (1 - 0.55 * white[..., None]) + 255 * 0.55 * white[..., None]
td = ndimage.gaussian_filter(td, (1.2, 1.2, 0))
save(td, "tiedye.jpg", q=86)

# 5. glitter: dense iridescent flakes on dark
gl = np.zeros((512, 512, 3), np.float32) + hexrgb("#2a1460") * 0.6
flake = rng.random((512, 512))
hue = fbm(512, 4, 6, seed=31)
fc = ramp(hue, [(0, "#ff4fb0"), (0.25, "#ffd35a"), (0.5, "#8cf5ff"), (0.75, "#c9a2ff"), (1, "#ff4fb0")])
bright = (flake > 0.55).astype(np.float32) * rng.uniform(0.3, 1.0, (512, 512))
gl = gl * (1 - bright[..., None]) + fc * bright[..., None]
spark = (rng.random((512, 512)) > 0.9965).astype(np.float32)
gl += ndimage.gaussian_filter(spark, 1.1)[..., None] * 1400
save(gl, "glitter.jpg", q=82)

# 6. holographic foil
yy, xx = np.mgrid[0:1024, 0:1024].astype(np.float32) / 1024
nz = fbm(1024, 5, 3, seed=41)
t = (xx * 1.6 + yy * 1.1 + nz * 1.3) % 1.0
holo = ramp(t, [(0, "#ffb3e6"), (0.17, "#b8a6ff"), (0.34, "#8fe9ff"), (0.5, "#b6ffcf"), (0.67, "#fff3a1"), (0.84, "#ffc39a"), (1, "#ffb3e6")])
lines = 0.5 + 0.5 * np.sin((xx - yy) * 1024 * 0.9)
holo = holo * (0.9 + 0.1 * lines[..., None])
save(holo, "holo.jpg", q=86)

# 7. paper with fibres (off-white, for print-like surfaces; multiply)
p = 236 + (fbm(1024, 6, 8, seed=51) - 0.5) * 18
fib = rng.random((1024, 1024)) > 0.996
fibl = ndimage.gaussian_filter(ndimage.uniform_filter(fib.astype(np.float32), (1, 9)), 0.6) * -220
p = p + fibl + rng.normal(0, 4, (1024, 1024))
pc = np.stack([p, p * 0.985, p * 0.95], -1)
save(pc, "paper.jpg", q=84)

# 8. embroidery twill (thread grain): grey, multiply
yy, xx = np.mgrid[0:256, 0:256].astype(np.float32)
tw = 0.5 + 0.5 * np.sin((xx + yy * 0.5) * 2 * np.pi / 5.0)
tw = 150 + tw * 100 + rng.normal(0, 10, (256, 256))
save(tw, "twill.png", "L")
