"""Test of a 'cinematic light' finishing pass over existing Show 1 layers (stills only, not wired into render.py).

    EPISODE_DIR=episodes/show01 python3 tools/cine_test.py OUTDIR
Per shot: computed key light (falloff + 2.5D form shading from the cel silhouette), rim light, cast shadow,
coloured line art, depth-of-field + haze on the set, light shafts, motes/embers, bloom, filmic tone curve.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
import render as R

W, H = R.W, R.H
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def gblur(a, r):
    if a.ndim == 2:
        return ndi.gaussian_filter(a, r)
    return np.stack([ndi.gaussian_filter(a[..., c], r) for c in range(a.shape[2])], 2)


def falloff(lx, ly, r):
    d2 = ((XX - lx) ** 2 + (YY - ly) ** 2) / (r * r)
    return (1 / (1 + d2 * 2.2))[..., None]


def coloured_lines(rgb, a, k=0.42):
    """ink lines take a darkened version of the colour they sit on (sel-line), instead of flat black"""
    lum = rgb.mean(2)
    ink = np.clip((0.2 - lum) / 0.1, 0, 1) * (a > 0.5)
    w = (1 - ink) * a
    fill = gblur(rgb * w[..., None], 5) / (gblur(w, 5)[..., None] + 1e-4)
    line = fill * k + np.array([0.04, 0.02, 0.03], np.float32)
    return rgb * (1 - ink[..., None] * 0.85) + line * ink[..., None] * 0.85


def form_light(a, lx, ly, lz=260.0):
    """2.5D: normals from the silhouette (puffed by distance-to-edge), lambert toward a point light"""
    inside = a > 0.5
    edt = ndi.distance_transform_edt(inside).astype(np.float32)
    hgt = np.sqrt(np.clip(edt, 0, 60) / 60.0)        # rounded 'pillow' height
    hgt = gblur(hgt, 6) * 60
    gy, gx = np.gradient(hgt)
    n = np.stack([-gx, -gy, np.ones_like(gx) * 1.1], 2)
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.stack([lx - XX, ly - YY, np.full_like(XX, lz)], 2)
    L /= np.linalg.norm(L, axis=2, keepdims=True)
    lam = np.clip((n * L).sum(2), 0, 1)
    # rim: outer band of the silhouette that faces the light
    band = np.clip(1 - edt / 7.0, 0, 1) * inside
    g2 = np.stack(np.gradient(gblur(a, 3))[::-1], 2)
    g2 /= np.linalg.norm(g2, axis=2, keepdims=True) + 1e-6
    l2 = L[..., :2] / (np.linalg.norm(L[..., :2], axis=2, keepdims=True) + 1e-6)
    rim = band * np.clip(-(g2 * l2).sum(2), 0, 1) ** 1.5
    return lam[..., None], rim[..., None]


def shafts(src, lx, ly, n=24, reach=0.45):
    acc = np.zeros_like(src)
    im = Image.fromarray((np.clip(src, 0, 1) * 255).astype(np.uint8))
    for k in range(n):
        s = 1 + reach * k / n
        big = im.resize((int(W * s), int(H * s)), Image.BILINEAR)
        ox, oy = int(lx * s - lx), int(ly * s - ly)
        acc += np.asarray(big.crop((ox, oy, ox + W, oy + H)), np.float32) / 255.0 * (1 - k / n)
    return acc / n


def motes(rng, lx, ly, r, count, warm, big=0):
    lay = np.zeros((H, W, 3), np.float32)
    pts = []
    for _ in range(count):
        ang, rad = rng.uniform(0, 2 * np.pi), abs(rng.normal(0, r * 0.7))
        x, y = lx + np.cos(ang) * rad, ly + np.sin(ang) * rad * 1.3 - rng.uniform(0, r * 0.6)
        if 0 <= x < W and 0 <= y < H:
            pts.append((x, y, rng.uniform(0.4, 1.0)))
    m = np.zeros((H, W), np.float32)
    for x, y, b in pts:
        m[int(y), int(x)] += b * 3
    m = gblur(m, 1.2) * 8
    lay += m[..., None] * warm
    for _ in range(big):     # out-of-focus foreground bokeh, kept to the frame edges
        x = rng.choice([rng.uniform(0, W * 0.16), rng.uniform(W * 0.84, W)])
        y = rng.uniform(H * 0.1, H * 0.95)
        rr = rng.uniform(30, 70)
        d = np.sqrt((XX - x) ** 2 + (YY - y) ** 2)
        lay += (np.clip((rr - d) / 3, 0, 1) * rng.uniform(0.05, 0.12))[..., None] * warm
    return lay


def tone(x):
    x = np.clip(x, 0, None)
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14       # ACES-ish filmic curve
    return np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0, 1)


def cine(t, light, out, ambient=(0.20, 0.25, 0.42), key=(1.9, 1.05, 0.48), dof=5.0, under=False, seed=3, exposure=1.0, sel=True):
    lx, ly, lr = light
    docs, info = R.compose(t)
    bg = R.rasterize(docs["bg"]) if docs["bg"] else None
    fg = R.rasterize(docs["fg"], rgba=True)
    a = fg[..., 3]
    rgb = coloured_lines(fg[..., :3], a) if sel else fg[..., :3]
    amb = np.array(ambient, np.float32)
    kc = np.array(key, np.float32)
    fo = falloff(lx, ly, lr)
    # ---- set: depth of field, cool ambient, warm pool, haze
    if bg is None:
        bg = np.zeros_like(rgb) + 0.1
    bgl = gblur(bg, dof)
    bgl = bgl * (amb * 0.7 + kc * fo ** 1.4 * 0.7)
    haze = fo ** 2.2 * kc * 0.05
    # cast shadow of the cel layer away from the light
    dx, dy = np.mean(XX[a > 0.5]) - lx, np.mean(YY[a > 0.5]) - ly
    nrm = np.hypot(dx, dy) + 1e-6
    sh = ndi.shift(gblur(a, 10), (dy / nrm * 70, dx / nrm * 70), order=1)
    bgl = bgl * (1 - 0.55 * sh[..., None])
    # ---- characters: form shading, rim
    lam, rim = form_light(a, lx, ly, lz=-120 if under else 260)
    shade = amb * (0.85 + 0.25 * lam) + kc * fo * (0.25 + 1.05 * lam)
    rgbl = rgb * shade + rim * kc * np.clip(fo * 2.2, 0, 1) * 0.9
    # cool back-rim from the far side so silhouettes separate from the dark set
    _, rim2 = form_light(a, W - lx, -400, lz=0)
    rgbl = rgbl + rim2 * np.array([0.25, 0.38, 0.7], np.float32) * 0.55
    img = rgbl * a[..., None] + bgl * (1 - a[..., None]) + haze
    # ---- light shafts + bloom + motes
    lum = img.mean(2, keepdims=True)
    bright = np.clip(lum - 0.55, 0, None) * 2 * kc / 1.9 + fo ** 4 * kc * 0.35
    img = img + shafts(bright, lx, ly) * 0.35
    rng = np.random.default_rng(seed)
    img = img + motes(rng, lx, ly, lr * 0.9, 90, kc / 1.9, big=6)
    b4 = np.clip(img - 0.7, 0, None)
    img = img + gblur(b4, 18) * 0.9 + gblur(b4, 60) * 0.6
    img = tone(img * exposure)
    # gentle vignette, fine grain, slight lens CA
    v = np.clip(1 - 0.55 * (((XX - W / 2) / W) ** 2 + ((YY - H / 2) / H) ** 2) * 2.2, 0.35, 1)[..., None]
    img = img * v
    img[..., 0] = ndi.shift(img[..., 0], (0, 1.2), order=1)
    img[..., 2] = ndi.shift(img[..., 2], (0, -1.2), order=1)
    img = img + rng.normal(0, 0.018, (H, W, 1)).astype(np.float32)
    img = np.clip(img, 0, 1)
    img = R.caption_layer(img, t)
    Image.fromarray((img * 255).astype(np.uint8)).save(out, quality=93)


if __name__ == "__main__":
    od = sys.argv[1]
    cine(26.4, (880, 790, 620), os.path.join(od, "cine_inside.jpg"))
    cine(56.6, (560, 1560, 1000), os.path.join(od, "cine_terror.jpg"), ambient=(0.12, 0.15, 0.30),
         key=(1.9, 1.0, 0.5), dof=2.0, seed=5, exposure=1.0, sel=False)
