"""SET: milestone 13 on the Kumbhar Ghat road, at night, seen from the road in the bus headlights.

Composition (1080x1920): the wet road comes toward us from a bend at mid-frame; the rock cliff on the left; on the
right the white crash barrier with its ONE gap, the milestone 'GHATMALI 13' (white, red top) beside the gap, the dead
tamarind leaning over the drop; beyond the barrier only fog (the valley). Key = the bus headlights from behind the
camera (bottom centre, off-frame): long hard light up the road, characters lit from the front/below.

st: rain (True) | fog 0..1 | stars (dry clear night, ep3) | shoe (Pinu's shoe on the road, ep11) | waiting (n silhouettes
along the barrier, ep5) | milestone (True) | gapfog (luminous fog in the gap) | edge (closer framing on the gap for ep13)
Slots: c1 (figure near the milestone, waist-up framing), c2, c3, fx.
"""
import numpy as np
from kit import fill, outline, line, clip, crack, rng, dots as _dots, ticks as _ticks
from shapely.geometry import Polygon


def dots(region, *a, **k):
    return _dots(Polygon(region), *a, **k)


def ticks(region, *a, **k):
    return _ticks(Polygon(region), *a, **k)
from ink import ink, f1
from set_cab import text, waver_woman
from palette import INK, BONE, COOL, ACCENT, STONE, ROAD, FOLIAGE, STEEL, dark, light

HEAD = (540, 2350)          # headlights (key) - below the frame
MS = (700, 1262)            # milestone base (design px): on the road edge beside the gap
GAP = (560, 1150)           # the gap in the barrier
HOR = 930                   # the far end of the road / the bend


def _barrier_x(y):
    """right road edge: x at screen y (perspective line from the bend to the bottom right)"""
    t = (y - HOR) / (1920 - HOR)
    return 650 + (1010 - 650) * t


def _left_x(y):
    t = (y - HOR) / (1920 - HOR)
    return 470 - (470 + 260) * t


def sky(st):
    o = [fill([(0, 0), (1080, 0), (1080, 1100), (0, 1100)], "#0E1A22", smooth=False)]
    o.append(fill([(0, 500), (1080, 460), (1080, 1100), (0, 1100)], "#16262E", smooth=False))
    if st.get("stars"):
        r = rng(901)
        for k in range(110):
            x, y = r.uniform(0, 1080), r.uniform(0, 620)
            rr = r.uniform(0.8, 2.4)
            o.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(rr)}" fill="#E8E4D0" fill-opacity="{r.uniform(0.4, 0.95):.2f}"/>')
    # far ridge across the valley (flat bands)
    o.append(fill([(0, 760), (180, 700), (360, 735), (560, 650), (760, 700), (920, 640), (1080, 690), (1080, 980), (0, 980)],
                  "#1A2C34", wob=3, seed=902))
    o.append(fill([(0, 840), (260, 800), (520, 830), (780, 790), (1080, 820), (1080, 1000), (0, 1000)], "#21363E", wob=3,
                  seed=903))
    fog = st.get("fog", 0.7)
    # the valley fog (beyond the barrier): pale, luminous where the headlights reach it
    o.append(fill([(380, 1000), (1080, 900), (1080, 1500), (520, 1300)], "#5C7478", smooth=True, wob=4, seed=904,
                  op=0.45 + 0.4 * fog))
    o.append(fill([(0, 880), (1080, 860), (1080, 1010), (0, 1030)], "#4A6268", smooth=True, wob=4, seed=905, op=0.3 + 0.5 * fog))
    return "".join(o)


