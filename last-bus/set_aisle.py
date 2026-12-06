"""SET: the aisle of bus 4417 looking back from the front (one-point perspective), and the seat-by-the-window close-up.

AISLE: rows of rexine seats on both sides converge to the rear window; tungsten bulbs along the ceiling (warm), rain
on the side windows (cool spill), the bell rope along the ceiling, the ribbed floor with a wet trail.
Key: the second ceiling bulb (in a small dome), above the aisle. Accent: the red EXIT sign over the rear door.

SEAT: one double seat by a rain-streaked window, the row in front as a dark foreground rail at the bottom. A passenger
sits here (any cast figure). Key: the bulb above the aisle (top right). Cool: the window (left).
"""
import numpy as np
from shapely.geometry import Polygon
from kit import fill, gfill, outline, line, fine, clip, ticks, dots, dash_row, crack, smooth_pts, rng, damask
from ink import ink, f1, pts_d
from body import rod
from set_cab import text, rivets, rust
from palette import (INK, BONE, COOL, WARM, ACCENT, PANEL, SEAT, STEEL, RUBBER, WOOD, TIN, GOLD, tone, dark, light)

VP = (540, 760)              # vanishing point
BULB = (540, 250)            # the key bulb (aisle)
EXIT = (540, 560)
ROWS = 8


def _row_t(k):
    """depth parameter of seat row k (0 = nearest)"""
    return 1.0 - 0.82 * (1 - np.exp(-k * 0.42)) / (1 - np.exp(-ROWS * 0.42))


def P(x, y, t):
    """perspective: a point at screen offset (x, y) from VP at depth scale t"""
    return (VP[0] + x * t, VP[1] + y * t)


def seat_block(side, k, st, seed):
    """the double seat of row k on one side (side -1 left, +1 right), seen from the front"""
    t = _row_t(k)
    t2 = _row_t(k + 0.55)
    o = []
    xs = (-1080, -160) if side < 0 else (160, 1080)
    xa, xb = xs
    # backrest (facing us), cushion, steel grab rail along the top of the backrest
    back = [P(xa, -620, t2), P(xb, -620, t2), P(xb, 260, t2), P(xa, 260, t2)]
    o.append(fill(back, SEAT, smooth=False))
    o.append(fill([P(xa, -620, t2), P(xb, -620, t2), P(xb, -560, t2), P(xa, -560, t2)], light(SEAT), smooth=False))
    for j in range(1, 4):   # vertical stitched tufts
        x = xa + (xb - xa) * j / 4
        o.append(ink([P(x, -540, t2), P(x, 230, t2)], w=max(1.0, 3 * t2), seed=seed + j, color=dark(SEAT), opacity=0.8,
                     taper=(0.1, 0.1)))
    o.append(fill([P(xa, 260, t2), P(xb, 260, t2), P(xb, 420, t), P(xa, 420, t)], dark(SEAT), smooth=False))   # cushion top
    o.append(fill([P(xa, 420, t), P(xb, 420, t), P(xb, 520, t), P(xa, 520, t)], "#16302E", smooth=False))      # cushion front
    o.append(rod(P(xa, -640, t2), P(xb, -640, t2), 14 * t2, 14 * t2, STEEL, seed + 9))
    o.append(outline(back, w=max(1.2, 3.4 * t2), seed=seed + 10, smooth=False))
    if k % 3 == 1:   # a torn patch on the rexine
        c = P(xa + (xb - xa) * 0.62, -200, t2)
        o.append(crack(c[0], c[1], 60 * t2, seed + 11, ang=1.0, w=max(1, 2 * t2), col="#0E2020"))
    return "".join(o)


