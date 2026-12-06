"""SET: insert close-ups - the story's paper and objects, drawn big enough to read on a phone.

st: obj (see OBJECTS), surface ('wood' | 'seat' | 'road' | 'paper' | 'dark'), plus per-object fields:
  coin: year            ticket: name/age/route/single/punched (0-2)       logbook: stage ('list' | 'pooja' | 'wet')
  newspaper: (fixed)    drawing: (fixed)    letter: (fixed)    clock: hm ('11:47')    fees: (fixed)
  tickets: n_punched (14), named ('KISHAN MORE')    garland: dry (True)    mirror: view ('woman'|'full'|'turned'|'empty')
  shoe: (fixed)         cap: (fixed)        bell: (fixed)       photo1979: (fixed: the newspaper photograph, full frame)
A hand can come in from the bottom in slot c1h (body.hand at big scale) - shots pass it as actor-less dyn via fx/c1h.
Key: a warm practical from the upper left (bus bulb / lamp); 'road' surface: headlights from the bottom.
"""
import numpy as np
from kit import fill, outline, clip, crack, rng, woodgrain
from ink import ink, f1
from set_cab import text, mirror_view
from set_road import school_shoe
from palette import (INK, BONE, ACCENT, WARM, WOOD, STEEL, TIN, GOLD, SEAT, ROAD, BUSRED, KHAKI, WHITE, dark, light)

KEY = (300, 260)
PAPER = "#E9DFC6"


def _hand_txt(x, y, s, size, col=INK, anchor="middle", rot=0):
    return text(x, y, s, size, col, "Caveat", anchor=anchor, rot=rot)


def surface(st):
    kind = st.get("surface", "wood")
    o = []
    if kind == "wood":
        o.append(fill([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], WOOD, smooth=False))
        o.append(woodgrain(0, 0, 1080, 1920, 3000, dark(WOOD), op=0.6, w=3))
    elif kind == "seat":
        o.append(fill([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], SEAT, smooth=False))
        for k in range(1, 6):
            o.append(ink([(k * 180, 0), (k * 180 + 20, 1920)], w=4, seed=3001 + k, color=dark(SEAT), opacity=0.8))
        o.append(crack(700, 600, 160, 3010, ang=1.2, w=3, col="#0E2020"))
    elif kind == "road":
        o.append(fill([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], ROAD, smooth=False))
        r = rng(3020)
        for k in range(300):
            x, y = r.uniform(0, 1080), r.uniform(0, 1920)
            o.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r.uniform(1, 4))}" fill="#5A5A54" fill-opacity="0.6"/>')
        o.append(fill([(300, 0), (700, 0), (900, 1920), (100, 1920)], "#8A9A9A", smooth=False, op=0.18))
    elif kind in ("palm", "palm_wet"):
        # an open palm filling the frame from below: fingers to the top, crease lines, khaki cuff at the bottom
        from palette import SKIN
        o.append(fill([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], "#1A1410", smooth=False))
        palm = [(120, 1920), (90, 1300), (150, 900), (260, 720), (520, 640), (800, 700), (960, 880), (1000, 1300), (960, 1920)]
        o.append(fill(palm, SKIN, wob=3, seed=3030))
        for k, (fx, fw, top) in enumerate([(230, 120, 260), (420, 130, 120), (610, 128, 150), (790, 118, 300)]):
            fpts = [(fx - fw / 2, 760), (fx - fw / 2 + 6, top + 60), (fx, top), (fx + fw / 2 - 6, top + 60), (fx + fw / 2, 760)]
            o.append(fill(fpts, SKIN, wob=2, seed=3040 + k))
            o.append(outline(fpts, w=4, seed=3050 + k))
            for j in (0.45, 0.7):
                y = top + (760 - top) * j
                o.append(ink([(fx - fw * 0.3, y), (fx + fw * 0.3, y + 4)], w=3, seed=3060 + k * 3 + int(j * 10),
                             color=dark(SKIN), opacity=0.7))
        o.append(fill([(960, 1300), (1080, 1100), (1080, 1500), (990, 1600)], SKIN, wob=3, seed=3070))      # thumb
        o.append(ink([(200, 1000), (520, 900), (900, 960)], w=6, seed=3071, color=dark(SKIN), opacity=0.8))
        o.append(ink([(160, 1200), (500, 1120), (820, 1300)], w=6, seed=3072, color=dark(SKIN), opacity=0.8))
        o.append(ink([(700, 1700), (640, 1300), (560, 1000)], w=6, seed=3073, color=dark(SKIN), opacity=0.7))
        o.append(outline(palm, w=5, seed=3074))
        o.append(fill([(80, 1760), (1000, 1760), (1000, 1920), (80, 1920)], KHAKI, smooth=False))
        if kind == "palm_wet":
            r = rng(3080)
            for k in range(14):
                x, y = r.uniform(200, 900), r.uniform(700, 1700)
                o.append(f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(r.uniform(6, 14))}" ry="{f1(r.uniform(4, 9))}" '
                         f'fill="#D8E4E4" fill-opacity="0.55"/>')
    elif kind == "paper":
        o.append(fill([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], "#2A1E16", smooth=False))
    else:
        o.append(fill([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], "#141010", smooth=False))
    return "".join(o)


