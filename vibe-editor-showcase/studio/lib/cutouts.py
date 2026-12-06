"""AI cut-outs (MODNet) of the speaker for every source frame of a job, half-res RGBA PNGs.

  studio/cache/<job>/cut/<idx>.png   (540x960, same framing as v2build/<job>/src/<idx>.jpg)

usage: python3 studio/lib/cutouts.py man|woman
"""
import os
import sys

import cv2
import numpy as np
from PIL import Image

WS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ENGINE = "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/scripts"
CW, CH, MW, MH = 540, 960, 512, 896


def main(job):
    src = os.path.join(WS, "v2build", job, "src")
    cd = os.path.join(WS, "studio", "cache", job, "cut")
    os.makedirs(cd, exist_ok=True)
    sys.path.insert(0, ENGINE)
    from vibe_engine import ai
    import onnxruntime as ort
    sess = ort.InferenceSession(ai.ensure_model(), providers=["CPUExecutionProvider"])
    iname = sess.get_inputs()[0].name
    files = sorted(f for f in os.listdir(src) if f.endswith(".jpg"))
    for k, fn in enumerate(files):
        p = os.path.join(cd, fn.replace(".jpg", ".png"))
        if os.path.exists(p):
            continue
        im = Image.open(os.path.join(src, fn)).convert("RGB")
        x = np.asarray(im.resize((MW, MH), Image.BILINEAR)).astype(np.float32)
        x = ((x / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
        m = np.clip(sess.run(None, {iname: x})[0][0, 0], 0, 1)
        al = cv2.resize(m, (CW, CH), interpolation=cv2.INTER_CUBIC)
        al = cv2.GaussianBlur(np.clip((al - 0.12) / 0.72, 0, 1), (3, 3), 0)
        sm = np.asarray(im.resize((CW, CH), Image.LANCZOS))
        Image.fromarray(np.dstack([sm, (al * 255).astype(np.uint8)]), "RGBA").save(p, compress_level=1)
        if k % 100 == 0:
            print(job, k, len(files), flush=True)
    print("done", job, len(files))


if __name__ == "__main__":
    main(sys.argv[1])
