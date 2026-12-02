"""Series cover card (1080x1920) for one episode: a clean frame (no captions/badge) + series template.

    EPISODE_DIR=episodes/door03 python3 tools/make_cover.py 76.5 "SHE HAD MY |FACE|" out.jpg

Words between |bars| are drawn in red. All text sits inside the 4:5 grid crop (y 285-1635) and above the
Reels/TikTok bottom UI."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import render as R
import epi

t, hook, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
W, H = 1080, 1920
CREAM, RED, INK = (237, 227, 204), (192, 57, 43), (20, 14, 10)
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"

docs, info = R.compose(t)
info.update(dip=0, blur=0, t=-1)
img = R.finish(R.layered(docs), info, int(t * 30))
im = Image.fromarray((img * 255).astype(np.uint8)).convert("RGBA")

# darken top and bottom so the type reads on any frame
grad = np.zeros((H, W, 4), np.uint8)
y = np.arange(H)[:, None]
a = np.where(y < 470, 225, np.clip((640 - y) / 170, 0, 1) * 225) + np.clip((y - 1050) / 600, 0, 1) * 215
grad[..., 3] = a.astype(np.uint8)
im = Image.alpha_composite(im, Image.fromarray(grad))
d = ImageDraw.Draw(im)


def text_c(y, s, font, fill, stroke=0, spacing=0):
    if spacing:
        widths = [font.getlength(ch) for ch in s]
        x = W / 2 - (sum(widths) + spacing * (len(s) - 1)) / 2
        for ch, w in zip(s, widths):
            d.text((x, y), ch, font=font, fill=fill, stroke_width=stroke, stroke_fill=INK)
            x += w + spacing
    else:
        d.text((W / 2, y), s, font=font, fill=fill, anchor="ma", stroke_width=stroke, stroke_fill=INK)


# series title
text_c(330, "THE THIRTEENTH DOOR", ImageFont.truetype(SERIF, 66), CREAM, stroke=2, spacing=3)
d.rectangle([250, 420, 830, 425], fill=RED)

# hook: up to two lines, |red| words
words = hook.split()
lines, cur = [], []
fnt = ImageFont.truetype(R.FONT, 150)
for w in words:
    trial = " ".join(x.strip("|") for x in cur + [w])
    if cur and fnt.getlength(trial) > 960:
        lines.append(cur)
        cur = [w]
    else:
        cur.append(w)
lines.append(cur)
size = 150
while max(fnt.getlength(" ".join(x.strip("|") for x in ln)) for ln in lines) > 980:
    size -= 6
    fnt = ImageFont.truetype(R.FONT, size)
y0 = 1330 - len(lines) * size * 1.05
# soft shadow layer
sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(sh)
for k, ln in enumerate(lines):
    s = " ".join(x.strip("|") for x in ln)
    sd.text((W / 2, y0 + k * size * 1.05 + 10), s, font=fnt, fill=(0, 0, 0, 200), anchor="ma")
im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(12)))
d = ImageDraw.Draw(im)
for k, ln in enumerate(lines):
    s_all = " ".join(x.strip("|") for x in ln)
    x = W / 2 - fnt.getlength(s_all) / 2
    yy = y0 + k * size * 1.05
    for j, w in enumerate(ln):
        word = w.strip("|") + (" " if j < len(ln) - 1 else "")
        col = RED if w.startswith("|") else CREAM
        d.text((x, yy), word, font=fnt, fill=col, stroke_width=7, stroke_fill=INK)
        x += fnt.getlength(word)

# part tag
tag = f"PART {epi.NUMBER}/13" + ("  ·  FINALE" if epi.NUMBER == 13 else "")
tf = ImageFont.truetype(R.FONT, 58)
tw = tf.getlength(tag)
d.rounded_rectangle([W / 2 - tw / 2 - 36, 1440, W / 2 + tw / 2 + 36, 1530], 45, fill=RED)
d.text((W / 2, 1452), tag, font=tf, fill=CREAM, anchor="ma")

im.convert("RGB").save(out, quality=93)
print(out)