def _sheet(x0, y0, x1, y1, col=PAPER, rot=0, seed=0):
    pts = [(x0, y0), (x1, y0 + 6), (x1 - 4, y1), (x0 + 3, y1 - 4)]
    sh = [(x + 16, y + 22) for x, y in pts]
    return fill(sh, "#000", smooth=False, op=0.4) + fill(pts, col, smooth=False) + outline(pts, w=3, seed=seed, smooth=False)


# ------------------------------------------------------------------------------- objects
def coin(st, x=540, y=1150, r=200):
    yr = st.get("year", "1979")
    o = [f'<circle cx="{x + 14}" cy="{y + 18}" r="{r}" fill="#000" fill-opacity="0.45"/>',
         f'<circle cx="{x}" cy="{y}" r="{r}" fill="#A8A08A"/>',
         f'<circle cx="{x}" cy="{y}" r="{r * 0.86}" fill="none" stroke="#6E6656" stroke-width="5"/>']
    # rim beads, a wheat-sheaf motif (invented coin), the value and the year
    for k in range(48):
        a = 2 * np.pi * k / 48
        o.append(f'<circle cx="{f1(x + np.cos(a) * r * 0.93)}" cy="{f1(y + np.sin(a) * r * 0.93)}" r="3.4" fill="#7A7262"/>')
    for sx in (-1, 1):
        for k in range(6):
            yy = y + 60 - k * 26
            o.append(f'<ellipse cx="{f1(x + sx * (r * 0.55 - k * 4))}" cy="{f1(yy)}" rx="9" ry="15" fill="#7A7262" '
                     f'transform="rotate({sx * 30} {f1(x + sx * (r * 0.55 - k * 4))} {f1(yy)})"/>')
    o.append(text(x, y + 10, "25", r * 0.42, "#5A5242", "DejaVu Serif"))
    o.append(text(x, y - r * 0.45, "PAISE", r * 0.13, "#5A5242", "DejaVu Sans"))
    o.append(text(x, y + r * 0.62, yr, r * 0.24, "#3A3428", "DejaVu Sans"))
    o.append(f'<path d="M{x - r * 0.6},{y - r * 0.6} A{r},{r} 0 0,1 {x + r * 0.2},{y - r * 0.92}" fill="none" '
             f'stroke="#E8E2D0" stroke-width="7" stroke-opacity="0.6"/>')
    # wet: two water beads + green patina flecks
    o.append(f'<ellipse cx="{x + 60}" cy="{y - 40}" rx="16" ry="11" fill="#C8D8D8" fill-opacity="0.6"/>')
    o.append(f'<circle cx="{x - 80}" cy="{y + 50}" r="9" fill="#C8D8D8" fill-opacity="0.6"/>')
    r_ = rng(3100)
    for k in range(30):
        a, d = r_.uniform(0, 2 * np.pi), r_.uniform(0.3, 0.95) * r
        o.append(f'<circle cx="{f1(x + np.cos(a) * d)}" cy="{f1(y + np.sin(a) * d)}" r="{f1(r_.uniform(2, 6))}" '
                 f'fill="#5E7A62" fill-opacity="0.45"/>')
    return "".join(o)