def cliff(st):
    """the rock wall on the left, wet: dark masses with lit ledges, moss, trickles"""
    o = []
    base = [(0, 300), (120, 360), (240, 520), (330, 700), (420, 860), (470, HOR), (_left_x(1400), 1400), (0, 1600)]
    o.append(fill(base + [(0, 1600)], "#1E2620", wob=3, seed=910))
    r = rng(911)
    for k in range(14):
        y = 360 + k * 80
        x1 = np.interp(y, [300, 520, 860, HOR, 1400], [100, 240, 420, 470, _left_x(1400)])
        pts = [(0, y), (x1 * r.uniform(0.6, 0.95), y + r.uniform(-20, 10)), (x1, y + 30), (0, y + 70)]
        o.append(fill(pts, "#2A342C" if k % 2 else "#252E27", wob=4, seed=912 + k))
        o.append(ink([(x1 * 0.3, y + 4), (x1 * 0.8, y + r.uniform(-8, 8)), (x1, y + 28)], w=3.2, seed=930 + k,
                     color="#7E8C80", opacity=0.55, taper=(0.2, 0.5)))     # wet ledge highlight
    o.append(ticks([(0, 300), (420, 860), (470, HOR), (0, 1500)], 140, 950, FOLIAGE, ang=1.2, ln=(8, 18), w=3, op=0.7))
    for k in range(5):     # water trickles down the rock
        x = r.uniform(60, 380)
        o.append(ink([(x, 400 + k * 90), (x + 6, 600 + k * 90), (x - 4, 760 + k * 90)], w=2, seed=960 + k, color="#9AB0B4",
                     opacity=0.45, taper=(0.3, 0.3)))
    o.append(outline(base, w=4, seed=970))
    return "".join(o)


def road(st):
    o = []
    poly = [(470, HOR), (640, HOR), (1180, 1920), (-260, 1920)]
    o.append(fill(poly, ROAD, smooth=False))
    o.append(fill([(500, HOR), (620, HOR), (900, 1920), (120, 1920)], "#44443E", smooth=False, op=0.7))
    # centre dashes
    for k in range(9):
        t0, t1 = (k / 9) ** 1.6, ((k + 0.45) / 9) ** 1.6
        y0, y1 = HOR + (1920 - HOR) * t0, HOR + (1920 - HOR) * t1
        x0, x1 = 560 + (510 - 560) * t0, 560 + (510 - 560) * t1
        w0, w1 = 3 + 22 * t0, 3 + 22 * t1
        o.append(fill([(x0 - w0, y0), (x0 + w0, y0), (x1 + w1, y1), (x1 - w1, y1)], "#C8C2AA", smooth=False, op=0.75))
    if st.get("rain", True):
        # wet sheen: long bright reflections of the headlights on the tarmac
        o.append(fill([(520, HOR + 20), (600, HOR + 20), (760, 1920), (300, 1920)], "#8A9A9A", smooth=False, op=0.22))
        r = rng(980)
        for k in range(30):
            y = r.uniform(HOR + 40, 1900)
            t = (y - HOR) / (1920 - HOR)
            x = r.uniform(_left_x(y) + 40, _barrier_x(y) - 60)
            ln = 20 + 120 * t
            o.append(ink([(x, y), (x + 2, y + ln * 0.2)], w=1 + 4 * t, seed=981 + k, color="#C8D4D0", opacity=0.35,
                         taper=(0.3, 0.3)))
        for k in range(7):     # puddles
            y = r.uniform(HOR + 100, 1850)
            t = (y - HOR) / (1920 - HOR)
            x = r.uniform(_left_x(y) + 80, _barrier_x(y) - 100)
            o.append(f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(30 + 120 * t)}" ry="{f1(5 + 18 * t)}" fill="#5E7272" '
                     f'fill-opacity="0.6"/>')
    # the road's left verge: gravel and a gutter
    o.append(ink([(470, HOR), (_left_x(1400), 1400), (_left_x(1920), 1920)], w=6, seed=990, color="#1A1A18", taper=(0.1, 0.0)))
    if st.get("shoe"):
        o.append(school_shoe(560, 1560, 1.0))
    if st.get("tyre"):
        o.append(ink([(560, HOR + 30), (620, 1300), (700, 1700)], w=18, seed=995, color="#151513", opacity=0.6))
    return "".join(o)


