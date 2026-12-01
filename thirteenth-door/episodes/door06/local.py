"""Door 6 - episode-specific sets, props and the storytelling device (the sheriff's typed report).
Everything is drawn with the engine's ink()/shape()/detail helpers and the locked palette."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import sets2 as S2

X0, X1 = -900, 1980
TYPE = "Liberation Mono"


# =========================================================================== recap: Pip's crayon drawing
def crayon(pts, col, seed, w=7, passes=3, op=0.85):
    """waxy crayon line: a few offset, broken passes of the same stroke"""
    rng = np.random.default_rng(seed)
    o = []
    for k in range(passes):
        dx, dy = rng.uniform(-3, 3), rng.uniform(-3, 3)
        q = [(x + dx + rng.uniform(-1.5, 1.5), y + dy + rng.uniform(-1.5, 1.5)) for x, y in pts]
        o.append(ink(q, w=w * rng.uniform(0.6, 1.0), seed=seed * 7 + k, color=col, taper=(0.1, 0.2), wobble=1.6,
                     swell=0.6, opacity=op))
    return "".join(o)


def crayon_fill(pts, col, seed, step=11, w=8, op=0.6):
    """scribbled fill (zig-zag crayon strokes clipped by eye to a polygon's bounds)"""
    from shapely.geometry import Polygon, LineString
    Pg = Polygon(pts).buffer(0)
    minx, miny, maxx, maxy = Pg.bounds
    rng = np.random.default_rng(seed)
    o = []
    y = miny + 4
    k = 0
    while y < maxy:
        L = LineString([(minx - 10, y), (maxx + 10, y + rng.uniform(-6, 6))]).intersection(Pg)
        segs = getattr(L, "geoms", [L])
        for s in segs:
            if s.is_empty or s.length < 6:
                continue
            c = list(s.coords)
            o.append(ink(c, w=w, seed=seed + k, color=col, taper=(0.05, 0.1), wobble=1.2, swell=0.5, opacity=op))
            k += 1
        y += step
    return "".join(o)


@lru_cache(None)
def crayon_drawing():
    """Pip's drawing: the family in front of the house; a tall black man stands right behind Mom.
    Origin = centre of the sheet (720 x 940)."""
    o = [shape([(-360, -470), (360, -462), (366, 470), (-356, 476)], PAPER, seed=6600, w=4, shade=0.05, hi=0.04,
               tex="dots", tex_n=40, smooth=False)]
    o.append(D.poly([(-360, -470), (-300, -470), (-360, -400)], "#BFAF8E"))            # dog-eared corner
    for k, x in enumerate((-250, 0, 250)):                                             # pinholes / tape
        o.append(shape([(x - 40, -480), (x + 40, -484), (x + 42, -446), (x - 38, -444)], "#DCCFAE", seed=6601 + k,
                       w=1.5, shade=0.1, hi=0, smooth=False).replace('fill="#DCCFAE"', 'fill="#DCCFAE" fill-opacity="0.7"', 1)
                 if k != 1 else "")
    # ground + sun
    o.append(crayon([(-330, 300), (-100, 290), (120, 306), (330, 296)], TEAL, 6610, 10))
    o.append(crayon_fill([(-330, 300), (330, 296), (330, 440), (-330, 440)], TEAL, 6611, 16, 9, 0.35))
    o.append(crayon_fill(ellipse_pts(250, -360, 60, 60, n=14), OCHRE, 6612, 10, 9, 0.7))
    for k in range(8):
        a = k * np.pi / 4
        o.append(crayon([(250 + np.cos(a) * 75, -360 + np.sin(a) * 75), (250 + np.cos(a) * 110, -360 + np.sin(a) * 110)],
                        OCHRE, 6613 + k, 6, 2))
    # the house behind them
    o.append(crayon([(-300, 60), (-300, -160), (-120, -300), (60, -160), (60, 60)], UMBER, 6620, 8))
    o.append(crayon_fill([(-300, -160), (-120, -300), (60, -160)], BRICK, 6621, 12, 8, 0.45))
    for k, (x, y) in enumerate(((-240, -110), (-60, -110))):
        o.append(crayon([(x, y), (x + 60, y), (x + 60, y + 60), (x, y + 60), (x, y)], INK, 6622 + k, 6, 2))
    # many doors (Pip drew too many)
    for k, x in enumerate((-260, -190, -120, -50, 10)):
        o.append(crayon([(x, 60), (x, 0), (x + 40, 0), (x + 40, 60)], UMBER, 6630 + k, 6, 2))
    # the family: Dad (tall, glasses), Mom (red triangle dress), June (braids), Pip (small)
    def fig(x, foot, h, col, seed, head_col=SKIN, dress=False):
        f = []
        hy = foot - h
        f.append(crayon(ellipse_pts(x, hy, 30, 34, n=12) + [ellipse_pts(x, hy, 30, 34, n=12)[0]], UMBER, seed, 5, 2))
        f.append(crayon_fill(ellipse_pts(x, hy, 26, 30, n=12), head_col, seed + 1, 9, 8, 0.45))
        f.append(dot(x - 10, hy - 4, 4, INK) + dot(x + 10, hy - 4, 4, INK))
        f.append(crayon([(x - 12, hy + 12), (x, hy + 18), (x + 12, hy + 12)], INK, seed + 2, 4, 1))
        if dress:
            body = [(x, hy + 34), (x + 50, foot - 30), (x - 50, foot - 30)]
            f.append(crayon_fill(body, col, seed + 3, 9, 9, 0.75))
            f.append(crayon(body + [body[0]], col, seed + 4, 6, 2))
        else:
            f.append(crayon([(x, hy + 34), (x, foot - 50)], col, seed + 3, 10, 3))
        f.append(crayon([(x - 40, hy + 70), (x, hy + 54), (x + 40, hy + 70)], col, seed + 5, 6, 2))
        f.append(crayon([(x - 20, foot), (x, foot - 50), (x + 20, foot)], col, seed + 6, 6, 2))
        return "".join(f)
    o.append(fig(-220, 290, 300, UMBER, 6640))
    o.append(crayon(ellipse_pts(-232, -6, 10, 9, n=8) + [ellipse_pts(-232, -6, 10, 9, n=8)[0]], INK, 6649, 3, 1)
             + crayon(ellipse_pts(-208, -6, 10, 9, n=8) + [ellipse_pts(-208, -6, 10, 9, n=8)[0]], INK, 6648, 3, 1))
    # the nice man: very tall, all black, right BEHIND Mom, long arms, no face
    mx = 105
    o.append(crayon_fill([(mx - 40, -230), (mx + 40, -230), (mx + 54, 290), (mx - 54, 290)], INK, 6650, 8, 10, 0.85))
    o.append(crayon_fill(ellipse_pts(mx, -280, 44, 52, n=12), INK, 6651, 8, 10, 0.9))
    o.append(crayon([(mx - 40, -200), (mx - 110, -60), (mx - 120, 90)], INK, 6652, 9, 3))
    o.append(crayon([(mx + 40, -200), (mx + 110, -60), (mx + 70, 40)], INK, 6653, 9, 3))
    o.append(crayon([(mx - 80, -330), (mx + 80, -330), (mx + 70, -360), (mx - 70, -360), (mx - 80, -330)], INK, 6654, 9, 3))
    o.append(dot(mx - 14, -284, 5, PAPER) + dot(mx + 14, -284, 5, PAPER))                # two little white eyes
    o.append(shape([(20, 54), (110, 64), (130, 262), (-20, 262)], PAPER, seed=6659, w=0, outline=False, shade=0, hi=0))
    o.append(shape(ellipse_pts(50, 26, 34, 38, n=12), PAPER, seed=6658, w=0, outline=False, shade=0, hi=0))
    o.append(fig(50, 290, 260, BRICK, 6660, dress=True))                                 # Mom (in front of him)
    o.append(crayon_fill(ellipse_pts(50, -2, 22, 14, n=10), UMBER, 6668, 7, 7, 0.8))      # her bun
    o.append(fig(200, 290, 160, PAPER, 6670, dress=True))                                # June
    o.append(crayon([(170, 120), (160, 170)], UMBER, 6677, 6, 2) + crayon([(230, 120), (240, 170)], UMBER, 6678, 6, 2))
    o.append(fig(290, 290, 120, OCHRE, 6680))                                            # Pip
    o.append(P.text("PIP", 250, 410, 64, UMBER, family="Caveat", weight=600, rot=-6))
    o.append(P.text("THE NIS MAN", -150, -380, 50, INK, family="Caveat", weight=600, rot=-4))
    o.append(crayon([(-150, -350), (-20, -320), (20, -300)], INK, 6690, 5, 2))         # arrow to him
    o.append(crayon([(20, -300), (6, -318), (24, -322)], INK, 6691, 5, 2))
    return "".join(o)


# =========================================================================== lantern & hammer
def lantern(t, lit=True, seed=0, swing=0.0):
    """a tin hurricane lantern. Origin = the bail ring (where the hand holds it)."""
    o = [ink([(0, 0), (-50, 40), (-58, 90)], w=5, seed=6700, color="#2A2018"),
         ink([(0, 0), (50, 40), (58, 90)], w=5, seed=6701, color="#2A2018")]
    o.append(shape([(-56, 90), (56, 90), (44, 120), (-44, 120)], "#5A4F3C", seed=6702, w=4, shade=0.25, hi=0.2,
                   hi_col="#8C8167", smooth=False))
    glass = ellipse_pts(0, 190, 50, 74, n=16)
    o.append(shape(glass, "#FFE7A8" if lit else "#9FB0A0", seed=6703, w=3.5, shade=0.12 if lit else 0.2, hi=0.2,
                   hi_col="#FFF3CF" if lit else "#C9D2C0"))
    if lit:
        fl = 1 + 0.1 * np.sin(t * 21 + seed) + 0.06 * np.sin(t * 33)
        o.append(g(shape([(0, -46), (14, -14), (8, 0), (-8, 0), (-14, -14)], OCHRE, seed=6704, w=2.2, shade=0,
                         hi=0.45, hi_col="#FFF3CF"), 3 * np.sin(t * 7), 230, 0, 1, fl))
    for x in (-34, 0, 34):                                     # guard wires
        o.append(ink([(x * 1.2, 120), (x * 1.5, 190), (x * 1.2, 260)], w=3, seed=6710 + x, color="#2A2018"))
    o.append(shape([(-66, 262), (66, 262), (74, 300), (-74, 300)], "#5A4F3C", seed=6705, w=4, shade=0.25, hi=0.15,
                   hi_col="#8C8167", smooth=False))
    o.append(shape(ellipse_pts(0, 300, 78, 14, n=12), "#3A3020", seed=6706, w=3, shade=0.2, hi=0.1))
    o.append(dot(52, 280, 5, OCHRE))                           # wick knob
    return g("".join(o), 0, 0, swing)


@lru_cache(None)
def hammer():
    """claw hammer. Origin = where the hand grips (lower handle); head points up."""
    o = [shape([(-12, 40), (-10, -230), (10, -232), (14, 40)], "#8A5A30", seed=6720, w=3.5, shade=0.25, hi=0.2,
               hi_col="#C99A56", tex="ticks", tex_n=4, smooth=False)]
    o.append(shape([(-70, -250), (40, -262), (44, -212), (-66, -206)], "#5A4F3C", seed=6721, w=4, shade=0.25, hi=0.2,
                   hi_col="#8C8167", smooth=False))
    o.append(shape([(40, -262), (100, -300), (106, -284), (44, -236)], "#5A4F3C", seed=6722, w=3, shade=0.2, hi=0.15,
                   smooth=False))
    o.append(shape([(-70, -250), (-90, -246), (-90, -212), (-66, -206)], "#3A3020", seed=6723, w=3, shade=0.2, hi=0,
                   smooth=False))
    return "".join(o)


# =========================================================================== the light line under a door
def light_line(cx, y, w, a, col=OCHRE):
    """the strip of lamplight under a closed door, and the fan it throws on the floor. a = 0..1 brightness"""
    if a <= 0.01:
        return ""
    o = [D.poly([(cx - w / 2, y - 8), (cx + w / 2, y - 8), (cx + w / 2, y + 2), (cx - w / 2, y + 2)], "#FFE7A8", a),
         D.poly([(cx - w / 2, y), (cx + w / 2, y), (cx + w / 2 + 140, y + 160), (cx - w / 2 - 140, y + 160)], col, 0.35 * a),
         D.poly([(cx - w / 2 + 20, y), (cx + w / 2 - 20, y), (cx + w / 2 + 50, y + 70), (cx - w / 2 - 50, y + 70)], "#EDB65C",
                0.35 * a)]
    return "".join(o)


# =========================================================================== the vanishing door
def wall_patch(x0, y0, x1, y1, p, cid="vp"):
    """the hall's own wallpaper + wainscot (same world coordinates as sets2.hall_static) grown back over a hole.
    p = 0..1. The wallpaper closes in from the edges (a shrinking ragged hole), then smooths out."""
    from shapely.geometry import box, Polygon
    if p <= 0:
        return ""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    full = box(x0, y0, x1, y1)
    if p < 1:
        k = max(0.0, 1 - p) ** 1.3
        hole = Polygon(ellipse_pts(cx, cy, (x1 - x0) * 0.62 * k, (y1 - y0) * 0.58 * k, n=26, lump=0.12, seed=77))
        reg = full.difference(hole)
    else:
        reg = full
    from ink import poly_d
    d = poly_d(reg)
    clip = f'<clipPath id="{cid}"><path d="{d}" fill-rule="evenodd"/></clipPath>'
    body = D.wallpaper(X0, 300, X1, 1110, seed=3) + D.wainscot(1110, 340)
    o = [clip, f'<g clip-path="url(#{cid})">{body}</g>']
    if p < 1:   # a ragged, still-healing seam along the hole's edge
        from shapely.geometry import Polygon as Pg
        ring = list(Pg(ellipse_pts(cx, cy, (x1 - x0) * 0.62 * k, (y1 - y0) * 0.58 * k, n=26, lump=0.12,
                                   seed=77)).exterior.coords)
        o.append(ink(ring, w=5, seed=78, color="#2A1D14", taper=(0.02, 0.02), opacity=0.8))
    return "".join(o)


# =========================================================================== the hall of doors (for counting)
DOOR_XS = (-620, -60, 500, 1060, 1620)      # five doors the sheriff can see
SIX_X = 2180                                # where door six was (smooth wallpaper)


@lru_cache(None)
def doors_hall_static(day=True):
    """a long upstairs hall, five handleless doors, each with a chalk tally the family made every morning."""
    x0, x1 = -1300, 2700
    o = [D.cornice(300, x0, x1), D.wallpaper(x0, 300, x1, 1110, seed=13)]
    o.append(D.wainscot(1110, 340, x0, x1))
    o.append(D.floor(1450, 2100, 700, x0=x0, x1=x1, seed=14))
    o.append(D.runner_rug(x0 + 200, x1 - 200, 1600, 90))
    o.append(D.cobweb(x0 + 40, 300, 220, "tl", 31))
    o.append(D.cobweb(x1 - 40, 300, 200, "tr", 32))
    for k, x in enumerate(DOOR_XS):
        o.append(g(P.door_frame(), x, 1450, 0, 0.92))
        o.append(g(P.the_door(stain=(k == 2)), x, 1450, 0, 0.92))
        # chalk number + tally on the wallpaper beside each door
        o.append(P.text(str(k + 1), x + 285, 760, 90, PAPER, family="Caveat", weight=600, rot=-5))
        for j in range(k + 1):
            o.append(ink([(x + 250 + j * 16, 820), (x + 254 + j * 16, 880)], w=4, seed=6800 + k * 10 + j, color=PAPER,
                         opacity=0.85))
    for k, x in enumerate((-340, 220, 780, 1340, 1900)):     # sconces between the doors
        o.append(g(D.sconce(lit=False), x, 700, 0, 0.9 if k % 2 else -0.9, 0.9))
    o.append(D.peel(-200, 320, 1.0, 41))
    o.append(D.peel(1300, 900, 0.8, 42, flip=True))
    # where door six was: smooth wallpaper and a chalk "6" with no door
    o.append(P.text("6", SIX_X + 285, 760, 90, PAPER, family="Caveat", weight=600, rot=-5))
    for j in range(6):
        o.append(ink([(SIX_X + 250 + j * 16, 820), (SIX_X + 254 + j * 16, 880)], w=4, seed=6870 + j, color=PAPER,
                     opacity=0.85))
    o.append(g(D.frame_cluster(), 2500, 700, 0, 0.6))
    return "".join(o)


def doors_hall(t, day=True):
    o = [doors_hall_static(day)]
    if day:
        for k, x in enumerate((-900, 200, 1300)):
            o.append(D.poly([(x, 380), (x + 140, 380), (x + 780, 2100), (x + 640, 2100)], "#F7EFDC", 0.13))
        o.append(D.dust_motes(t, -1000, 400, 2600, 1900, 60, 6))
    return "".join(o)


# =========================================================================== the sheriff's car
@lru_cache(None)
def sheriff_car():
    """a black 1930s county sedan with a star on the door and a spotlight. Facing right. Origin = ground centre."""
    o = []
    body = [(-320, -40), (-320, -130), (-240, -150), (-170, -270), (120, -270), (180, -160), (310, -140), (322, -40)]
    o.append(shape(body, "#1E1A16", seed=6900, w=5, shade=0.16, hi=0.1, hi_col="#5A6658"))
    o.append(shape([(-320, -130), (322, -140), (322, -112), (-320, -104)], PAPER, seed=6901, w=3, shade=0.2, hi=0.1,
                   smooth=False))                                                  # bone belt-line stripe
    for k, (x0, x1) in enumerate(((-156, -30), (-8, 104))):
        o.append(shape([(x0, -256), (x1, -256), (x1 + (30 if k else 0), -170), (x0 - (22 if not k else 0), -170)],
                       "#9FB0A0", seed=6902 + k, w=3, shade=0.2, hi=0.3, hi_col="#C9D2C0", smooth=False))
    o.append(shape([(-20, -260), (-6, -260), (-6, -170), (-20, -170)], "#1E1A16", seed=6904, w=2, shade=0, hi=0,
                   smooth=False))
    # star badge on the door
    star = []
    for k in range(10):
        a = -np.pi / 2 + k * np.pi / 5
        r = 38 if k % 2 == 0 else 16
        star.append((-60 + np.cos(a) * r, -76 + np.sin(a) * r))
    o.append(shape(star, OCHRE, seed=6905, w=3, shade=0.2, hi=0.3, hi_col="#EDB65C", smooth=False))
    o.append(P.text("SHERIFF", 140, -66, 30, PAPER, family="Liberation Serif", weight=700, spacing=3))
    o.append(shape([(-320, -60), (322, -60), (322, -40), (-320, -40)], "#16130F", seed=6906, w=2, shade=0, hi=0,
                   smooth=False))
    for x in (-200, 200):
        o.append(shape(ellipse_pts(x, -38, 58, 58, n=14), "#14100C", seed=6910 + x, w=4, shade=0.1, hi=0.1))
        o.append(shape(ellipse_pts(x, -38, 26, 26, n=10), "#8C8167", seed=6920 + x, w=2.4, shade=0.2, hi=0.2))
        o.append(shape([(x - 80, -96), (x - 50, -112), (x + 50, -112), (x + 80, -96), (x + 70, -86), (x - 70, -86)],
                       "#1E1A16", seed=6925 + x, w=3, shade=0.2, hi=0.1))   # mudguards
    o.append(shape(ellipse_pts(306, -124, 18, 18, n=8), OCHRE, seed=6930, w=2.4, shade=0.2, hi=0.4, hi_col="#FFE7A8"))
    o.append(shape(ellipse_pts(150, -282, 22, 16, n=9), "#8C8167", seed=6931, w=2.6, shade=0.2, hi=0.3))  # spotlight
    o.append(ink([(150, -270), (140, -250)], w=4, seed=6932))
    o.append(shape([(320, -60), (346, -64), (346, -44), (322, -40)], "#8C8167", seed=6933, w=2.4, shade=0.2, hi=0.2,
                   smooth=False))
    return "".join(o)


def dust_cloud(t, x, y, seed=0, n=14):
    """road dust kicked up behind the car"""
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        u = (rng.uniform() + t * 0.6) % 1
        px = x - u * 380 + rng.uniform(-30, 30)
        py = y - u * 120 * rng.uniform(0.4, 1.2)
        r = 20 + u * 70
        o.append(shape(ellipse_pts(px, py, r, r * 0.7, n=10, lump=0.15, seed=seed + k), "#C9BD9C", seed=seed + k, w=0,
                       outline=False, shade=0.2, hi=0).replace('fill="#C9BD9C"', f'fill="#C9BD9C" fill-opacity="{0.5 * (1 - u):.2f}"', 1))
    return "".join(o)


# =========================================================================== the typewriter
@lru_cache(None)
def typewriter_body():
    """a black 1920s office typewriter seen from the front-above. Origin = front edge centre on the table."""
    o = [shape([(-300, 0), (-330, -60), (-280, -200), (280, -200), (330, -60), (300, 0)], "#1E1A16", seed=6950, w=5,
               shade=0.14, hi=0.1, hi_col="#5A6658", smooth=False)]
    # key rows: round bone keys with brass rims
    for r in range(4):
        n = 11 - (r % 2)
        y = -44 - r * 34
        w = 520 - r * 40
        for k in range(n):
            x = -w / 2 + (k + 0.5) * w / n
            o.append(shape(ellipse_pts(x, y, 15, 12, n=10), OCHRE, seed=6960 + r * 20 + k, w=1.8, shade=0.2, hi=0.2))
            o.append(shape(ellipse_pts(x, y - 2, 11, 9, n=10), PAPER, seed=6990 + r * 20 + k, w=1.6, shade=0.2, hi=0.1))
    o.append(shape([(-140, -16), (140, -16), (140, -2), (-140, -2)], PAPER, seed=6995, w=2, shade=0.2, hi=0.1,
                   smooth=False))                                                  # space bar
    # the type-bar basket (a dark half-moon)
    o.append(shape([(-170, -200), (-120, -250), (120, -250), (170, -200)], "#14100C", seed=6996, w=3, shade=0, hi=0,
                   smooth=False))
    for k in range(17):
        a = np.pi * (0.1 + 0.8 * k / 16)
        o.append(ink([(np.cos(a) * -150, -204 - np.sin(a) * 10), (np.cos(a) * -60, -240)], w=2, seed=7000 + k,
                     color="#5A4F3C"))
    o.append(P.text("ACME No. 5", 0, -214, 22, OCHRE, family="Liberation Serif", weight=700, spacing=4))
    return "".join(o)


@lru_cache(None)
def typewriter_carriage():
    """platen roller + paper rest. Origin = centre of the platen."""
    o = [shape([(-330, -20), (330, -20), (336, 22), (-336, 22)], "#14100C", seed=7010, w=4, shade=0.1, hi=0.25,
               hi_col="#5A4F3C", smooth=False)]
    for sx in (-1, 1):
        o.append(shape(ellipse_pts(sx * 360, 0, 30, 30, n=12), "#1E1A16", seed=7011 + sx, w=3, shade=0.2, hi=0.2))
        o.append(dot(sx * 360, 0, 8, "#8C8167"))
    o.append(ink([(-360, -30), (-430, -70), (-450, -60)], w=8, seed=7015, color="#8C8167"))   # return lever
    return "".join(o)


def type_sheet(lines, n_chars, w=560, h=520, seed=0, size=28, stamp=0.0):
    """the paper sticking up out of the typewriter. lines = [(text, x, y)] in sheet coords (origin = platen line,
    paper extends upward). Typed text is revealed n_chars at a time."""
    o = [shape([(-w / 2, 30), (-w / 2 + 4, -h), (w / 2, -h + 6), (w / 2 - 2, 30)], PAPER, seed=7020 + seed, w=3,
               shade=0.06, hi=0.04, smooth=False)]
    o.append(typed(lines, n_chars, size=size, seed=seed))
    return "".join(o)


def typed(lines, n_chars, size=28, seed=0, col="#1E1510"):
    """typewriter text, one <text> per character with jitter and uneven ink (the device's own texture)"""
    o = []
    left = n_chars
    rng = np.random.default_rng(seed + 900)
    for (txt, x, y) in lines:
        if left <= 0:
            break
        shown = txt[:max(0, int(left))]
        left -= len(txt)
        cw = size * 0.6
        for k, ch in enumerate(shown):
            if ch == " ":
                continue
            jx, jy = rng.uniform(-0.8, 0.8), rng.uniform(-1.2, 1.2)
            op = rng.uniform(0.72, 1.0)
            ch = ch.replace("&", "&amp;").replace("<", "&lt;")
            o.append(f'<text x="{f1(x + k * cw + jx)}" y="{f1(y + jy)}" font-family="{TYPE}" font-size="{size}" '
                     f'font-weight="700" fill="{col}" fill-opacity="{op:.2f}">{ch}</text>')
    return "".join(o)


# =========================================================================== THE REPORT (storytelling device)
REPORT_LINES = [
    ("NAME:    WALTER HOLLIS", -300, -330),
    ("AGE:     38", -300, -270),
    ("STATUS:  MISSING", -300, -210),
    ("REMARKS: No sign of struggle.", -300, -150),
]
REPORT_TOTAL = sum(len(l[0]) for l in REPORT_LINES)


def chars_until(line_idx, frac=1.0):
    """number of typed characters at the end of REPORT_LINES[line_idx] (frac of that line)"""
    n = sum(len(l[0]) for l in REPORT_LINES[:line_idx])
    return n + int(len(REPORT_LINES[line_idx][0]) * frac)


@lru_cache(None)
def report_paper():
    """the printed county form the sheriff types onto. Origin = sheet centre, 760 x 1000."""
    o = [shape([(-380, -500), (380, -494), (384, 500), (-376, 506)], PAPER, seed=7100, w=4, shade=0.05, hi=0.04,
               tex="dots", tex_n=50, smooth=False)]
    # age: a coffee ring, a fold crease, a dog-ear, two staple holes
    ring = ellipse_pts(250, 360, 80, 74, n=20, lump=0.05, seed=7101)
    o.append(ink(ring + [ring[0], ring[1]], w=5, seed=7102, color="#8A7058", opacity=0.45, taper=(0.3, 0.1)))
    o.append(ink([(-380, 30), (0, 26), (384, 34)], w=2, seed=7103, color="#BFAF8E"))
    o.append(D.poly([(380, -494), (330, -494), (380, -444)], "#BFAF8E"))
    o.append(dot(-330, -470, 4, "#8A7058") + dot(-300, -470, 4, "#8A7058"))
    # printed header (serif, like a real county form)
    o.append(P.text("COUNTY OF ASHGROVE", 0, -440, 34, "#4A3628", family="Liberation Serif", weight=700, spacing=6))
    o.append(P.text("OFFICE OF THE SHERIFF", 0, -404, 26, "#4A3628", family="Liberation Serif", weight=700, spacing=5))
    o.append(ink([(-320, -386), (320, -388)], w=3, seed=7104, color="#4A3628"))
    o.append(P.text("REPORT OF A MISSING PERSON  -  CASE No. 6", 0, -366, 22, "#4A3628", family="Liberation Serif",
                    weight=400, spacing=3))
    # ruled lines under each field
    for k, (_, x, y) in enumerate(REPORT_LINES):
        o.append(ink([(-150, y + 10), (330, y + 12)], w=1.6, seed=7110 + k, color="#8A7E60"))
    for k in range(3):
        y = -90 + k * 60
        o.append(ink([(-320, y + 10), (330, y + 12)], w=1.6, seed=7120 + k, color="#8A7E60"))
    o.append(P.text("Residence:", -320, 120, 22, "#4A3628", family="Liberation Serif", anchor="start"))
    o.append(P.text("End of Crowe Lane", -170, 120, 26, "#1E1510", family=TYPE, anchor="start",
                    weight=700))
    o.append(P.text("Reported by:", -320, 180, 22, "#4A3628", family="Liberation Serif", anchor="start"))
    o.append(P.text("Mrs. E. Hollis (wife)", -150, 180, 26, "#1E1510", family=TYPE, anchor="start", weight=700))
    o.append(ink([(-150, 190), (330, 192)], w=1.6, seed=7130, color="#8A7E60"))
    o.append(P.text("Doors counted:", -320, 240, 22, "#4A3628", family="Liberation Serif", anchor="start"))
    o.append(P.text("5", -130, 240, 30, "#1E1510", family=TYPE, anchor="start", weight=700))
    o.append(ink([(-150, 250), (330, 252)], w=1.6, seed=7131, color="#8A7E60"))
    # signature line
    o.append(ink([(60, 430), (330, 432)], w=1.6, seed=7132, color="#8A7E60"))
    o.append(P.text("Sheriff", 200, 460, 20, "#4A3628", family="Liberation Serif"))
    o.append(P.text("H. Pell", 190, 422, 44, "#4A3628", family="Caveat", rot=-4))
    return "".join(o)


def stamp_missing(p, seed=0):
    """the red rubber stamp. p: 0 (lifted) .. 1 (pressed). Origin = stamp centre."""
    if p <= 0:
        return ""
    o = []
    rng = np.random.default_rng(7140)
    box = [(-200, -60), (200, -66), (204, 62), (-196, 66)]
    o.append(ink(box + [box[0], box[1]], w=10, seed=7141, color=BRICK, taper=(0.02, 0.02), opacity=0.85))
    o.append(P.text("MISSING", 0, 34, 104, BRICK, family="Liberation Serif", weight=700, spacing=6))
    # uneven rubber: bone specks knocked out of the ink
    for k in range(60):
        o.append(dot(rng.uniform(-190, 190), rng.uniform(-50, 50), rng.uniform(1.2, 3.4), PAPER))
    s = 1 + 0.5 * (1 - p) ** 2
    return g("".join(o), 0, 0, -9, s, s, extra=f' opacity="{min(1, p * 1.4):.2f}"')


# =========================================================================== the wall, in cross-section
@lru_cache(None)
def wall_section_static():
    """the inside of the wall: studs, lath with plaster keys squeezed through, cobwebs, nails, dark.
    World coords; x from -900 to 1980, floor at 1700."""
    o = [D.rect(X0, -400, X1, 2400, "#14110D")]
    rng = np.random.default_rng(7200)
    # back of the lath (the far wall of the cavity)
    for k in range(60):
        y = -300 + k * 44
        o.append(D.rect(X0, y, X1, y + 32, "#2A2218"))
        o.append(D.thin([(X0, y + 32), (X1, y + 30)], 2, "#0E0B08", 7201 + k))
        for j in range(18):   # plaster keys oozing between laths
            x = X0 + rng.uniform(0, X1 - X0)
            o.append(shape(ellipse_pts(x, y + 38, rng.uniform(14, 34), rng.uniform(6, 10), n=8, lump=0.3,
                                       seed=7300 + k * 20 + j), "#6E654E", seed=7300 + k * 20 + j, w=1.5, shade=0.3,
                           hi=0.1))
    # studs
    for k, x in enumerate((-700, -200, 300, 800, 1300, 1800)):
        o.append(shape([(x - 46, -400), (x + 46, -400), (x + 46, 2400), (x - 46, 2400)], "#3B2A1E", seed=7400 + k,
                       w=5, shade=0.2, hi=0.12, hi_col="#6A4E38", tex="ticks", tex_n=16, smooth=False))
        for j in range(4):
            yy = rng.uniform(0, 1800)
            o.append(dot(x + rng.uniform(-30, 30), yy, 4, "#8C8167"))   # nail heads
    o.append(D.cobweb(-654, -100, 260, "tl", 7410))
    o.append(D.cobweb(754, 500, 220, "tr", 7411))
    o.append(D.cobweb(346, 900, 200, "tl", 7412))
    return "".join(o)


def wall_section(t):
    return wall_section_static() + P.dust_fall((t * 0.7) % 1.4, 0, 540, 200, 12, 7420) + \
        P.dust_fall((t * 0.7 + 0.7) % 1.4, 0, 1000, 400, 8, 7421)


@lru_cache(None)
def wall_slice(h=2200):
    """the wall seen edge-on: wallpaper skin on the right face, plaster, lath, a stud. Origin = top of the
    room-side face; the wall runs down from y=0 to y=h, 90 px thick, cavity to the left."""
    o = [shape([(-90, 0), (0, 0), (0, h), (-90, h)], "#6E654E", seed=7500, w=4, shade=0.1, hi=0, smooth=False)]
    for k in range(int(h / 44)):     # lath ends
        y = 10 + k * 44
        o.append(shape([(-90, y), (-60, y), (-60, y + 30), (-90, y + 30)], "#4A3526", seed=7510 + k, w=1.6, shade=0.2,
                       hi=0.1, smooth=False))
    o.append(D.rect(-10, 0, 0, h, "#C4B691"))          # the wallpaper skin
    o.append(D.thin([(-10, 0), (-10, h)], 2, "#A99B76", 7590))
    return "".join(o)
