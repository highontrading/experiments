"""SET: the cab of bus 4417 at night (the series' main location).

Camera stands in the aisle near the folding door, looking across the front of the bus. Right half: the big front
window onto the ghat road (fog, rain, the broken barrier, milestone 13). Above it, the painted rule. Left: the folding
door and the conductor's grab pole. Bottom: the engine hump with the ticket rack, the punch and Tukaram's tea.
Key: the cabin bulb in its tin shade, top-left, pointing down-right. Cool: the window (headlights scattering in fog).
Accent: the red STOP lamp on the dash (and the milestone's red top outside).

All functions take a `st` dict (state): clock="11:47", rain=True, milestone=0..1 (0 none .. 1 close), waver=None|"woman",
fog=0..1, stop_lamp=bool, mirror=None|"woman"|"full"|"empty".
"""
import numpy as np
from shapely.geometry import Polygon, box
from kit import (fill, gfill, outline, line, fine, clip, ticks, dots, dash_row, woodgrain, crack, smooth_pts, rng, poly,
                 damask)
from ink import ink, f1, pts_d
from body import rod, shade_poly
from palette import (INK, BONE, COOL, WARM, ACCENT, PANEL, SEAT, STEEL, RUBBER, WOOD, TIN, STONE, ROAD, FOLIAGE, GLASS,
                     BUSRED, KHAKI, GOLD, LEATHER, tone, dark, light)

BULB = (760, 118)            # the key light (design px)
STOP = (628, 1062)           # red STOP lamp on the dash
WIN = (652, 392, 1080, 1000)  # front window (glass)
DOOR = (0, 170, 150, 1620)    # folding door glass area
LD = np.array([-0.62, -0.78])   # toward the bulb from the middle of the frame
DEFAULT = dict(clock="11:47", rain=True, milestone=1.0, waver=None, fog=0.7, stop_lamp=False, mirror="empty",
               lamp_on=True, wet_seat=False)


def S(st):
    d = dict(DEFAULT)
    d.update(st or {})
    return d


def text(x, y, s, size, col=INK, font="DejaVu Serif", weight="bold", anchor="middle", rot=0, op=None, spacing=0):
    o = f' fill-opacity="{op}"' if op is not None else ""
    r = f' transform="rotate({f1(rot)} {f1(x)} {f1(y)})"' if rot else ""
    ls = f' letter-spacing="{spacing}"' if spacing else ""
    return (f'<text x="{f1(x)}" y="{f1(y)}" font-family="{font}" font-weight="{weight}" font-size="{f1(size)}" '
            f'fill="{col}" text-anchor="{anchor}"{o}{r}{ls}>{s}</text>')


def rivets(x0, y0, x1, y1, n, seed, col=None):
    out = []
    for k in range(n):
        t = k / max(1, n - 1)
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        out.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="3.6" fill="{col or dark(PANEL)}"/>'
                   f'<circle cx="{f1(x - 1)}" cy="{f1(y - 1)}" r="1.6" fill="{light(PANEL)}"/>')
    return "".join(out)


def rust(region, n, seed):
    return ticks(region, n, seed, "#7A4A2A", ang=1.5, ln=(4, 12), w=1.6, op=0.55) + dots(region, n // 2, seed + 1, "#6A3A20",
                                                                                        r=(0.8, 2.0), op=0.5)