def school_shoe(x, y, s):
    """one small black school shoe (girl's, strap and buckle) lying on its side in the headlights"""
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]
    o = [f'<ellipse cx="{f1(x + 6 * s)}" cy="{f1(y + 30 * s)}" rx="{f1(110 * s)}" ry="{f1(16 * s)}" fill="#000" fill-opacity="0.45"/>']
    sole = P([(-100, 18), (-70, 30), (60, 32), (100, 20), (96, 8), (-96, 6)])
    body = P([(-96, 8), (-90, -30), (-60, -46), (-10, -40), (40, -50), (80, -36), (100, -4), (96, 10)])
    o.append(fill(sole, "#3A3430", seed=1001))
    o.append(fill(body, "#141210", seed=1002))
    o.append(fill(P([(-80, -24), (-60, -40), (-20, -34), (-40, -16)]), "#5A5650", seed=1003, op=0.8))   # shine
    o.append(fill(P([(-10, -40), (40, -50), (44, -30), (-6, -22)]), "#262220", seed=1004))
    o.append(ink(P([(-30, -42), (10, -66), (50, -58)]), w=7 * s, seed=1005, color="#141210"))           # strap
    o.append(fill(P([(4, -70), (20, -72), (22, -58), (6, -56)]), "#B8A868", seed=1006))                  # buckle
    o.append(outline(body, w=3 * s, seed=1007))
    o.append(outline(sole, w=2.4 * s, seed=1008))
    return "".join(o)


def barrier(st):
    """white posts with black bands + a steel rail between them, receding; the gap by the milestone"""
    o = []
    ys = [HOR + 4, 942, 962, 990, 1030, 1085, 1160, 1270, 1420, 1640, 1990]
    pts = []
    for k, y in enumerate(ys):
        t = (y - HOR) / (1920 - HOR)
        x = _barrier_x(y) - 40 * (1 - t)
        s = 0.16 + 1.25 * t
        pts.append((x, y, s))
    rail_segments = []
    for k, (x, y, s) in enumerate(pts):
        if k == 7:      # the gap: a snapped post leaning out over the drop, rail ends torn
            q = [(x - 10 * s, y), (x + 14 * s, y - 6), (x + 50 * s, y - 80 * s), (x + 30 * s, y - 88 * s)]
            o.append(fill(q, STONE, smooth=False))
            o.append(outline(q, w=2.4, seed=1100 + k, smooth=False))
            continue
        w, h = 22 * s, 150 * s
        o.append(fill([(x - w, y - h), (x + w, y - h), (x + w, y), (x - w, y)], STONE, smooth=False))
        o.append(fill([(x - w, y - h * 0.66), (x + w, y - h * 0.66), (x + w, y - h * 0.42), (x - w, y - h * 0.42)], INK,
                      smooth=False))
        o.append(fill([(x + w * 0.35, y - h), (x + w, y - h), (x + w, y), (x + w * 0.35, y)], dark(STONE), smooth=False, op=0.8))
        o.append(outline([(x - w, y - h), (x + w, y - h), (x + w, y), (x - w, y)], w=max(1.4, 3 * s), seed=1110 + k,
                         smooth=False))
        rail_segments.append((x, y - h * 0.8, s))
    # steel rail between consecutive posts, broken at the gap (bent ends)
    for a, b in zip(range(len(pts) - 1), range(1, len(pts))):
        if 7 in (a, b):
            continue
        xa, ya, sa = pts[a]
        xb, yb, sb = pts[b]
        o.append(ink([(xa, ya - 118 * sa), (xb, yb - 118 * sb)], w=max(3, 16 * (sa + sb) / 2), seed=1130 + a, color=STEEL,
                     taper=(0.02, 0.02)))
    xa, ya, sa = pts[6]
    xb, yb, sb = pts[8]
    o.append(ink([(xa, ya - 118 * sa), (xa + 40, ya - 80 * sa), (xa + 50, ya - 20 * sa)], w=10, seed=1140, color=STEEL,
                 taper=(0.02, 0.6)))
    o.append(ink([(xb, yb - 118 * sb), (xb - 70, yb - 70 * sb), (xb - 80, yb - 10 * sb)], w=14, seed=1141, color=STEEL,
                 taper=(0.02, 0.6)))
    return "".join(o)


