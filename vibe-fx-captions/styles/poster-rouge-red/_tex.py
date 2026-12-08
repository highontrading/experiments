# Texture generator for the poster-rouge-red collection.
# python3 styles/poster-rouge-red/_tex.py  -> assets/tex/poster-rouge-red/*
import numpy as np, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "assets", "tex", "poster-rouge-red")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def tile_noise(n, sigma):
    a = rng.standard_normal((n, n))
    a = nd.gaussian_filter(a, sigma, mode="wrap")
    a -= a.min(); a /= a.max() + 1e-9
    return a

def fbm(n, octaves=((64, .5), (24, .25), (8, .15), (2, .1))):
    s = sum(w * tile_noise(n, sg) for sg, w in octaves)
    s -= s.min(); return s / (s.max() + 1e-9)

def save(name, arr, mode="L", q=88):
    p = os.path.join(OUT, name)
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode)
    if name.endswith(".jpg"): im.save(p, quality=q)
    else: im.save(p, optimize=True)
    print(name, os.path.getsize(p) // 1024, "KB")

N = 1024
# 1. paper: cream newsprint/poster stock, fibres + soft mottling (RGB)
mott = fbm(N)
fib = np.zeros((N, N))
for _ in range(2600):
    x, y = rng.integers(0, N, 2); L = rng.integers(6, 26); ang = rng.uniform(0, np.pi)
    xs = (x + np.cos(ang) * np.arange(L)).astype(int) % N; ys = (y + np.sin(ang) * np.arange(L)).astype(int) % N
    fib[ys, xs] += rng.uniform(-1, 1)
fib = nd.gaussian_filter(fib, 0.6, mode="wrap")
fine = tile_noise(N, 0.7)
base = 0.92 + (mott - 0.5) * 0.07 + fib * 0.05 + (fine - 0.5) * 0.05
rgb = np.stack([base * 248, base * 238, base * 222], -1)
save("paper.jpg", rgb, "RGB", 86)

# 2. wrinkle: crumpled/pasted paper shading, grey 128 = flat (use overlay / soft-light)
w = np.zeros((N, N))
for _ in range(70):
    x0, y0 = rng.uniform(0, N, 2); ang = rng.uniform(0, np.pi); L = rng.uniform(120, 520)
    t = np.linspace(-L / 2, L / 2, 400)
    xs = (x0 + np.cos(ang) * t + rng.normal(0, 3, t.size).cumsum() * 0.3).astype(int) % N
    ys = (y0 + np.sin(ang) * t + rng.normal(0, 3, t.size).cumsum() * 0.3).astype(int) % N
    w[ys, xs] += rng.uniform(0.6, 1.6) * rng.choice([-1, 1])
ridge = nd.gaussian_filter(w, 2.2, mode="wrap")
gy, gx = np.gradient(nd.gaussian_filter(w, 5, mode="wrap") + fbm(N) * 0.6)
shade = -(gx * 0.7 + gy * 0.7)
shade = shade / (np.abs(shade).max() + 1e-9)
wr = 128 + shade * 70 + ridge / (np.abs(ridge).max() + 1e-9) * 30
save("wrinkle.jpg", wr, "L", 85)

# 3. erode: dry-brush / chalk erosion mask. RGBA black with alpha = how much to remove
M = 512
gr = tile_noise(M, 0.8); blot = fbm(M, ((10, .6), (3, .4)))
streak = nd.gaussian_filter(rng.standard_normal((M, M)), (0.6, 9), mode="wrap"); streak = (streak - streak.min()) / (streak.max() - streak.min())
a = np.clip((gr * 0.55 + blot * 0.25 + streak * 0.35 - 0.52) * 3.2, 0, 1)
a = np.where(rng.random((M, M)) < 0.012, 1, a)
a = np.round(a * 5) / 5
rgba = np.zeros((M, M, 4)); rgba[..., 3] = a * 255
save("erode.png", rgba, "RGBA")

# 4. grain: film / print grain, grey 128 centred
g = (rng.standard_normal((512, 512)) * 0.6 + nd.gaussian_filter(rng.standard_normal((512, 512)), 1.0, mode="wrap") * 1.2)
g = 128 + g / np.abs(g).max() * 110
save("grain.jpg", g, "L", 80)

# 5. cardboard: kraft board with flute shadows
kb = fbm(N); flute = 0.5 + 0.5 * np.sin(np.arange(N) / N * 2 * np.pi * 64)[None, :] * np.ones((N, 1))
fibk = tile_noise(N, 0.6)
v = 0.78 + (kb - 0.5) * 0.18 + (flute - 0.5) * 0.04 + (fibk - 0.5) * 0.12 + fib * 0.06
rgb = np.stack([v * 196, v * 152, v * 104], -1)
save("cardboard.jpg", rgb, "RGB", 85)

# 6. cloth: gaffer tape / banner weave, grey 128 centred (overlay)
n2 = 512
xx, yy = np.meshgrid(np.arange(n2), np.arange(n2))
weave = np.sin(xx * 2 * np.pi / 6) * np.sin(yy * 2 * np.pi / 6 + (xx // 6 % 2) * np.pi)
cl = 128 + weave * 22 + (tile_noise(n2, 0.7) - 0.5) * 60 + (fbm(n2) - 0.5) * 40
save("cloth.jpg", cl, "L", 85)

# 7. spray: overspray dot field (alpha), random micro droplets in a soft radial cloud, 512
n3 = 512; sp = np.zeros((n3, n3))
cx = cy = n3 / 2
for _ in range(16000):
    r = abs(rng.normal(0, 0.23)) * n3; th = rng.uniform(0, 2 * np.pi)
    x = int(cx + np.cos(th) * r); y = int(cy + np.sin(th) * r)
    if 0 <= x < n3 and 0 <= y < n3:
        sp[y, x] = max(sp[y, x], rng.uniform(0.3, 1))
sp = np.round(np.clip(nd.gaussian_filter(sp, 0.7) * 3.0, 0, 1) * 6) / 6
rgba = np.zeros((n3, n3, 4)); rgba[..., 3] = sp * 255
save("spray.png", rgba, "RGBA")

# 8. chenille: varsity felt / chenille loops (grey 128 centred)
ch = np.zeros((N, N))
for _ in range(60000):
    x, y = rng.integers(0, N, 2); ch[y, x] += 1
ch = nd.gaussian_filter(ch, 2.2, mode="wrap"); ch = ch / ch.max()
ch = 128 + (ch - ch.mean()) * 260 + (tile_noise(N, 0.6) - 0.5) * 50
save("chenille.jpg", ch, "L", 82)
