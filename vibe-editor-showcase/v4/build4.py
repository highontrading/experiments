"""v4 build (man): renders the split-flap "departures" edit, mixes it, and wraps it in the black comparison stage.

  output/man-edited-reel.mp4   the v4 edit on its own
  output/man-comparison.mp4    the pure-black before/after showcase of it

usage: python3 v4/build4.py [--workers 6] [--skip-render]
       (after v2/prep.py man, v4/story4.py, v4/assets4.py)
"""
import argparse
import json
import os
import shutil
import subprocess

from PIL import Image

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I, O = 1.8, 2.2
WIPE = [13.2, 16.6]
X264 = ["-c:v", "libx264", "-preset", "slow", "-crf", "15", "-tune", "film", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]


def run(*a):
    subprocess.run(list(a), check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workers", default="6")
    ap.add_argument("--skip-render", action="store_true")
    a = ap.parse_args()
    d = os.path.join(WS, "v4build")
    out = os.path.join(WS, "output")
    run("python3", os.path.join(WS, "v4", "story4.py"))
    S = json.load(open(os.path.join(d, "story.json")))
    D = S["T"]
    fr = os.path.join(d, "frames")
    if not a.skip_render:
        shutil.rmtree(fr, ignore_errors=True)
        run("node", os.path.join(WS, "v4", "render4.js"), os.path.join(d, "story.json"), fr, a.workers)
    ew = os.path.join(d, "edited.wav")
    run("python3", os.path.join(WS, "v4", "sound4.py"), ew)
    run("ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(fr, "%05d.jpg"), "-i", ew,
        "-map", "0:v", "-map", "1:a", *X264, "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart",
        os.path.join(out, "man-edited-reel.mp4"))
    # comparison: edited = the v4 reel; raw = the same takes untouched (v2's plain timeline, no rewind)
    raw_frames = json.load(open(os.path.join(WS, "v2build", "man", "story.json")))["frames"]
    wf = os.path.join(d, "wrapframes")
    shutil.rmtree(wf, ignore_errors=True)
    os.makedirs(os.path.join(wf, "ed"))
    os.makedirs(os.path.join(wf, "raw"))
    run("ffmpeg", "-v", "error", "-y", "-i", os.path.join(fr, "%05d.jpg"), "-vf", "scale=720:1280:flags=lanczos",
        "-q:v", "2", os.path.join(wf, "ed", "%05d.jpg"))
    for f in range(S["N"]):
        ly = raw_frames[min(f, len(raw_frames) - 1)]
        dom = ly[1] if len(ly) > 1 and ly[1][1] >= 0.5 else ly[0]
        Image.open(os.path.join(WS, "v2build", "man", "src", f"{dom[0]:05d}.jpg")).resize((720, 1280), Image.LANCZOS).save(
            os.path.join(wf, "raw", f"{f + 1:05d}.jpg"), quality=93)
    M = S["moments"]
    ticks = sorted({round(M[k], 2) for k in ("MARINA", "PHONE", "NOED", "NOTL", "GIVE", "CLAUDE", "TELL", "CUTS", "CAPS",
                                              "ZOOMS", "MUSIC", "COLOR", "ALL", "VE", "RAWV", "WATCH", "C1", "C2", "C3")})
    cfg = {"I": I, "O": O, "D": D, "T": round(I + D + O, 3), "wipe": WIPE, "ticks": ticks,
           "punches": [M["VE"] + 0.1, M["WATCH"]], "endHold": 0.2,
           "frames": os.path.relpath(wf, os.path.join(WS, "wrapper"))}
    cfgp = os.path.join(d, "wrap_cfg.json")
    json.dump(cfg, open(cfgp, "w"), indent=1)
    png = os.path.join(d, "wrappng")
    shutil.rmtree(png, ignore_errors=True)
    run("node", os.path.join(WS, "wrapper", "render.js"), cfgp, png, a.workers)
    cw = os.path.join(d, "compare.wav")
    run("python3", os.path.join(WS, "v4", "sound4.py"), cw, "--off", str(I), "--total", str(I + D + O),
        "--wrapper", f"{I},{O},{WIPE[0]},{WIPE[1]}")
    run("ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(png, "%05d.png"), "-i", cw,
        "-map", "0:v", "-map", "1:a", *X264, "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart",
        os.path.join(out, "man-comparison.mp4"))
    print("done v4 man")


if __name__ == "__main__":
    main()
