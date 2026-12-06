"""v4 assets: full-res AI cut-outs of him for act 4 (he stands in front of the flap wall).

usage: python3 v4/assets4.py   (after v4/story4.py)
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/scripts"
OUT = os.path.join(WS, "v4build")
SRC = os.path.join(WS, "v2build", "man", "src")
W, H, MW, MH = 1080, 1920, 512, 896


def main():
    sp = os.path.join(OUT, "story.json")
    S = json.load(open(sp))
    a, b = S["cut_window"]
    need = sorted({S["frames"][f][0] for f in range(S["N"]) if a - 0.1 <= f / S["fps"] <= b + 0.1})
    sys.path.insert(0, ENGINE)
    from vibe_engine import ai
    import onnxruntime as ort
    sess = ort.InferenceSession(ai.ensure_model(), providers=["CPUExecutionProvider"])
    iname = sess.get_inputs()[0].name
    cd = os.path.join(OUT, "cut")
    os.makedirs(cd, exist_ok=True)
    for idx in need:
        im = Image.open(os.path.join(SRC, f"{idx:05d}.jpg")).convert("RGB")
        x = np.asarray(im.resize((MW, MH), Image.BILINEAR)).astype(np.float32)
        x = ((x / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
        m = np.clip(sess.run(None, {iname: x})[0][0, 0], 0, 1)
        al = cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC)
        al = cv2.GaussianBlur(np.clip((al - 0.12) / 0.72, 0, 1), (3, 3), 0)
        Image.fromarray(np.dstack([np.asarray(im), (al * 255).astype(np.uint8)]), "RGBA").save(
            os.path.join(cd, f"{idx:05d}.png"), compress_level=1)
    S["cutouts"] = need
    json.dump(S, open(sp, "w"))
    print(f"cut-outs: {len(need)} frames")


if __name__ == "__main__":
    main()
