"""THE THIRTEENTH DOOR - props."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1, poly_d
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone

WOOD = "#3B2A1E"
WOOD_HI = "#5A4230"


def text(txt, x, y, size, color=INK, family="Caveat", weight=600, anchor="middle", rot=0, spacing=0):
    t = f' transform="rotate({rot} {f1(x)} {f1(y)})"' if rot else ""
    return (f'<text x="{f1(x)}" y="{f1(y)}" font-family="{family}" font-weight="{weight}" font-size="{size}" '
            f'fill="{color}" text-anchor="{anchor}" letter-spacing="{spacing}"{t}>{txt}</text>')


@lru_cache(None)
def keyhole_shape(s=1.0):
    pts = ellipse_pts(0, -18 * s, 16 * s, 16 * s, n=14)
    top = [(x, y) for x, y in pts if y < -10 * s]
    return top + [(9 * s, -6 * s), (14 * s, 30 * s), (-14 * s, 30 * s), (-9 * s, -6 * s)]


@lru_cache(None)
def the_door(stain=True):
    """The new door: dark wood, four panels, NO handle, a brass keyhole. Origin = bottom centre."""
    W, H = 360, 780
    o = [shape([(-W / 2, 0), (-W / 2, -H), (W / 2, -H), (W / 2, 0)], WOOD, seed=5000, w=6, shade=0.1, hi=0.05,
               shade_col="#271B12", hi_col=WOOD_HI, smooth=False)]
    for k, (x0, y0, x1, y1) in enumerate(((-140, -740, -20, -430), (20, -740, 140, -430), (-140, -380, -20, -50),
                                          (20, -380, 140, -50))):
        o.append(shape([(x0, y1), (x0, y0), (x1, y0), (x1, y1)], "#33241A", seed=5001 + k, w=4, shade=0.18, hi=0.12,
                       shade_col="#221710", hi_col=WOOD_HI, smooth=False))
    rng = np.random.default_rng(50)
    for k in range(16):  # wood grain ticks
        x = rng.uniform(-160, 160)
        y = rng.uniform(-760, -20)
        o.append(ink([(x, y), (x + rng.uniform(-4, 4), y + rng.uniform(30, 70))], w=2.2, seed=5010 + k, color="#1A120C"))
    # brass escutcheon + keyhole where a handle should be
    o.append(shape([(110, -440), (150, -440), (156, -330), (104, -330)], OCHRE, seed=5030, w=3.5, shade=0.25, hi=0.25,
                   hi_col="#EDB65C"))
    o.append(g(shape(keyhole_shape(1.0), "#0A0604", seed=5031, w=2, shade=0, hi=0, smooth=False), 130, -378))
    for y in (-430, -340):
        o.append(dot(130, y, 3.5, "#5A3A14"))
    if stain:  # a dried-blood smear low on the door
        o.append(shape([(-90, -120), (-40, -150), (-30, -60), (-70, -30), (-100, -70)], BRICK, seed=5040, w=0,
                       outline=False, shade=0.2, hi=0))
    return "".join(o)


@lru_cache(None)
def door_frame():
    """Moulding around the door. The wallpaper visibly runs BEHIND it (the clue)."""
    o = []
    for k, pts in enumerate(([(-230, 0), (-230, -840), (-180, -840), (-180, 0)], [(180, 0), (180, -840), (230, -840), (230, 0)],
                             [(-250, -790), (250, -790), (250, -850), (-250, -850)])):
        o.append(shape(pts, "#5A4230", seed=5050 + k, w=4.5, shade=0.22, hi=0.12, hi_col="#7A5A40", smooth=False))
    return "".join(o)


def candle(t, seed=0, lit=True):
    """Candle in a brass holder. Origin = base."""
    o = [shape([(-56, 0), (-40, -24), (40, -24), (56, 0)], OCHRE, seed=5100, w=4, shade=0.25, hi=0.25, hi_col="#EDB65C"),
         shape(ellipse_pts(70, -12, 22, 12, n=8), OCHRE, seed=5101, w=3.5, shade=0.2, hi=0.2),
         shape([(-18, -24), (-18, -150), (18, -152), (18, -24)], PAPER, seed=5102, w=4, shade=0.2, hi=0.1),
         shape([(-18, -150), (-8, -130), (-14, -112), (-20, -120)], PAPER, seed=5103, w=2.5, shade=0.2, hi=0)]  # drip
    if lit:
        fl = 1 + 0.12 * np.sin(t * 23 + seed) + 0.08 * np.sin(t * 37)
        sway = 4 * np.sin(t * 9 + seed)
        o.append(ink([(0, -150), (0, -164)], w=3, seed=5104))
        o.append(g(shape([(0, -60), (16, -24), (10, 0), (-10, 0), (-16, -24)], OCHRE, seed=5105, w=2.5, shade=0, hi=0.4,
                         hi_col="#FFE7A8"), sway, -162, sway * 2, 1, fl))
        o.append(g(shape(ellipse_pts(0, -14, 6, 12, n=8), "#FFF3CF", seed=5106, w=0, outline=False, shade=0, hi=0),
                   sway, -162, 0, 1, fl))
    return "".join(o)


@lru_cache(None)
def clock_face():
    o = [shape(ellipse_pts(0, 0, 250, 250, n=24), OCHRE, seed=5200, w=7, shade=0.18, hi=0.15, hi_col="#EDB65C"),
         shape(ellipse_pts(0, 0, 214, 214, n=24), PAPER, seed=5201, w=4, shade=0.08, hi=0.04)]
    for sx in (-1, 1):  # bells
        o.append(shape(ellipse_pts(sx * 170, -250, 80, 56, n=12, rot=sx * 0.5), OCHRE, seed=5202 + sx, w=5, shade=0.2,
                       hi=0.2, hi_col="#EDB65C"))
    for k in range(12):
        a = k * np.pi / 6 - np.pi / 2
        r0 = 176 if k % 3 else 160
        o.append(ink([(np.cos(a) * r0, np.sin(a) * r0), (np.cos(a) * 200, np.sin(a) * 200)], w=6 if k % 3 == 0 else 3.5,
                     seed=5210 + k))
    for k, n in enumerate(("XII", "III", "VI", "IX")):
        a = k * np.pi / 2 - np.pi / 2
        o.append(text(n, np.cos(a) * 128, np.sin(a) * 128 + 18, 48, INK, family="Liberation Serif", weight=700))
    return "".join(o)


def clock_hands(hour_deg, min_deg):
    o = [g(ink([(0, 20), (0, -110)], w=12, seed=5230, taper=(0.1, 0.6)), 0, 0, hour_deg),
         g(ink([(0, 26), (0, -176)], w=8, seed=5231, taper=(0.1, 0.7)), 0, 0, min_deg),
         dot(0, 0, 14, INK)]
    return "".join(o)


@lru_cache(None)
def bed(seed=0, quilt=BRICK):
    """Wooden bed seen side-on, head to the left. Origin = floor, centre."""
    o = [shape([(-330, 0), (-330, -330), (-290, -330), (-290, 0)], WOOD, seed=5300 + seed, w=4.5, shade=0.2, hi=0.12,
               hi_col=WOOD_HI, smooth=False),
         shape([(290, 0), (290, -230), (330, -230), (330, 0)], WOOD, seed=5301 + seed, w=4.5, shade=0.2, hi=0.12,
               hi_col=WOOD_HI, smooth=False),
         shape([(-300, -90), (300, -90), (300, -150), (-300, -150)], WOOD, seed=5302 + seed, w=4, shade=0.2, hi=0.1,
               smooth=False)]
    return "".join(o)


@lru_cache(None)
def quilt(seed=0, col=BRICK):
    pts = [(-290, -150), (-200, -210), (0, -220), (200, -214), (300, -200), (310, -110), (-300, -110)]
    o = [shape(pts, col, seed=5310 + seed, w=5, shade=0.15, hi=0.08, tex="dots", tex_n=20)]
    for k in range(4):  # patchwork seams
        x = -200 + k * 120
        o.append(ink([(x, -214), (x + 10, -112)], w=2.6, seed=5311 + seed + k, color=tone(col)[1]))
    return "".join(o)


@lru_cache(None)
def pillow(seed=0):
    return shape(ellipse_pts(0, 0, 90, 46, n=12, lump=0.08, seed=seed), PAPER, seed=5320 + seed, w=4.5, shade=0.2, hi=0.1)


@lru_cache(None)
def window(moon=True):
    o = [shape([(-170, 0), (-170, -420), (170, -420), (170, 0)], "#252E48", seed=5400, w=5, shade=0, hi=0, smooth=False)]
    if moon:
        o.append(shape(ellipse_pts(60, -300, 60, 60, n=14), PAPER, seed=5401, w=3.5, shade=0.15, hi=0.1))
        o.append(shape(ellipse_pts(84, -316, 52, 54, n=12), "#252E48", seed=5402, w=0, outline=False, shade=0, hi=0))
    o.append(ink([(0, 0), (0, -420)], w=10, seed=5403, color=WOOD))
    o.append(ink([(-170, -210), (170, -210)], w=10, seed=5404, color=WOOD))
    o.append(shape([(-190, 0), (-190, -440), (190, -440), (190, 0), (170, 0), (170, -420), (-170, -420), (-170, 0)],
                   WOOD, seed=5405, w=4, shade=0.2, hi=0.1, smooth=False))
    o.append(shape([(-210, 0), (210, 0), (210, 30), (-210, 30)], WOOD, seed=5406, w=4, shade=0.2, hi=0.1, smooth=False))
    return "".join(o)


@lru_cache(None)
def portrait():
    """A stern bearded man in an oval frame (the Carpenter - a clue for later episodes)."""
    o = [shape(ellipse_pts(0, 0, 120, 150, n=18), OCHRE, seed=5500, w=5, shade=0.2, hi=0.2, hi_col="#EDB65C"),
         shape(ellipse_pts(0, 0, 96, 126, n=16), "#2E2A22", seed=5501, w=3, shade=0, hi=0),
         shape(ellipse_pts(0, -20, 46, 56, n=12), "#8F7A60", seed=5502, w=3, shade=0.2, hi=0),
         shape([(-46, 0), (46, 0), (36, 70), (0, 92), (-36, 70)], "#3A3028", seed=5503, w=3, shade=0.1, hi=0),
         shape([(-70, 110), (-50, 70), (50, 70), (70, 110)], "#1E1A16", seed=5504, w=3, shade=0, hi=0, smooth=False)]
    for ex in (-18, 18):
        o.append(dot(ex, -28, 5, "#120C08"))
        o.append(ink([(ex - 14, -42), (ex + 12, -38 + (4 if ex > 0 else -4))], w=4, seed=5505 + ex))
    return "".join(o)


@lru_cache(None)
def diary_spread(page_left, page_right, seed=0):
    """Open diary on a desk. Pages as lists of (text, x, y, size, rot, colour)."""
    o = [shape([(-500, -380), (0, -360), (0, 380), (-500, 360)], PAPER, seed=5600, w=6, shade=0.06, hi=0.03,
               hi_col="#F6EAD0", smooth=False),
         shape([(0, -360), (500, -380), (500, 360), (0, 380)], PAPER, seed=5601, w=6, shade=0.06, hi=0.03,
               hi_col="#F6EAD0", smooth=False)]
    o.append(shape([(-12, -360), (12, -360), (12, 380), (-12, 380)], tone(PAPER)[1], seed=5602, w=0, outline=False,
                   shade=0, hi=0, smooth=False))
    for side in (-1, 1):
        for k in range(14):
            y = -300 + k * 46
            o.append(ink([(side * 30, y), (side * 470, y + side * -2)], w=1.6, seed=5610 + k + (side > 0) * 20,
                         color="#B9A984", taper=(0.02, 0.02)))
    for page in (page_left, page_right):
        for item in page:
            txt, x, y, size, rot, col = item
            o.append(text(txt, x, y, size, col, rot=rot))
    return "".join(o)


def bulge(r, crack, seed):
    """the wallpaper pushed out from inside the wall by a hammer blow"""
    o = [shape(ellipse_pts(0, 0, r, r * 0.8, n=12, lump=0.12, seed=seed), "#C9BD9C", seed=seed, w=3, shade=0.35,
               hi=0.25, shade_col="#8A7E60", hi_col="#EEE2C6")]
    o.append(g(shape(ellipse_pts(0, 0, 10, 5, n=7, rot=0.6), TEAL, seed=seed + 9, w=1.8, shade=0.2, hi=0), -r * 0.3, -r * 0.2))
    o.append(g(shape(ellipse_pts(0, 0, 10, 5, n=7, rot=-0.6), TEAL, seed=seed + 8, w=1.8, shade=0.2, hi=0), r * 0.2, r * 0.1))
    if crack:
        rng = np.random.default_rng(seed)
        for k in range(5):
            a = rng.uniform(0, 2 * np.pi)
            o.append(ink([(0, 0), (np.cos(a) * r * 0.5, np.sin(a) * r * 0.5 + 6), (np.cos(a + 0.2) * r * 1.1, np.sin(a + 0.2) * r)],
                         w=3, seed=seed + k, taper=(0.1, 0.8)))
    return "".join(o)


def dust_fall(t, t0, x, y, n=10, seed=0):
    if t < t0:
        return ""
    ts = t - t0
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        px = x + rng.uniform(-60, 60) + rng.uniform(-30, 30) * ts
        py = y + rng.uniform(0, 30) + 220 * ts * ts + 60 * ts
        r = rng.uniform(2, 6) * max(0, 1 - ts * 0.6)
        if r > 0.5:
            o.append(dot(px, py, r, tone(PAPER)[1]))
    return "".join(o)


def crow(t, seed=0):
    flap = np.sin(t * 14 + seed)
    o = [shape(ellipse_pts(0, 0, 30, 14, n=10), "#14100C", seed=5700 + seed, w=2, shade=0, hi=0),
         shape([(-6, -4), (-40, -30 * flap - 10), (-60, -24 * flap), (-10, 6)], "#14100C", seed=5701 + seed, w=2, shade=0,
               hi=0),
         shape([(6, -4), (40, -30 * flap - 10), (60, -24 * flap), (10, 6)], "#14100C", seed=5702 + seed, w=2, shade=0, hi=0),
         shape([(26, -4), (44, 0), (26, 4)], OCHRE, seed=5703 + seed, w=1.5, shade=0, hi=0, smooth=False)]
    return "".join(o)


CINE = True     # the cinematic renderer computes light itself: darkness() registers lights, glow() is a no-op


def darkness(lights, op=(0.58, 0.42), col=INK, extent=(-1500, -1500, 2600, 3400)):
    if CINE:
        import looks
        looks.LIGHTS.extend(tuple(l) for l in lights if l[2] > 1)
        return ""
    return _darkness(lights, op, col, extent)


def _darkness(lights, op=(0.58, 0.42), col=INK, extent=(-1500, -1500, 2600, 3400)):
    """Night: everything dark except hard-edged pools of light. lights = [(x, y, r)].
    Two hard steps (lit / dim / dark) - two-tone light, no soft gradients.
    Overlapping pools are merged (union), so they never cancel each other out."""
    from shapely.geometry import box, Polygon
    from shapely.ops import unary_union
    x0, y0, x1, y1 = extent
    o = []
    for layer, (mul, opac) in enumerate(((1.55, op[0]), (1.0, op[1]))):
        holes = [Polygon(ellipse_pts(x, y, r * mul, r * mul * 0.92, n=22, lump=0.04,
                                     seed=abs(int(x * 7 + y)) % 9973 + layer)).buffer(0) for (x, y, r) in lights if r > 1]
        dark = box(x0, y0, x1, y1)
        if holes:
            dark = dark.difference(unary_union(holes))
        o.append(f'<path d="{poly_d(dark)}" fill="{col}" fill-opacity="{opac}" fill-rule="evenodd"/>')
    return "".join(o)


def glow(x, y, r, col="#4D5C82", op=0.28):
    if CINE:
        return ""
    return shape(ellipse_pts(x, y, r, r * 0.9, n=18, lump=0.05, seed=abs(int(x)) % 9973), col, seed=abs(int(y)) % 9973, w=0, outline=False,
                 shade=0, hi=0).replace(f'fill="{col}"', f'fill="{col}" fill-opacity="{op}"', 1)
