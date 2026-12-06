"""v5 comparison reel (man): the v5 edit vs the raw takes on a solid black stage with immersive light effects.

  output/man-v5-comparison.mp4

The stage is wrapper/stage5.html (black-purple theme: 3D star drift that warps on the reveals, violet aurora,
light rays, an orbit ring around the edited reel, floor shockwaves, glass shine, reflections). Its sound is the
finished edit's mix placed after the intro, plus intro/outro cues synthesised in the same key: no whooshes.

usage: python3 v5/compare5.py [--workers 6] [--skip-render]   (after python3 v5/build5.py)
"""
import argparse
import json
import os
import shutil
import subprocess
import sys

import numpy as np
import soundfile as sf
from PIL import Image
from scipy.signal import fftconvolve

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(WS, "v5"))
import sound5 as S5  # noqa: E402
from sound5 import SR, Mix, penta, mallet, felt, thock, crystal, click, bubble, glide, harmonica, room_ir, master  # noqa: E402

I, O = 1.8, 2.4
WIPE = [13.15, 16.6]  # reel seconds: the before/after slider runs over the ribbon + edit words
X264 = ["-c:v", "libx264", "-preset", "slow", "-crf", "15", "-tune", "film", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]


def run(*a):
    subprocess.run(list(a), check=True)


