"""Render one caption-free key still from a past show, for the Show 11 climb cards.
usage: EPISODE_DIR=episodes/show05 python3 tools/past_still.py s05_giant 0.62 assets/past/show05.jpg"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from PIL import Image
import render as R

name, frac, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
s = next(s for s in R.SHOTS if s["name"] == name)
t = s["start"] + (s["end"] - s["start"]) * frac
fi = int(t * R.TL.FPS)
docs, info = R.compose(fi / R.TL.FPS)
img = R.cine.frame(docs["planes"], docs["fg"], docs["fx"], docs["cam"], docs["look"], ref=docs["ref"], t=fi / R.TL.FPS, seed=fi)
img = R.finish_cine(img, info, fi)
im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
w, h = im.size                      # 1080x1920 -> centre crop to the 520x680 card ratio, then shrink
ch = int(w * 680 / 520)
top = max(0, min(h - ch, int(h * 0.42 - ch / 2)))
im.crop((0, top, w, top + ch)).resize((416, 544), Image.LANCZOS).save(out, quality=82)
print(out, f"{t:.2f}s")
