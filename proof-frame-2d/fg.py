"""Switchboard (in perspective), the keyshelf desk with plugs and keys, the desk lamp, props, both hands."""
import numpy as np
from shapely.geometry import Polygon, box
from kit import (fill, gfill, outline, line, fine, clip, ticks, dots, dash_row, woodgrain, poly, smooth_pts, rng,
                 finger, capsule_chain, rng)
from ink import ink, ink_outline, pts_d, f1
from palette import (BONE, INK, COOL, WARM, ACCENT, WOOD, BRASS, UMBER, SKIN, KNIT, tone, dark, light)

LAMP = (196, 1380)            # the bulb: the scene's warm key light
BOARD = [(-14, 250), (282, 372), (282, 1322), (-14, 1470)]   # face quad: TL, TR, BR, BL
JACK13 = None


def bil(u, v, Q=BOARD):
    """bilinear map from board (u right, v down) to screen, with perspective foreshortening on u"""
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = Q
    # perspective: equal steps in depth get shorter toward the far edge
    uu = u / (1 + 0.55 * (1 - u)) * 1.55 if False else (np.sinh(u * 0.9) / np.sinh(0.9)) ** 0.85
    top = np.array([x0 + (x1 - x0) * uu, y0 + (y1 - y0) * uu])
    bot = np.array([x3 + (x2 - x3) * uu, y3 + (y2 - y3) * uu])
    return top + (bot - top) * v


def scale_at(u):
    return 1.0 - 0.38 * u


