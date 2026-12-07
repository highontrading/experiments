"""Showcase reels: the 10 edited reels of one person on a solid-black 3D slider, then a grid and the CTA.

usage: python3 studio/showcase/showcase.py <man|woman> <v|h> [--stills 1,5,9] [--workers 4]
  v = 1080x1920 (9:16), h = 1920x1080 (16:9)  ->  output/showcase/<job>-showcase-<9x16|16x9>.mp4
"""
import argparse
import json
import os
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image

WS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SC = os.path.join(WS, "studio", "showcase")
sys.path.insert(0, os.path.join(WS, "studio", "lib"))
import st_sound as SN  # noqa: E402

STYLES = {
    "man": [
        ("m01-authority", "Bold Authority", "Word-by-word captions · punch-in zooms · hard cuts", 5.55),
        ("m02-editorial", "Editorial Magazine", "Serif cover · pull quotes · page turns", 0.75),
        ("m03-swiss", "Swiss Grid", "Red & black modules · numbered sections · number wipes", 12.9),
        ("m04-documentary", "Cinematic Documentary", "Letterbox · chapter cards · GPS lower third", 0.8),
        ("m05-keynote", "Keynote Launch", "Gradient type · glass panels · product reveal", 18.2),
        ("m06-kinetic", "Kinetic Type", "Beat-synced word stacks · slat wipes", 12.9),
        ("m07-comic", "Comic Book", "Inked panels · speech bubbles · starbursts", 18.3),
        ("m08-notebook", "Hand-drawn Notebook", "Marker captions · sticky notes · doodles", 12.7),
        ("m09-luxury", "Gold Luxury", "Black glass · gold frame · serif italics", 13.0),
        ("m10-ios", "iPhone Story", "iMessage captions · share sheet · App Store", 8.9),
    ],
    "woman": [
        ("w01-clean", "Clean Girl Pastel", "Lowercase captions · pastel pills · bubbles", 13.9),
        ("w02-scrapbook", "Scrapbook", "Washi tape · polaroids · stop-motion", 19.25),
        ("w03-y2k", "Y2K Chrome", "Bubble letters · retro windows · sparkles", 5.2),
        ("w04-news", "Breaking News", "Live bug · ticker · lower thirds", 0.7),
        ("w05-film", "35mm Film", "Sprockets · date stamp · light leaks", 4.4),
        ("w06-vogue", "Vogue Cover", "Masthead · cover lines · flash pops", 18.9),
        ("w07-watercolor", "Watercolour", "Paint washes · script type · ink botanicals", 13.9),
        ("w08-terminal", "Terminal", "Typed commands · progress bars · CRT", 9.0),
        ("w09-quest", "Game Quest", "XP bar · inventory · level up", 13.9),
        ("w10-notion", "Notion Page", "Typed blocks · checklists · slash menu", 11.2),
    ],
}
MUSIC = {"man": "m06-kinetic", "woman": "w06-vogue"}
INTRO, DS, HOLD = 3.4, 3.15, 2.5
OUTRO = 5.4
T = round(INTRO + 9 * DS + HOLD + OUTRO, 3)


def run(*a):
    subprocess.run([str(x) for x in a], check=True)


def prep(job):
    fr = os.path.join(SC, "frames")
    for sid, *_ in STYLES[job]:
        d = os.path.join(fr, sid)
        if not os.path.isdir(d) or len(os.listdir(d)) < 800:
            shutil.rmtree(d, ignore_errors=True)
            os.makedirs(d)
            run("ffmpeg", "-v", "error", "-i", os.path.join(WS, "output", "styles", sid + ".mp4"), "-vf", "scale=648:1152:flags=lanczos",
                "-q:v", "3", os.path.join(d, "%05d.jpg"))
    rd = os.path.join(fr, "raw-" + job)
    if not os.path.isdir(rd) or len(os.listdir(rd)) < 150:
        shutil.rmtree(rd, ignore_errors=True)
        os.makedirs(rd)
        frames = json.load(open(os.path.join(WS, "v2build", job, "story.json")))["frames"]
        for f in range(150):
            ly = frames[f]
            dom = ly[1] if len(ly) > 1 and ly[1][1] >= 0.5 else ly[0]
            Image.open(os.path.join(WS, "v2build", job, "src", f"{dom[0]:05d}.jpg")).resize((648, 1152), Image.LANCZOS).save(
                os.path.join(rd, f"{f + 1:05d}.jpg"), quality=90)
    return {sid: len(os.listdir(os.path.join(fr, sid))) for sid, *_ in STYLES[job]}