def bg(st=None):
    st = st or {}
    o = []
    # ceiling, walls, floor as perspective bands toward the VP
    o.append(fill([(0, 0), (1080, 0), P(420, -330, 0.18), P(-420, -330, 0.18)], dark(PANEL), smooth=False))
    o.append(fill([(0, 0), P(-420, -330, 0.18), P(-420, 260, 0.18), (0, 1920)], PANEL, smooth=False))
    o.append(fill([(1080, 0), P(420, -330, 0.18), P(420, 260, 0.18), (1080, 1920)], PANEL, smooth=False))
    o.append(fill([(0, 1920), P(-420, 260, 0.18), P(420, 260, 0.18), (1080, 1920)], "#3A3A34", smooth=False))
    # ceiling ribs converging
    for k in range(12):
        t = _row_t(k * 0.7)
        o.append(ink([P(-1500, -760, t), P(1500, -760, t)], w=max(1, 4 * t), seed=10 + k, color=dark(dark(PANEL)), opacity=0.7,
                     taper=(0.01, 0.01)))
    # side windows (rain) between rows, on both walls
    r = rng(20)
    for side in (-1, 1):
        for k in range(ROWS):
            t, t2 = _row_t(k + 0.1), _row_t(k + 0.9)
            xw = side * 1300
            win = [P(xw, -700, t), P(xw, -700, t2), P(xw, -180, t2), P(xw, -180, t)]
            o.append(fill(win, "#1A2A32", smooth=False))
            o.append(fill([P(xw, -420, t), P(xw, -420, t2), P(xw, -180, t2), P(xw, -180, t)], "#22343A", smooth=False))
            for j in range(5):
                x0 = P(xw, -680 + r.uniform(0, 480), t + (t2 - t) * r.uniform(0, 1))
                o.append(ink([x0, (x0[0] + r.uniform(-2, 2), x0[1] + 40 * t)], w=max(1, 2 * t), seed=30 + k * 10 + j,
                             color="#9AB0B4", opacity=0.5, taper=(0.3, 0.2)))
            o.append(outline(win, w=max(1.2, 3 * t), seed=60 + k + side, smooth=False))
    # rear window and the EXIT sign
    rw = [P(-300, -300, 0.2), P(300, -300, 0.2), P(300, 120, 0.2), P(-300, 120, 0.2)]
    o.append(fill(rw, "#3E5458", smooth=False))
    o.append(fill([P(-300, 0, 0.2), P(300, 0, 0.2), P(300, 120, 0.2), P(-300, 120, 0.2)], "#5A6E6E", smooth=False))
    o.append(outline(rw, w=2.4, seed=80, smooth=False))
    o.append(fill([(EXIT[0] - 50, EXIT[1] - 16), (EXIT[0] + 50, EXIT[1] - 16), (EXIT[0] + 50, EXIT[1] + 16),
                   (EXIT[0] - 50, EXIT[1] + 16)], ACCENT, smooth=False))
    o.append(text(EXIT[0], EXIT[1] + 8, "EXIT", 22, "#F2D8C8", "DejaVu Sans"))
    # floor: ribbed rubber mat runner down the aisle, a wet trail of footprints if asked
    for k in range(18):
        t = _row_t(k * 0.45)
        o.append(ink([P(-160, 420, t), P(160, 420, t)], w=max(1, 3 * t), seed=90 + k, color="#2A2A26", opacity=0.8,
                     taper=(0.01, 0.01)))
    if st.get("puddles"):
        for k in range(st.get("puddles", 6)):
            t = _row_t(0.3 + k * 0.9)
            x = (-40 if k % 2 else 40)
            c = P(x, 440, t)
            o.append(f'<ellipse cx="{f1(c[0])}" cy="{f1(c[1])}" rx="{f1(70 * t)}" ry="{f1(18 * t)}" fill="#6A8288" '
                     f'fill-opacity="0.75"/>')
            o.append(f'<ellipse cx="{f1(c[0] - 14 * t)}" cy="{f1(c[1] - 4 * t)}" rx="{f1(26 * t)}" ry="{f1(5 * t)}" '
                     f'fill="#C8D8D8" fill-opacity="0.7"/>')
    # seats, back rows first
    for k in range(ROWS - 1, -1, -1):
        for side in (-1, 1):
            o.append(seat_block(side, k, st, 200 + k * 20 + (side + 1) * 5))
    # ceiling bulbs in little domes down the aisle
    for k in range(5):
        t = _row_t(k * 1.6 + 0.6)
        c = P(0, -860, t)
        o.append(f'<ellipse cx="{f1(c[0])}" cy="{f1(c[1])}" rx="{f1(46 * t)}" ry="{f1(20 * t)}" fill="{STEEL}"/>')
    # the bell rope along the ceiling
    o.append(ink([P(-120, -820, 1.0), P(-120, -820, 0.6), P(-120, -820, 0.3), P(-120, -820, 0.18)], w=4, seed=150,
                 color="#B8A880", taper=(0.01, 0.4)))
    return "".join(o)