def wrapper_sound(cfg, edited_wav, out):
    T, D = cfg["T"], cfg["D"]
    n = int(T * SR)
    mx = Mix(T)
    # intro: comment card, headline, the editing pill, the reveal
    mx.add(bubble(380, 760), 0.06, -24)
    mx.add(mallet(penta(0, 1), 0.6), 0.08, -28)
    mx.add(felt(penta(2, -1), 1.4), 0.42, -30)
    for i in range(4):
        mx.add(thock(70, 40, 0.3), 0.55 + i * 0.085, -31)
        mx.add(mallet(penta(i, 1), 0.45), 0.55 + i * 0.085, -29, -0.3 + 0.2 * i)
    for i in range(4):
        mx.add(crystal(penta(i + 1, 2), 0.05), 1.02 + i * 0.1, -33, 0.2)
    mx.add(click(0.8), 0.92, -28)
    for j in range(7):
        mx.add(crystal(penta(j % 5, 1 + j // 5), 0.04), 1.0 + j * 0.1, -36, -0.5 + 0.15 * j)
    for f in (penta(0, 2), penta(2, 2)):
        mx.add(mallet(f, 0.6), 1.72, -27)
    # the reveal: a tonal rise into a sub thock and a felt chord, while the stars warp
    mx.add(glide(penta(0, -1), penta(0, 0), 0.8), 1.15, -31)
    mx.add(thock(65, 36, 0.8), 1.93, -20)
    for f in (penta(0, -2), penta(3, -2), penta(2, -1), penta(4, -1)):
        mx.add(felt(f, 2.6), 1.94, -25)
    for j in range(9):
        mx.add(crystal(penta(j % 5, 2), 0.03), 1.98 + j * 0.035, -35, -0.6 + 0.15 * j)
    mx.add(click(1.2), 2.15, -27)
    mx.add(mallet(penta(1, 0), 0.5), 2.17, -30)
    # before/after slider
    a, b = I + WIPE[0], I + WIPE[1]
    mx.add(mallet(penta(3, 1), 0.6), a, -28)
    for k, f in enumerate((0.38, 0.78)):
        mx.add(crystal(penta(4 - k, 2), 0.05), a + 0.62 + (b - a - 1.24) * f, -31, -0.5 + k)
    mx.add(mallet(penta(0, 1), 0.6), b - 0.6, -29)
    # outro: the edited reel takes the centre, stars warp, wordmark lands
    e = I + D
    mx.add(glide(penta(0, -1), penta(2, 0), 0.7), e - 0.55, -31)
    mx.add(thock(70, 38, 0.8), e + 0.05, -21)
    for f in (penta(0, -2), penta(2, -1), penta(4, -1), penta(1, 0)):
        mx.add(felt(f, 2.8), e + 0.15, -23)
    for j in range(8):
        mx.add(mallet(penta(j % 5, 2), 0.6), e + 0.3 + j * 0.06, -32, -0.6 + 0.17 * j)
    # a soft glass-harmonica pad under the intro and the outro only
    pad_in = harmonica([penta(0, -1), penta(3, -1), penta(1, 0)], I + 0.8, att=0.6, rel=0.6)
    mx.add(pad_in, 0.0, -33)
    pad_out = harmonica([penta(0, -1), penta(2, -1), penta(4, -1)], O + 0.6, att=0.5, rel=1.0)
    mx.add(pad_out, e - 0.3, -32)
    sx = mx.x[:n]
    wet = fftconvolve(sx, room_ir(0.9), axes=0)[: len(sx)].astype(np.float32)
    sx = (sx + 0.22 * wet) * 1.45
    ed, _ = sf.read(edited_wav, dtype="float32", always_2d=True)
    mix = sx.copy()
    i0 = int(I * SR)
    m = min(len(ed), n - i0)
    mix[i0: i0 + m] += ed[:m] * 0.9
    fo = np.clip((T - 0.05 - np.arange(n) / SR) / 0.8, 0, 1)
    master((mix * fo[:, None]).astype(np.float32), out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workers", default="6")
    ap.add_argument("--skip-render", action="store_true")
    a = ap.parse_args()
    d = os.path.join(WS, "v5build")
    S = json.load(open(os.path.join(d, "story.json")))
    D, M = S["T"], S["moments"]
    fr = os.path.join(d, "frames_solo")
    wf = os.path.join(d, "wrapframes")
    if not a.skip_render:
        shutil.rmtree(wf, ignore_errors=True)
        os.makedirs(os.path.join(wf, "ed"))
        os.makedirs(os.path.join(wf, "raw"))
        run("ffmpeg", "-v", "error", "-y", "-i", os.path.join(fr, "%05d.jpg"), "-vf", "scale=720:1280:flags=lanczos",
            "-q:v", "2", os.path.join(wf, "ed", "%05d.jpg"))
        raw_frames = json.load(open(os.path.join(WS, "v2build", "man", "story.json")))["frames"]
        for f in range(S["N"]):
            ly = raw_frames[min(f, len(raw_frames) - 1)]
            dom = ly[1] if len(ly) > 1 and ly[1][1] >= 0.5 else ly[0]
            Image.open(os.path.join(WS, "v2build", "man", "src", f"{dom[0]:05d}.jpg")).resize((720, 1280), Image.LANCZOS).save(
                os.path.join(wf, "raw", f"{f + 1:05d}.jpg"), quality=93)
    G = S["els"]["mg"]
    ticks = sorted({round(M[k], 2) for k in ("MARINA", "PHONE", "NOED", "NOTL", "GIVE", "CLAUDE", "CUTS", "CAPS", "ZOOMS",
                                              "MUSIC", "COLOR", "ALL", "VE", "PLUGIN", "RAWV", "WATCH")} |
                   {round(x, 2) for x in G["sweeps"]} | {round(G["pin"]["t0"], 2), round(G["af"]["t0"], 2)})
    T = round(I + D + O, 3)
    cfg = {"html": "stage5.html", "I": I, "O": O, "D": D, "T": T, "wipe": WIPE, "ticks": ticks,
           "punches": [M["VE"] + 0.1, M["WATCH"]], "endHold": 0.2,
           "waves": [1.93, I + M["VE"] + 0.05, I + M["WATCH"] + 0.05, I + D + 0.05],
           "frames": os.path.relpath(wf, os.path.join(WS, "wrapper"))}
    cfgp = os.path.join(d, "wrap_cfg.json")
    json.dump(cfg, open(cfgp, "w"), indent=1)
    png = os.path.join(d, "wrappng")
    if not a.skip_render:
        shutil.rmtree(png, ignore_errors=True)
        run("node", os.path.join(WS, "wrapper", "render.js"), cfgp, png, a.workers)
    cw = os.path.join(d, "compare.wav")
    wrapper_sound(cfg, os.path.join(d, "edited_solo.wav"), cw)
    run("ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(png, "%05d.png"), "-i", cw,
        "-map", "0:v", "-map", "1:a", *X264, "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart",
        os.path.join(WS, "output", "man-v5-comparison.mp4"))
    print("done v5 comparison", T)


if __name__ == "__main__":
    main()