def board():
    global JACK13
    out = []
    Q = BOARD
    # cabinet: oak frame around the panel, cornice on top
    frame_ = [(-30, 200), (300, 336), (300, 1336), (-30, 1500)]
    out.append(fill(frame_, WOOD, smooth=False))
    out.append(fill([(282, 340), (300, 336), (300, 1336), (282, 1330)], dark(WOOD), smooth=False))
    out.append(fill([(-30, 180), (310, 318), (310, 346), (-30, 214)], light(WOOD), smooth=False))
    out.append(fill([(-30, 206), (310, 340), (310, 352), (-30, 222)], dark(WOOD), smooth=False))
    out.append(line([(-30, 180), (310, 318)], w=4, seed=2000))
    out.append(line([(-30, 222), (310, 352)], w=3.4, seed=2001))
    out.append(woodgrain(200, 400, 296, 1320, 2002, dark(WOOD), horizontal=False, rows=4, knots=1, op=0.6))
    # the panel itself: black bakelite
    out.append(fill(Q, "#1F1915", smooth=False))
    # jack field: label strip, lamp row, jack row - repeated down the panel
    rows = 12
    cols = 6
    for i in range(rows):
        v0 = 0.04 + i * 0.079
        # ivory designation strip
        strip = [bil(0, v0), bil(1, v0), bil(1, v0 + 0.018), bil(0, v0 + 0.018)]
        out.append(fill(strip, BONE, smooth=False))
        out.append(fill([strip[0], strip[1], bil(1, v0 + 0.006), bil(0, v0 + 0.006)], light(BONE), smooth=False))
        for j in range(cols):
            u = (j + 0.5) / cols
            s = scale_at(u)
            # number on the strip
            p = bil(u, v0 + 0.0155)
            num = (101 + i * cols + j) if i < 4 else ((i - 4) * cols + (cols - 1 - j) + 1)
            if True:
                out.append(f'<text x="{f1(p[0])}" y="{f1(p[1])}" font-family="DejaVu Sans" font-weight="bold" '
                           f'font-size="{f1(13 * s)}" fill="{INK}" text-anchor="middle" '
                           f'transform="rotate(23 {f1(p[0])} {f1(p[1])}) scale(1 1)">{num}</text>')
            # lamp cap (opal dome); Line 13 is lit red
            lp = bil(u, v0 + 0.033)
            lit = (num == 13)
            r_ = 7.5 * s
            col = ACCENT if lit else "#4A3E34"
            out.append(f'<ellipse cx="{f1(lp[0])}" cy="{f1(lp[1])}" rx="{f1(r_ * 0.8)}" ry="{f1(r_)}" fill="{col}"/>')
            out.append(f'<ellipse cx="{f1(lp[0] - r_ * 0.25)}" cy="{f1(lp[1] - r_ * 0.3)}" rx="{f1(r_ * 0.28)}" '
                       f'ry="{f1(r_ * 0.35)}" fill="{"#FFD9B0" if lit else "#7A6A5A"}"/>')
            # jack: brass ring with a dark socket
            jp = bil(u, v0 + 0.058)
            r2 = 9.5 * s
            out.append(f'<ellipse cx="{f1(jp[0])}" cy="{f1(jp[1])}" rx="{f1(r2 * 0.78)}" ry="{f1(r2)}" fill="{BRASS}"/>')
            out.append(f'<ellipse cx="{f1(jp[0] + 1)}" cy="{f1(jp[1] + 1)}" rx="{f1(r2 * 0.42)}" ry="{f1(r2 * 0.55)}" '
                       f'fill="#0A0705"/>')
            out.append(f'<path d="M{f1(jp[0] - r2 * 0.7)},{f1(jp[1] + r2 * 0.3)} a{f1(r2 * 0.78)},{f1(r2)} 0 0 0 '
                       f'{f1(r2 * 1.2)},{f1(r2 * 0.5)}" fill="none"/>')
            out.append(ink([(jp[0] - r2 * 0.55, jp[1] - r2 * 0.7), (jp[0] - r2 * 0.75, jp[1]), (jp[0] - r2 * 0.5, jp[1] + r2 * 0.7)],
                           w=2.0 * s, seed=2100 + num, color=light(BRASS), taper=(0.3, 0.3), wobble=0.1))
            if lit:
                JACK13 = (jp, lp)
    # panel seams and screws
    for i in range(1, 3):
        v = i / 3
        out.append(line([bil(0, v - 0.005), bil(1, v - 0.005)], w=2.2, seed=2300 + i, col="#3A302A"))
    for (u, v) in [(0.03, 0.01), (0.97, 0.01), (0.03, 0.99), (0.97, 0.99)]:
        p = bil(u, v)
        out.append(f'<circle cx="{f1(p[0])}" cy="{f1(p[1])}" r="3.2" fill="{BRASS}"/>')
    out.append(outline(Q, w=4.4, seed=2310, smooth=False, breaks=2))
    # cords already plugged into the board, hanging in heavy arcs down to the shelf
    cords = [((0.25, 0.12), (300, 1470), 140), ((0.55, 0.28), (420, 1466), 120), ((0.2, 0.44), (250, 1480), 90),
             ((0.7, 0.52), (360, 1470), 70)]
    for k, ((u, j), end, sag) in enumerate(cords):
        v = 0.04 + int(j / 0.079) * 0.079 + 0.058
        p = bil(u, v)
        s = scale_at(u)
        # the plug sitting in the jack: brass collar + handle pointing out toward us
        out.append(ink([p, p + (16 * s, 14 * s), p + (36 * s, 30 * s)], w=17 * s, seed=2400 + k, color="#2A211B",
                       taper=(0.02, 0.1), wobble=0.1, smooth=False))
        out.append(ink([p + (2, 1), p + (12 * s, 9 * s)], w=19 * s, seed=2410 + k, color=BRASS, taper=(0.02, 0.02),
                       wobble=0.1, smooth=False))
        a = p + (36 * s, 30 * s)
        mid = ((a[0] + end[0]) / 2 + 10, max(a[1], end[1]) + sag * 0.2)
        cpts = [a, (a[0] + 20, a[1] + 60), mid, (end[0] - 20, end[1] - 80), end]
        out.append(ink(cpts, w=7.5, seed=2420 + k, color="#2E2620", taper=(0.02, 0.02), wobble=0.6, swell=0.1))
        out.append(ink([(x - 2.2, y) for x, y in cpts], w=2.0, seed=2430 + k, color="#7A6A5A", taper=(0.2, 0.3),
                       wobble=0.6, opacity=0.8))
    return "".join(out)


# ----------------------------------------------------------------- desk
DESK_TOP = 1440
DESK_EDGE = 1612


def plug(x, y, s, seed, tall=1.0):
    """an upright cord plug resting in the shelf: brass sleeve, bakelite handle, brass tip"""
    out = []
    h = 74 * s * tall
    out.append(f'<ellipse cx="{f1(x)}" cy="{f1(y + 2)}" rx="{f1(15 * s)}" ry="{f1(5 * s)}" fill="#0E0A08"/>')
    body = [(x - 10 * s, y), (x - 9 * s, y - h * 0.62), (x - 6 * s, y - h * 0.8), (x + 6 * s, y - h * 0.8),
            (x + 9 * s, y - h * 0.62), (x + 10 * s, y)]
    out.append(fill(body, "#2A211B", smooth=False))
    out.append(fill([(x - 10 * s, y), (x - 9 * s, y - h * 0.62), (x - 6 * s, y - h * 0.8), (x - 3 * s, y - h * 0.8),
                     (x - 4 * s, y)], "#5C4A3C", smooth=False))
    for k in range(4):   # grip rings
        yy = y - h * (0.12 + k * 0.12)
        out.append(ink([(x - 9.5 * s, yy), (x, yy + 2 * s), (x + 9.5 * s, yy)], w=1.6 * s, seed=seed + k, taper=(0.2, 0.2),
                       wobble=0.1, smooth=False))
    out.append(fill([(x - 4 * s, y - h * 0.8), (x + 4 * s, y - h * 0.8), (x + 3.5 * s, y - h), (x - 3.5 * s, y - h)], BRASS,
                    smooth=False))
    out.append(f'<circle cx="{f1(x)}" cy="{f1(y - h)}" r="{f1(4 * s)}" fill="{light(BRASS)}"/>')
    out.append(outline(body, w=2.8 * s, seed=seed + 9, smooth=False, breaks=1))
    return "".join(out)


