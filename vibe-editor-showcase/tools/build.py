"""Builds the final deliverables for one reel.

  output/<job>-edited-reel.mp4   the edited reel with the premium sound design
  output/<job>-comparison.mp4    the pure-black before/after showcase

usage: python3 tools/build.py <man|woman> [--stills t1,t2,...] [--workers 3]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(WS, "tools"))
import plan as P  # noqa: E402

I, O = 1.8, 2.2
WIPE = {"man": [10.9, 14.3], "woman": [11.6, 14.9]}


def run(*a, **k):
    subprocess.run(list(a), check=True, **k)


def dur(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "format=duration",
                        "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def frames(job, b):
    fd = os.path.join(b, "frames")
    if os.path.isdir(os.path.join(fd, "ed")) and os.path.isdir(os.path.join(fd, "raw")):
        return
    os.makedirs(os.path.join(fd, "ed"), exist_ok=True)
    os.makedirs(os.path.join(fd, "raw"), exist_ok=True)
    run("ffmpeg", "-v", "error", "-y", "-i", os.path.join(WS, "output", f"{job}-edited.mp4"),
        "-vf", "scale=720:1280:flags=lanczos", "-q:v", "2", os.path.join(fd, "ed", "%05d.jpg"))
    # the raw footage, cut to the same timeline (no effects, no grade) so both cards stay in sync
    segs, _ = P.seg_bounds(job)
    sys.path.insert(0, "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/scripts")
    from vibe_engine.core import build_segments
    jd = os.path.join(WS, ".vibe/jobs", job)
    words = json.load(open(os.path.join(jd, "words.json")))
    jj = json.load(open(os.path.join(jd, "job.json")))
    e = json.load(open(os.path.join(jd, "edit.json")))
    src = build_segments(words, jj["probe"]["duration"], e["cuts"])
    parts = "".join(f"[0:v]trim={a:.4f}:{bb:.4f},setpts=PTS-STARTPTS[v{i}];" for i, (a, bb) in enumerate(src))
    fc = parts + "".join(f"[v{i}]" for i in range(len(src))) + f"concat=n={len(src)}:v=1:a=0,fps=30,scale=720:1280:flags=lanczos[o]"
    run("ffmpeg", "-v", "error", "-y", "-i", os.path.join(WS, "inbox", f"{job}-raw.mp4"), "-filter_complex", fc,
        "-map", "[o]", "-q:v", "2", os.path.join(fd, "raw", "%05d.jpg"))


def cfg_for(job, b, D):
    plan = getattr(P, job)()
    ticks = sorted({round(float(ev["at"]), 2) for ev in plan["events"]
                    if ev.get("tag") not in ("sky", "lead") and not (ev["type"] == "zoom" and ev.get("style") == "push")
                    and 0 <= float(ev["at"]) <= D})
    punches = [float(ev["at"]) for ev in plan["events"] if ev.get("tag") == "word" and ev["word"] in ("vibe editor", "claude")]
    return {"I": I, "O": O, "D": D, "T": round(I + D + O, 3), "wipe": WIPE[job], "ticks": ticks, "punches": punches,
            "endHold": 0.2, "frames": os.path.relpath(os.path.join(b, "frames"), os.path.join(WS, "wrapper"))}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("--stills", default="")
    ap.add_argument("--workers", default="3")
    a = ap.parse_args()
    job = a.job
    b = os.path.join(WS, "build", job)
    os.makedirs(b, exist_ok=True)
    D = dur(os.path.join(WS, "output", f"{job}-edited.mp4"))
    frames(job, b)
    cfg = cfg_for(job, b, D)
    cfgp = os.path.join(b, "cfg.json")
    json.dump(cfg, open(cfgp, "w"), indent=1)
    if a.stills:
        sd = os.path.join(b, "stills")
        shutil.rmtree(sd, ignore_errors=True)
        run("node", os.path.join(WS, "wrapper", "render.js"), cfgp, sd, "2", a.stills)
        return
    png = os.path.join(b, "png")
    shutil.rmtree(png, ignore_errors=True)
    run("node", os.path.join(WS, "wrapper", "render.js"), cfgp, png, a.workers)
    # sound
    ew, cw = os.path.join(b, "edited.wav"), os.path.join(b, "compare.wav")
    run("python3", os.path.join(WS, "tools", "sound.py"), job, "edited", ew)
    run("python3", os.path.join(WS, "tools", "sound.py"), job, "compare", cw, "--I", str(I), "--O", str(O),
        "--wipe", ",".join(map(str, WIPE[job])))
    out = os.path.join(WS, "output")
    run("ffmpeg", "-v", "error", "-y", "-i", os.path.join(out, f"{job}-edited.mp4"), "-i", ew, "-map", "0:v", "-map", "1:a",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", os.path.join(out, f"{job}-edited-reel.mp4"))
    run("ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(png, "%05d.png"), "-i", cw,
        "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-tune", "film",
        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", os.path.join(out, f"{job}-comparison.mp4"))
    print("done", job)


if __name__ == "__main__":
    main()
