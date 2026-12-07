"""Continuous showcase: the 10 edited reels of one person drift past nonstop on a curved wall over solid black.

usage: python3 studio/showcase/loop.py <man|woman> <v|h> [--stills 1,5,9] [--workers 4]
  v = 1080x1920 (9:16, two rows drifting in opposite directions), h = 1920x1080 (16:9, one row)
  ->  output/showcase/<job>-loop-<9x16|16x9>.mp4
"""
import argparse
import json
import os
import shutil
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import showcase as SC  # noqa: E402  (STYLES, prep, run, sound kit)

SN = SC.SN
T = 36.0
CTA = 30.2
LINES = [
    [0.35, 7.6, "One raw clip. Ten edits.", "Every reel here was edited by chatting with Claude."],
    [7.9, 15.1, "No timeline. No keyframes.", "Just describe the style you want."],
    [15.4, 22.6, "Captions. Motion. Sound.", "All done in one conversation."],
    [22.9, 29.9, "Ten styles. Endless more.", "Pick one, or invent your own."],
]


def sound(job, out):
    n = int(T * SN.SR)
    mx = SN.Mix(T)
    syn = SN.syn
    mx.add(syn.thock(70, 38, 0.7), 0.05, -12)
    mx.add(syn.glide(220, 900, 1.2), 0.0, -26)
    for k, (t0, *_rest) in enumerate(LINES):
        mx.add(syn.mallet(syn.note([74, 78, 81, 76][k] + 12)), t0 + 0.02, -24, -0.25 if k % 2 else 0.25)
        if k:
            mx.add(syn.glide(500, 850, 0.45), t0 - 0.35, -33, 0.3 if k % 2 else -0.3)
    mx.add(syn.glide(300, 1000, 1.0), CTA - 0.6, -25)
    mx.add(syn.thock(80, 42, 0.6), CTA + 0.15, -12)
    for k, m in enumerate([62, 66, 69, 74, 78]):
        mx.add(syn.felt(syn.note(m)), CTA + 0.2 + 0.05 * k, -19, -0.4 + 0.2 * k)
    sx = mx.x[:n]
    wet = np.asarray(SN.fftconvolve(sx, SN.room_ir(0.9), axes=0)[:n], np.float32)
    sx = sx + 0.18 * wet
    mu = SN._decode_st(SN.music_path(SC.MUSIC[job], {}))[:n]
    bed = np.zeros((n, 2), np.float32)
    bed[: len(mu)] = mu
    t = np.arange(n) / SN.SR
    bed *= (10 ** (-10 / 20) * np.clip(t / 0.3, 0, 1) * np.clip((T - 0.15 - t) / 2.5, 0, 1))[:, None]
    SN.master((bed + sx).astype(np.float32), out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("fmt")
    ap.add_argument("--stills", default="")
    ap.add_argument("--workers", default="4")
    a = ap.parse_args()
    counts = SC.prep(a.job)
    W, H = (1080, 1920) if a.fmt == "v" else (1920, 1080)
    tag = "9x16" if a.fmt == "v" else "16x9"
    b = os.path.join(SC.SC, "build", f"loop-{a.job}-{tag}")
    os.makedirs(b, exist_ok=True)
    cfg = {"W": W, "H": H, "T": T, "N": int(round(T * 30)), "job": a.job, "cta": CTA, "lines": LINES,
           "items": [{"id": s, "name": n, "s": max(0.0, st - 2.5), "n": counts[s]} for s, n, g, st in SC.STYLES[a.job]]}
    cp = os.path.join(b, "cfg.json")
    json.dump(cfg, open(cp, "w"))
    page = os.path.join(SC.SC, "loop.html")
    render = os.path.join(SC.WS, "studio", "lib", "render.js")
    if a.stills:
        st = os.path.join(b, "stills")
        shutil.rmtree(st, ignore_errors=True)
        SC.run("node", render, page, cp, st, a.workers, a.stills)
        files = sorted(os.listdir(st))
        cols = 6 if a.fmt == "v" else 3
        rows = (len(files) + cols - 1) // cols
        SC.run("ffmpeg", "-v", "error", "-y", "-pattern_type", "glob", "-i", os.path.join(st, "*.png"), "-vf",
               f"scale={360 if a.fmt == 'v' else 640}:-1,tile={cols}x{rows}", "-frames:v", "1", os.path.join(b, "sheet.jpg"))
        print("sheet:", os.path.join(b, "sheet.jpg"))
        return
    fr = os.path.join(b, "frames")
    shutil.rmtree(fr, ignore_errors=True)
    SC.run("node", render, page, cp, fr, a.workers)
    wav = os.path.join(b, "sound.wav")
    sound(a.job, wav)
    out = os.path.join(SC.WS, "output", "showcase", f"{a.job}-loop-{tag}.mp4")
    SC.run("ffmpeg", "-v", "error", "-y", "-framerate", 30, "-i", os.path.join(fr, "%05d.jpg"), "-i", wav, "-map", "0:v", "-map", "1:a",
           "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
           "-color_trc", "bt709", "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", out)
    shutil.rmtree(fr, ignore_errors=True)
    print("done:", out)


if __name__ == "__main__":
    main()
