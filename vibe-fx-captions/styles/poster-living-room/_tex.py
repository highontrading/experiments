#!/usr/bin/env python3
"""Texture generator for the poster-living-room collection (plr-*).
Writes tileable-ish texture images into assets/tex/poster-living-room/.
Run: python3 styles/poster-living-room/_tex.py
Deterministic (fixed seeds)."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "assets", "tex", "poster-living-room")
os.makedirs(OUT, exist_ok=True)


def rng(seed):
    return np.random.default_rng(seed)


def fbm(n, seed, octaves=(4, 8, 16, 32, 64, 128), weights=None):
    """tileable fractal noise in 0..1 (gaussian-filtered white noise with wrap)."""
    r = rng(seed)
    acc = np.zeros((n, n), np.float32)
    weights = weights or [1.0 / (i + 1) ** 0.9 for i in range(len(octaves))]
    for o, w in zip(octaves, weights):
        sig = n / o / 2.0
        z = ndi.gaussian_filter(r.standard_normal((n, n)).astype(np.float32), sig, mode="wrap")
        z /= (z.std() + 1e-6)
        acc += z * w
    acc = (acc - acc.min()) / (acc.max() - acc.min() + 1e-6)
    return acc


def fibres(img, seed, count, length, cols, width=1, alpha=60):
    """draw short curved fibres, wrapped at the edges."""
    n = img.size[0]
    r = rng(seed)
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for _ in range(count):
        x, y = r.uniform(0, n), r.uniform(0, n)
        a = r.uniform(0, np.pi)
        L = r.uniform(length * 0.4, length)
        bend = r.uniform(-0.6, 0.6)
        pts = []
        for k in range(6):
            t = k / 5
            aa = a + bend * t
            pts.append((x + np.cos(aa) * L * t, y + np.sin(aa) * L * t))
        col = cols[r.integers(len(cols))]
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                d.line([(px + ox, py + oy) for px, py in pts], fill=col + (int(r.uniform(0.4, 1) * alpha),), width=width)
    img.alpha_composite(lay)


def save_rgb(arr, name, q=86):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    p = os.path.join(OUT, name)
    im.save(p, quality=q, optimize=True)
    return p


def colorize(v, base, spread):
    base = np.array(base, np.float32)
    return base[None, None, :] + (v[..., None] - 0.5) * np.array(spread, np.float32)[None, None, :]


# ---------------------------------------------------------------- paper (cream)
def paper(name, n, base, spread, seed, fib_cols, fib_count, grainamt=10, q=84):
    v = fbm(n, seed, octaves=(3, 6, 12, 24), weights=[1, .7, .5, .3])
    arr = colorize(v, base, spread)
    r = rng(seed + 1)
    arr += r.normal(0, grainamt, (n, n, 1))
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    fibres(im, seed + 2, fib_count, 22, fib_cols, 1, 70)
    im = im.convert("RGB").filter(ImageFilter.GaussianBlur(0.4))
    im.save(os.path.join(OUT, name), quality=q, optimize=True)


paper("paper.jpg", 768, (244, 236, 220), (16, 16, 20), 11, [(255, 255, 250), (200, 186, 160)], 2600, 6)
paper("kraft.jpg", 768, (182, 138, 92), (30, 26, 22), 21, [(120, 84, 48), (220, 186, 140), (90, 60, 30)], 4200, 9)
paper("newsprint.jpg", 768, (222, 218, 206), (18, 18, 18), 31, [(170, 168, 160), (240, 238, 230)], 1600, 8)

# ---------------------------------------------------------------- cardboard (kraft + corrugation)
n = 768
v = fbm(n, 41, octaves=(3, 6, 12, 24), weights=[1, .7, .5, .3])
arr = colorize(v, (176, 132, 86), (34, 28, 22))
y = np.arange(n)[:, None]
corr = np.sin(y / n * np.pi * 2 * 36) * 0.5 + 0.5
arr += (corr[..., None] - 0.5) * 9
arr += rng(42).normal(0, 7, (n, n, 1))
im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
fibres(im, 43, 2500, 18, [(110, 76, 44), (214, 178, 130)], 1, 60)
im.convert("RGB").filter(ImageFilter.GaussianBlur(0.5)).save(os.path.join(OUT, "cardboard.jpg"), quality=84, optimize=True)

# ---------------------------------------------------------------- cork
n = 640
r = rng(51)
base = fbm(n, 52, octaves=(4, 8, 16), weights=[1, .6, .4])
arr = colorize(base, (186, 134, 84), (40, 32, 24))
for sz, amt, thr in ((1.2, -60, 0.985), (2.2, -45, 0.99), (1.0, 50, 0.985), (3.0, 30, 0.993)):
    z = ndi.gaussian_filter(r.standard_normal((n, n)), sz, mode="wrap")
    z = (z - z.mean()) / z.std()
    m = (z > np.quantile(z, thr)).astype(np.float32)
    m = ndi.gaussian_filter(m, 0.7, mode="wrap")
    arr += m[..., None] * amt
gran = ndi.gaussian_filter(r.standard_normal((n, n)), 1.5, mode="wrap")
arr += (gran / gran.std())[..., None] * 10
save_rgb(arr, "cork.jpg", 84)

# ---------------------------------------------------------------- linen weave (neutral, warm)
n = 768
r = rng(61)
xs = np.arange(n)
period = 6.0
thx = np.sin(xs / period * 2 * np.pi) * 0.5 + 0.5          # vertical threads
thy = np.sin(xs / period * 2 * np.pi + 1.3) * 0.5 + 0.5      # horizontal threads
colv = ndi.gaussian_filter1d(r.standard_normal(n), 2, mode="wrap")  # per-thread thickness / slub
rowv = ndi.gaussian_filter1d(r.standard_normal(n), 2, mode="wrap")
W = (thx[None, :] * (0.7 + 0.3 * colv[None, :])) * 0.5 + (thy[:, None] * (0.7 + 0.3 * rowv[:, None])) * 0.5
checker = ((xs[None, :] // int(period) + xs[:, None] // int(period)) % 2).astype(np.float32)
W = W * 0.8 + checker * 0.2
slub = fbm(n, 62, octaves=(8, 32, 96), weights=[.4, .4, .6])
v = W * 0.65 + slub * 0.35
arr = colorize(v, (226, 214, 190), (52, 48, 40))
arr += r.normal(0, 4, (n, n, 1))
save_rgb(arr, "linen.jpg", 85)

# ---------------------------------------------------------------- chalkboard
n = 768
r = rng(71)
smear = fbm(n, 72, octaves=(2, 4, 8), weights=[1, .7, .5])
swirl = fbm(n, 73, octaves=(6, 12), weights=[1, .5])
arr = colorize(smear * 0.6 + swirl * 0.4, (40, 47, 42), (30, 32, 30))
dust = ndi.gaussian_filter(r.standard_normal((n, n)), 0.6, mode="wrap")
arr += (np.clip(dust, 1.6, 5) - 1.6)[..., None] * 18
arr += r.normal(0, 3.5, (n, n, 1))
save_rgb(arr, "chalkboard.jpg", 84)

# ---------------------------------------------------------------- alpha masks (white, alpha = amount)
def save_alpha(a, name, col=(255, 255, 255)):
    a = np.clip(a, 0, 1)
    rgba = np.zeros(a.shape + (4,), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = col
    rgba[..., 3] = (a * 255).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(os.path.join(OUT, name), optimize=True)


# wear: ink loss for stamps / linocut / wood type (speckles + worn patches)
n = 512
r = rng(81)
patch = fbm(n, 82, octaves=(4, 8, 16), weights=[1, .6, .4])
spk = ndi.gaussian_filter(r.standard_normal((n, n)), 0.8, mode="wrap")
spk = (spk - spk.mean()) / spk.std()
a = np.clip((patch - 0.62) * 4, 0, 1) * 0.85 + (spk > 1.9) * 0.9
fine = ndi.gaussian_filter(r.standard_normal((n, n)), 0.5, mode="wrap")
a = np.maximum(a, (fine > 2.2) * 1.0)
save_alpha(a, "wear.png")

# tooth: paper tooth for crayon / chalk / oil pastel (wax skips the valleys), slightly streaky
n = 512
r = rng(91)
z = r.standard_normal((n, n))
z = ndi.gaussian_filter(z, (0.7, 1.6), mode="wrap")
z = (z - z.mean()) / z.std()
low = fbm(n, 92, octaves=(6, 12, 24), weights=[1, .5, .3])
a = np.clip((z + (low - 0.5) * 1.4 - 0.15) * 1.3, 0, 1)
save_alpha(a, "tooth.png")

# dry brush: horizontal bristle streaks for paint (alpha = paint missing)
n = 512
r = rng(101)
z = r.standard_normal((n, n))
z = ndi.gaussian_filter(z, (0.6, 18), mode="wrap")
z = (z - z.mean()) / z.std()
a = np.clip((z - 0.9) * 1.6, 0, 1)
save_alpha(a, "brush.png")

# speckle: fine ink spatter dots (alpha = dot)
n = 512
r = rng(111)
a = np.zeros((n, n), np.float32)
for _ in range(900):
    x, yy = r.integers(n), r.integers(n)
    rad = r.choice([0.6, 0.8, 1.0, 1.4, 2.0, 2.8], p=[.3, .25, .2, .13, .08, .04])
    a[yy, x] = rad
a = ndi.gaussian_filter(a, 0.8, mode="wrap") * 8
save_alpha(np.clip(a, 0, 1), "speckle.png", (20, 16, 12))

# ---------------------------------------------------------------- coffee stains (RGBA)
n = 768
r = rng(121)
yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
A = np.zeros((n, n), np.float32)
for (cx, cy, rad, strength) in ((250, 300, 150, 1.0), (520, 470, 118, 0.7), (560, 220, 60, 0.4)):
    ang = np.arctan2(yy - cy, xx - cx)
    wob = 1 + 0.03 * np.sin(ang * 3 + r.uniform(0, 6)) + 0.02 * np.sin(ang * 7 + r.uniform(0, 6))
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / (rad * wob)
    ring = np.exp(-((d - 1) / 0.035) ** 2) * 0.9 + np.exp(-((d - 0.97) / 0.09) ** 2) * 0.25
    gap = np.clip(np.sin(ang * 1.0 + r.uniform(0, 6)) * 2 + 1.4, 0, 1)
    inside = (d < 1) * 0.10
    A = np.maximum(A, (ring * gap + inside) * strength)
# splash drops
for _ in range(14):
    cx, cy = r.uniform(60, n - 60), r.uniform(60, n - 60)
    rad = r.uniform(3, 14)
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / rad
    A = np.maximum(A, np.clip(1 - d, 0, 1) ** 0.4 * 0.45 + np.exp(-((d - 1) / 0.12) ** 2) * 0.3)
A *= 0.75 + 0.5 * fbm(n, 122, octaves=(8, 24), weights=[1, .6])
rgba = np.zeros((n, n, 4), np.uint8)
rgba[..., 0], rgba[..., 1], rgba[..., 2] = 120, 72, 30
rgba[..., 3] = (np.clip(A, 0, 1) * 200).astype(np.uint8)
Image.fromarray(rgba, "RGBA").save(os.path.join(OUT, "coffee.png"), optimize=True)

# ---------------------------------------------------------------- crumple (grey around 128, for overlay)
n = 768
r = rng(131)
H = np.zeros((n, n), np.float32)
for _ in range(70):
    # random crease line: height = -|signed distance| tent
    a = r.uniform(0, np.pi)
    px, py = r.uniform(0, n), r.uniform(0, n)
    nx, ny = np.cos(a), np.sin(a)
    dist = (xx - px) * nx + (yy - py) * ny
    H += -np.abs(dist) * r.uniform(0.01, 0.04) * np.exp(-np.abs(dist) / r.uniform(80, 260))
H = ndi.gaussian_filter(H, 1.2)
gx = ndi.sobel(H, 1)
gy = ndi.sobel(H, 0)
shade = gx * 0.7 + gy * -0.7
shade = shade / (np.abs(shade).max() + 1e-6)
shade = np.sign(shade) * np.abs(shade) ** 0.7
fine = fbm(n, 132, octaves=(32, 64), weights=[1, .5]) - 0.5
v = 128 + shade * 70 + fine * 18
save_rgb(np.repeat(v[..., None], 3, 2), "crumple.jpg", 82)

# ---------------------------------------------------------------- wood (light birch for hoops / wood type)
n = 512
r = rng(141)
warp = fbm(n, 142, octaves=(2, 4, 8), weights=[1, .5, .3])
yy2 = np.arange(n)[:, None] + warp * 60
lines = np.sin(yy2 / n * 2 * np.pi * 22 + fbm(n, 143, octaves=(4, 8), weights=[1, .4]) * 4)
lines = np.abs(lines) ** 3
v = 0.55 + lines * -0.35 + (fbm(n, 144, octaves=(16, 64), weights=[1, .5]) - 0.5) * 0.25
arr = colorize(v, (200, 160, 112), (70, 60, 50))
arr += r.normal(0, 3, (n, n, 1))
save_rgb(arr, "wood.jpg", 85)

# ---------------------------------------------------------------- film grain tile (neutral grey)
n = 512
r = rng(151)
g = ndi.gaussian_filter(r.standard_normal((n, n)), 0.7, mode="wrap")
g = g / g.std()
save_rgb(np.repeat((128 + g * 38)[..., None], 3, 2), "grain.jpg", 82)

for f in sorted(os.listdir(OUT)):
    print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, "KB")