# ======================================================================= outside the window
def outside(st, x0=WIN[0], y0=WIN[1], x1=WIN[2], y1=WIN[3]):
    """the ghat road at night in fog, in 3-4 flat bands, lit by the bus headlights"""
    o = []
    fog = st["fog"]
    o.append(fill([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], "#1C2E36", smooth=False))
    # far hills (flat bands), fading into fog
    o.append(fill([(x0, 600), (760, 560), (880, 590), (1000, 548), (x1, 570), (x1, 720), (x0, 720)], "#24383F", smooth=True, wob=2))
    o.append(fill([(x0, 660), (800, 640), (940, 668), (x1, 650), (x1, 760), (x0, 760)], "#2C434A", smooth=True, wob=2))
    # fog bank lit by the headlights (a pale band) - the headlight cones come from below-left
    o.append(fill([(x0, 700), (x1, 660), (x1, 1000), (x0, 1000)], "#4E6670", smooth=False, op=0.6 + 0.3 * fog))
    o.append(fill([(x0 + 40, 1000), (780, 760), (900, 750), (x1, 1000)], "#8FA4A4", smooth=False, op=0.35 + 0.25 * fog))
    # road surface + edge, wet sheen
    o.append(fill([(x0, 1000), (x0, 870), (760, 800), (900, 798), (x1, 860), (x1, 1000)], ROAD, smooth=False))
    o.append(fill([(700, 1000), (800, 820), (850, 820), (880, 1000)], "#6E7E7E", smooth=False, op=0.35))
    for k in range(6):   # centre dashes receding
        y = 810 + k * k * 6
        w = 4 + k * 3
        o.append(fill([(830 - w / 2 + k * 2, y), (830 + w / 2 + k * 2, y), (832 + w / 2 + k * 3, y + 6 + k * 3),
                       (832 - w / 2 + k * 3, y + 6 + k * 3)], "#C8C2AA", smooth=False, op=0.7))
    # crash barrier on the valley side (right): white posts with black bands; one gap by the milestone
    m = st["milestone"]
    posts = [(1060, 880, 1.0), (1000, 846, 0.8), (952, 826, 0.65), (912, 812, 0.52), (880, 804, 0.44)]
    for k, (px, py, sc) in enumerate(posts):
        if k == 1:
            # the gap: a snapped post leaning out over the drop
            o.append(fill([(px - 6 * sc, py), (px + 8 * sc, py - 4), (px + 30 * sc, py - 50 * sc), (px + 18 * sc, py - 54 * sc)],
                          STONE, smooth=False))
            o.append(outline([(px - 6 * sc, py), (px + 8 * sc, py - 4), (px + 30 * sc, py - 50 * sc), (px + 18 * sc, py - 54 * sc)],
                             w=2.0, seed=600 + k, smooth=False))
            continue
        w, h = 14 * sc, 60 * sc
        o.append(fill([(px - w, py - h), (px + w, py - h), (px + w, py), (px - w, py)], STONE, smooth=False))
        o.append(fill([(px - w, py - h * 0.62), (px + w, py - h * 0.62), (px + w, py - h * 0.38), (px - w, py - h * 0.38)],
                      INK, smooth=False))
        o.append(fill([(px + w * 0.3, py - h), (px + w, py - h), (px + w, py), (px + w * 0.3, py)], dark(STONE), smooth=False,
                      op=0.8))
        o.append(outline([(px - w, py - h), (px + w, py - h), (px + w, py), (px - w, py)], w=2.0, seed=610 + k, smooth=False))
    # dead tamarind: bare twisted branches against the fog
    tb = [(990, 820), (984, 740), (972, 650), (990, 560), (1010, 470)]
    o.append(ink(tb, w=20, seed=620, taper=(0.02, 0.6), color="#1A2228"))
    for k, (bx, by, ang, ln) in enumerate([(978, 690, -2.4, 110), (986, 610, -0.5, 120), (996, 540, -2.1, 90),
                                            (1004, 500, -0.9, 80), (972, 650, -2.9, 70)]):
        p1 = (bx + np.cos(ang) * ln * 0.5, by + np.sin(ang) * ln * 0.5 - 10)
        p2 = (bx + np.cos(ang) * ln, by + np.sin(ang) * ln)
        o.append(ink([(bx, by), p1, p2], w=9, seed=630 + k, taper=(0.05, 0.8), color="#1A2228"))
        o.append(ink([p1, (p1[0] + np.cos(ang + 0.7) * 40, p1[1] + np.sin(ang + 0.7) * 40)], w=4, seed=640 + k,
                     taper=(0.05, 0.8), color="#1A2228"))
    # milestone 13: white stone, red top, black letters, standing in the headlights
    if m > 0:
        sc = 0.55 + 0.45 * m
        mx, my = 930, 830 + 40 * m
        w, h = 46 * sc, 92 * sc
        body = [(mx - w, my), (mx - w, my - h * 0.7), (mx - w * 0.7, my - h), (mx + w * 0.7, my - h), (mx + w, my - h * 0.7),
                (mx + w, my)]
        o.append(fill(body, STONE, seed=650))
        top = [(mx - w, my - h * 0.62), (mx - w, my - h * 0.7), (mx - w * 0.7, my - h), (mx + w * 0.7, my - h),
               (mx + w, my - h * 0.7), (mx + w, my - h * 0.62)]
        o.append(fill(top, ACCENT, seed=651))
        o.append(fill([(mx + w * 0.35, my), (mx + w * 0.35, my - h * 0.62), (mx + w, my - h * 0.62), (mx + w, my)], dark(STONE),
                      smooth=False, op=0.8))
        o.append(text(mx - 4, my - h * 0.40, "GHATMALI", 11 * sc, INK, "DejaVu Sans"))
        o.append(text(mx - 4, my - h * 0.08, "13", 34 * sc, INK, "DejaVu Sans"))
        o.append(outline(body, w=2.4, seed=652))
        o.append(crack(mx - w * 0.6, my - h * 0.2, 26 * sc, 653, ang=0.4, w=1.6, depth=1))
        if st["waver"] == "woman":
            o.append(waver_woman(mx - 74 * sc, my + 6, 0.72 * sc))
    # rain streaks across the night (outside, behind the glass)
    if st["rain"]:
        r = rng(660)
        for k in range(70):
            x = r.uniform(x0, x1)
            y = r.uniform(y0, y1)
            L = r.uniform(30, 70)
            o.append(ink([(x, y), (x - L * 0.18, y + L)], w=1.3, seed=661 + k, color="#A8BCC0", opacity=0.35,
                         taper=(0.3, 0.3)))
    return "".join(o)


def waver_woman(x, y, s):
    """a woman in a dark saree with the pallu over her head, a baby on her hip, one arm raised waving. Seen far off:
    flat dark shapes rim-lit by the headlights."""
    o = []
    P = lambda pts: [(x + px * s, y + py * s) for px, py in pts]
    sar = P([(-30, 0), (-26, -120), (-34, -200), (-20, -250), (0, -262), (20, -250), (30, -200), (28, -120), (36, 0)])
    o.append(fill(sar, "#1E2E2A", seed=670))
    o.append(fill(P([(0, -262), (20, -250), (30, -200), (28, -120), (36, 0), (22, 0), (16, -150), (12, -240)]), "#2E4440",
                  seed=671))
    # the waving arm, raised high
    o.append(ink(P([(18, -220), (40, -270), (52, -330)]), w=11 * s, seed=672, color="#1E2E2A", taper=(0.05, 0.1)))
    o.append(fill(P([(46, -344), (60, -350), (64, -326), (50, -322)]), "#5A4434", seed=673))
    # baby bundle on the hip
    o.append(fill(P([(-36, -150), (-10, -168), (6, -140), (-20, -116), (-44, -124)]), "#8E8A78", seed=674))
    # the headlight rim down her left edge
    o.append(ink(P([(-30, 0), (-26, -120), (-34, -200), (-20, -250), (0, -262), (20, -250)]), w=7 * s, seed=675,
                 color="#E6EEE6", opacity=0.9, taper=(0.2, 0.2)))
    o.append(ink(P([(18, -220), (40, -270), (52, -330)]), w=4 * s, seed=676, color="#E6EEE6", opacity=0.8, taper=(0.2, 0.2)))
    o.append(fill(P([(-14, -226), (4, -232), (8, -206), (-8, -200)]), "#8E7A66", seed=677))
    return "".join(o)