def key(x, y, s, seed, tilt=0.0):
    """a lever key: brass base plate, a short lever with a bakelite knob"""
    out = []
    out.append(fill([(x - 14 * s, y), (x + 14 * s, y), (x + 12 * s, y + 8 * s), (x - 12 * s, y + 8 * s)], BRASS,
                    smooth=False))
    out.append(fill([(x - 14 * s, y), (x + 14 * s, y), (x + 14 * s, y + 2.5 * s), (x - 14 * s, y + 2.5 * s)],
                    light(BRASS), smooth=False))
    top = (x + tilt * 22 * s, y - 30 * s)
    out.append(ink([(x, y + 2), top], w=5 * s, seed=seed, color="#8A8478", taper=(0.02, 0.02), wobble=0.1, smooth=False))
    out.append(f'<ellipse cx="{f1(top[0])}" cy="{f1(top[1])}" rx="{f1(8 * s)}" ry="{f1(9.5 * s)}" fill="#2A211B"/>')
    out.append(f'<circle cx="{f1(top[0] - 2.5 * s)}" cy="{f1(top[1] + 2.5 * s)}" r="{f1(2.4 * s)}" fill="#8A7060"/>')
    out.append(ink([(x - 14 * s, y + 8 * s), (x + 12 * s, y + 8 * s)], w=2.2 * s, seed=seed + 1, smooth=False,
                   taper=(0.1, 0.1)))
    return "".join(out)


def desk():
    out = []
    # top surface (seen from above): oak, two planks
    top = [(-20, DESK_TOP), (1100, DESK_TOP), (1100, DESK_EDGE), (-20, DESK_EDGE)]
    out.append(fill(top, "#8E5A30", smooth=False))
    out.append(fill([(-20, 1528), (1100, 1526), (1100, 1532), (-20, 1534)], "#5E3A1C", smooth=False))   # plank seam
    out.append(line([(-20, 1528), (1100, 1526)], w=2.4, seed=2500, wobble=0.4))
    out.append(woodgrain(-10, DESK_TOP + 8, 1090, 1524, 2501, "#5E3A1C", rows=6, knots=2, op=0.55))
    out.append(woodgrain(-10, 1536, 1090, DESK_EDGE - 8, 2502, "#5E3A1C", rows=5, knots=1, op=0.55))
    # front edge: rounded nosing catches the lamp
    out.append(fill([(-20, DESK_EDGE), (1100, DESK_EDGE), (1100, DESK_EDGE + 40), (-20, DESK_EDGE + 40)], "#6E4222",
                    smooth=False))
    out.append(fill([(-20, DESK_EDGE), (1100, DESK_EDGE), (1100, DESK_EDGE + 9), (-20, DESK_EDGE + 9)], "#C08A52",
                    smooth=False))
    out.append(line([(-20, DESK_EDGE), (1100, DESK_EDGE + 1)], w=3.6, seed=3100, wobble=0.5))
    out.append(line([(-20, DESK_EDGE + 40), (1100, DESK_EDGE + 41)], w=4.4, seed=3101, wobble=0.5))
    # front panel: dark, with brass position plates
    out.append(fill([(-20, DESK_EDGE + 40), (1100, DESK_EDGE + 40), (1100, 1960), (-20, 1960)], "#3E2614", smooth=False))
    out.append(woodgrain(-10, DESK_EDGE + 50, 1090, 1950, 3102, "#28180C", rows=12, knots=2, op=0.6))
    for k, x in enumerate((60, 940)):
        pl = [(x, 1690), (x + 110, 1690), (x + 110, 1724), (x, 1724)]
        out.append(fill(pl, BRASS, smooth=False))
        out.append(fill([(x, 1690), (x + 110, 1690), (x + 110, 1696), (x, 1696)], light(BRASS), smooth=False))
        out.append(f'<text x="{x + 55}" y="1714" font-family="DejaVu Serif" font-weight="bold" font-size="15" '
                   f'fill="{INK}" text-anchor="middle">{"POSITION 3" if k == 0 else "NIGHT"}</text>')
        out.append(outline(pl, w=2.4, seed=3110 + k, smooth=False))
        for sx in (x + 6, x + 104):
            out.append(f'<circle cx="{sx}" cy="1707" r="2.4" fill="{dark(BRASS)}"/>')
    return "".join(out)


