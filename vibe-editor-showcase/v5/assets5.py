"""v5 assets: half-res AI cut-outs of him (for things that pass behind him) and the studio backdrop.

usage: python3 v5/assets5.py   (after v5/story5.py)
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageFilter

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/scripts"
OUT = os.path.join(WS, "v5build")
SRC = os.path.join(WS, "v2build", "man", "src")
CW, CH, MW, MH = 540, 960, 512, 896


def backdrop():
    """dark studio backdrop: soft vertical folds of blue-grey light, like a lit curtain."""
    W, H = 1080, 1920
    rng = np.random.default_rng(4)
    x = np.arange(W)
    col = np.zeros(W)
    for _ in range(26):
        c, wd, a = rng.uniform(0, W), rng.uniform(10, 60), rng.uniform(0.15, 1.0)
        col += a * np.exp(-((x - c) / wd) ** 2)
    col = col / col.max()
    y = np.linspace(0, 1, H)[:, None]
    vert = 0.55 + 0.45 * np.exp(-((y - 0.08) / 0.35) ** 2)
    lum = (0.05 + 0.32 * col[None, :] ** 1.3) * vert
    img = np.stack([lum * 0.78, lum * 0.88, lum * 1.12], -1)
    img = np.clip(img * 255, 0, 255).astype(np.uint8)
    im = Image.fromarray(img).filter(ImageFilter.GaussianBlur(6))
    im.save(os.path.join(OUT, "bg.jpg"), quality=94)


def main():
    backdrop()
    sp = os.path.join(OUT, "story.json")
    S = json.load(open(sp))
    need = set()
    for f, ly in enumerate(S["frames"]):
        t = f / S["fps"]
        if any(a - 0.05 <= t <= b + 0.05 for a, b in S["cut_windows"]):
            need.add((ly[1] if len(ly) > 1 and ly[1][1] >= 0.5 else ly[0])[0])
    sys.path.insert(0, ENGINE)
    from vibe_engine import ai
    import onnxruntime as ort
    sess = ort.InferenceSession(ai.ensure_model(), providers=["CPUExecutionProvider"])
    iname = sess.get_inputs()[0].name
    cd = os.path.join(OUT, "cut")
    os.makedirs(cd, exist_ok=True)
    for idx in sorted(need):
        p = os.path.join(cd, f"{idx:05d}.png")
        if os.path.exists(p):
            continue
        im = Image.open(os.path.join(SRC, f"{idx:05d}.jpg")).convert("RGB")
        x = np.asarray(im.resize((MW, MH), Image.BILINEAR)).astype(np.float32)
        x = ((x / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
        m = np.clip(sess.run(None, {iname: x})[0][0, 0], 0, 1)
        al = cv2.resize(m, (CW, CH), interpolation=cv2.INTER_CUBIC)
        al = cv2.GaussianBlur(np.clip((al - 0.12) / 0.72, 0, 1), (3, 3), 0)
        sm = np.asarray(im.resize((CW, CH), Image.LANCZOS))
        Image.fromarray(np.dstack([sm, (al * 255).astype(np.uint8)]), "RGBA").save(p, compress_level=1)
    S["cutouts"] = sorted(need)
    json.dump(S, open(sp, "w"))
    print(f"cut-outs: {len(need)} frames")


if __name__ == "__main__":
    main()