def ticket(st, x=540, y=900, s=1.6, rot=-6):
    name = st.get("name")
    o = [f'<g transform="rotate({rot} {x} {y})">']
    w, h = 300 * s, 440 * s
    o.append(_sheet(x - w / 2, y - h / 2, x + w / 2, y + h / 2, "#D8C8A8", seed=3200))
    o.append(text(x, y - h / 2 + 50 * s, "SAHYADRI S.T.", 24 * s, "#5A4A36", "DejaVu Sans"))
    o.append(text(x, y - h / 2 + 100 * s, "No. 004417", 20 * s, INK, "DejaVu Sans Mono"))
    rows = [("FROM", st.get("frm", "SONWADI")), ("TO", st.get("to", "GHATMALI")), ("FARE", "Rs 4.50")]
    for k, (a, b) in enumerate(rows):
        yy = y - h / 2 + 160 * s + k * 46 * s
        o.append(text(x - w / 2 + 24 * s, yy, a, 18 * s, "#6E5E48", "DejaVu Sans", anchor="start"))
        o.append(text(x + w / 2 - 24 * s, yy, b, 22 * s, INK, "DejaVu Sans", anchor="end"))
    if name:
        o.append(_hand_txt(x, y + 90 * s, name, 44 * s, "#1A2A5A"))
        if st.get("age"):
            o.append(_hand_txt(x, y + 136 * s, st["age"], 36 * s, "#1A2A5A"))
        if st.get("single"):
            o.append(text(x, y + 186 * s, "SINGLE JOURNEY", 22 * s, ACCENT, "DejaVu Sans"))
    for k in range(st.get("punched", 2)):
        cx, cy = x + w / 2 - 50 * s - k * 46 * s, y - h / 2 + 64 * s
        o.append(f'<circle cx="{f1(cx)}" cy="{f1(cy)}" r="{f1(13 * s)}" fill="#120C08"/>')
    o.append('</g>')
    return "".join(o)


def logbook(st):
    """the red logbook, open: 14 July 1979, last bus 4417, the twelve names, conductor, scratched driver, red line,
    passenger 13 (stage 'pooja' / 'wet')"""
    stage = st.get("stage", "list")
    o = [fill([(60, 260), (1020, 250), (1030, 1700), (50, 1710)], "#7A1A18", smooth=False)]       # red cover
    o.append(_sheet(100, 300, 990, 1660, "#E2D6B8", seed=3300))
    o.append(ink([(540, 300), (544, 1660)], w=4, seed=3301, color="#8A7A5A", opacity=0.7))
    for k in range(30):          # ruled lines
        y = 420 + k * 42
        o.append(ink([(120, y), (970, y)], w=1.4, seed=3302 + k, color="#8AA0B8", opacity=0.5, taper=(0.01, 0.01)))
    o.append(text(320, 380, "14 JULY 1979", 34, "#2A2A4A", "Caveat"))
    o.append(text(770, 380, "LAST BUS  4417", 32, "#2A2A4A", "Caveat"))
    names = ["Sakhu Pawar + baby", "Shri Joshi, teacher", "Nk. Ramesh Kale (army)", "Bride: Kamal", "Groom: Vasant",
             "Dhondu, drummer", "Gopal Shirke", "Anusaya Shirke", "Baban Lad", "Tara Lad", "Yeshwant Gore", "Mohan Patil"]
    for k, nm in enumerate(names):
        col = 0 if k < 6 else 1
        y = 470 + (k % 6) * 84
        x = 140 if col == 0 else 580
        o.append(text(x, y, f"{k + 1}. {nm}", 30, "#1E2A4E", "Caveat", anchor="start"))
    o.append(text(140, 1010, "Conductor: Dattu More", 36, "#1E2A4E", "Caveat", anchor="start"))
    o.append(text(140, 1090, "Driver:", 36, "#1E2A4E", "Caveat", anchor="start"))
    # the driver's name scratched out with a blade
    r = rng(3320)
    for k in range(16):
        y = 1078 + r.uniform(-14, 10)
        o.append(ink([(260, y), (520, y + r.uniform(-10, 10))], w=r.uniform(2, 5), seed=3321 + k, color="#3A2A1A",
                     opacity=0.8, taper=(0.1, 0.1)))
    o.append(fill([(270, 1070), (510, 1066), (512, 1084), (272, 1088)], "#CFC0A0", smooth=False, op=0.7))
    o.append(text(140, 1200, "Bus fell at milestone 13.", 38, "#A81E18", "Caveat", anchor="start"))
    o.append(text(140, 1250, "No survivors found.", 38, "#A81E18", "Caveat", anchor="start"))
    if stage in ("pooja", "wet"):
        o.append(text(140, 1380, "13. Pooja More - age 10", 44, "#1E2A4E", "Caveat", anchor="start"))
        if stage == "wet":    # the ink still wet: glossy, a drip
            o.append(fill([(140, 1386), (560, 1382), (560, 1396), (140, 1400)], "#2A3A6E", smooth=False, op=0.35))
            o.append(ink([(300, 1390), (302, 1430), (298, 1460)], w=6, seed=3340, color="#1E2A4E", opacity=0.8,
                         taper=(0.3, 0.1)))
            o.append(f'<circle cx="298" cy="1466" r="8" fill="#1E2A4E" fill-opacity="0.8"/>')
    return "".join(o)