def desk_items():
    out = []
    # rows of sockets with plugs standing in them (back row smaller)
    for k, x in enumerate(np.arange(300, 1100, 44)):
        out.append(plug(x, DESK_TOP + 34, 0.82, 2600 + k * 10, tall=1.0 - 0.15 * (k % 3 == 1)))
    for k, x in enumerate(np.arange(322, 1100, 44)):
        if 660 < x < 820:
            continue   # her hand rests here; those plugs are up in the board
        out.append(plug(x, DESK_TOP + 78, 0.95, 2800 + k * 10))
    # key row
    for k, x in enumerate(np.arange(300, 1100, 44)):
        out.append(key(x, 1556, 0.95, 3000 + k * 5, tilt=(0.5 if k in (3, 8) else -0.35 if k == 5 else 0)))
    return "".join(out)


def tickets():
    """call tickets on the shelf: the top one in her handwriting, pencil beside it"""
    out = []
    pad = [(360, 1566), (566, 1556), (572, 1606), (364, 1614)]
    out.append(fill([(364, 1572), (570, 1562), (576, 1612), (368, 1620)], dark(BONE), smooth=False))
    out.append(fill(pad, BONE, smooth=False))
    for k in range(3):
        yy = 1576 + k * 11
        out.append(fine([(372, yy + 2), (560, yy - 7)], w=1.2, seed=3200 + k, op=0.4, smooth=False))
    out.append(f'<text x="376" y="1588" font-family="Caveat" font-weight="600" font-size="19" fill="#2B2A30" '
               f'transform="rotate(-2.6 376 1588)">Line 13 - 3:13 a.m.</text>')
    out.append(f'<text x="378" y="1606" font-family="Caveat" font-weight="600" font-size="17" fill="#2B2A30" '
               f'transform="rotate(-2.6 378 1606)">caller says: <tspan fill="{ACCENT}">it\'s me</tspan></text>')
    out.append(outline(pad, w=2.6, seed=3210, smooth=False, breaks=2))
    # pencil, chewed end
    p0, p1 = np.array([600, 1600]), np.array([700, 1574])
    out.append(ink([p0, p1], w=9, seed=3220, color=WARM, taper=(0.02, 0.02), wobble=0.2, smooth=False))
    out.append(ink([p0 + (0, -2.5), p1 + (0, -2.5)], w=2.4, seed=3221, color=light(WARM), taper=(0.1, 0.1), smooth=False))
    out.append(ink([p0, p0 + (-14, 5)], w=7, seed=3222, color="#D8B890", taper=(0.02, 0.9), smooth=False))
    out.append(ink([p1, p1 + (9, -2.4)], w=9, seed=3223, color="#B06A5A", taper=(0.02, 0.02), smooth=False))
    out.append(ink([p0 + (0, 4.5), p1 + (0, 4.5)], w=2.2, seed=3224, taper=(0.1, 0.1), smooth=False))
    out.append(ink([p0 + (0, -4.5), p1 + (0, -4.5)], w=1.8, seed=3225, taper=(0.1, 0.1), smooth=False))
    return "".join(out)


