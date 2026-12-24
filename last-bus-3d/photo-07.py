#!/usr/bin/env python3
"""The photograph of Part 7, with both anklets in the picture: renders src/parts/07-photo.js and ages it to src/parts/07-photo.jpg (the shape of the frame in house ten).

    xvfb-run -a python3 photo-07.py [samples]
"""
import os
import subprocess
import sys

from PIL import Image, ImageEnhance, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(HERE, "build", "photo-07")
subprocess.run(["node", "render.mjs", "--page", "play.html", "--query", "file=07-photo", "--out", out, "--width", "1080", "--samples", sys.argv[1] if len(sys.argv) > 1 else "16", "--frames", "12", "--force"], cwd=HERE, check=True)
im = Image.open(os.path.join(out, "0012.jpg")).convert("RGB")
w, h = im.size
tall = round(w * 1160 / 880)
top = (h - tall) // 2
im = im.crop((0, top, w, top + tall)).resize((880, 1160), Image.LANCZOS)
im = ImageEnhance.Brightness(im).enhance(1.75)
im = ImageEnhance.Color(im).enhance(.62)
im = Image.blend(im, Image.new("RGB", im.size, (196, 160, 104)), .20).filter(ImageFilter.GaussianBlur(.8))
im.save(os.path.join(HERE, "src", "parts", "07-photo.jpg"), quality=93)
