"""Code-made backgrounds for the grain reels (bg8 aurora, bg9 dunes, bg10 liquid teal), 1080x1920 JPEGs."""
import os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

W, H = 1080, 1920
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bg")
y, x = np.mgrid[0:H, 0:W] / H


def noise(seed, scale, octaves=4):
    r = np.random.default_rng(seed)
    acc = np.zeros((H, W))
    for o in range(octaves):
        s = scale / 2 ** o
        n = gaussian_filter(r.standard_normal((H, W)), s, mode="wrap")
        acc += n / n.std() / 2 ** o
    return acc / acc.std()


def palette(v, stops):
    v = np.clip(v, 0, 1)
    ps = np.array([p for p, _ in stops]); cs = np.array([c for _, c in stops], float)
    out = np.zeros(v.shape + (3,))
    for ch in range(3):
        out[..., ch] = np.interp(v, ps, cs[:, ch])
    return out


def save(name, rgb):
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(OUT, name), quality=93)


# bg8 aurora: violet and teal curtains of light over a deep indigo night, with a few stars
n1, n2 = noise(1, 90), noise(2, 160)
band = np.exp(-((y - 0.38 - 0.08 * np.sin(x * 5 + n2 * 0.8)) / (0.09 + 0.03 * n1)) ** 2)
band2 = np.exp(-((y - 0.66 - 0.06 * np.sin(x * 3.4 + 1 + n1 * 0.7)) / 0.12) ** 2)
curt = gaussian_filter(np.clip(0.55 + 0.45 * np.sin(x * 26 + n1 * 2), 0, 1), (90, 8))
base = palette(y, [(0, (8, 6, 28)), (0.5, (20, 12, 52)), (1, (6, 4, 18))])
rgb = base + band[..., None] * curt[..., None] * np.array([140, 70, 255]) + band2[..., None] * (0.6 + 0.4 * curt[..., None]) * np.array([30, 190, 170])
st = (np.random.default_rng(3).random((H, W)) > 0.9993) * 255
rgb += gaussian_filter(st, 1.2)[..., None] * 3
save("bg8.jpg", gaussian_filter(rgb, (6, 6, 0)))

# bg9 dunes: warm sand ridges under a low sun, far dunes pale, near dunes deep terracotta
rgb = palette(y, [(0, (92, 34, 22)), (0.3, (214, 112, 64)), (0.45, (246, 178, 118)), (1, (246, 178, 118))])
sun = np.exp(-(((x - 0.36) / 0.2) ** 2 + ((y - 0.24) / 0.13) ** 2))
rgb += sun[..., None] * np.array([255, 214, 150]) * 0.6
layers = [(0.44, 0.035, 1.7, (236, 150, 92), (196, 104, 62)), (0.55, 0.05, 1.2, (220, 120, 70), (160, 70, 40)),
          (0.68, 0.06, 1.9, (196, 92, 52), (120, 46, 28)), (0.82, 0.07, 1.0, (150, 62, 36), (70, 24, 16))]
for i, (y0, amp, fr, lit, shd) in enumerate(layers):
    ridge = y0 + amp * np.sin(x * fr * 3.1 + i * 1.9) + 0.012 * noise(10 + i, 140)
    side = 0.5 + 0.5 * np.tanh(np.sin(x * fr * 3.1 + i * 1.9 + 1.3) * 3)   # lit face vs shadow face
    d = np.clip((y - ridge) / 0.14, 0, 1)
    col = (np.array(lit) * side[..., None] + np.array(shd) * (1 - side[..., None])) * (1 - 0.35 * d[..., None])
    m = gaussian_filter((y > ridge).astype(float), 1.5)[..., None]
    rgb = rgb * (1 - m) + col * m
    rgb += (np.exp(-((y - ridge) / 0.003) ** 2) * side * 0.3)[..., None] * np.array([255, 170, 120])
save("bg9.jpg", gaussian_filter(rgb, (2, 2, 0)))

# bg10 liquid teal: domain-warped flow, dark teal to cyan with chrome-like highlights
q1, q2 = noise(21, 150), noise(22, 150)
xx, yy = x + 0.12 * q1, y + 0.12 * q2
v = 0.5 + 0.5 * np.sin(xx * 9 + 3 * np.sin(yy * 7 + q1)) * np.cos(yy * 5 + 2 * q2)
v = gaussian_filter(v, 14) * 0.85 + 0.05
rgb = palette(v, [(0, (2, 14, 18)), (0.35, (6, 58, 66)), (0.6, (18, 128, 132)), (0.82, (110, 220, 214)), (1, (235, 255, 250))])
save("bg10.jpg", rgb)
print("bg8 bg9 bg10 written")