def mug():
    """enamel tin mug, chipped, coffee gone cold - one thin thread of steam"""
    out = []
    x0, x1, y0, y1 = 934, 1040, 1440, 1550
    body = [(x0, y0), (x1, y0), (x1 - 3, y1), (x0 + 3, y1)]
    out.append(fill(body, "#D9D0BA", smooth=False))
    out.append(fill([(x0 + 70, y0), (x1, y0), (x1 - 3, y1), (x0 + 66, y1)], "#A59C88", smooth=False))
    out.append(fill([(x0, y1 - 12), (x1, y1 - 12), (x1 - 3, y1), (x0 + 3, y1)], COOL, smooth=False))   # blue rim band
    out.append(f'<ellipse cx="{(x0 + x1) / 2}" cy="{y0}" rx="{(x1 - x0) / 2}" ry="12" fill="#D9D0BA"/>')
    out.append(f'<ellipse cx="{(x0 + x1) / 2}" cy="{y0 + 2}" rx="{(x1 - x0) / 2 - 6}" ry="8" fill="#2A160C"/>')
    out.append(f'<ellipse cx="{(x0 + x1) / 2 - 14}" cy="{y0 + 1}" rx="12" ry="2.6" fill="#6A4A30"/>')
    # chips in the enamel (dark iron showing)
    for k, (cx, cy) in enumerate([(x0 + 18, y0 + 30), (x0 + 40, y0 + 70), (x1 - 12, y0 + 10)]):
        out.append(fill([(cx - 5, cy), (cx, cy - 4), (cx + 6, cy + 1), (cx + 1, cy + 5)], "#2A2A2A", smooth=False))
    # handle on the left (toward the lamp) - loop
    out.append(ink([(x0, y0 + 20), (x0 - 30, y0 + 24), (x0 - 34, y0 + 60), (x0 - 4, y0 + 74)], w=11, seed=3300,
                   color="#D9D0BA", taper=(0.02, 0.02), wobble=0.2))
    out.append(ink([(x0, y0 + 20), (x0 - 30, y0 + 24), (x0 - 34, y0 + 60), (x0 - 4, y0 + 74)], w=3, seed=3301,
                   taper=(0.05, 0.05), wobble=0.2))
    out.append(outline(body, w=3.4, seed=3302, smooth=False, breaks=2))
    out.append(ink([(x0, y0), (x0 + 30, y0 + 11), (x1 - 30, y0 + 11), (x1, y0)], w=2.8, seed=3303, taper=(0.1, 0.1)))
    # steam (translucent bone ribbons)
    for k in range(2):
        pts = [(984 + k * 18, 1426), (974 + k * 20, 1370), (996 + k * 10, 1320), (980 + k * 16, 1270), (994, 1220)]
        out.append(ink(pts, w=9 - 3 * k, seed=3310 + k, color=BONE, opacity=0.22, taper=(0.3, 0.6), wobble=2.0))
    return "".join(out)


def lamp():
    """gooseneck desk lamp at the lower-left, shade tipped UP toward her face - the key light"""
    out = []
    out.append(fill([(10, 1600), (140, 1600), (128, 1572), (24, 1572)], "#2C3438", smooth=False))
    out.append(fill([(10, 1600), (140, 1600), (138, 1594), (12, 1594)], "#55636A", smooth=False))
    out.append(outline([(10, 1600), (140, 1600), (128, 1572), (24, 1572)], w=3, seed=3400, smooth=False))
    neck = [(76, 1574), (62, 1520), (70, 1480), (100, 1452), (124, 1440)]
    out.append(ink(neck, w=11, seed=3401, color="#4A5458", taper=(0.02, 0.02), wobble=0.3))
    for k in range(10):
        t = k / 9
        i = min(int(t * 3.999), 3)
        f = t * 4 - i
        p = np.array(neck[i]) * (1 - f) + np.array(neck[i + 1]) * f
        out.append(ink([p + (-6, 2), p + (6, -2)], w=1.6, seed=3402 + k, smooth=False, taper=(0.2, 0.2)))
    # shade: a cone whose open mouth faces up and to the right (axis at -40 degrees)
    shade = [(156, 1322), (246, 1426), (180, 1462), (130, 1450), (112, 1410), (124, 1360)]
    out.append(fill(shade, "#2E4652", smooth=False))
    out.append(fill([(130, 1450), (180, 1462), (246, 1426), (200, 1430), (150, 1438)], "#1B2C35", smooth=False))
    out.append(fill([(124, 1360), (156, 1322), (150, 1350), (126, 1396)], "#4C6C78", smooth=False))
    # the open rim (an ellipse seen at an angle) with the hot inside
    out.append('<ellipse cx="201" cy="1374" rx="66" ry="22" transform="rotate(50 201 1374)" fill="#F2C877"/>')
    out.append('<ellipse cx="196" cy="1380" rx="50" ry="14" transform="rotate(50 196 1380)" fill="#FFF3D0"/>')
    out.append(outline(shade, w=4.0, seed=3420, smooth=False, breaks=2))
    rim = [(201 + np.cos(t) * 66 * np.cos(np.radians(50)) - np.sin(t) * 22 * np.sin(np.radians(50)),
            1374 + np.cos(t) * 66 * np.sin(np.radians(50)) + np.sin(t) * 22 * np.cos(np.radians(50)))
           for t in np.linspace(0, 2 * np.pi, 20, endpoint=False)]
    out.append(outline(rim, w=3.0, seed=3421, breaks=2))
    return "".join(out)


# ----------------------------------------------------------------- hands
SK, SKD, SKL = tone(SKIN)


