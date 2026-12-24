#!/usr/bin/env python3
"""Pictures the sets need before anything else is rendered: views through doors and windows, and the photograph of 1998.

    xvfb-run -a python3 backdrops.py            # writes baked/out-*.jpg, baked/lake-00..10.jpg, baked/lake-dusk.jpg, baked/photo.jpg
"""
import os
import subprocess
import sys

from PIL import Image, ImageEnhance, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
BAKED, TMP = os.path.join(HERE, "baked"), os.path.join(HERE, "build", "backdrops")


def render(part, names, width, samples):
    want = [i for i, n in enumerate(names) if not os.path.exists(os.path.join(BAKED, n))]
    if not want:
        return
    out = os.path.join(TMP, part)
    subprocess.run(["node", "render.mjs", "--page", "play.html", "--query", "file=" + part, "--out", out, "--width", str(width), "--samples", str(samples),
                    "--frames", ",".join(str(12 + 24 * i) for i in want)], cwd=HERE, check=True)
    for i in want:
        os.replace(os.path.join(out, f"{12 + 24 * i:04d}.jpg"), os.path.join(BAKED, names[i]))


def age(path):
    """Twenty-six years on a wall: faded, yellow, a little soft."""
    im = Image.open(path).convert("RGB")
    w, h = im.size
    im = im.crop((int(w * .10), int(h * .16), int(w * .97), int(h * .16) + int(w * .87 * 1.318))).resize((880, 1160), Image.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(1.75)
    im = ImageEnhance.Color(im).enhance(.62)
    im = Image.blend(im, Image.new("RGB", im.size, (196, 160, 104)), .20).filter(ImageFilter.GaussianBlur(.8))
    im.save(path, quality=93)


if __name__ == "__main__":
    os.makedirs(BAKED, exist_ok=True)
    new = not os.path.exists(os.path.join(BAKED, "photo.jpg"))
    render("bg", [f"out-{n}.jpg" for n in ("dawn", "grey", "day", "dusk", "night")], 720, 8)
    render("photo", ["photo.jpg"], 1080, 16)
    if new:
        age(os.path.join(BAKED, "photo.jpg"))
    render("lakeview", [f"lake-{n:02d}.jpg" for n in range(11)] + ["lake-dusk.jpg", "lake-dawn.jpg", "lake-storm.jpg"], 864, 12)
    sys.exit(0)
