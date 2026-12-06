"""v3 assets: subject contours (act 2), full-res cut-outs (act 4), b-roll cards, voice waveform.

usage: python3 v3/assets3.py   (after v3/story3.py)
"""
import json
import os
import sys

import cv2
import numpy as np
import soundfile as sf
from PIL import Image

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/scripts"
OUT = os.path.join(WS, "v3build")
SRC = os.path.join(WS, "v2build", "woman", "src")
W, H, FPS = 1080, 1920, 30
MW, MH = 512, 896


def dominant(ly):
    return ly[1] if len(ly) > 1 and ly[1][1] >= 0.5 else ly[0]


def main():
    sp = os.path.join(OUT, "story.json")
    S = json.load(open(sp))
    M = S["moments"]
    need_c, need_k = set(), set()
    for f, ly in enumerate(S["frames"]):
        t = f / FPS
        idx = dominant(ly)[0]
        if M["A2"] - 0.1 <= t <= M["SEND"] + 0.45:
            need_c.add(idx)
        if M["POP0"] - 0.05 <= t <= M["POP1"] + 0.1:
            need_k.add(idx)
    sys.path.insert(0, ENGINE)
    from vibe_engine import ai
    import onnxruntime as ort
    sess = ort.InferenceSession(ai.ensure_model(), providers=["CPUExecutionProvider"])
    iname = sess.get_inputs()[0].name

    def matte(idx):
        im = Image.open(os.path.join(SRC, f"{idx:05d}.jpg")).convert("RGB")
        x = np.asarray(im.resize((MW, MH), Image.BILINEAR)).astype(np.float32)
        x = ((x / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
        return im, np.clip(sess.run(None, {iname: x})[0][0, 0], 0, 1)

    contours = {}
    for k, idx in enumerate(sorted(need_c)):
        _, m = matte(idx)
        b = (cv2.GaussianBlur(m, (5, 5), 0) > 0.5).astype(np.uint8)
        cs, _ = cv2.findContours(b, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        if not cs:
            continue
        c = max(cs, key=cv2.contourArea)
        c = cv2.approxPolyDP(c, 1.1, True)[:, 0, :].astype(np.float32)
        c[:, 0] *= W / MW
        c[:, 1] *= H / MH
        contours[str(idx)] = [[round(float(x), 1), round(float(y), 1)] for x, y in c]
    print(f"contours: {len(contours)} frames")

    cd = os.path.join(OUT, "cut")
    os.makedirs(cd, exist_ok=True)
    for idx in sorted(need_k):
        im, m = matte(idx)
        a = cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC)
        a = np.clip((a - 0.12) / 0.72, 0, 1)
        a = cv2.GaussianBlur(a, (3, 3), 0)
        rgba = np.dstack([np.asarray(im), (a * 255).astype(np.uint8)])
        Image.fromarray(rgba, "RGBA").save(os.path.join(cd, f"{idx:05d}.png"), compress_level=1)
    print(f"cut-outs: {len(need_k)} frames")

    # b-roll cards cut from her own footage
    for name, idx, box in [("broll1", 37, (210, 470, 870, 1350)), ("broll2", 100, (0, 0, 600, 800)),
                           ("broll3", 500, (560, 640, 1080, 1333))]:
        Image.open(os.path.join(SRC, f"{idx:05d}.jpg")).crop(box).resize((600, 800), Image.LANCZOS).save(
            os.path.join(OUT, f"{name}.jpg"), quality=92)

    # her real voice waveform, 60 values per second
    v, sr = sf.read(os.path.join(WS, "v2build", "woman", "voice.wav"), dtype="float32", always_2d=True)
    v = v.mean(1)
    hop = sr // 60
    rms = np.array([np.sqrt((v[i:i + hop] ** 2).mean()) for i in range(0, len(v) - hop, hop)])
    rms = np.clip(rms / (np.percentile(rms, 98) + 1e-9), 0, 1) ** 0.7
    S["wave"] = [round(float(x), 3) for x in rms]
    S["contours"] = contours
    json.dump(S, open(sp, "w"))
    print("story updated")


if __name__ == "__main__":
    main()
