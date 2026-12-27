"""Printed artwork for the scenes (all original), drawn with Pillow."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os, random, math
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'textures'); os.makedirs(D, exist_ok=True)
X = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; B = '/usr/share/fonts/opentype/inter/Inter-Black.otf'; M = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'

def spaced(d, xy, s, f, fill, track):
    w = sum(d.textlength(c, font=f) + track for c in s) - track; x = xy[0] - w / 2
    for c in s: d.text((x, xy[1]), c, font=f, fill=fill, anchor='lm'); x += d.textlength(c, font=f) + track

# glove face: white HEY! on black (used as a mask)
im = Image.new('L', (1024, 1024), 0); d = ImageDraw.Draw(im); d.text((512, 512), 'HEY!', font=ImageFont.truetype(B, 330), fill=255, anchor='mm')
im.save(D + '/hey_mask.png')
# perfume label (mask)
im = Image.new('L', (1024, 1024), 0); d = ImageDraw.Draw(im)
spaced(d, (512, 430), 'VIBE', ImageFont.truetype(X, 190), 255, 26); d.rectangle((432, 560, 592, 564), fill=255)
spaced(d, (512, 625), 'EAU DE PARFUM', ImageFont.truetype(M, 40), 255, 14); spaced(d, (512, 700), '50 ML', ImageFont.truetype(M, 32), 255, 10)
im.save(D + '/label_mask.png')
# cafe menu board
im = Image.new('RGB', (512, 640), (28, 30, 34)); d = ImageDraw.Draw(im); d.text((256, 80), 'CAFÉ', font=ImageFont.truetype(B, 110), fill=(242, 241, 236), anchor='mm')
for i, s in enumerate(['espresso', 'flat white', 'mocha', 'cookie']):
    y = 215 + i * 100; d.text((50, y), s, font=ImageFont.truetype(M, 54), fill=(246, 214, 91) if i % 2 else (232, 146, 207), anchor='lm'); d.ellipse((430, y - 14, 458, y + 14), fill=(221, 246, 160))
im.save(D + '/menu.png')
# striped awning
im = Image.new('RGB', (1024, 64), (242, 241, 236)); d = ImageDraw.Draw(im)
for i in range(0, 16, 2): d.rectangle((i * 64, 0, i * 64 + 63, 63), fill=(226, 105, 178))
im.save(D + '/stripes.png')
# tomato slice face
S = 512; im = Image.new('RGB', (S, S), (196, 44, 28)); d = ImageDraw.Draw(im); rnd = random.Random(4); c = S / 2
d.ellipse((14, 14, S - 14, S - 14), fill=(222, 74, 48))
for k in range(7):
    a0 = 2 * math.pi * k / 7; pts = []
    for r, w in ((66, .16), (120, .32), (180, .34), (208, .26), (214, 0), (208, -.26), (180, -.34), (120, -.32), (66, -.16)): pts.append((c + r * math.cos(a0 + w), c + r * math.sin(a0 + w)))
    d.polygon(pts, fill=(176, 34, 20))
    for _ in range(11):
        r = rnd.uniform(95, 195); a = a0 + rnd.uniform(-.25, .25); x, y = c + r * math.cos(a), c + r * math.sin(a); d.ellipse((x - 7, y - 5, x + 7, y + 5), fill=(236, 196, 120))
im.filter(ImageFilter.GaussianBlur(2.2)).save(D + '/tomato.png')
# little paper flag
im = Image.new('RGB', (640, 400), (236, 110, 190)); d = ImageDraw.Draw(im); d.text((300, 200), 'VIBE', font=ImageFont.truetype(B, 190), fill=(24, 20, 22), anchor='mm'); im.save(D + '/flag.png')
