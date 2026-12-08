"""Test an effect's params inside its reel page (uses the existing build/<reel>/page.html).

  python3 engine/paramtest.py ref  <effect-id>                  render the effect's window (every 3rd frame) -> build/ptest/<id>/ref/
  python3 engine/paramtest.py cmp  <effect-id>                  render again with the CURRENT code and default params, compare to ref
                                                                (prints max/mean pixel diff per frame; all 0.0 = identical)
  python3 engine/paramtest.py try  <effect-id> '<json params>'  render with these params -> build/ptest/<id>/try_sheet.jpg
  options: --step N (default 3)

Effect code reads its params as `this.params` inside setup() (and frame()); per-use values are merged over the
defaults by the runtime (item.params), exactly as Vibe Editor will do it.
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys

import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "engine"))
from build import sheet  # noqa: E402


def find(eid):
    for d in sorted(glob.glob(os.path.join(ROOT, "build", "r[0-9][0-9]"))):
        tl = os.path.join(d, "timeline.json")
        if os.path.exists(tl):
            for i, it in enumerate(json.load(open(tl))):
                if it["id"] == eid:
                    return os.path.basename(d), i, it
    raise SystemExit(f"{eid} not found in any build/rNN/timeline.json")


def page(reel, idx, params, out):
    html = open(os.path.join(ROOT, "build", reel, "page.html")).read()
    m = re.search(r"<script>window.CFG = (.*?);</script>", html, re.S)
    cfg = json.loads(m.group(1))
    if params is not None:
        cfg["reel"]["items"][idx]["params"] = params
    html = html[:m.start(1)] + json.dumps(cfg) + html[m.end(1):]
    open(out, "w").write(html)
    return os.path.relpath(out, ROOT)


def render(pg, out, frames):
    shutil.rmtree(out, ignore_errors=True)
    r = subprocess.run(["node", os.path.join(ROOT, "engine", "render.js"), pg, out, ",".join(map(str, frames)), "2", "93"],
                       capture_output=True, text=True, cwd=ROOT)
    print(r.stdout.strip()[-1500:], r.stderr.strip()[-1500:])
    return sorted(glob.glob(os.path.join(out, "*.jpg")))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["ref", "cmp", "try"])
    ap.add_argument("effect")
    ap.add_argument("params", nargs="?")
    ap.add_argument("--step", type=int, default=3)
    a = ap.parse_args()
    reel, idx, it = find(a.effect)
    d = os.path.join(ROOT, "build", "ptest", a.effect)
    os.makedirs(d, exist_ok=True)
    f0, f1 = max(0, int((it["t0"] - 0.1) * 30)), min(449, int((it["t1"] + 0.1) * 30))
    frames = list(range(f0, f1 + 1, a.step))
    if a.mode == "ref":
        files = render(page(reel, idx, None, os.path.join(d, "page_ref.html")), os.path.join(d, "ref"), frames)
        print(f"ref: {len(files)} frames of {a.effect} ({reel} {it['t0']}-{it['t1']} s)")
    elif a.mode == "cmp":
        files = render(page(reel, idx, None, os.path.join(d, "page_cmp.html")), os.path.join(d, "cmp"), frames)
        worst = 0.0
        for f in files:
            r = os.path.join(d, "ref", os.path.basename(f))
            x, y = cv2.imread(f).astype(np.int16), cv2.imread(r).astype(np.int16)
            df = np.abs(x - y)
            worst = max(worst, float(df.mean()))
            print(f"  {os.path.basename(f)} mean {df.mean():.3f} max {df.max()}")
        print("IDENTICAL" if worst == 0 else f"DIFFERENT (worst mean diff {worst:.3f})")
    else:
        params = json.loads(a.params or "{}")
        files = render(page(reel, idx, params, os.path.join(d, "page_try.html")), os.path.join(d, "try"), frames)
        out = os.path.join(d, "try_sheet.jpg")
        sheet(files, out, cols=min(6, len(files)), w=300)
        print("sheet:", out)


if __name__ == "__main__":
    main()