# ======================================================================= the convex mirror
def mirror_view(st, cx, cy, r):
    """the aisle seen in the convex mirror: rows of seats converging on the back window, ceiling bulbs.
    st['mirror']: 'empty' | 'woman' (one wet woman with a baby, left, second row) | 'full' (a wet passenger in every
    seat, all looking at the mirror) | 'turned' (everyone looking toward the driver, faces in profile)"""
    mode = st.get("mirror", "empty")
    o = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#24343A"/>']
    o.append(fill([(cx - r * 0.25, cy + r * 0.05), (cx + r * 0.25, cy + r * 0.05), (cx + r * 0.75, cy + r), (cx - r * 0.75, cy + r)],
                  "#4A4A40", smooth=False))
    o.append(fill([(cx - r * 0.13, cy - r * 0.22), (cx + r * 0.13, cy - r * 0.22), (cx + r * 0.13, cy + r * 0.05),
                   (cx - r * 0.13, cy + r * 0.05)], "#5E7678", smooth=False))   # back window
    heads = []
    for k in range(4, -1, -1):          # far rows first
        t = k / 5
        for side in (-1, 1):
            sw = r * 0.44 * (1 - t * 0.72)
            sx = cx + side * (r * 0.30 + sw * 0.55) * (1 - t * 0.55)
            sy = cy + r * 0.62 - t * r * 0.62
            shh = sw * 0.75
            q = [(sx - sw / 2, sy - shh), (sx + sw / 2, sy - shh), (sx + sw / 2, sy), (sx - sw / 2, sy)]
            o.append(fill(q, SEAT, smooth=True, wob=0.4))
            o.append(fill(q[:2] + [(sx + sw / 2, sy - shh * 0.82), (sx - sw / 2, sy - shh * 0.82)], STEEL, smooth=False))
            o.append(outline(q, w=max(1, sw * 0.03), seed=720 + k + side, smooth=False))
            sit = mode in ("full", "turned") or (mode == "woman" and side == -1 and k == 0)
            if sit:
                hr = sw * 0.25
                hx, hy = sx, sy - shh * 0.75
                body = [(hx - hr * 1.7, sy), (hx - hr * 1.5, hy + hr * 1.0), (hx, hy + hr * 0.6),
                        (hx + hr * 1.5, hy + hr * 1.0), (hx + hr * 1.7, sy)]
                cloth = ["#2E5A3A", "#5A5A58", "#4A5A2E", "#8E2A24", "#E2DCC8", "#3A4A6A"][(k * 2 + side + 1) % 6]
                o.append(fill(body, cloth, seed=690 + k * 3 + side))
                o.append(f'<circle cx="{f1(hx)}" cy="{f1(hy)}" r="{f1(hr)}" fill="#8E8A78"/>')
                if mode == "turned":
                    o.append(f'<circle cx="{f1(hx - side * hr * 0.5)}" cy="{f1(hy - hr * 0.1)}" r="{f1(hr * 0.13)}" fill="#141010"/>')
                else:
                    o.append(f'<circle cx="{f1(hx - hr * 0.38)}" cy="{f1(hy - hr * 0.1)}" r="{f1(hr * 0.14)}" fill="#141010"/>'
                             f'<circle cx="{f1(hx + hr * 0.38)}" cy="{f1(hy - hr * 0.1)}" r="{f1(hr * 0.14)}" fill="#141010"/>')
                if mode == "woman" or (mode in ("full", "turned") and side == -1 and k == 0):
                    o.append(fill([(hx - hr * 1.2, hy + hr * 0.7), (hx - hr * 1.15, hy - hr * 0.5), (hx, hy - hr * 1.3),
                                   (hx + hr * 1.15, hy - hr * 0.5), (hx + hr * 1.2, hy + hr * 0.7), (hx + hr * 0.85, hy - hr * 0.2),
                                   (hx, hy - hr * 0.9), (hx - hr * 0.85, hy - hr * 0.2)], "#3E6A48", seed=700 + k))
                    o.append(f'<ellipse cx="{f1(hx + hr * 0.9)}" cy="{f1(hy + hr * 1.9)}" rx="{f1(hr * 0.75)}" ry="{f1(hr * 0.5)}" fill="#C8C0A8"/>')
                for j in range(3):
                    o.append(ink([(hx - hr * 0.6 + j * hr * 0.6, hy + hr * 0.3), (hx - hr * 0.6 + j * hr * 0.6, hy + hr * 1.6)],
                                 w=max(1, hr * 0.07), seed=710 + j + k, color="#B8CCD0", opacity=0.6, taper=(0.3, 0.3)))
    for k in range(4):
        t = k / 4
        o.append(f'<circle cx="{f1(cx)}" cy="{f1(cy - r * 0.85 + t * r * 0.6)}" r="{f1(r * 0.04 * (1 - t * 0.6))}" fill="#F2D28A"/>')
    return clip(f'M{cx - r},{cy} a{r},{r} 0 1,0 {2 * r},0 a{r},{r} 0 1,0 {-2 * r},0Z', "".join(o))


