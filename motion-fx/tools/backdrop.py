"""Procedural demo footage for previewing Motion FX without a creator video.

Three soft studio backdrops, alive with slow light drift (no people, no stock):
  night  warm lamp-lit studio, amber bloom, drifting bokeh        (dark footage, like a lounge / talking-head set)
  day    bright cyclorama, soft floor shadow, blush light         (white studio footage)
  deep   ink-navy gradient with cool haze                         (dark product / UI footage)

usage: python3 backdrop.py <showcase.json> <out_dir> [fps]
Writes <out_dir>/00001.jpg ... at `fps` (default 10), one backdrop per showcase item, cut on item boundaries.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

W, H = 540, 960          # rendered at half size, upscaled (everything here is soft)


def grid():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    return x / W, y / H


X, Y = grid()


def radial(cx, cy, rx, ry):
    return np.exp(-(((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2))


def bokeh(img, t, seed, n, col, size, alpha):
    r = np.random.default_rng(seed)
    pts = r.random((n, 5))
    for px, py, ps, sp, ph in pts:
        cx = (px + 0.012 * np.sin(t * (0.3 + sp) + ph * 6)) % 1
        cy = py * 0.7 + 0.01 * np.cos(t * (0.25 + sp) + ph * 5)
        rr = size * (0.5 + ps)
        d = np.sqrt(((X - cx) * W) ** 2 + ((Y - cy) * H) ** 2)
        disc = np.clip(1 - (d - rr * W) / 2.5, 0, 1) * (0.55 + 0.45 * np.clip(d / (rr * W), 0, 1))
        a = alpha * (0.6 + 0.4 * np.sin(t * 0.8 + ph * 9) ** 2)
        img += disc[..., None] * np.array(col)[None, None, :] * a
    return img


def night(t):
    img = np.zeros((H, W, 3), np.float32) + np.array([13, 10, 9], np.float32)
    lamp = radial(0.80 + 0.01 * np.sin(t * 0.4), 0.30, 0.30, 0.22)
    img += lamp[..., None] * np.array([150, 92, 40])
    img += radial(0.80, 0.30, 0.08, 0.06)[..., None] * np.array([90, 70, 40])
    img += radial(0.12, 0.55, 0.35, 0.45)[..., None] * np.array([24, 30, 22])        # cool plant-side fill
    floor = np.clip((Y - 0.78) / 0.22, 0, 1) ** 1.5
    img += floor[..., None] * np.array([28, 20, 16])
    img = bokeh(img, t, 7, 14, [255, 170, 90], 0.035, 0.22)
    return img


def day(t):
    top, bot = np.array([238, 237, 241], np.float32), np.array([248, 247, 249], np.float32)
    img = top + (bot - top) * Y[..., None]
    img += radial(0.25 + 0.03 * np.sin(t * 0.3), 0.20, 0.5, 0.35)[..., None] * np.array([6, 2, 5])
    horizon = 0.74
    img -= (np.exp(-((Y - horizon) / 0.025) ** 2) * 6)[..., None]                    # soft cyc seam
    shadow = radial(0.5, 0.82, 0.32, 0.035)
    img -= shadow[..., None] * np.array([34, 33, 36])
    img += radial(0.75, 0.6, 0.4, 0.4)[..., None] * np.array([4, -2, 2])
    return img


def deep(t):
    top, bot = np.array([14, 18, 28], np.float32), np.array([6, 7, 10], np.float32)
    img = top + (bot - top) * Y[..., None]
    img += radial(0.2 + 0.04 * np.sin(t * 0.35), 0.18, 0.45, 0.3)[..., None] * np.array([18, 34, 70])
    img += radial(0.85, 0.85, 0.4, 0.3)[..., None] * np.array([20, 10, 34])
    img = bokeh(img, t, 3, 9, [90, 140, 255], 0.03, 0.08)
    return img


STYLES = {"night": night, "day": day, "deep": deep}


def solid(hexcol):
    c = np.array([int(hexcol.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
    return lambda t: np.zeros((H, W, 3), np.float32) + c


def frame(style, t):
    img = (solid(style) if style.startswith("#") else STYLES[style])(t)
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    if not style.startswith("#"):
        im = im.filter(ImageFilter.GaussianBlur(1.2))
    return im.resize((1080, 1920), Image.BICUBIC)


def main():
    show, out = sys.argv[1], sys.argv[2]
    fps = int(sys.argv[3]) if len(sys.argv) > 3 else 10
    with open(show, encoding="utf-8") as f:
        items = json.load(f)["items"]
    os.makedirs(out, exist_ok=True)
    t, sched = 0.0, []
    for it in items:
        sched.append((t, t + it["dur"], it.get("bg") or it.get("backdrop", "night")))
        t += it["dur"]
    n = int(np.ceil(t * fps)) + 2
    for i in range(n):
        tt = i / fps
        style = next((s for a, b, s in sched if a <= tt < b), sched[-1][2])
        frame(style, tt).save(os.path.join(out, f"{i + 1:05d}.jpg"), quality=90)
    print(f"{n} frames, {t:.2f}s at {fps} fps -> {out}")


if __name__ == "__main__":
    main()
