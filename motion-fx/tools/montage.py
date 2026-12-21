"""Build a 2x2 montage (like the reference reel) from four rendered tiles, with a music bed under their UI sounds.

usage: python3 tools/montage.py out/montage.mp4 bed.mp3 tile1.mp4 tile2.mp4 tile3.mp4 tile4.mp4 [--t 25] [--sfx-db -7] [--bed-db -5]
Tiles are 1080x1920 renders (node tools/render.js edits/<tile>.json out/tiles/<tile>.mp4); each becomes a 540x960 quarter.
Audio: the bed (faded at the tail) + each tile's own cues tucked under it, mastered to -14 LUFS with a true-peak limiter.
"""
import os
import re
import subprocess
import sys
import tempfile

LIMIT = 0.72


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def lufs(f):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"^\s+I:\s+(-?[\d.]+) LUFS", err, re.M)[-1]), float(re.findall(r"^\s+Peak:\s+(-?[\d.]+) dBFS", err, re.M)[-1])


def opt(args, k, d):
    if k in args:
        i = args.index(k); v = args[i + 1]; del args[i:i + 2]; return float(v)
    return d


def main():
    args = sys.argv[1:]
    T, sdb, bdb = opt(args, "--t", 25.0), opt(args, "--sfx-db", -7.0), opt(args, "--bed-db", -5.0)
    out, bed, tiles = args[0], args[1], args[2:6]
    tmp = tempfile.mkdtemp(prefix="mfx-mont-")
    ins = [x for f in tiles for x in ("-i", f)]
    vfc = "".join(f"[{i}:v]scale=540:960,setsar=1[v{i}];" for i in range(4)) + "[v0][v1]hstack=2[top];[v2][v3]hstack=2[bot];[top][bot]vstack=2[v]"
    vid = os.path.join(tmp, "grid.mp4")
    ff(*ins, "-filter_complex", vfc, "-map", "[v]", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-r", "30", "-t", str(T), vid)
    afc = ("".join(f"[{i}:a]volume={sdb}dB[s{i}];" for i in range(4)) +
           f"[4:a]atrim=0:{T},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st={T - 1.2}:d=1.2,volume={bdb}dB[b];"
           "[s0][s1][s2][s3][b]amix=inputs=5:normalize=0[m]")
    raw = os.path.join(tmp, "mix.wav")
    ff(*ins, "-i", bed, "-filter_complex", afc, "-map", "[m]", "-ar", "48000", "-t", str(T), raw)
    i, _ = lufs(raw)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    ff("-i", vid, "-i", raw, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
       "-af", f"volume={-14 - i:.2f}dB,alimiter=limit={LIMIT}:level=false:attack=1:release=60",
       "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", out)
    i, p = lufs(out)
    print(f"{out}: {T:.1f}s  I {i:.1f} LUFS  peak {p:.1f} dBTP")


if __name__ == "__main__":
    main()