def newspaper(st):
    o = [_sheet(70, 220, 1010, 1720, "#DCD2B6", seed=3400)]
    o.append(text(540, 330, "SAHYADRI TIMES", 74, INK, "DejaVu Serif"))
    o.append(ink([(110, 360), (970, 360)], w=4, seed=3401, color=INK, taper=(0.01, 0.01)))
    o.append(text(540, 400, "SONWADI   ·   SUNDAY, 15 JULY 1979   ·   PRICE 25 PAISE", 22, INK, "DejaVu Sans"))
    o.append(ink([(110, 420), (970, 420)], w=2, seed=3402, color=INK, taper=(0.01, 0.01)))
    o.append(text(540, 510, "BUS FALLS AT", 84, INK, "DejaVu Serif"))
    o.append(text(540, 600, "KUMBHAR GHAT", 84, INK, "DejaVu Serif"))
    o.append(text(540, 670, "12 passengers and conductor missing. Driver found alive.", 26, INK, "DejaVu Serif"))
    # the photograph (halftone): young driver running up the road away from the broken barrier
    o.append(photo1979(st, 150, 720, 930, 1320))
    o.append(text(540, 1360, "The driver, running from the edge. (Photo: our correspondent)", 22, INK, "DejaVu Serif"))
    for k in range(12):       # body text columns (grey lines)
        for c in range(3):
            x0 = 120 + c * 290
            o.append(fill([(x0, 1400 + k * 24), (x0 + 250 - (k * 13 % 60), 1400 + k * 24), (x0 + 250 - (k * 13 % 60), 1410 + k * 24),
                           (x0, 1410 + k * 24)], "#8A8470", smooth=False, op=0.7))
    return "".join(o)