def lifted_hand():
    """her right hand at the board: a palm-side hammer grip on the plug, the brass tip an inch from
    Line 13's jack. Lit hard by the lamp below."""
    out = []
    if JACK13 is None:
        board()
    jack = np.array(JACK13[0])
    d = np.array([0.877, 0.48])
    n = np.array([-0.48, 0.877])
    tip = jack + d * 16          # not in yet: the tip hovers a finger-width short of the jack
    c = lambda s: tip + d * s
    # cord first (behind the hand), out of the back of the plug and down to the shelf in a long arc
    cord = [c(112), c(140) + n * 6, c(150) + n * 110, (318, 1330), (340, 1474)]
    out.append(ink(cord, w=7.5, seed=3506, color="#2E2620", taper=(0.02, 0.02), wobble=0.5, swell=0.1))
    out.append(ink([(x - 2.2, y) for x, y in cord], w=2.0, seed=3507, color="#7A6A5A", taper=(0.2, 0.3), wobble=0.5,
                   opacity=0.8))
    # palm + heel of the hand (behind the plug), wrist below
    wrist = c(86) + n * 58
    palm = [c(44) + n * 4, c(110) + n * 2, c(108) + n * 34, wrist + d * 22, wrist - d * 20, c(46) + n * 36]
    out.append(fill(palm, SK, seed=3510))
    out.append(fill([c(108) + n * 34, wrist + d * 22, wrist + d * 6, c(96) + n * 30], SKD, seed=3511))
    out.append(fine([c(56) + n * 30, c(80) + n * 40, wrist + d * 4], w=1.6, seed=3512, op=0.55))      # life line
    out.append(outline(palm, w=3.4, seed=3513, breaks=2))
    # the plug: brass tip, brass sleeve, ringed bakelite handle
    out.append(rod(c(0), c(20), 4.2, 4.6, BRASS, 3520))
    out.append(rod(c(20), c(40), 8.5, 8.5, BRASS, 3523))
    out.append(rod(c(40), c(112), 11.5, 9.5, "#2A211B", 3526, hi="#6A5444", dk="#140E0B"))
    for k in range(3):
        s = 46 + k * 7
        out.append(ink([c(s) - n * 11, c(s) + n * 11], w=1.8, seed=3530 + k, smooth=False, taper=(0.1, 0.1)))
    out.append(f'<circle cx="{f1(c(10)[0] - 1)}" cy="{f1(c(10)[1] + 2)}" r="2" fill="#FFF1C8"/>')   # one glint
    # four fingers wrapped over the handle: each comes over the top edge (PIP knuckle) and curls down in front,
    # nails facing us; index nearest the tip
    ang_n = np.arctan2(n[1], n[0])
    for k in range(4):
        s = 50 + k * 15.5
        base = c(s) - n * 12
        L = [22 - k, 15 - k * 0.8, 10 - k * 0.5]
        R = [9.4 - 0.5 * k, 8.8 - 0.5 * k, 7.9 - 0.5 * k, 6.8 - 0.4 * k]
        svg, P, J = finger(base, [ang_n - 0.15, 0.55, 0.6], L, R, SKIN, 3540 + k * 20, nail=True, nail_side=1, w=3.0)
        out.append(svg)
        # the PIP knuckle bump: a short arc and a crease tick
        out.append(ink([base - d * 7 - n * 3, base - n * 9, base + d * 7 - n * 3], w=2.4, seed=3600 + k, taper=(0.3, 0.3),
                       wobble=0.1))
    # thumb wraps across the front of the index and middle fingers toward the little finger
    tb = c(42) + n * 30
    th_dir = np.arctan2(-n[1] * 0.55 + d[1] * 0.85, -n[0] * 0.55 + d[0] * 0.85)
    svg, P, J = finger(tb, [th_dir, 0.15], [28, 22], [13, 11.8, 9.6], SKIN, 3700, nail=True, nail_side=-1, w=3.4)
    out.append(svg)
    # thenar crease where the thumb meets the palm
    out.append(fine([tb + n * 6 - d * 4, tb + d * 10 + n * 2], w=1.8, seed=3710))
    return "".join(out)