def bulb_cores(st=None):
    o = []
    for k in range(5):
        t = _row_t(k * 1.6 + 0.6)
        c = P(0, -850, t)
        o.append(f'<ellipse cx="{f1(c[0])}" cy="{f1(c[1])}" rx="{f1(30 * t)}" ry="{f1(12 * t)}" fill="#fff"/>')
    return "".join(o)


def glass_mask(st=None):
    o = []
    for side in (-1, 1):
        for k in range(ROWS):
            t, t2 = _row_t(k + 0.1), _row_t(k + 0.9)
            xw = side * 1300
            o.append(fill([P(xw, -700, t), P(xw, -700, t2), P(xw, -180, t2), P(xw, -180, t)], "#fff", smooth=False))
    o.append(fill([P(-300, -300, 0.2), P(300, -300, 0.2), P(300, 120, 0.2), P(-300, 120, 0.2)], "#fff", smooth=False))
    return "".join(o)


def seat_pos(side, k, slot=0.5):
    """screen position (head centre) and scale for a passenger sitting in row k on a side; slot 0..1 across the seat"""
    t2 = _row_t(k + 0.55)
    xa, xb = (-1080, -160) if side < 0 else (160, 1080)
    x = xa + (xb - xa) * slot
    hx, hy = P(x, -430, t2)
    return (hx, hy), t2 * 0.95


def front_rows(k_from, st=None):
    """the rear sides of the seat backs of rows nearer than k_from (they hide a seated passenger's lap)"""
    o = []
    for k in range(k_from - 1, -1, -1):
        for side in (-1, 1):
            t = _row_t(k + 0.05)
            xa, xb = (-1080, -160) if side < 0 else (160, 1080)
            bk = [P(xa, -600, t), P(xb, -600, t), P(xb, 300, t), P(xa, 300, t)]
            o.append(fill(bk, dark(SEAT), smooth=False))
            o.append(fill([P(xa, -600, t), P(xb, -600, t), P(xb, -540, t), P(xa, -540, t)], SEAT, smooth=False))
            o.append(rod(P(xa, -620, t), P(xb, -620, t), 14 * t, 14 * t, STEEL, 300 + k * 7 + side))
            o.append(outline(bk, w=3.4 * t, seed=310 + k * 7 + side, smooth=False))
    return "".join(o)


# =========================================================================== seat-by-the-window close-up
SEAT_BULB = (980, 120)
SEAT_WIN = (0, 260, 430, 1160)