def sound(job, out):
    n = int(T * SN.SR)
    mx = SN.Mix(T)
    syn, kit = SN.syn, SN.Kit("showcase", {})
    L = [INTRO + i * DS for i in range(10)]
    mx.add(syn.thock(70, 38, 0.7), 0.12, -10)
    mx.add(syn.mallet(syn.note(74)), 0.2, -20)
    mx.add(syn.mallet(syn.note(81)), 1.5, -19, 0.2)
    mx.add(syn.glide(250, 1100, 1.4), 1.95, -24)
    mx.add(syn.thock(90, 50, 0.5), L[0] - 0.02, -15)
    for i in range(9):
        mx.add(syn.glide(500, 900, 0.5), L[i] + HOLD - 0.05, -30, 0.3 if i % 2 else -0.3)
        mx.add(syn.click(0.8), L[i + 1] - 0.02, -21)
        mx.add(syn.mallet(syn.note([74, 76, 78, 81, 83][(i + 1) % 5] + 12)), L[i + 1], -27)
    g = L[9] + HOLD
    mx.add(syn.glide(300, 1000, 1.0), g, -24)
    mx.add(syn.thock(80, 42, 0.6), g + 1.0, -11)
    c = g + 2.0
    for k, m in enumerate([62, 66, 69, 74, 78]):
        mx.add(syn.felt(syn.note(m)), c + 0.05 * k, -19, -0.4 + 0.2 * k)
    sx = mx.x[:n]
    wet = np.asarray(SN.fftconvolve(sx, SN.room_ir(0.9), axes=0)[:n], np.float32)
    sx = sx + 0.18 * wet
    mu = SN._decode_st(SN.music_path(MUSIC[job], {}))[:n]
    bed = np.zeros((n, 2), np.float32)
    bed[: len(mu)] = mu
    t = np.arange(n) / SN.SR
    bed *= (10 ** (-12 / 20) * np.clip(t / 0.4, 0, 1) * np.clip((T - 0.15 - t) / 2.5, 0, 1))[:, None]
    mix = bed + sx
    SN.master(mix.astype(np.float32), out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("fmt")
    ap.add_argument("--stills", default="")
    ap.add_argument("--workers", default="4")
    a = ap.parse_args()
    counts = prep(a.job)
    W, H = (1080, 1920) if a.fmt == "v" else (1920, 1080)
    tag = "9x16" if a.fmt == "v" else "16x9"
    b = os.path.join(SC, "build", f"{a.job}-{tag}")
    os.makedirs(b, exist_ok=True)
    cfg = {"W": W, "H": H, "T": T, "N": int(round(T * 30)), "job": a.job, "intro": INTRO, "ds": DS, "hold": HOLD,
           "items": [{"id": s, "name": n, "tags": g, "s": st, "n": counts[s]} for s, n, g, st in STYLES[a.job]]}
    cp = os.path.join(b, "cfg.json")
    json.dump(cfg, open(cp, "w"))
    page = os.path.join(SC, "showcase.html")
    if a.stills:
        st = os.path.join(b, "stills")
        shutil.rmtree(st, ignore_errors=True)
        run("node", os.path.join(WS, "studio", "lib", "render.js"), page, cp, st, a.workers, a.stills)
        files = sorted(os.listdir(st))
        cols = 6 if a.fmt == "v" else 4
        rows = (len(files) + cols - 1) // cols
        run("ffmpeg", "-v", "error", "-y", "-pattern_type", "glob", "-i", os.path.join(st, "*.png"), "-vf",
            f"scale={360 if a.fmt == 'v' else 480}:-1,tile={cols}x{rows}", "-frames:v", "1", os.path.join(b, "sheet.jpg"))
        print("sheet:", os.path.join(b, "sheet.jpg"))
        return
    fr = os.path.join(b, "frames")
    shutil.rmtree(fr, ignore_errors=True)
    run("node", os.path.join(WS, "studio", "lib", "render.js"), page, cp, fr, a.workers)
    wav = os.path.join(b, "sound.wav")
    sound(a.job, wav)
    out = os.path.join(WS, "output", "showcase", f"{a.job}-showcase-{tag}.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    run("ffmpeg", "-v", "error", "-y", "-framerate", 30, "-i", os.path.join(fr, "%05d.jpg"), "-i", wav, "-map", "0:v", "-map", "1:a",
        "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
        "-color_trc", "bt709", "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", out)
    shutil.rmtree(fr, ignore_errors=True)
    print("done:", out)


if __name__ == "__main__":
    main()