def resting_hand():
    """her left hand resting on the keys, fingers slack; mostly in shadow"""
    out = []
    # sleeve: forearm on the shelf from her body toward the hand
    sleeve = [(900, 1440), (860, 1446), (790, 1520), (780, 1572), (830, 1582), (930, 1500)]
    out.append(fill(sleeve, dark(KNIT), seed=3800))
    out.append(fill([(860, 1446), (790, 1520), (800, 1530), (870, 1470)], KNIT, seed=3801))
    out.append(outline(sleeve, w=4.0, seed=3802, breaks=2))
    for k in range(3):
        out.append(line([(800 + k * 18, 1520 - k * 22), (826 + k * 18, 1552 - k * 22)], w=2.0, seed=3803 + k, op=0.8))
    # back of hand
    back = [(792, 1522), (756, 1516), (720, 1530), (714, 1566), (750, 1586), (790, 1574)]
    out.append(fill(back, SK, seed=3810))
    out.append(fill([(756, 1516), (792, 1522), (790, 1574), (770, 1570), (764, 1534)], SKD, seed=3811))
    out.append(outline(back, w=3.4, seed=3812, breaks=2))
    # fingers pointing left, slack, the tips curled down over a key
    for k in range(4):
        kb = np.array([724 - k * 2, 1530 + k * 12])
        svg, P, J = finger(kb, [np.pi + 0.05 + k * 0.08, -0.25, -0.45], [24 - k, 18 - k, 13 - k * 0.5],
                           [9.5 - 0.5 * k, 8.8 - 0.5 * k, 7.8 - 0.5 * k, 6.8 - 0.5 * k], SKIN, 3820 + k * 20, nail=True,
                           nail_side=-1, w=3.0, lit=(k == 0), sh_col=SKD)
        out.append(svg)
    svg, P, J = finger(np.array([766, 1524]), [-2.95, -0.25], [26, 18], [11, 10, 8.4], SKIN, 3900, nail=True, nail_side=1,
                       w=3.2, lit=False)
    out.append(svg)
    return "".join(out)


def front():
    return desk() + drawer()


def rod(a, b, r0, r1, col, seed, hi=None, dk=None, n_side=None, outline_w=2.8):
    """a cylinder seen side-on: flat body, one hard shadow band, one highlight band, inked edges"""
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = (b - a) / (np.linalg.norm(b - a) + 1e-9)
    n = np.array([-d[1], d[0]])
    body = [a + n * r0, b + n * r1, b - n * r1, a - n * r0]
    out = [fill(body, col, smooth=False)]
    # light comes from below-left: the +n side faces the lamp when n points down-left
    lit = 1 if (n_side is None) else n_side
    out.append(fill([a - lit * n * r0, b - lit * n * r1, b - lit * n * r1 * 0.35, a - lit * n * r0 * 0.35],
                    dk or dark(col), smooth=False))
    out.append(fill([a + lit * n * r0 * 0.75, b + lit * n * r1 * 0.75, b + lit * n * r1 * 0.45, a + lit * n * r0 * 0.45],
                    hi or light(col), smooth=False))
    out.append(ink([a + n * r0, b + n * r1], w=outline_w, seed=seed, taper=(0.1, 0.1), wobble=0.2, smooth=False))
    out.append(ink([a - n * r0, b - n * r1], w=outline_w * 1.2, seed=seed + 1, taper=(0.1, 0.1), wobble=0.2, smooth=False))
    out.append(ink([a + n * r0, a - n * r0], w=outline_w * 0.8, seed=seed + 2, taper=(0.2, 0.2), wobble=0.1, smooth=False))
    return "".join(out)


def drawer():
    """a shallow drawer in the desk front with a cup pull and a keyhole; panel moulding"""
    out = []
    x0, x1, y0, y1 = 250, 830, 1676, 1880
    out.append(fill([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], "#4A2E18", smooth=False))
    out.append(fill([(x0, y0), (x1, y0), (x1, y0 + 6), (x0, y0 + 6)], "#6E4626", smooth=False))
    out.append(fill([(x0, y1 - 6), (x1, y1 - 6), (x1, y1), (x0, y1)], "#24150A", smooth=False))
    out.append(woodgrain(x0 + 10, y0 + 12, x1 - 10, y1 - 12, 3150, "#2E1C0E", rows=8, knots=1, op=0.6))
    out.append(outline([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], w=3.6, seed=3151, smooth=False, breaks=2))
    out.append(outline([(x0 + 16, y0 + 16), (x1 - 16, y0 + 16), (x1 - 16, y1 - 16), (x0 + 16, y1 - 16)], w=2.2,
                       seed=3152, smooth=False, breaks=2))
    cx = (x0 + x1) / 2
    pull = [(cx - 40, 1712), (cx + 40, 1712), (cx + 34, 1730), (cx - 34, 1730)]
    out.append(fill(pull, BRASS, smooth=False))
    out.append(fill([(cx - 34, 1724), (cx + 34, 1724), (cx + 34, 1730), (cx - 34, 1730)], dark(BRASS), smooth=False))
    out.append(outline(pull, w=2.4, seed=3153, smooth=False))
    out.append(f'<circle cx="{cx}" cy="1700" r="5" fill="#120A05"/>')
    out.append(fill([(cx - 2, 1700), (cx + 2, 1700), (cx + 2.5, 1710), (cx - 2.5, 1710)], "#120A05", smooth=False))
    return "".join(out)