def seat_bg(st=None):
    st = st or {}
    o = []
    o.append(fill([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], PANEL, smooth=False))
    o.append(clip([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], damask(0, 0, 1080, 1920, 120, 400, dark(PANEL), "#355258",
                                                                         op=0.25), smooth=False))
    x0, y0, x1, y1 = SEAT_WIN
    # the window: night, fog, the valley, rain drops with highlights on the glass
    o.append(fill([(x0, y0), (x1, y0 + 20), (x1, y1), (x0, y1)], "#1A2A32", smooth=False))
    o.append(fill([(x0, 640), (x1, 600), (x1, y1), (x0, y1)], "#24383E", smooth=False))
    o.append(fill([(x0, 820), (x1, 790), (x1, y1), (x0, y1)], "#2E444A", smooth=False))
    if st.get("outside") == "milestone":
        mx, my = 250, 900
        o.append(fill([(mx - 30, my), (mx - 30, my - 50), (mx - 20, my - 64), (mx + 20, my - 64), (mx + 30, my - 50),
                       (mx + 30, my)], "#B8B0A0", seed=401))
        o.append(fill([(mx - 30, my - 46), (mx - 20, my - 64), (mx + 20, my - 64), (mx + 30, my - 46)], ACCENT, seed=402))
    r = rng(410)
    for k in range(40):
        x, y = r.uniform(x0 + 10, x1 - 10), r.uniform(y0 + 20, y1 - 20)
        L = r.uniform(20, 90)
        o.append(ink([(x, y), (x + r.uniform(-4, 4), y + L * 0.5), (x + r.uniform(-6, 6), y + L)], w=2.4, seed=411 + k,
                     color="#A8BCC0", opacity=0.5, taper=(0.4, 0.2)))
        o.append(f'<circle cx="{f1(x)}" cy="{f1(y + L)}" r="{f1(r.uniform(2.5, 5))}" fill="#9AB0B4" fill-opacity="0.7"/>'
                 f'<circle cx="{f1(x - 1)}" cy="{f1(y + L - 1.5)}" r="1.4" fill="#F0F4F0"/>')
    o.append(fill([(x0, y0 - 20), (x1 + 20, y0), (x1 + 20, y0 + 20), (x0, y0)], RUBBER, smooth=False))
    o.append(fill([(x1, y0), (x1 + 24, y0), (x1 + 24, y1), (x1, y1)], RUBBER, smooth=False))
    o.append(outline([(x0, y0), (x1, y0 + 20), (x1, y1), (x0, y1)], w=4, seed=420, smooth=False))
    o.append(rivets(470, 300, 470, 1100, 9, 421))
    o.append(rust(Polygon([(440, 1100), (1080, 1100), (1080, 1250), (440, 1250)]), 40, 422))
    # the seat: backrest behind the passenger, cushion
    back = [(120, 820), (1000, 780), (1040, 1700), (100, 1760)]
    o.append(fill(back, SEAT, smooth=True, wob=2))
    o.append(fill([(120, 820), (1000, 780), (1004, 850), (122, 890)], light(SEAT), smooth=False))
    for j in range(1, 5):
        x = 120 + 880 * j / 5
        o.append(ink([(x, 860), (x + 10, 1680)], w=3, seed=430 + j, color=dark(SEAT), opacity=0.8, taper=(0.05, 0.05)))
    o.append(rod((100, 800), (1040, 760), 16, 16, STEEL, 440))
    o.append(outline(back, w=4, seed=441))
    # ticket stub stuck in the seat seam (a clue that can be paused on)
    if st.get("stub"):
        o.append(fill([(860, 1500), (930, 1490), (934, 1530), (864, 1540)], "#C8A0A0", smooth=False))
        o.append(text(898, 1522, st["stub"], 12, INK, "DejaVu Sans", rot=-6))
    return "".join(o)


def seat_front(st=None):
    """the back of the seat in front: a dark rexine slab + steel rail across the bottom of the frame"""
    o = [fill([(0, 1560), (1080, 1520), (1080, 1920), (0, 1920)], dark(SEAT), smooth=False)]
    o.append(fill([(0, 1560), (1080, 1520), (1080, 1580), (0, 1616)], SEAT, smooth=False))
    o.append(rod((0, 1540), (1080, 1500), 22, 22, STEEL, 450, hi="#E4E0D0"))
    o.append(dash_row((0, 1680), (1080, 1640), 451, "#0E2020", dash=(8, 12), gap=(5, 9), w=1.6))
    o.append(text(860, 1760, "4417", 30, "#0E2020", "DejaVu Sans", rot=-2))
    return "".join(o)


def seat_glass(st=None):
    x0, y0, x1, y1 = SEAT_WIN
    return fill([(x0, y0), (x1, y0 + 20), (x1, y1), (x0, y1)], "#fff", smooth=False)


def seat_spill(st=None):
    return fill([(0, 260), (430, 280), (900, 1500), (0, 1700)], "#fff", smooth=False)
