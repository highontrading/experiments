"""Master the rendered bundle: every clip to -14 LUFS with a true-peak limiter, then the combined reel
(audio decoded and joined once, so there are no clicks at the joins) and an overview poster.

usage: python3 tools/finish.py [bundle.json] [out/clips]
Run after `node tools/render.js bundle.json out/clips --each`.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

BUNDLE = sys.argv[1] if len(sys.argv) > 1 else "bundle.json"
CLIPS = sys.argv[2] if len(sys.argv) > 2 else os.path.join("out", "clips")
LIMIT = 0.72          # limiter ceiling (linear, ~ -2.9 dBFS): leaves room for AAC's intersample overshoot


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def loudness(f):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    i = float(re.findall(r"^\s+I:\s+(-?[\d.]+) LUFS", err, re.M)[-1])
    p = float(re.findall(r"^\s+Peak:\s+(-?[\d.]+) dBFS", err, re.M)[-1])
    return i, p


def main():
    with open(BUNDLE, encoding="utf-8") as fh:
        b = json.load(fh)
    files = [os.path.join(CLIPS, (it.get("file") or it["effect"]) + ".mp4") for it in b["items"]]
    tmp = tempfile.mkdtemp(prefix="mfx-finish-")
    for f in files:
        i, _ = loudness(f)
        o = os.path.join(tmp, os.path.basename(f))
        ff("-i", f, "-map", "0:v", "-map", "0:a", "-c:v", "copy",
           "-af", f"volume={-14 - i:.2f}dB,alimiter=limit={LIMIT}:level=false:attack=1:release=50",
           "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", o)
        shutil.move(o, f)
        print(f"  {os.path.basename(f):24s} I {loudness(f)[0]:6.1f} LUFS  peak {loudness(f)[1]:5.1f} dBTP")
    # combined reel: video stream-copied, audio decoded + joined once + limited
    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as fh:
        fh.write("\n".join(f"file '{os.path.abspath(f)}'" for f in files))
    ff("-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", os.path.join(tmp, "v.mp4"))
    ins = [x for f in files for x in ("-i", f)]
    fc = "".join(f"[{i}:a]" for i in range(len(files))) + f"concat=n={len(files)}:v=0:a=1[a];[a]alimiter=limit={LIMIT}:level=false[b]"
    ff(*ins, "-filter_complex", fc, "-map", "[b]", "-c:a", "aac", "-b:a", "256k", os.path.join(tmp, "a.m4a"))
    allf = os.path.join(CLIPS, "_all.mp4")
    ff("-i", os.path.join(tmp, "v.mp4"), "-i", os.path.join(tmp, "a.m4a"), "-map", "0:v", "-map", "1:a", "-c", "copy",
       "-shortest", "-movflags", "+faststart", allf)
    i, p = loudness(allf)
    print(f"  {'_all.mp4':24s} I {i:6.1f} LUFS  peak {p:5.1f} dBTP")
    # overview poster: one frame from each piece's held, finished state
    t, sel = 0.0, []
    for it in b["items"]:
        sel.append(int((t + it["dur"] * 0.68) * 30))
        t += it["dur"]
    cols = 6
    ff("-i", allf, "-vf", "select='" + "+".join(f"eq(n,{n})" for n in sel) + f"',scale=360:640,tile={cols}x{-(-len(sel) // cols)}:padding=6:color=0x1A1A1A",
       "-vsync", "0", "-frames:v", "1", os.path.join(os.path.dirname(CLIPS.rstrip("/")) or ".", "overview.jpg"))
    shutil.rmtree(tmp, ignore_errors=True)
    print("done")


if __name__ == "__main__":
    main()
