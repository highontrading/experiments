"""Close-ups from the 2x render (before downsampling and film finish) to show the drawing detail."""
from PIL import Image, ImageDraw, ImageFont

im = Image.open("build/lit_2x.png")
crops = [("face: hooded fear eyes, pores, teeth, under-light", (700, 1300, 1700, 2100)),
         ("hand: hammer grip on the plug, Line 13 lit", (380, 1700, 1000, 2300)),
         ("the shadow nobody casts", (180, 0, 1180, 1300)),
         ("window: rain, wires, the handprint (clue)", (1440, 700, 2000, 1460)),
         ("call ticket, pencil, lever keys", (680, 2980, 1480, 3280)),
         ("switchboard in perspective, jacks + cords", (0, 1500, 640, 2300))]
cw = 540
tiles = []
for label, box in crops:
    c = im.crop(box)
    h = int(c.height * cw / c.width)
    tiles.append((label, c.resize((cw, h), Image.LANCZOS)))
font = ImageFont.truetype("fonts/Fredoka-Bold.ttf", 22)
cols = [[], []]
hs = [0, 0]
for t in tiles:
    k = 0 if hs[0] <= hs[1] else 1
    cols[k].append(t)
    hs[k] += t[1].height + 44
sheet = Image.new("RGB", (cw * 2 + 30, max(hs) + 20), (24, 17, 13))
for k in range(2):
    y = 10
    for label, t in cols[k]:
        x = 10 + k * (cw + 10)
        sheet.paste(t, (x, y + 34))
        ImageDraw.Draw(sheet).text((x + 4, y + 4), label, font=font, fill=(238, 230, 210))
        y += t.height + 44
sheet.save("out/proof_frame_details.jpg", quality=90)
print(sheet.size)
