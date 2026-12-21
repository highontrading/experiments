"""Score the in-scene edits: lay the music bed under each edit's designed SFX, then build the 2x2 montage.

  out/edits/<name>.mp4   rendered edits (node tools/render.js edits/<name>.json out/edits/<name>.mp4): SFX only
  -> out/edits/<name>.mp4         re-mixed in place: SFX on top of a 10 s slice of the bed, -14 LUFS
  -> out/edits/montage_2x2.mp4    all four edits at once in a 2x2 grid (like the reference), bed + quieter SFX

usage: python3 tools/score.py footage/music/bed.mp3 white navy crimson grey [--montage montage_2x2.mp4] [--bed-db -9]
The bed is generated once (ElevenLabs music, 120 BPM, 20 s); its slices alternate 0-10 s / 10-20 s.
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile

LIMIT = 0.72


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def lufs(f):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"^\s+I:\s+(-?[\d.]+) LUFS", err, re.M)[-1]), float(re.findall(r"^\s+Peak:\s+(-?[\d.]+) dBFS", err, re.M)[-1])


def master(src_audio_filter, inputs, out_video, out, tmp):
    """mix with filter -> measure -> gain to -14 LUFS + limiter -> mux onto out_video's picture."""
    raw = os.path.join(tmp, "raw.wav")
    ff(*inputs, "-filter_complex", src_audio_filter, "-map", "[m]", "-ar", "48000", raw)
    i, _ = lufs(raw)
    ff("-i", out_video, "-i", raw, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
       "-af", f"volume={-14 - i:.2f}dB,alimiter=limit={LIMIT}:level=false:attack=1:release=60",
       "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", out)


def main():
    args = sys.argv[1:]
    mname, bdb = "montage_2x2.mp4", -9.0
    if "--montage" in args: i = args.index("--montage"); mname = args[i + 1]; del args[i:i + 2]
    if "--bed-db" in args: i = args.index("--bed-db"); bdb = float(args[i + 1]); del args[i:i + 2]
    bed, names = args[0], args[1:]
    d = os.path.join("out", "edits")
    tmp = tempfile.mkdtemp(prefix="mfx-score-")
    # keep the SFX-only renders so the score can be redone
    for n in names:
        sfx = os.path.join(d, f".{n}_sfx.mp4")
        if not os.path.exists(sfx):
            shutil.copy(os.path.join(d, n + ".mp4"), sfx)
    for k, n in enumerate(names):
        sfx = os.path.join(d, f".{n}_sfx.mp4")
        off = 10.0 * (k % 2)
        fc = (f"[1:a]atrim={off}:{off + 10},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st=9.4:d=0.6,volume={bdb}dB[b];"
              f"[0:a]volume=0dB[s];[s][b]amix=inputs=2:normalize=0[m]")
        out = os.path.join(d, n + ".mp4")
        master(fc, ["-i", sfx, "-i", bed], sfx, out, tmp)
        print(f"  {n:8s} I {lufs(out)[0]:6.1f} LUFS  peak {lufs(out)[1]:5.1f}")
    # montage: 2x2 at 540x960 per tile, bed continuous, each edit's SFX tucked under it
    ins = []
    for n in names[:4]:
        ins += ["-i", os.path.join(d, f".{n}_sfx.mp4")]
    vfc = "".join(f"[{i}:v]scale=540:960,setsar=1[v{i}];" for i in range(4)) + "[v0][v1]hstack=2[top];[v2][v3]hstack=2[bot];[top][bot]vstack=2[v]"
    vid = os.path.join(tmp, "grid.mp4")
    ff(*ins, "-filter_complex", vfc, "-map", "[v]", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-r", "30", "-t", "10", vid)
    afc = ("".join(f"[{i}:a]volume=-8dB[s{i}];" for i in range(4)) +
           "[4:a]atrim=0:10,asetpts=PTS-STARTPTS,afade=t=out:st=9.3:d=0.7,volume=-6dB[b];[s0][s1][s2][s3][b]amix=inputs=5:normalize=0[m]")
    out = os.path.join(d, mname)
    master(afc, ins + ["-i", bed], vid, out, tmp)
    print(f"  montage  I {lufs(out)[0]:6.1f} LUFS  peak {lufs(out)[1]:5.1f}")
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