def photo1979(st, x0=60, y0=300, x1=1020, y1=1600):
    """the halftone press photo: wet night road, the broken barrier on the right, a young thin driver (torn shirt, no
    moustache) running toward camera, looking back over his shoulder"""
    w, h = x1 - x0, y1 - y0
    o = [f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="#3A3832"/>']
    P = lambda u, v: (x0 + u * w, y0 + v * h)
    o.append(fill([P(0.35, 0.35), P(0.6, 0.35), P(1.0, 1.0), P(0.0, 1.0)], "#6A665A", smooth=False))
    o.append(fill([P(0, 0), P(1, 0), P(1, 0.38), P(0, 0.42)], "#24221E", smooth=False))
    for k in range(5):    # barrier posts, one gap
        if k == 2:
            continue
        u = 0.62 + k * 0.08
        v = 0.4 + k * 0.1
        o.append(fill([P(u, v), P(u + 0.025, v), P(u + 0.025, v + 0.08), P(u, v + 0.08)], "#C8C2B0", smooth=False))
    # the running man (silhouette-ish, flash-lit)
    cx, cy = P(0.42, 0.58)
    sc = h / 1300
    man = [(cx - 60 * sc, cy + 330 * sc), (cx - 20 * sc, cy + 120 * sc), (cx - 70 * sc, cy - 40 * sc), (cx - 40 * sc, cy - 140 * sc),
           (cx + 50 * sc, cy - 150 * sc), (cx + 80 * sc, cy - 30 * sc), (cx + 30 * sc, cy + 120 * sc), (cx + 100 * sc, cy + 320 * sc)]
    o.append(fill(man, "#D6D0C0", seed=3450))
    o.append(fill([(cx - 30 * sc, cy - 60 * sc), (cx + 10 * sc, cy - 100 * sc), (cx + 30 * sc, cy - 20 * sc), (cx - 10 * sc, cy + 30 * sc)],
                  "#3A3832", seed=3451, op=0.7))    # the torn shirt
    o.append(f'<ellipse cx="{f1(cx + 10 * sc)}" cy="{f1(cy - 210 * sc)}" rx="{f1(46 * sc)}" ry="{f1(58 * sc)}" fill="#C8C2B0"/>')
    o.append(fill([(cx - 36 * sc, cy - 240 * sc), (cx + 10 * sc, cy - 272 * sc), (cx + 56 * sc, cy - 236 * sc), (cx + 40 * sc, cy - 220 * sc),
                   (cx - 30 * sc, cy - 220 * sc)], "#1E1C18", seed=3452))
    o.append(f'<circle cx="{f1(cx + 26 * sc)}" cy="{f1(cy - 208 * sc)}" r="{f1(6 * sc)}" fill="#1E1C18"/>')
    o.append(ink([(cx - 50 * sc, cy - 120 * sc), (cx - 150 * sc, cy - 40 * sc), (cx - 200 * sc, cy + 40 * sc)], w=34 * sc, seed=3453,
                 color="#D6D0C0"))
    o.append(ink([(cx + 70 * sc, cy - 120 * sc), (cx + 170 * sc, cy - 200 * sc), (cx + 220 * sc, cy - 150 * sc)], w=30 * sc, seed=3454,
                 color="#D6D0C0"))
    # halftone dot screen over everything
    pat = (f'<pattern id="ht" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
           f'<circle cx="4.5" cy="4.5" r="2.1" fill="#000" fill-opacity="0.35"/></pattern>')
    o.append(f'<defs>{pat}</defs><rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="url(#ht)"/>')
    o.append(f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="none" stroke="{INK}" stroke-width="4"/>')
    return "".join(o)


def drawing(st):
    """Pinu's wax-crayon drawing: a red bus 4417, faces in the windows (woman+baby, man with cane, soldier, bride and
    groom), a thin man with a ticket punch at the back door, ONE empty window, and outside on the road a little girl
    in a school uniform, waving"""
    o = [_sheet(80, 300, 1000, 1500, "#EFE8D4", seed=3500)]
    cr = lambda pts, col, w=10, seed=0: ink(pts, w=w, seed=seed, color=col, opacity=0.9, taper=(0.1, 0.1), wobble=2.5)
    # bus body
    bx0, by0, bx1, by1 = 160, 560, 900, 1010
    o.append(fill([(bx0, by0), (bx1 - 40, by0), (bx1, by0 + 60), (bx1, by1), (bx0, by1)], "#C8322A", wob=5, seed=3501, op=0.85))
    o.append(cr([(bx0, by0), (bx1 - 40, by0), (bx1, by0 + 60), (bx1, by1), (bx0, by1), (bx0, by0)], "#7A1A14", 8, 3502))
    o.append(text(520, 980, "4417", 70, "#1A1A1A", "Caveat"))
    faces = ["woman", "teacher", "soldier", "bride", "groom", "empty"]
    for k, f in enumerate(faces):
        wx = 190 + k * 112
        o.append(fill([(wx, 620), (wx + 92, 620), (wx + 92, 760), (wx, 760)], "#F4E6A8", wob=3, seed=3510 + k, op=0.9))
        o.append(cr([(wx, 620), (wx + 92, 620), (wx + 92, 760), (wx, 760), (wx, 620)], "#3A2A1A", 5, 3520 + k))
        cx, cy = wx + 46, 690
        if f == "empty":
            continue
        o.append(f'<circle cx="{cx}" cy="{cy}" r="24" fill="#C89070" fill-opacity="0.85"/>')
        o.append(f'<circle cx="{cx - 8}" cy="{cy - 4}" r="3.5" fill="#1A1A1A"/><circle cx="{cx + 8}" cy="{cy - 4}" r="3.5" fill="#1A1A1A"/>')
        o.append(cr([(cx - 8, cy + 10), (cx + 8, cy + 10)], "#1A1A1A", 3, 3530 + k))
        if f == "woman":
            o.append(cr([(cx - 26, cy + 10), (cx - 22, cy - 26), (cx, cy - 34), (cx + 22, cy - 26), (cx + 26, cy + 10)], "#3A7A3A", 8, 3540))
            o.append(f'<circle cx="{cx + 22}" cy="{cy + 40}" r="13" fill="#E8D8C0"/>')
        if f == "teacher":
            o.append(cr([(cx + 36, cy - 10), (cx + 30, cy + 60)], "#6A4A2A", 5, 3541))
        if f == "soldier":
            o.append(fill([(cx - 26, cy - 22), (cx + 26, cy - 22), (cx + 20, cy - 40), (cx - 20, cy - 40)], "#4A5A2A", smooth=False))
        if f == "bride":
            o.append(cr([(cx - 24, cy - 20), (cx, cy - 30), (cx + 24, cy - 20)], "#C8322A", 8, 3542))
        if f == "groom":
            o.append(fill([(cx - 26, cy - 22), (cx + 26, cy - 22), (cx + 16, cy - 44), (cx - 16, cy - 44)], "#E8A040", smooth=False))
    # back door at the left end with the thin man and the punch
    o.append(cr([(bx0 + 10, 780), (bx0 + 10, 1000)], "#3A2A1A", 5, 3550))
    o.append(f'<circle cx="{bx0 - 30}" cy="800" r="22" fill="#C89070" fill-opacity="0.85"/>')
    o.append(cr([(bx0 - 30, 822), (bx0 - 30, 940)], "#8A7040", 14, 3551))
    o.append(cr([(bx0 - 30, 960), (bx0 - 44, 1040)], "#8A7040", 8, 3552))
    o.append(cr([(bx0 - 30, 960), (bx0 - 14, 1040)], "#8A7040", 8, 3553))
    o.append(cr([(bx0 - 30, 860), (bx0 + 6, 880)], "#8A7040", 7, 3554))
    o.append(fill([(bx0 + 4, 870), (bx0 + 26, 868), (bx0 + 26, 888), (bx0 + 4, 890)], "#9A9A9A", smooth=False))
    # wheels, road
    for wx in (300, 760):
        o.append(f'<circle cx="{wx}" cy="1010" r="50" fill="#2A2A2A" fill-opacity="0.9"/>')
    o.append(cr([(100, 1080), (980, 1070)], "#5A5A5A", 12, 3560))
    # the little girl outside on the road: school uniform (white shirt, blue pinafore), plaits, waving
    gx, gy = 900, 1250
    o.append(f'<circle cx="{gx}" cy="{gy - 110}" r="30" fill="#C89070" fill-opacity="0.9"/>')
    o.append(cr([(gx - 30, gy - 120), (gx - 44, gy - 70)], "#1A1A1A", 6, 3570))
    o.append(cr([(gx + 30, gy - 120), (gx + 44, gy - 70)], "#1A1A1A", 6, 3571))
    o.append(fill([(gx - 34, gy - 78), (gx + 34, gy - 78), (gx + 46, gy + 10), (gx - 46, gy + 10)], "#3A5AA0", wob=3, seed=3572, op=0.9))
    o.append(cr([(gx - 14, gy + 10), (gx - 18, gy + 80)], "#C89070", 8, 3573))
    o.append(cr([(gx + 14, gy + 10), (gx + 18, gy + 80)], "#C89070", 8, 3574))
    o.append(cr([(gx + 30, gy - 70), (gx + 70, gy - 130), (gx + 80, gy - 170)], "#C89070", 8, 3575))
    o.append(cr([(gx - 30, gy - 70), (gx - 60, gy - 20)], "#C89070", 8, 3576))
    o.append(text(520, 1420, "Pinu", 56, "#3A5AA0", "Caveat"))
    return "".join(o)


def letter(st):
    o = [_sheet(140, 560, 940, 1240, "#E2D6BC", seed=3600)]
    o.append(fill([(140, 560), (540, 900), (940, 560)], "#D2C6AA", smooth=False))
    o.append(outline([(140, 560), (540, 900), (940, 560)], w=3, seed=3601, smooth=False))
    o.append(text(560, 1010, "To,", 44, "#1E2A4E", "Caveat"))
    o.append(text(560, 1070, "Smt. Kale (Aai)", 54, "#1E2A4E", "Caveat"))
    o.append(text(560, 1140, "Ghatmali village", 48, "#1E2A4E", "Caveat"))
    o.append(fill([(780, 600), (900, 600), (900, 720), (780, 720)], "#B04A3A", smooth=False))     # stamp, not cancelled
    o.append(text(840, 672, "25", 34, "#F2E6D0", "DejaVu Sans"))
    o.append(text(300, 640, "From: Nk. Ramesh Kale", 30, "#1E2A4E", "Caveat"))
    o.append(fill([(600, 880), (720, 860), (740, 940), (610, 950)], "#6A7A7A", smooth=True, op=0.25))  # water stain
    return "".join(o)


def clock(st, cx=540, cy=900, r=330):
    o = [f'<circle cx="{cx + 16}" cy="{cy + 22}" r="{r + 30}" fill="#000" fill-opacity="0.4"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{r + 30}" fill="{STEEL}"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#E8DCC0"/>']
    for k in range(60):
        a = np.pi * 2 * k / 60
        L = 30 if k % 5 == 0 else 12
        o.append(ink([(cx + np.sin(a) * (r - 14), cy - np.cos(a) * (r - 14)),
                      (cx + np.sin(a) * (r - 14 - L), cy - np.cos(a) * (r - 14 - L))], w=6 if k % 5 == 0 else 3,
                     seed=3700 + k, color=INK, taper=(0.01, 0.01)))
    for k in range(1, 13):
        a = np.pi * 2 * k / 12
        o.append(text(cx + np.sin(a) * (r - 80), cy - np.cos(a) * (r - 80) + 22, str(k), 60, INK, "DejaVu Serif"))
    o.append(text(cx, cy + r * 0.45, "4417", 34, "#6E5E48", "DejaVu Sans"))
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{r + 30}" fill="none" stroke="{INK}" stroke-width="6"/>')
    return "".join(o)


def clock_hands(hm, cx=540, cy=900, r=330):
    h, m = [int(v) for v in hm.split(":")]
    am = np.pi * 2 * m / 60
    ah = np.pi * 2 * ((h % 12) + m / 60) / 12
    o = [ink([(cx, cy), (cx + np.sin(ah) * r * 0.5, cy - np.cos(ah) * r * 0.5)], w=22, seed=3790, color=INK, taper=(0.02, 0.6)),
         ink([(cx, cy), (cx + np.sin(am) * r * 0.82, cy - np.cos(am) * r * 0.82)], w=14, seed=3791, color=INK, taper=(0.02, 0.7)),
         f'<circle cx="{cx}" cy="{cy}" r="22" fill="{ACCENT}"/>']
    return "".join(o)


def fees(st):
    o = [_sheet(160, 520, 920, 1300, "#E6DCC4", seed=3800)]
    o.append(text(540, 620, "SONWADI ZILLA PARISHAD SCHOOL", 30, INK, "DejaVu Sans"))
    o.append(ink([(200, 650), (880, 650)], w=3, seed=3801, color=INK, taper=(0.01, 0.01)))
    o.append(text(540, 740, "FEE NOTICE", 56, ACCENT, "DejaVu Serif"))
    o.append(text(220, 840, "Name:", 34, INK, "DejaVu Sans", anchor="start"))
    o.append(text(420, 845, "Pooja K. More", 50, "#1E2A4E", "Caveat", anchor="start"))
    o.append(text(220, 920, "Class:", 34, INK, "DejaVu Sans", anchor="start"))
    o.append(text(420, 925, "V", 50, "#1E2A4E", "Caveat", anchor="start"))
    o.append(text(220, 1010, "Due:", 34, INK, "DejaVu Sans", anchor="start"))
    o.append(text(420, 1015, "Rs 340  in 9 days", 50, "#1E2A4E", "Caveat", anchor="start"))
    o.append(text(540, 1190, "UNPAID", 70, ACCENT, "DejaVu Serif", rot=-12))
    return "".join(o)


def tickets_box(st):
    """the conductor's ticket box at dawn: fourteen punched tickets fanned + one unpunched with a name"""
    o = [fill([(100, 500), (980, 480), (1000, 1500), (80, 1520)], TIN, smooth=False)]
    o.append(fill([(140, 540), (940, 524), (956, 1460), (124, 1476)], "#3A3630", smooth=False))
    r = rng(3900)
    for k in range(st.get("n_punched", 14)):
        x = 220 + (k % 5) * 140 + r.uniform(-20, 20)
        y = 660 + (k // 5) * 230 + r.uniform(-20, 20)
        o.append(f'<g transform="rotate({r.uniform(-25, 25):.0f} {x:.0f} {y:.0f})">'
                 + fill([(x - 50, y - 80), (x + 50, y - 80), (x + 50, y + 80), (x - 50, y + 80)], "#CDBF9E", smooth=False)
                 + f'<circle cx="{x + 28:.0f}" cy="{y - 56:.0f}" r="8" fill="#120C08"/><circle cx="{x + 6:.0f}" cy="{y - 56:.0f}" r="8" fill="#120C08"/>'
                 + outline([(x - 50, y - 80), (x + 50, y - 80), (x + 50, y + 80), (x - 50, y + 80)], w=2, seed=3910 + k, smooth=False)
                 + '</g>')
    if st.get("named"):
        o.append(ticket(dict(name=st["named"], punched=0), x=560, y=1150, s=1.05, rot=4))
    return "".join(o)


def garland(st):
    """the bride's wedding garland: dry brown stems and a few shrivelled petals (once flowers)"""
    o = []
    pts = [(540 + 360 * np.cos(a), 760 + 520 * np.sin(a)) for a in np.linspace(0.15 * np.pi, 0.85 * np.pi, 40)]
    r = rng(4000)
    for k, (x, y) in enumerate(pts):
        o.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r.uniform(16, 24))}" fill="#6A4A2A"/>')
        o.append(ink([(x - 14, y - 6), (x + 14, y + 8)], w=3, seed=4001 + k, color="#3A2414", opacity=0.8))
        if k % 6 == 0:
            o.append(f'<circle cx="{f1(x + 6)}" cy="{f1(y - 4)}" r="7" fill="#8A6A3A"/>')
    o.append(ink(pts, w=4, seed=4100, color="#3A2A1A", opacity=0.7))
    return "".join(o)


def mirror(st):
    cx, cy, rr = 540, 860, 430
    o = [f'<circle cx="{cx + 20}" cy="{cy + 26}" r="{rr + 46}" fill="#000" fill-opacity="0.5"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{rr + 40}" fill="{STEEL}"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{rr + 40}" fill="none" stroke="{INK}" stroke-width="7"/>']
    view = st.get("view", "woman")
    o.append(mirror_view(dict(mirror="full" if view in ("full", "turned") else view), cx, cy, rr))
    if st.get("painted"):    # Tukaram's mirror, painted over black
        o.append(f'<circle cx="{cx}" cy="{cy}" r="{rr}" fill="#121010"/>')
        r = rng(4200)
        for k in range(30):
            a = r.uniform(0, 2 * np.pi)
            d = r.uniform(0, rr * 0.9)
            o.append(ink([(cx + np.cos(a) * d - 60, cy + np.sin(a) * d), (cx + np.cos(a) * d + 60, cy + np.sin(a) * d + 6)],
                         w=8, seed=4201 + k, color="#2A2622", opacity=0.6))
    o.append(f'<path d="M{cx - rr * 0.7},{cy - rr * 0.5} A{rr},{rr} 0 0,1 {cx - rr * 0.1},{cy - rr * 0.95}" fill="none" '
             f'stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="18"/>')
    o.append(fill([(cx - 20, cy - rr - 40), (cx + 20, cy - rr - 40), (cx + 16, 0), (cx - 16, 0)], STEEL, smooth=False))
    return "".join(o)


def cap(st):
    """Tukaram's white Gandhi cap, held in two hands (hands come in as dyn); here the cap alone"""
    o = [fill([(240, 980), (300, 820), (540, 760), (800, 800), (860, 960), (820, 1040), (260, 1040)], "#E2DCCB", seed=4300)]
    o.append(fill([(300, 820), (540, 760), (800, 800), (560, 900)], "#F2ECDD", seed=4301))
    o.append(ink([(300, 820), (560, 900), (800, 800)], w=4, seed=4302, color="#A8A090"))
    o.append(fill([(260, 1000), (840, 990), (820, 1040), (260, 1040)], "#C8C0AC", seed=4303))
    o.append(fill([(560, 900), (620, 880), (640, 960), (580, 980)], "#B8A88A", seed=4304, op=0.4))   # sweat stain
    o.append(outline([(240, 980), (300, 820), (540, 760), (800, 800), (860, 960), (820, 1040), (260, 1040)], w=4, seed=4305))
    return "".join(o)


def bell(st):
    """the brass bell by the door with its rope"""
    o = [ink([(540, 0), (540, 600)], w=14, seed=4400, color="#B8A880", taper=(0.01, 0.01))]
    o.append(fill([(380, 1000), (420, 760), (480, 660), (600, 660), (660, 760), (700, 1000)], GOLD, seed=4401))
    o.append(fill([(360, 1000), (720, 1000), (720, 1040), (360, 1040)], dark(GOLD), smooth=False))
    o.append(fill([(420, 760), (480, 660), (520, 660), (470, 1000), (400, 1000)], light(GOLD), seed=4402, op=0.6))
    o.append(f'<circle cx="540" cy="1080" r="36" fill="{dark(GOLD)}"/>')
    o.append(fill([(500, 600), (580, 600), (580, 660), (500, 660)], STEEL, smooth=False))
    o.append(outline([(380, 1000), (420, 760), (480, 660), (600, 660), (660, 760), (700, 1000)], w=5, seed=4403))
    return "".join(o)


def shoe(st):
    return school_shoe(540, 1000, 3.6)


OBJECTS = dict(coin=coin, ticket=ticket, logbook=logbook, newspaper=newspaper, drawing=drawing, letter=letter,
               clock=clock, fees=fees, tickets=tickets_box, garland=garland, mirror=mirror, cap=cap, bell=bell, shoe=shoe,
               photo1979=lambda st: photo1979(st))


def bg(st):
    obj = st.get("obj")
    return surface(st) + (OBJECTS[obj](st) if obj and not st.get("obj_dyn") else "")