def tamarind(st):
    """the dead tamarind: a black twisted trunk beyond the barrier at the gap, bare branches clawing over the road"""
    o = []
    tb = [(840, 1180), (820, 1000), (860, 820), (830, 640), (880, 420), (960, 250)]
    o.append(ink(tb, w=46, seed=1200, taper=(0.0, 0.75), color="#101614", swell=0.1))
    r = rng(1201)
    for k, (bx, by, ang, ln) in enumerate([(836, 900, -2.6, 330), (850, 760, -2.2, 380), (850, 600, -2.9, 300),
                                            (900, 380, -2.0, 280), (870, 520, -0.4, 220), (930, 300, -0.8, 200),
                                            (840, 700, -0.2, 200)]):
        p1 = (bx + np.cos(ang) * ln * 0.5, by + np.sin(ang) * ln * 0.5 - 30)
        p2 = (bx + np.cos(ang) * ln, by + np.sin(ang) * ln)
        o.append(ink([(bx, by), p1, p2], w=24, seed=1210 + k, taper=(0.05, 0.9), color="#101614"))
        for j in range(3):
            q = (p1[0] + (p2[0] - p1[0]) * (0.3 + j * 0.3), p1[1] + (p2[1] - p1[1]) * (0.3 + j * 0.3))
            a2 = ang + r.uniform(-1.1, 1.1)
            o.append(ink([q, (q[0] + np.cos(a2) * 80, q[1] + np.sin(a2) * 80 - 20),
                           (q[0] + np.cos(a2) * 140, q[1] + np.sin(a2) * 130)], w=8, seed=1230 + k * 5 + j,
                         taper=(0.05, 0.95), color="#101614"))
    return "".join(o)


def milestone(st, x=None, y=None, s=1.0):
    """milestone 13: a white roadside slab with a rounded red top, 'GHATMALI / 13', chipped, cracked, wet"""
    x = MS[0] if x is None else x
    y = MS[1] if y is None else y
    w, h = 56 * s, 190 * s
    dome = [(x + w * np.cos(a), y - h + w - w * np.sin(a) * 0.9) for a in np.linspace(0, np.pi, 12)]
    body = [(x + w, y)] + dome + [(x - w, y)]
    red = [(x + w, y - h * 0.62)] + dome + [(x - w, y - h * 0.62)]
    o = [f'<ellipse cx="{f1(x + 10 * s)}" cy="{f1(y)}" rx="{f1(w * 1.6)}" ry="{f1(12 * s)}" fill="#000" fill-opacity="0.5"/>']
    o.append(fill(body, STONE, seed=1300, wob=0.8))
    o.append(fill(red, ACCENT, seed=1301, wob=0.8))
    o.append(fill([(x + w * 0.45, y), (x + w * 0.45, y - h * 0.7), (x + w, y - h * 0.66), (x + w, y)], dark(STONE),
                  smooth=False, op=0.6))
    o.append(text(x - 2 * s, y - h * 0.47, "GHATMALI", 15 * s, INK, "DejaVu Sans"))
    o.append(text(x - 2 * s, y - h * 0.13, "13", 56 * s, INK, "DejaVu Sans"))
    o.append(outline(body, w=3.0 * s, seed=1302))
    o.append(crack(x - w * 0.5, y - h * 0.25, 40 * s, 1303, ang=0.5, w=2.0 * s, depth=1))
    o.append(dots([(x - w, y - h * 0.6), (x + w, y - h * 0.6), (x + w, y), (x - w, y)], 24, 1304, "#7A7464", r=(1, 2.6),
                  op=0.6))
    o.append(ink([(x - w * 0.75, y - h * 0.58), (x - w * 0.78, y - h * 0.2)], w=3 * s, seed=1305, color="#FFFFFF",
                 opacity=0.5, taper=(0.3, 0.3)))
    return "".join(o)


def waiting_figures(st):
    """ep5: people standing in the rain along the barrier, far down the road, waving (silhouettes)"""
    o = []
    n = st.get("waiting", 0)
    for k in range(n):
        t = 0.1 + 0.8 * k / max(n - 1, 1)
        y = HOR + (1300 - HOR) * t
        x = _barrier_x(y) - 70 - 30 * t
        o.append(waver_woman(x, y, 0.25 + 0.7 * t))
    return "".join(o)


def bg(st):
    return sky(st) + cliff(st) + road(st) + tamarind(st) + waiting_figures(st)


def front(st):
    return barrier(st) + (milestone(st) if st.get("milestone", True) else "")


def glass(st):
    """the 'outside' luminous areas: the valley fog (gets outside_gain like a window)"""
    return fill([(380, 1000), (1080, 900), (1080, 1300), (560, 1250)], "#fff", wob=4, seed=904)


def beam(st):
    """the headlight beams: a long wedge up the road"""
    return '<path d="M-200,1920 L500,%d L660,%d L1300,1920Z" fill="#fff"/>' % (HOR - 40, HOR - 40)
