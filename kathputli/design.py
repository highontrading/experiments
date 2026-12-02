"""Design-sheet stills: compose SVG pages from the cast/sets and finish them like film frames.
    EPISODE_DIR=episodes/show01 python3 design.py cast|puppets|sets  -> out/design_<name>.jpg"""
import sys, os
import numpy as np
from PIL import Image
os.environ.setdefault("EPISODE_DIR", "episodes/show01")
import render as R
from svgout import doc
from shotkit import *


def still(svg, name, bg=None, w=1080, h=1920):
    img = R.layered(dict(bg=doc(bg) if bg else None, fg=doc(svg, bg=None if bg else PAPER), fx=None))
    img = R.finish(img, dict(blur=0, kind=None, fx=None, shot=0, lt=0, z=1, dip=0, t=-1, faces=[]), 1)
    os.makedirs("out", exist_ok=True)
    p = f"out/design_{name}.jpg"
    Image.fromarray((img * 255).astype(np.uint8)).save(p, quality=90)
    print("->", p)


def label(t, x, y, size=40, col=INK):
    return P.text(t, x, y, size, col, family="Liberation Serif", weight=700, spacing=2)


if __name__ == "__main__":
    import designs
    for n in sys.argv[1:]:
        getattr(designs, n)(still, label)
