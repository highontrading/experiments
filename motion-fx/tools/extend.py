"""Extend a matted clip to any length without generating new footage: frames play forward, then backward, then
forward again (a seamless ping-pong, no jump at the turns), with the cut-outs and head track following.

usage: python3 tools/extend.py footage/<name> <seconds>      -> footage/<name>_x/{src,mask,cut,track.json}
Files are symlinks to the original frames, so it costs no disk.
"""
import json
import os
import sys


def main():
    src, sec = sys.argv[1].rstrip("/"), float(sys.argv[2])
    out = src + "_x"
    tr = json.load(open(os.path.join(src, "track.json")))["frames"]
    n, N = len(tr), int(round(sec * 30))
    period = 2 * (n - 1)
    idx = [(i % period) if (i % period) < n else period - (i % period) for i in range(N)]
    for d, ext in (("src", ".jpg"), ("mask", ".png"), ("cut", ".webp")):
        os.makedirs(os.path.join(out, d), exist_ok=True)
        for i, j in enumerate(idx):
            dst = os.path.join(out, d, f"{i + 1:05d}{ext}")
            if os.path.lexists(dst):
                os.remove(dst)
            os.symlink(os.path.abspath(os.path.join(src, d, f"{j + 1:05d}{ext}")), dst)
    json.dump({"fps": 30, "frames": [tr[j] for j in idx]}, open(os.path.join(out, "track.json"), "w"))
    print(f"{N} frames ({sec:.1f}s) from {n} -> {out}")


if __name__ == "__main__":
    main()
