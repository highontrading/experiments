# Draws the two titles as see-through pictures: python titles.py <font.ttf> <out dir>
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
font, out = sys.argv[1:3]
def card(name, lines, y):
    im = Image.new('RGBA', (1080, 1920)); sh = Image.new('L', im.size); tx = Image.new('L', im.size)
    for text, size in lines:
        f = ImageFont.truetype(font, size); w = f.getlength(text)
        for d in (ImageDraw.Draw(sh), ImageDraw.Draw(tx)): d.text(((1080 - w) / 2, y), text, font=f, fill=255)
        y += int(size * 1.28)
    glow = sh.filter(ImageFilter.GaussianBlur(26)).point(lambda v: min(255, int(v * 1.5)))
    im.paste((8, 14, 30, 255), (0, 0), glow.point(lambda v: int(v * .62))); im.paste((255, 250, 240, 255), (0, 0), tx); im.save(f'{out}/{name}.png')
card('title', [('The Island', 150), ('Part 1: a tour', 58)], 1225)
card('end', [('Built in code.', 84), ('Runs live in a browser.', 84)], 1270)
