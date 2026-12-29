"""The scanned camera carries a maker's name. This paints it out and puts our own small lettering there:  python3 tools/unbrand.py"""
import os
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../assets/models/Camera_01/textures/Camera_01_"); F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../assets/fonts/InterDisplay-SemiBold.otf")
def fix(name, boxes, words):
    for kind in ("diff", "nor_gl"):
        p = f"{D}{name}_{kind}_2k.jpg"; im = Image.open(p).convert("RGB"); k = im.width / 1000; d = ImageDraw.Draw(im)
        for b in boxes: d.rectangle([v * k for v in b], fill=(10, 10, 10) if kind == "diff" else (128, 128, 255))
        if kind == "diff":
            if name == "lens_body":      # the red dot becomes our orange
                px = im.load()
                for y in range(int(95 * k), int(465 * k)):
                    for x in range(int(805 * k), im.width):
                        r, g, b = px[x, y]
                        if r > 150 and g < 90: px[x, y] = (240, 96, 20)
            for x, y, size, text, flip in words:
                f = ImageFont.truetype(F, int(size * k)); w = Image.new("L", (int(f.getlength(text)) + 8, int(size * k * 1.4))); ImageDraw.Draw(w).text((4, 0), text, font=f, fill=235)
                if flip: w = w.rotate(180)
                im.paste((235, 235, 230), (int(x * k), int(y * k)), w)
        im.save(p, quality=95)
fix("lens_body", [(0, 206, 600, 227)], [(24, 208, 14, "VIBE 3D", 0), (190, 208, 14, "ANIMATOR  1:1.4/50", 0), (420, 208, 14, "MADE IN CODE", 0)])
fix("body", [(615, 636, 715, 660), (735, 568, 850, 628)], [(752, 588, 13, "VIBE 3D", 1), (640, 640, 12, "No. 3003", 1)])
