"""Smoothness check of finished grid videos: one-frame flashes, frozen frames, sudden jumps, length and loudness.

usage: python3 tools/check_grid.py out/grids/final/01.mp4 ...
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
W, H, FPS = 360, 640, 30


def one(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", f, "-vf", f"scale={W}:{H}:flags=area", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    v = np.frombuffer(raw, np.uint8).reshape(-1, H, W); n = len(v); rep = []; B = 20
    show = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "grids", os.path.basename(f)[:2] + ".json"); tl = json.load(open(show))["tiles"] if os.path.exists(show) else None
    for i in range(4):
        q = v[:, (i // 2) * H // 2:(i // 2 + 1) * H // 2, (i % 2) * W // 2:(i % 2 + 1) * W // 2].astype(np.float32)
        b = q.reshape(n, H // 2 // B, B, W // 2 // B, B).mean((2, 4))            # 20 px blocks
        d1 = np.abs(np.diff(b, axis=0)); rev = np.minimum(d1[:-1], d1[1:]) - np.abs(b[2:] - b[:-2])
        fl = np.where((rev > 14).sum((1, 2)) >= 2)[0] + 1                             # a block that jumps and comes straight back
        px = np.abs(np.diff(q, axis=0)).mean((1, 2)); froz = np.where(px[24:-24] < .012)[0] + 25
        rep.append((i + 1, [round(x / FPS, 2) for x in fl][:12], len(froz), [round(x / FPS, 2) for x in froz][:6]))
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.findall(r"^\s+I:\s+(-?[\d.]+) LUFS", e, re.M); pk = re.findall(r"^\s+Peak:\s+(-?[\d.]+) dBFS", e, re.M)
    return f"{os.path.basename(f)}: {n} frames ({n / FPS:.2f} s), loudness {m[-1] if m else '-'} LUFS, peak {pk[-1] if pk else '-'}\n" + "\n".join(f"   tile {a}: flashes {b or 'none'}, frozen frames {c} {d or ''}" for a, b, c, d in rep)


if __name__ == "__main__":
    with ThreadPoolExecutor(2) as ex:
        for r in ex.map(one, sys.argv[1:]): print(r, flush=True)