# ======================================================================= layers
def bg(st=None):
    st = S(st)
    o = []
    # ---------- ceiling: ribbed painted metal ----------
    o.append(fill([(0, 0), (1080, 0), (1080, 250), (0, 190)], dark(PANEL), smooth=False))
    for k in range(9):
        y = 30 + k * 22
        o.append(line([(0, y - 8 + k * 2), (1080, y + 40 + k * 2)], w=2.6, seed=10 + k, col=dark(dark(PANEL)), op=0.7,
                      taper=(0.01, 0.01)))
        o.append(line([(0, y - 5 + k * 2), (1080, y + 43 + k * 2)], w=1.4, seed=30 + k, col=PANEL, op=0.6, taper=(0.01, 0.01)))
    # ---------- left: the folding door (two glass leaves) + the door pillar ----------
    x0, y0, x1, y1 = DOOR
    o.append(fill([(x0, y0), (x1 + 30, y0 + 10), (x1 + 30, y1), (x0, y1 + 20)], RUBBER, smooth=False))
    o.append(fill([(8, 200), (68, 204), (68, 1560), (8, 1570)], "#1A2830", smooth=False))      # glass leaf 1
    o.append(fill([(82, 206), (140, 210), (140, 1550), (82, 1556)], "#1A2830", smooth=False))  # glass leaf 2
    # the rain world behind the door glass: a bank of fog lit faintly, wet road edge
    o.append(fill([(8, 900), (140, 880), (140, 1550), (8, 1560)], "#24363C", smooth=False))
    o.append(fill([(8, 1300), (140, 1290), (140, 1550), (8, 1560)], "#2E2E2A", smooth=False))
    r = rng(40)
    for k in range(26):
        x = r.uniform(12, 136)
        y = r.uniform(220, 1500)
        L = r.uniform(30, 90)
        o.append(ink([(x, y), (x + r.uniform(-3, 3), y + L * 0.5), (x + r.uniform(-4, 4), y + L)], w=2.2, seed=41 + k,
                     color="#9AB0B4", opacity=0.55, taper=(0.4, 0.2)))
        o.append(f'<circle cx="{f1(x)}" cy="{f1(y + L)}" r="3.2" fill="#B8C8C8" fill-opacity="0.6"/>')
    for xx in (70, 76, 144):
        o.append(fill([(xx, 196), (xx + 10, 196), (xx + 10, 1570), (xx, 1570)], STEEL, smooth=False))
        o.append(fill([(xx + 6, 196), (xx + 10, 196), (xx + 10, 1570), (xx + 6, 1570)], dark(STEEL), smooth=False))
    for yy in (700, 1100):
        o.append(fill([(8, yy), (150, yy + 4), (150, yy + 14), (8, yy + 10)], STEEL, smooth=False))
    o.append(outline([(x0 + 4, y0 + 20), (x1 + 26, y0 + 30), (x1 + 26, y1 - 10), (x0 + 4, y1)], w=3.0, seed=50, smooth=False))
    # ---------- wall between the door and the pillar: painted panel with damp stains and notices ----------
    wall = [(170, 190), (560, 236), (560, 1480), (170, 1500)]
    o.append(fill(wall, PANEL, smooth=False))
    o.append(clip(wall, damask(170, 190, 560, 1500, 92, 70, dark(PANEL), "#355258", op=0.35), smooth=False))
    o.append(fill([(170, 190), (560, 236), (560, 262), (170, 222)], light(PANEL), smooth=False))   # top trim
    o.append(rivets(180, 232, 552, 268, 12, 75))
    o.append(rust(Polygon([(180, 1300), (550, 1290), (550, 1470), (180, 1480)]), 60, 76))
    for k, (x, y, L) in enumerate([(220, 300, 160), (480, 330, 120), (300, 1260, 140)]):
        o.append(crack(x, y, L, 80 + k, ang=1.4, w=2.0, col=dark(PANEL)))
    # water stain under the window seal
    o.append(fill([(200, 260), (330, 270), (320, 420), (290, 520), (250, 440), (210, 380)], "#2F4A50", seed=85, op=0.5))
    # the depot notice: route and fares (paper, pinned, curling)
    n = [(220, 560), (500, 548), (506, 900), (226, 912)]
    o.append(fill(n, BONE, seed=90))
    o.append(fill([(470, 548), (500, 548), (506, 900), (480, 902)], dark(BONE), seed=91, op=0.5))
    o.append(text(362, 610, "STATE TRANSPORT", 22, ACCENT, rot=-2.4))
    o.append(text(362, 642, "ROUTE 13  -  4417", 26, INK, rot=-2.4))
    rows = [("SONWADI", "-"), ("KUMBHAR PHATA", "1.50"), ("DEOWADI", "2.75"), ("GHAT TOP", "4.00"), ("GHATMALI", "4.50")]
    for k, (a, b) in enumerate(rows):
        y = 690 + k * 38
        o.append(text(246, y + 2 - k * 1.2, a, 19, INK, "DejaVu Sans", "normal", "start", rot=-2.4))
        o.append(text(484, y - 10 - k * 1.2, b, 19, INK, "DejaVu Sans", "normal", "end", rot=-2.4))
        o.append(dash_row((248, y + 10 - k * 1.2), (484, y - 2 - k * 1.2), 92 + k, dark(BONE), dash=(4, 7), gap=(3, 5), w=1.2,
                          op=0.7))
    o.append(text(362, 892, "LAST SERVICE 11:40 PM", 18, ACCENT, "DejaVu Sans", rot=-2.4))
    o.append(outline(n, w=2.6, seed=99, smooth=False))
    o.append(f'<circle cx="362" cy="568" r="6" fill="{ACCENT}"/>')
    # a hand-written warning slip tucked under the notice (Caveat), half torn
    sl = [(380, 930), (520, 922), (524, 1010), (386, 1022)]
    o.append(fill(sl, "#E2D6B8", seed=100))
    o.append(text(452, 966, "do not stop", 28, "#2A3A6A", "Caveat", "bold", rot=-3))
    o.append(text(452, 1000, "at 13 - T.", 26, "#2A3A6A", "Caveat", "bold", rot=-3))
    o.append(outline(sl, w=2.0, seed=101, smooth=False))
    # ---------- the pillar between wall and window ----------
    pil = [(560, 236), (652, 248), (652, 1010), (560, 1040)]
    o.append(fill(pil, dark(PANEL), smooth=False))
    o.append(fill([(560, 236), (580, 238), (580, 1036), (560, 1040)], PANEL, smooth=False))
    o.append(rivets(612, 300, 612, 980, 10, 110))
    # a lemon and seven green chillies on a thread, hung for luck from the pillar top
    o.append(line([(612, 260), (610, 300), (614, 340)], w=1.6, seed=120, col="#C8C0A0"))
    o.append(f'<ellipse cx="614" cy="358" rx="16" ry="20" fill="#C8B03A"/>'
             f'<ellipse cx="609" cy="352" rx="6" ry="8" fill="#E8D870"/>')
    for k in range(5):
        y = 384 + k * 22
        o.append(fill([(608, y), (620, y + 2), (616, y + 26), (612, y + 30)], "#3E6A2E", seed=121 + k))
    o.append(outline([(598, 342), (614, 336), (630, 350), (626, 374), (602, 374)], w=2.0, seed=130))
    # ---------- the painted rule above the window ----------
    pl = [(652, 252), (1080, 262), (1080, 380), (652, 384)]
    o.append(fill(pl, BUSRED, smooth=False))
    o.append(fill([(660, 262), (1080, 270), (1080, 374), (660, 376)], "#E6D8B6", smooth=False))
    o.append(text(866, 312, "NEVER STOP AT", 40, INK, rot=0.9, spacing=2))
    o.append(text(866, 362, "MILESTONE 13", 46, ACCENT, rot=0.9, spacing=3))
    o.append(dots(Polygon([(660, 262), (1080, 270), (1080, 374), (660, 376)]), 160, 140, "#B8A888", r=(0.8, 2.2), op=0.6))
    o.append(ticks(Polygon([(660, 262), (1080, 270), (1080, 374), (660, 376)]), 30, 141, "#8E7E62", ang=0.1, ln=(6, 16),
                   w=1.4, op=0.5))
    o.append(outline(pl, w=3.0, seed=142, smooth=False))
    # ---------- the window: outside world, frame, seal ----------
    o.append(outside(st))
    wf = [(652, 384), (1080, 380), (1080, 1004), (652, 1010)]
    o.append(outline(wf, w=5.0, seed=150, smooth=False))
    o.append(fill([(652, 384), (668, 384), (668, 1010), (652, 1010)], RUBBER, smooth=False))
    o.append(fill([(652, 994), (1080, 990), (1080, 1012), (652, 1016)], RUBBER, smooth=False))
    # ---------- the dash under the window ----------
    dash = [(560, 1004), (1080, 996), (1080, 1300), (560, 1320)]
    o.append(fill(dash, "#2A2622", smooth=False))
    o.append(fill([(560, 1004), (1080, 996), (1080, 1030), (560, 1040)], "#3A342E", smooth=False))
    # speedometer and the bus clock (round dials with numbers)
    for k, (cx, cy, rr) in enumerate([(760, 1130, 62), (940, 1120, 56)]):
        o.append(f'<circle cx="{cx}" cy="{cy}" r="{rr + 8}" fill="{STEEL}"/><circle cx="{cx}" cy="{cy}" r="{rr}" fill="#E4D8BC"/>')
        o.append(f'<circle cx="{cx - 4}" cy="{cy - 4}" r="{rr}" fill="none"/>')
        for t in range(12):
            a = t / 12 * 2 * np.pi
            p0 = (cx + np.cos(a) * rr * 0.82, cy + np.sin(a) * rr * 0.82)
            p1 = (cx + np.cos(a) * rr * 0.95, cy + np.sin(a) * rr * 0.95)
            o.append(ink([p0, p1], w=2.0, seed=160 + k * 20 + t, smooth=False, taper=(0.1, 0.1)))
        o.append(outline([(cx + np.cos(a) * (rr + 8), cy + np.sin(a) * (rr + 8)) for a in np.linspace(0, 6.2, 18)], w=3.0,
                         seed=190 + k))
    o.append(text(760, 1170, "KM/H", 12, INK, "DejaVu Sans"))
    for k, v in enumerate([0, 20, 40, 60, 80]):
        a = np.radians(140 + k * 65)
        o.append(text(760 + np.cos(a) * 40, 1134 + np.sin(a) * 40, str(v), 11, INK, "DejaVu Sans"))
    # needle on the speedo
    a = np.radians(140 + 1.2 * 65)
    o.append(ink([(760, 1130), (760 + np.cos(a) * 50, 1130 + np.sin(a) * 50)], w=3.0, seed=196, color=ACCENT, taper=(0.1, 0.6)))
    o.append(clock_hands(940, 1120, 56, st["clock"]))
    o.append(text(940, 1160, "4417", 11, INK, "DejaVu Sans"))
    o.append(text(636, 1110, "STOP", 15, "#C8BEA6", "DejaVu Sans"))
    for k in range(4):   # toggle switches
        sx = 1010 + (k % 2) * 34
        sy = 1060 + (k // 2) * 60
        o.append(f'<rect x="{sx - 9}" y="{sy - 9}" width="18" height="18" rx="3" fill="{STEEL}"/>')
        o.append(ink([(sx, sy), (sx + 6, sy - 16)], w=3.4, seed=200 + k, color="#C8C4B4", smooth=False, taper=(0.1, 0.4)))
    o.append(ticks(Polygon(dash), 60, 210, "#4A4238", ang=0.2, ln=(6, 14), w=1.4, op=0.6))
    o.append(outline(dash, w=3.4, seed=211, smooth=False))
    # ---------- the convex mirror on its arm, top centre ----------
    o.append(rod((470, 0), (520, 120), 6, 6, STEEL, 220))
    o.append(f'<circle cx="520" cy="190" r="86" fill="{RUBBER}"/>')
    o.append(mirror_view(st, 520, 190, 76))
    o.append(f'<path d="M462,150 A70,70 0 0 1 560,128" fill="none"/>')
    o.append(ink([(468, 156), (500, 128), (540, 124)], w=5, seed=221, color="#DDE8E8", opacity=0.55, taper=(0.3, 0.4)))
    o.append(outline([(520 + np.cos(a) * 86, 190 + np.sin(a) * 86) for a in np.linspace(0, 6.2, 24)], w=3.4, seed=222))
    # ---------- the bell rope along the ceiling and the brass bell over the driver ----------
    o.append(ink([(170, 140), (420, 182), (700, 214), (1000, 236), (1080, 240)], w=5.5, seed=230, color="#B8A880",
                 taper=(0.01, 0.01), wobble=0.4))
    o.append(ink([(170, 140), (420, 182), (700, 214), (1000, 236), (1080, 240)], w=1.6, seed=231, color="#6A5A40",
                 taper=(0.01, 0.01), wobble=0.4, opacity=0.8))
    bel = [(1000, 228), (1030, 228), (1044, 270), (986, 270)]
    o.append(fill(bel, GOLD, seed=232))
    o.append(fill([(1016, 228), (1030, 228), (1044, 270), (1022, 270)], dark(GOLD), seed=233))
    o.append(outline(bel, w=2.6, seed=234))
    return "".join(o)


def clock_hands(cx, cy, rr, hm):
    h, m = map(int, hm.split(":"))
    am = np.radians(m * 6 - 90)
    ah = np.radians((h % 12) * 30 + m * 0.5 - 90)
    o = [ink([(cx, cy), (cx + np.cos(ah) * rr * 0.5, cy + np.sin(ah) * rr * 0.5)], w=5.0, seed=240, smooth=False, taper=(0.1, 0.5)),
         ink([(cx, cy), (cx + np.cos(am) * rr * 0.8, cy + np.sin(am) * rr * 0.8)], w=3.4, seed=241, smooth=False, taper=(0.1, 0.6)),
         f'<circle cx="{cx}" cy="{cy}" r="4" fill="{INK}"/>']
    return "".join(o)


def glass_mask(st=None):
    x0, y0, x1, y1 = WIN
    return (fill([(x0 + 14, y0 + 4), (x1, y0), (x1, y1 - 10), (x0 + 14, y1 - 8)], "#fff", smooth=False)
            + fill([(8, 200), (68, 204), (68, 1560), (8, 1570)], "#fff", smooth=False)
            + fill([(82, 206), (140, 210), (140, 1550), (82, 1556)], "#fff", smooth=False))


def window_spill(st=None):
    """cool light from the fogged window, falling leftward across the cab"""
    return fill([(660, 392), (1080, 392), (1080, 1000), (560, 1500), (260, 1500), (300, 700)], "#fff", smooth=False)


def door_spill(st=None):
    return fill([(0, 200), (150, 200), (420, 1200), (0, 1600)], "#fff", smooth=False)


# ======================================================================= the wheel, the hump, items, the bulb
def wheel(st=None):
    """steering wheel in front of Tukaram, seen steeply from the side (a narrow ellipse), cut by the right edge"""
    o = []
    cx, cy = 1004, 1500
    o.append(rod((1080, 1700), (1004, 1500), 18, 14, "#2A2420", 250))           # column
    rim = [(cx + np.cos(a) * 64, cy + np.sin(a) * 170) for a in np.linspace(0, 2 * np.pi, 40, endpoint=False)]
    inner = [(cx + np.cos(a) * 48, cy + np.sin(a) * 150) for a in np.linspace(0, 2 * np.pi, 40, endpoint=False)]
    o.append(f'<path d="{pts_d(smooth_pts(rim))}{pts_d(smooth_pts(inner))}" fill="#1E1A18" fill-rule="evenodd"/>')
    o.append(ink([(cx - 58, cy - 60), (cx - 64, cy), (cx - 58, cy + 70)], w=5, seed=251, color="#5A524A", taper=(0.3, 0.3)))
    for a in (0.0, 2.2, 4.1):   # spokes
        o.append(rod((cx, cy), (cx + np.cos(a) * 52, cy + np.sin(a) * 152), 7, 5, "#3A3430", 252 + int(a * 10)))
    o.append(f'<ellipse cx="{cx}" cy="{cy}" rx="20" ry="40" fill="#3A3430"/>')
    o.append(outline(rim, w=3.0, seed=260))
    return "".join(o)


def hump(st=None):
    """the engine hump between door and driver: a steel box with a padded rexine top, worn and patched"""
    o = []
    top = [(300, 1560), (820, 1520), (900, 1600), (360, 1660)]
    front = [(360, 1660), (900, 1600), (930, 1920), (360, 1920)]
    o.append(fill(front, "#2E3A3A", smooth=False))
    o.append(fill([(700, 1622), (900, 1600), (930, 1920), (720, 1920)], "#22302F", smooth=False))
    for k in range(7):   # louvres
        y = 1700 + k * 30
        o.append(ink([(400, y), (860, y - 30)], w=3.0, seed=300 + k, taper=(0.05, 0.05)))
        o.append(ink([(400, y + 4), (860, y - 26)], w=1.4, seed=310 + k, color="#5A6A68", taper=(0.05, 0.05), opacity=0.8))
    o.append(rust(Polygon(front), 70, 320))
    o.append(fill(top, SEAT, smooth=False))
    o.append(fill([(300, 1560), (820, 1520), (830, 1532), (310, 1574)], light(SEAT), smooth=False))
    # rexine seams, a cloth patch stitched on, cracks in the vinyl
    o.append(dash_row((330, 1590), (850, 1550), 330, dark(SEAT), dash=(8, 12), gap=(5, 8), w=1.6))
    patch = [(560, 1580), (650, 1572), (656, 1620), (566, 1628)]
    o.append(fill(patch, "#6A5A3E", seed=331))
    o.append(dash_row(patch[0], patch[1], 332, BONE, dash=(4, 6), gap=(3, 5), w=1.2))
    o.append(dash_row(patch[3], patch[2], 333, BONE, dash=(4, 6), gap=(3, 5), w=1.2))
    o.append(crack(420, 1600, 50, 334, ang=0.1, w=1.6, col=dark(SEAT)))
    o.append(outline(top, w=3.4, seed=335, smooth=False))
    o.append(outline(front, w=3.6, seed=336, smooth=False))
    return "".join(o)


def items(st=None):
    """on the hump: the wooden ticket rack, the steel tumbler of tea, the folded newspaper"""
    st = S(st)
    o = []
    # ticket rack: a small wooden board with spring clips holding colour-coded ticket stacks (fare printed)
    rk = [(380, 1530), (560, 1514), (572, 1590), (392, 1608)]
    o.append(fill(rk, WOOD, smooth=False))
    o.append(woodgrain(384, 1520, 566, 1600, 340, dark(WOOD), rows=4, knots=1, op=0.6, w=1.4))
    cols = ["#D8C9A0", "#C8A0A0", "#A8C0A0", "#A8B0C8", "#D8B070"]
    fares = ["1.50", "2.75", "4.00", "4.50", "0.50"]
    for k in range(5):
        x = 396 + k * 34
        y = 1522 - k * 3
        stack = [(x, y), (x + 28, y - 2), (x + 30, y + 58), (x + 2, y + 60)]
        o.append(fill(stack, cols[k], smooth=False))
        for j in range(5):
            o.append(ink([(x + 2, y + 10 + j * 9), (x + 28, y + 8 + j * 9)], w=1.0, seed=350 + k * 10 + j, opacity=0.5,
                         taper=(0.1, 0.1)))
        o.append(text(x + 15, y + 22, fares[k], 9, INK, "DejaVu Sans"))
        o.append(outline(stack, w=1.8, seed=360 + k, smooth=False))
        o.append(rod((x + 4, y - 4), (x + 26, y - 6), 3, 3, TIN, 370 + k))
    o.append(outline(rk, w=2.8, seed=380, smooth=False))
    # steel tumbler of tea (Tukaram's), with a dribble of tea down its side
    tx, ty = 760, 1520
    tb = [(tx - 30, ty - 84), (tx + 30, ty - 84), (tx + 24, ty), (tx - 24, ty)]
    o.append(fill(tb, STEEL, smooth=False))
    o.append(fill([(tx + 6, ty - 84), (tx + 30, ty - 84), (tx + 24, ty), (tx + 6, ty)], dark(STEEL), smooth=False))
    o.append(fill([(tx - 22, ty - 82), (tx - 12, ty - 82), (tx - 10, ty - 4), (tx - 18, ty - 4)], light(STEEL), smooth=False))
    o.append(f'<ellipse cx="{tx}" cy="{ty - 84}" rx="30" ry="9" fill="{light(STEEL)}"/>'
             f'<ellipse cx="{tx}" cy="{ty - 83}" rx="25" ry="6.5" fill="#6A3E1E"/>')
    o.append(ink([(tx + 14, ty - 76), (tx + 16, ty - 40), (tx + 13, ty - 14)], w=3.0, seed=390, color="#7A4A22", opacity=0.7))
    o.append(outline(tb, w=2.8, seed=391, smooth=False))
    for k in range(3):     # ring lines on the tumbler
        o.append(ink([(tx - 28, ty - 60 + k * 22), (tx + 28, ty - 60 + k * 22)], w=1.3, seed=392 + k, opacity=0.5,
                     taper=(0.1, 0.1)))
    # the folded newspaper (Marathi daily masthead in English letters)
    np_ = [(600, 1600), (740, 1586), (760, 1640), (614, 1656)]
    o.append(fill(np_, "#D6CCB2", smooth=False))
    o.append(text(676, 1616, "SAHYADRI TIMES", 13, INK, rot=-5))
    for k in range(4):
        o.append(ink([(618, 1626 + k * 7), (742, 1612 + k * 7)], w=1.2, seed=400 + k, opacity=0.5, taper=(0.1, 0.1)))
    o.append(outline(np_, w=2.0, seed=404, smooth=False))
    return "".join(o)


def pole(st=None):
    """the conductor's steel grab pole by the door: foreground framing with a lit edge"""
    return (rod((188, 0), (196, 1920), 13, 13, STEEL, 450, hi="#E4E0D0", dk="#4A4840")
            + "".join(f'<rect x="{180}" y="{y}" width="24" height="10" fill="{dark(STEEL)}"/>' for y in (420, 1180)))


def _shade_pts():
    """conical tin shade: apex up-right, mouth opening down-left (toward Kishan and the wall)"""
    bx, by = BULB
    ax, ay = bx + 70, by - 70        # apex
    mx, my = bx - 8, by + 8           # centre of the mouth
    return (ax, ay), (mx, my)


def lamp(st=None):
    bx, by = BULB
    (ax, ay), (mx, my) = _shade_pts()
    o = [rod((ax + 30, 0), (ax, ay), 4, 4, STEEL, 460)]
    sh = [(ax - 6, ay - 8), (ax + 8, ay + 6), (mx + 52, my + 40), (mx - 40, my - 50)]
    o.append(fill(sh, "#5A5A50", seed=461))
    o.append(fill([(ax + 8, ay + 6), (mx + 52, my + 40), (mx + 30, my + 30), (ax, ay + 4)], "#3E3E36", seed=462))
    o.append(outline(sh, w=3.0, seed=463))
    o.append(f'<ellipse cx="{mx + 6}" cy="{my - 5}" rx="66" ry="22" transform="rotate(42 {mx + 6} {my - 5})" fill="#2A2A24"/>')
    o.append(ink([(ax - 4, ay - 4), (mx - 34, my - 44)], w=3, seed=464, color="#8A8A7E", opacity=0.6, taper=(0.2, 0.2)))
    return "".join(o)


def lamp_inner(st=None):
    (ax, ay), (mx, my) = _shade_pts()
    return f'<ellipse cx="{mx + 6}" cy="{my - 5}" rx="60" ry="18" transform="rotate(42 {mx + 6} {my - 5})" fill="#fff"/>'


def pull_cord(x=600, y=430):
    """the bell cord hanging from the ceiling rope, down to where a standing conductor can grab it"""
    o = [ink([(x + 20, 205), (x + 8, 300), (x, y)], w=4.5, seed=470, color="#B8A880", taper=(0.02, 0.05), wobble=0.3)]
    o.append(ink([(x + 18, 205), (x + 6, 300), (x - 2, y)], w=1.4, seed=471, color="#6A5A40", taper=(0.02, 0.05), opacity=0.8))
    o.append(fill([(x - 8, y - 4), (x + 8, y - 4), (x + 10, y + 30), (x - 10, y + 30)], WOOD, seed=472))   # wooden toggle
    o.append(outline([(x - 8, y - 4), (x + 8, y - 4), (x + 10, y + 30), (x - 10, y + 30)], w=2.0, seed=473))
    return "".join(o)


def stop_core(st=None):
    return f'<circle cx="{STOP[0]}" cy="{STOP[1]}" r="13" fill="#fff"/>'


def story_woman(dx=0.0, dy=0.0):
    """the shadow nobody casts: a woman in profile facing right, her pallu drawn over her head, a baby's head on her
    shoulder, one hand reaching toward Kishan's shoulder. From the bulb she would have to stand right behind him."""
    x, y = 228 + dx, 470 + dy
    s = 1.0
    P = lambda pts: [(x + px * s, y + py * s) for px, py in pts]
    # head + pallu in profile: the cloth hood peaks over the crown, the face profile (brow, nose, lips, chin) to the right
    head = P([(-44, 60), (-52, 0), (-40, -54), (-6, -84), (34, -80), (56, -50), (62, -20), (76, 0), (64, 10), (68, 26),
              (60, 34), (62, 48), (50, 60), (44, 84), (30, 110), (60, 150), (100, 200), (110, 300), (-60, 300), (-70, 160)])
    baby = P([(-70, 120), (-96, 96), (-112, 60), (-100, 30), (-70, 24), (-50, 50), (-46, 100)])
    arm = P([(80, 200), (150, 230), (220, 236), (252, 226), (260, 240), (230, 256), (160, 258), (90, 240)])
    fingers = "".join(ink(P([(248, 230 + k * 7), (270, 228 + k * 8), (284, 232 + k * 9)]), w=7, seed=8010 + k, color="#fff",
                          taper=(0.05, 0.6)) for k in range(4))
    return (fill(head, "#fff", seed=8000, wob=0.3) + fill(baby, "#fff", seed=8001, wob=0.3) + fill(arm, "#fff", seed=8002)
            + fingers)