def directory():
    """the thick 1948 subscriber directory lying on the shelf; the mug sits on it"""
    out = []
    top = [(904, 1546), (1080, 1540), (1084, 1556), (906, 1562)]
    side = [(906, 1562), (1084, 1556), (1084, 1600), (908, 1606)]
    out.append(fill(top, "#6E2A22", smooth=False))
    out.append(fill(side, "#E3D6B6", smooth=False))
    for k in range(9):    # page edges
        y = 1566 + k * 4.4
        out.append(fine([(910, y), (1080, y - 6)], w=1.0, seed=3160 + k, op=0.45, smooth=False))
    out.append(fill([(904, 1560), (1084, 1554), (1084, 1562), (906, 1568)], "#6E2A22", smooth=False))
    out.append(fill([(906, 1598), (1084, 1592), (1084, 1602), (908, 1608)], "#6E2A22", smooth=False))
    out.append(outline([top[0], top[1], top[2], side[2], side[3], top[3]], w=3.0, seed=3170, smooth=False, breaks=2))
    out.append(f'<text x="992" y="1586" font-family="DejaVu Serif" font-weight="bold" font-size="13" fill="#4A1A14" '
               f'text-anchor="middle" transform="rotate(-2 992 1586)">DIRECTORY 1948</text>')
    return "".join(out)


def ashtray():
    """a bakelite ashtray with one cigarette burning down, a ribbon of smoke"""
    out = []
    cx, cy = 236, 1588
    out.append(f'<ellipse cx="{cx}" cy="{cy + 6}" rx="36" ry="12" fill="#1A120D"/>')
    out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="36" ry="12" fill="#3A2A20"/>')
    out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="26" ry="7.5" fill="#1C140F"/>')
    out.append(fill([(cx - 22, cy + 1), (cx - 10, cy - 2), (cx + 4, cy + 2), (cx - 8, cy + 4)], "#8A8478", smooth=True))  # ash
    out.append(ink([(cx - 36, cy), (cx, cy + 12), (cx + 36, cy)], w=3.0, seed=3180, taper=(0.1, 0.1)))
    out.append(ink([(cx - 36, cy), (cx, cy - 12), (cx + 36, cy)], w=2.2, seed=3181, taper=(0.1, 0.1)))
    # the cigarette resting in the notch, ember glowing
    a, b = np.array([cx + 22, cy - 3]), np.array([cx + 62, cy - 14])
    out.append(ink([a, b], w=6.5, seed=3182, color="#EFE6D2", taper=(0.02, 0.02), smooth=False))
    out.append(ink([b - (8, -2.2), b], w=6.5, seed=3183, color="#C98A50", taper=(0.02, 0.02), smooth=False))
    out.append(ink([a, a + (5, -1.4)], w=6.5, seed=3184, color="#FF7A3A", taper=(0.02, 0.02), smooth=False))
    out.append(f'<circle cx="{f1(a[0])}" cy="{f1(a[1])}" r="2.4" fill="#FFD9A0"/>')
    # smoke: a thin ribbon that rises, then breaks into curls
    pts = [a + (-2, -4), a + (-10, -40), a + (6, -90), a + (-14, -140), a + (4, -190), a + (-20, -240)]
    out.append(ink(pts, w=5, seed=3185, color=BONE, opacity=0.32, taper=(0.1, 0.5), wobble=2.5))
    out.append(ink([a + (-10, -150), a + (-34, -190), a + (-20, -230), a + (-44, -270)], w=4, seed=3186, color=BONE,
                   opacity=0.2, taper=(0.3, 0.6), wobble=3.0))
    return "".join(out)


def chair_near():
    """the OTHER operator's chair, empty, right in front of the camera (drawn sharp, defocused in compose)"""
    out = []
    W_ = "#5A361C"
    # bentwood back: an outer hoop and an inner hoop
    for k, (r, w) in enumerate(((1.0, 26), (0.72, 16))):
        cx, cy = 1050, 1960
        pts = [(cx - 190 * r, cy), (cx - 196 * r, cy - 170 * r), (cx - 120 * r, cy - 290 * r), (cx, cy - 320 * r),
               (cx + 120 * r, cy - 290 * r)]
        out.append(ink(pts, w=w, seed=3190 + k, color=W_, taper=(0.02, 0.02), wobble=0.3))
        out.append(ink([(x - w * 0.2, y - w * 0.25) for x, y in pts], w=w * 0.25, seed=3195 + k, color="#C08A52",
                       taper=(0.2, 0.2), wobble=0.3, opacity=0.8))
    return "".join(out)


def front_items():
    return desk_items() + tickets() + directory() + mug() + ashtray() + resting_hand()
