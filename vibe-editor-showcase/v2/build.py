"""v2 build: renders the glass edit, mixes the sound, and wraps it in the black comparison stage.

  output/<job>-edited-reel.mp4   the edited reel (glass captions + motion graphics, natural colour)
  output/<job>-comparison.mp4    the pure-black before/after showcase

usage: python3 v2/build.py <man|woman> [--workers 4] [--skip-render]
"""
import argparse
import json
import os
import shutil
import subprocess

from PIL import Image

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I, O = 1.8, 2.2
WIPE = {"man": [13.2, 16.6], "woman": [14.1, 17.2]}
X264 = ["-c:v", "libx264", "-preset", "slow", "-crf", "15", "-tune", "film", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]


def run(*a):
    subprocess.run(list(a), check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("--workers", default="4")
    ap.add_argument("--skip-render", action="store_true")
    a = ap.parse_args()
    job = a.job
    d = os.path.join(WS, "v2build", job)
    out = os.path.join(WS, "output")
    run("python3", os.path.join(WS, "v2", "story.py"), job)
    story = json.load(open(os.path.join(d, "story.json")))
    D = story["T"]
    fr = os.path.join(d, "frames")
    if not a.skip_render:
        shutil.rmtree(fr, ignore_errors=True)
        run("node", os.path.join(WS, "v2", "render.js"), os.path.join(d, "story.json"), fr, a.workers)
    # edited reel
    ew = os.path.join(d, "edited.wav")
    run("python3", os.path.join(WS, "v2", "sound.py"), job, "edited", ew)
    run("ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(fr, "%05d.jpg"), "-i", ew,
        "-map", "0:v", "-map", "1:a", *X264, "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart",
        os.path.join(out, f"{job}-edited-reel.mp4"))
    # comparison: card frames (edited = the new reel, raw = the same takes, hard-cut, untouched)
    wf = os.path.join(d, "wrapframes")
    shutil.rmtree(wf, ignore_errors=True)
    os.makedirs(os.path.join(wf, "ed"))
    os.makedirs(os.path.join(wf, "raw"))
    run("ffmpeg", "-v", "error", "-y", "-i", os.path.join(fr, "%05d.jpg"), "-vf", "scale=720:1280:flags=lanczos",
        "-q:v", "2", os.path.join(wf, "ed", "%05d.jpg"))
    for f, ly in enumerate(story["frames"]):
        dom = ly[1] if len(ly) > 1 and ly[1][1] >= 0.5 else ly[0]
        Image.open(os.path.join(d, "src", f"{dom[0]:05d}.jpg")).resize((720, 1280), Image.LANCZOS).save(
            os.path.join(wf, "raw", f"{f + 1:05d}.jpg"), quality=93)
    ticks = sorted({round(e["t0"], 2) for e in story["elements"] if 0 <= e["t0"] <= D} |
                   {round(w["t"], 2) for c in story["captions"] for w in c["words"] if w["glass"]} |
                   set(story["cuts"]))
    punches = [e["t0"] + 0.1 for e in story["elements"] if e["type"] == "hero"]
    cfg = {"I": I, "O": O, "D": D, "T": round(I + D + O, 3), "wipe": WIPE[job], "ticks": ticks, "punches": punches,
           "endHold": 0.2, "frames": os.path.relpath(wf, os.path.join(WS, "wrapper"))}
    cfgp = os.path.join(d, "wrap_cfg.json")
    json.dump(cfg, open(cfgp, "w"), indent=1)
    png = os.path.join(d, "wrappng")
    shutil.rmtree(png, ignore_errors=True)
    run("node", os.path.join(WS, "wrapper", "render.js"), cfgp, png, a.workers)
    cw = os.path.join(d, "compare.wav")
    run("python3", os.path.join(WS, "v2", "sound.py"), job, "compare", cw, "--I", str(I), "--O", str(O),
        "--wipe", ",".join(map(str, WIPE[job])))
    run("ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(png, "%05d.png"), "-i", cw,
        "-map", "0:v", "-map", "1:a", *X264, "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart",
        os.path.join(out, f"{job}-comparison.mp4"))
    print("done", job)


if __name__ == "__main__":
    main()
