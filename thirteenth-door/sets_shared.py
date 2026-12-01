"""THE THIRTEENTH DOOR - shared sets used by several episodes.

    kitchen(t, night=False, drawings=None)   the farmhouse kitchen: iron stove (door three half-hidden behind it),
                                             table + oil lamp, sink under the window, pantry door, pinned drawings
    pantry(t, strip=0.35)                    inside the pantry, facing its door: jars, sacks, a loose wallpaper strip
    cellar(t)                                stone cellar: steep stairs, workbench + tools, door four, a swaying lantern
    workshop(t, name=None)                   Silas's workshop behind door twelve: tools, half-built doors, shavings
    corridor(t, depth=12)                    the endless corridor behind all the doors (one-point perspective)
    photo_1882(t=0, age=1.0)                 the Whitlock family cabinet photograph (Doors 3, 8, 12)

Each set returns BG svg (wrap it in shotkit.BG). Each has a matching *_fx(t, ...) that returns a ready-made
darkness + light layer for shotkit.FX, and *_lights(t, ...) with the raw light pools for props.darkness().
Frame = 1080x1920 at zoom 1, sets span x -900..1980. FLOOR gives each set's floor line (where the back wall meets
the floor); characters stand IN FRONT of it, feet at FLOOR + 150..450 (see STAND for suggested feet/scale)."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1, catmull
from palette import INK, PAPER, OCHRE, BRICK, TEAL, UMBER, SKIN, tone
import detail as D
import props as P
import sets as S1
from cast_extra import toned, plain, _reg, LEATHER, DARK, WOOL, COAL, GREY, OLIVE, SAGE, KHAKI

X0, X1 = -900, 1980
FLOOR = {"kitchen": 1450, "pantry": 1450, "cellar": 1460, "workshop": 1440, "corridor": 1620}
STAND = {   # (feet y, scale for an adult like Dad/Silas) - children ~ same feet, scale x 1.0
    "kitchen": (1720, 0.80), "pantry": (1760, 0.86), "cellar": (1740, 0.80), "workshop": (1720, 0.80),
    "corridor": (1560, 0.92),   # or corridor_place(Z, X) for any depth
}

IRON = _reg("#2A2A22", "#14110D", "#5A4F3C")
IRON2 = "#1C1712"
GLASS = _reg("#9FB0A0", "#6E8A6A", "#C9D2C0")
BURLAP = _reg("#8C7F66", "#6E654E", "#B5A886")
RAW = _reg("#8A7058", "#6A4E38", "#B9A984")        # freshly planed wood
WOODM = _reg("#5A4230", "#3F2D20", "#7A5A40")
STONE = _reg("#6E654E", "#4A3F28", "#8C8167")
STONE2 = _reg("#5A4F3C", "#3A3220", "#8C7F66")
ENAMEL = _reg("#D8CCB0", "#B3A486", "#F7EFDC")
FLAME = "#FFE7A8"
FLAME_CORE = "#FFF3CF"
GOLD_HI = "#EDB65C"
MORTAR = "#2A2418"
LEAF = "#71906A"


def _op(svg, col, op):
    return svg.replace(f'fill="{col}"', f'fill="{col}" fill-opacity="{op}"')


def flat(pts, col, seed=0, op=None):
    s = shape(pts, col, seed=seed, w=0, outline=False, shade=0, hi=0)
    return _op(s, col, op) if op is not None else s


def box(x0, y0, x1, y1, col, seed, w=3.0, shade=0.2, hi=0.12, **kw):
    return shape([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], col, seed=seed, w=w, shade=shade, hi=hi, smooth=False, **kw)


def _flicker(t, seed=0):
    return 1 + 0.12 * np.sin(t * 23 + seed) + 0.08 * np.sin(t * 37 + seed * 2)


def flame(t, x, y, s=1.0, seed=0):
    """a small lamp/candle flame (base at x, y)"""
    fl = _flicker(t, seed)
    sway = 3 * np.sin(t * 9 + seed)
    o = g(shape([(0, -50), (13, -20), (8, 0), (-8, 0), (-13, -20)], OCHRE, seed=7900 + seed, w=2.2, shade=0, hi=0.4,
                hi_col=FLAME) + flat(ellipse_pts(0, -12, 5, 11, n=8), FLAME_CORE, 7901 + seed), sway, 0, sway * 1.5, 1, fl)
    return g(o, x, y, 0, s)


# ============================================================================= small props
@lru_cache(None)
@toned
def jar(w=40, h=70, fill=OCHRE, seed=0, lid="metal", label=True):
    """preserve jar, origin = bottom centre"""
    o = [shape([(-w / 2, 0), (-w / 2 - 2, -h * 0.75), (-w * 0.36, -h * 0.92), (w * 0.36, -h * 0.92), (w / 2 + 2, -h * 0.75),
                (w / 2, 0)], GLASS, seed=seed, w=2.6, shade=0.15, hi=0.08)]
    o.append(shape([(-w / 2 + 4, -3), (-w / 2 + 3, -h * 0.68), (w / 2 - 3, -h * 0.7), (w / 2 - 4, -3)], fill, seed=seed + 1,
                   w=0, outline=False, shade=0.3, hi=0.1))
    rng = np.random.default_rng(seed)
    for k in range(3):   # peaches / beans / pickles inside
        x, y = rng.uniform(-w * 0.3, w * 0.3), rng.uniform(-h * 0.6, -h * 0.15)
        o.append(dot(x, y, w * 0.11, tone(fill)[2] if fill != TEAL else LEAF))
    o.append(flat([(-w / 2 + 5, -h * 0.68), (-w / 2 + 11, -h * 0.68), (-w / 2 + 10, -8), (-w / 2 + 6, -8)], "#F7EFDC", seed + 2,
                  op=0.6))
    if lid == "metal":
        o.append(box(-w * 0.4, -h * 0.92, w * 0.4, -h - 4, WOOL, seed + 3, w=2.2, shade=0.3, hi=0.2))
    else:   # waxed cloth tied with string
        o.append(shape([(-w * 0.5, -h * 0.86), (-w * 0.36, -h - 8), (w * 0.36, -h - 8), (w * 0.5, -h * 0.86), (w * 0.2, -h * 0.82),
                        (-w * 0.2, -h * 0.84)], PAPER, seed=seed + 3, w=2.2, shade=0.25, hi=0.1))
        o.append(ink([(-w * 0.42, -h * 0.9), (w * 0.42, -h * 0.91)], w=2, seed=seed + 4, color=BRICK))
    if label:
        o.append(box(-w * 0.32, -h * 0.5, w * 0.3, -h * 0.28, PAPER, seed + 5, w=1.6, shade=0.15, hi=0))
        o.append(ink([(-w * 0.22, -h * 0.4), (w * 0.18, -h * 0.41)], w=1.6, seed=seed + 6, color="#5A3A14"))
    return "".join(o)


@lru_cache(None)
@toned
def plate_on_edge(r=46, seed=0, rim=TEAL):
    o = [shape(ellipse_pts(0, -r, r, r, n=16), ENAMEL, seed=seed, w=3, shade=0.12, hi=0.1),
         shape(ellipse_pts(0, -r, r * 0.66, r * 0.66, n=14), ENAMEL, seed=seed + 1, w=1.6, shade=0.15, hi=0, outline=True)]
    pts = ellipse_pts(0, -r, r * 0.86, r * 0.86, n=18)
    o.append(ink(pts + [pts[0]], w=2.4, seed=seed + 2, color=rim, taper=(0.02, 0.02)))
    for k in range(6):
        a = k * np.pi / 3 + 0.3
        o.append(dot(np.cos(a) * r * 0.76, -r + np.sin(a) * r * 0.76, 2.6, rim))
    return "".join(o)


@lru_cache(None)
@toned
def cup(seed=0, col=ENAMEL):
    """hanging enamel cup, origin = the hook"""
    o = [ink([(0, 0), (0, 10)], w=2.4, seed=seed, color=IRON),
         shape([(-18, 14), (18, 14), (14, 46), (-14, 46)], col, seed=seed + 1, w=2.4, shade=0.25, hi=0.15),
         ink([(18, 20), (28, 26), (16, 38)], w=3, seed=seed + 2, color=col),
         ink([(-18, 16), (18, 16)], w=2.2, seed=seed + 3, color=TEAL)]
    return "".join(o)


@lru_cache(None)
@toned
def iron_pan(kind=0, seed=0):
    """hanging cookware, origin = the hook point. kind 0 skillet, 1 saucepan, 2 ladle, 3 colander"""
    o = []
    if kind == 0:
        o.append(tube_([(0, 0), (0, 90)], 14, IRON, seed))
        o.append(shape(ellipse_pts(0, 150, 64, 64, n=18), IRON, seed=seed + 1, w=4, shade=0.2, hi=0.15))
        o.append(shape(ellipse_pts(0, 150, 50, 50, n=16), IRON2, seed=seed + 2, w=2, shade=0, hi=0.2, hi_col="#3A3028"))
        o.append(dot(0, 10, 6, "#0E0B08"))
    elif kind == 1:
        o.append(tube_([(0, 0), (0, 70)], 12, WOOL, seed))
        o.append(shape([(-46, 76), (46, 76), (42, 150), (-42, 150)], WOOL, seed=seed + 1, w=3.5, shade=0.22, hi=0.15))
        o.append(ink([(-48, 80), (48, 80)], w=4, seed=seed + 2, color="#5A4F3C"))
    elif kind == 2:
        o.append(tube_([(0, 0), (0, 120)], 9, WOOL, seed))
        o.append(shape(ellipse_pts(0, 140, 26, 20, n=10), WOOL, seed=seed + 1, w=3, shade=0.3, hi=0.2))
    else:
        o.append(ink([(0, 0), (-30, 30)], w=4, seed=seed, color=IRON) + ink([(0, 0), (30, 30)], w=4, seed=seed + 1, color=IRON))
        o.append(shape([(-56, 30), (56, 30), (40, 100), (-40, 100)], ENAMEL, seed=seed + 2, w=3, shade=0.25, hi=0.15))
        for k in range(10):
            o.append(dot(-36 + (k % 5) * 18, 52 + (k // 5) * 22, 3, IRON))
    return "".join(o)


def tube_(pts, w, col, seed):
    return ink(pts, w=w, seed=seed, color=col, taper=(0.04, 0.04), wobble=0.4)


@lru_cache(None)
@toned
def ladder_chair(seed=0, flip=False):
    """ladder-back chair seen from the side, back on the left. Origin = floor under the seat centre."""
    o = []
    for x, top in ((-70, -560), (70, -260)):
        o.append(shape([(x - 9, 0), (x + 9, 0), (x + 8, top), (x - 8, top)], WOODM, seed=seed + x, w=3, shade=0.25, hi=0.15,
                       smooth=False))
    for k in range(3):   # ladder slats
        y = -330 - k * 70
        o.append(shape([(-80, y), (-60, y), (-60, y - 26), (-80, y - 26)], WOODM, seed=seed + 10 + k, w=2.4, shade=0.2, hi=0.2,
                       smooth=False))
    o.append(shape(ellipse_pts(-70, -566, 12, 10, n=8), WOODM, seed=seed + 20, w=2.4, shade=0.2, hi=0.3))
    o.append(shape([(-92, -270), (92, -270), (88, -240), (-88, -240)], WOODM, seed=seed + 21, w=3.4, shade=0.25, hi=0.2))
    for k in range(9):   # rush seat weave
        o.append(ink([(-86 + k * 20, -266), (-80 + k * 20, -244)], w=1.6, seed=seed + 30 + k, color="#3F2D20"))
    o.append(ink([(-70, -110), (70, -110)], w=7, seed=seed + 40, color=WOODM, taper=(0.02, 0.02)))
    out = "".join(o)
    return g(out, 0, 0, 0, -1 if flip else 1, 1)


@lru_cache(None)
@toned
def oil_lamp_body(lit=True):
    """table oil lamp, origin = base on the table. Flame at (0, -150)."""
    o = [shape([(-42, 0), (42, 0), (30, -22), (-30, -22)], OCHRE, seed=7920, w=3, shade=0.25, hi=0.3, hi_col=GOLD_HI),
         shape(ellipse_pts(0, -60, 40, 38, n=14), GLASS if not lit else OCHRE, seed=7921, w=3, shade=0.2, hi=0.35,
               hi_col=FLAME if lit else "#C9D2C0"),
         box(-24, -94, 24, -104, OCHRE, 7922, w=2.4),
         _op(shape([(-16, -104), (16, -104), (26, -146), (14, -206), (-14, -206), (-26, -146)], "#C9D2C0", seed=7923, w=2.8,
                   shade=0.12, hi=0.3, hi_col="#FFFFFF"), "#C9D2C0", 0.55)]
    o.append(flat([(-10, -112), (-5, -112), (-5, -196), (-8, -196)], "#FFFFFF", 7924, op=0.7))
    o.append(ink([(-30, -48), (30, -50)], w=1.8, seed=7925, color="#946222"))
    return "".join(o)


def oil_lamp(t, lit=True):
    o = oil_lamp_body(lit)
    if lit:
        o += flame(t, 0, -112, 0.8, 3)
    return o


@lru_cache(None)
@toned
def sack(w=150, h=180, seed=0, label=None, slump=0.0):
    """burlap sack, origin = bottom centre"""
    pts = [(-w / 2, 0), (-w / 2 - 10, -h * 0.5), (-w * 0.38 + slump * 30, -h * 0.9), (-w * 0.12, -h - 10), (w * 0.12, -h - 18),
           (w * 0.4, -h * 0.92), (w / 2 + 8, -h * 0.5), (w / 2, 0)]
    o = [shape(pts, BURLAP, seed=seed, w=4, shade=0.2, hi=0.1, tex="dots", tex_n=int(w * h / 900))]
    o.append(shape([(-w * 0.16, -h - 6), (-w * 0.26, -h - 40), (0, -h - 30), (w * 0.24, -h - 48), (w * 0.14, -h - 12)],
                   BURLAP, seed=seed + 1, w=3, shade=0.25, hi=0.1))
    o.append(ink([(-w * 0.2, -h * 0.97), (0, -h * 0.94), (w * 0.2, -h * 0.98)], w=3, seed=seed + 2, color="#5A4F3C"))
    for k in range(int(w / 20)):   # weave ticks
        x = -w * 0.4 + k * 20
        o.append(ink([(x, -h * 0.3), (x + 3, -h * 0.7)], w=1.3, seed=seed + 10 + k, color="#6E654E"))
    for k in range(4):   # folds
        o.append(ink([(-w * 0.3 + k * w * 0.2, -h * 0.85), (-w * 0.28 + k * w * 0.2 + 10, -h * 0.4)], w=1.8, seed=seed + 30 + k,
                     color="#6E654E"))
    if label:
        o.append(P.text(label, 0, -h * 0.42, w * 0.22, "#4A3B2C", family="Liberation Serif", weight=700, spacing=2))
    return "".join(o)


# ----------------------------------------------------------------------------- tools
@lru_cache(None)
@toned
def saw(L=300, seed=0):
    """hand saw hanging, handle up. Origin = the nail."""
    o = [shape([(-30, 40), (30, 40), (14, 40 + L), (-8, 44 + L)], WOOL, seed=seed, w=3, shade=0.2, hi=0.3, hi_col="#CFC2A0",
               smooth=False)]
    for k in range(int(L / 9)):   # teeth
        y = 46 + k * 9
        x = -30 + 22 * (y - 40) / L
        o.append(ink([(x, y), (x - 6, y + 4), (x, y + 8)], w=1.4, seed=seed + 10 + k, color="#3A3220"))
    o.append(shape([(-38, 0), (30, -6), (46, 8), (44, 62), (-44, 62), (-48, 20)], WOODM, seed=seed + 1, w=3.4, shade=0.25,
                   hi=0.2, smooth=False))
    o.append(shape([(-22, 14), (24, 12), (26, 34), (-24, 36)], "#14110D", seed=seed + 2, w=2, shade=0, hi=0, smooth=False))
    for x in (-24, 24):
        o.append(dot(x, 48, 3.4, OCHRE))
    return "".join(o)


@lru_cache(None)
@toned
def chisel(L=150, seed=0, w=14):
    o = [shape([(-w / 2, 0), (w / 2, 0), (w / 2 + 2, 60), (-w / 2 - 2, 60)], WOODM, seed=seed, w=2.4, shade=0.25, hi=0.2),
         box(-w / 2 - 2, 60, w / 2 + 2, 68, OCHRE, seed + 1, w=1.6),
         shape([(-w * 0.35, 68), (w * 0.35, 68), (w * 0.5, L), (-w * 0.5, L - 6)], WOOL, seed=seed + 2, w=2.2, shade=0.2,
               hi=0.3, smooth=False)]
    return "".join(o)


@lru_cache(None)
@toned
def hammer(seed=0):
    """claw hammer hanging head-up. Origin = head centre."""
    return (tube_([(0, 10), (0, 200)], 16, WOODM, seed) +
            shape([(-56, -14), (40, -14), (44, 14), (-10, 16), (-30, 30), (-60, 12)], IRON, seed=seed + 1, w=3, shade=0.25,
                  hi=0.25))


@lru_cache(None)
@toned
def plane(seed=0):
    """smoothing plane lying on a bench, origin = bottom centre"""
    o = [shape([(-90, 0), (90, 0), (84, -36), (-84, -36)], WOODM, seed=seed, w=3.4, shade=0.22, hi=0.2),
         shape([(-60, -36), (-30, -36), (-26, -80), (-50, -84), (-64, -64)], WOODM, seed=seed + 1, w=3, shade=0.25, hi=0.2),
         shape([(10, -36), (40, -36), (30, -96), (18, -96)], WOOL, seed=seed + 2, w=2.6, shade=0.25, hi=0.3),
         shape(ellipse_pts(62, -50, 16, 16, n=9), WOODM, seed=seed + 3, w=2.6, shade=0.25, hi=0.3)]
    return "".join(o)


@lru_cache(None)
@toned
def mallet(seed=0):
    return tube_([(0, 30), (0, 190)], 14, WOODM, seed) + box(-50, -10, 50, 40, RAW, seed + 1, w=3, shade=0.25, hi=0.2)


@lru_cache(None)
@toned
def square(seed=0):
    return (shape([(0, 0), (22, 0), (22, 260), (0, 260)], WOODM, seed=seed, w=2.6, shade=0.2, hi=0.2, smooth=False) +
            shape([(22, 230), (180, 230), (180, 248), (22, 248)], WOOL, seed=seed + 1, w=2.4, shade=0.2, hi=0.3, smooth=False) +
            "".join(ink([(40 + k * 14, 230), (40 + k * 14, 238)], w=1.2, seed=seed + 2 + k) for k in range(10)))


@lru_cache(None)
@toned
def brace_drill(seed=0):
    pts = [(0, 0), (0, 40), (50, 60), (50, 140), (0, 160), (0, 220)]
    return (ink(pts, w=8, seed=seed, color=WOOL, taper=(0.02, 0.02), smooth=False) +
            shape(ellipse_pts(0, -10, 20, 14, n=9), WOODM, seed=seed + 1, w=2.4, shade=0.25, hi=0.2) +
            tube_([(50, 80), (50, 120)], 16, WOODM, seed + 2) + ink([(0, 220), (0, 280)], w=4, seed=seed + 3, color=WOOL))


def shavings(x, y, n=12, s=1.0, seed=0, spread=120):
    """curled wood shavings: little ink spirals in pale wood"""
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        cx, cy = x + rng.uniform(-spread, spread), y + rng.uniform(-spread * 0.18, spread * 0.12)
        r = rng.uniform(8, 18) * s
        a0 = rng.uniform(0, 6.28)
        pts = [(cx + np.cos(a0 + u) * r * (1 - u / 14), cy + np.sin(a0 + u) * r * 0.6 * (1 - u / 14)) for u in np.linspace(0, 9, 14)]
        col = ("#D8CCB0", "#C9BD9C", "#B9A984", "#E1C9A8")[k % 4]
        o.append(ink(pts, w=4.2 * s, seed=seed + k, color=col, taper=(0.2, 0.5), wobble=0.3))
        o.append(ink(pts[2:9], w=1.4 * s, seed=seed + 50 + k, color="#8A7058", taper=(0.3, 0.3), wobble=0.3))
    return "".join(o)


@lru_cache(None)
@toned
def sawdust(x0, x1, y, h=26, seed=0):
    """a low drift of sawdust along the floor"""
    rng = np.random.default_rng(seed)
    xs = np.linspace(x0, x1, 9)
    top = [(x, y - h * (0.3 + 0.7 * np.sin(np.pi * (x - x0) / (x1 - x0))) * rng.uniform(0.6, 1.1)) for x in xs]
    pts = [(x0, y + 4)] + top + [(x1, y + 4)]
    o = [shape(pts, "#C9BD9C", seed=seed, w=2, shade=0.25, hi=0.15, shade_col="#A99B76", hi_col="#DCCFAE")]
    for k in range(int((x1 - x0) / 8)):
        o.append(dot(rng.uniform(x0 - 20, x1 + 20), y + rng.uniform(-h * 0.4, 14), rng.uniform(1, 2.4),
                     ("#C9BD9C", "#A99B76", "#DCCFAE")[k % 3]))
    return "".join(o)


# ----------------------------------------------------------------------------- wall surfaces
@lru_cache(None)
@toned
def beadboard(x0, y0, x1, y1, col=SAGE, seed=0):
    """painted tongue-and-groove planks, paint chipped back to the wood"""
    rng = np.random.default_rng(seed)
    base, sh, hi = tone(col)
    o = [D.rect(x0, y0, x1, y1, base)]
    for k, x in enumerate(np.arange(x0, x1, 56)):
        o.append(D.rect(x, y0, x + 6, y1, sh))
        o.append(D.rect(x + 6, y0, x + 9, y1, hi))
        o.append(D.thin([(x + 2, y0), (x + 3, y1)], 1.6, INK, seed + k, op=0.7))
    for k in range(int((x1 - x0) / 140)):   # chips + scuffs
        cx, cy = rng.uniform(x0, x1), rng.uniform(y0 + 40, y1 - 20)
        o.append(flat(ellipse_pts(cx, cy, rng.uniform(8, 22), rng.uniform(5, 12), n=8, lump=0.35, seed=seed + k), D.WOOD2,
                      seed + 100 + k))
        o.append(D.thin([(cx - 30, cy + 30), (cx + 10, cy + 34)], 1.4, sh, seed + 200 + k))
    o.append(D.rect(x0, y0 - 26, x1, y0 + 4, D.WOOD2) + D.rect(x0, y0 - 26, x1, y0 - 18, D.WOOD_HI))
    o.append(D.thin([(x0, y0 + 4), (x1, y0 + 4)], 2.6, D.GRAIN, seed + 300))
    o.append(D.rect(x0, y1 - 30, x1, y1 + 4, "#2E2117"))
    return "".join(o)


@lru_cache(None)
@toned
def plank_wall(x0, y0, x1, y1, seed=0, w=72, gaps=True):
    """rough vertical boards with knots, nail heads and a few dark gaps"""
    rng = np.random.default_rng(seed)
    o = [D.rect(x0, y0, x1, y1, "#14110D")]
    cols = (D.WOOD2, D.WOOD, "#3F2D20", "#4A3B2C")
    for k, x in enumerate(np.arange(x0, x1, w)):
        ww = w - (rng.uniform(2, 9) if gaps else 1)
        col = cols[k % 4]
        o.append(D.rect(x, y0, x + ww, y1, col))
        o.append(D.rect(x, y0, x + 6, y1, D.WOOD_HI if k % 2 else "#5A4230"))
        for j in range(3):
            gx = x + 14 + j * (ww - 20) / 3 + rng.uniform(-4, 4)
            o.append(D.thin([(gx, y0), (gx + rng.uniform(-6, 6), (y0 + y1) / 2), (gx + rng.uniform(-4, 4), y1)], 1.2, D.GRAIN,
                            seed + k * 5 + j, op=0.55))
        if rng.uniform() < 0.5:
            ky = rng.uniform(y0 + 60, y1 - 60)
            o.append(shape(ellipse_pts(x + ww / 2, ky, 10, 16, n=9), D.WOOD_DK, seed=seed + 300 + k, w=1.6, shade=0, hi=0))
            o.append(D.thin([(x + ww / 2 - 16, ky - 30), (x + ww / 2 - 18, ky), (x + ww / 2 - 14, ky + 30)], 1.2, D.GRAIN,
                            seed + 400 + k))
        for y in (y0 + 40, y1 - 50, (y0 + y1) / 2):
            o.append(dot(x + 12, y, 3, "#0E0B08") + dot(x + ww - 12, y + 2, 3, "#0E0B08"))
    return "".join(o)


@lru_cache(None)
@toned
def stone_wall(x0, y0, x1, y1, seed=0, damp=True):
    """fieldstone wall: irregular stones, dark mortar, damp tide-marks and mould"""
    rng = np.random.default_rng(seed)
    o = [D.rect(x0, y0, x1, y1, MORTAR)]
    y = y0
    row = 0
    while y < y1:
        h = rng.uniform(44, 70)
        x = x0 - rng.uniform(0, 80)
        while x < x1:
            w = rng.uniform(70, 140)
            pts = ellipse_pts(x + w / 2, y + h / 2, w / 2 - 5, h / 2 - 5, n=10, lump=0.12, seed=int(seed + x + y))
            col = (STONE, STONE2, "#4A3F28", STONE)[int(rng.integers(0, 4))]
            o.append(shape(pts, col, seed=int(seed + x * 3 + y), w=2.4, shade=0.22, hi=0.12, line_color="#14110D"))
            if rng.uniform() < 0.3:
                o.append(dot(x + w * rng.uniform(0.3, 0.7), y + h * rng.uniform(0.3, 0.7), rng.uniform(2, 4), "#3A3220"))
            x += w
        y += h
        row += 1
    if damp:
        for k in range(5):   # damp stains: tide-marks + mould
            cx, cy = rng.uniform(x0, x1), rng.uniform(y0 + 200, y1 - 100)
            r = rng.uniform(80, 200)
            pts = ellipse_pts(cx, cy, r, r * 1.4, n=14, lump=0.25, seed=seed + k)
            pts = [(px, py + max(0, py - cy) * 0.7) for px, py in pts]
            o.append(D.poly(pts, "#1B120B", 0.28))
            o.append(D.thin(pts + [pts[0]], 1.8, "#8C8167", seed + 100 + k, op=0.5))
            for j in range(9):
                o.append(dot(cx + rng.uniform(-r, r) * 0.8, cy + rng.uniform(-r, r), rng.uniform(2, 5), TEAL))
        for k in range(8):   # drip trails
            x = rng.uniform(x0, x1)
            yy = rng.uniform(y0, y0 + 300)
            o.append(D.thin([(x, yy), (x + rng.uniform(-6, 6), yy + rng.uniform(120, 300))], 2, "#1B120B", seed + 300 + k, op=0.5))
    return "".join(o)


@lru_cache(None)
@toned
def brick_band(x0, y0, x1, y1, seed=0):
    rng = np.random.default_rng(seed)
    o = [D.rect(x0, y0, x1, y1, MORTAR)]
    for j, y in enumerate(np.arange(y0, y1, 34)):
        for x in np.arange(x0 - (40 if j % 2 else 0), x1, 82):
            col = (BRICK, "#5A1E16", "#86301F", "#561A13")[int(rng.integers(0, 4))]
            o.append(D.rect(x + 3, y + 3, x + 79, y + 31, col))
            o.append(D.rect(x + 3, y + 3, x + 79, y + 8, tone(BRICK)[2] if col == BRICK else col, 0.6))
    return "".join(o)


@lru_cache(None)
@toned
def flagstones(y_top, y_bot, vx=540, seed=0, x0=X0, x1=X1):
    """perspective flagstone floor (cellar): irregular slabs, worn edges, cracks"""
    rng = np.random.default_rng(seed)
    yb_all = y_bot + 700
    o = [D.rect(x0, y_top, x1, yb_all, MORTAR)]
    rows = 11
    ys = [y_top + (yb_all - y_top) * (j / rows) ** 1.8 for j in range(rows + 1)]

    def X(u, y):   # u = lateral position in 'slab units' at the far edge, spread with depth
        v = (y - y_top) / (yb_all - y_top)
        return vx + u * (50 + 330 * v)
    for j in range(rows):
        ya, yb = ys[j], ys[j + 1]
        u = -40 + rng.uniform(0, 1)
        while u < 40:
            w = rng.uniform(1.0, 2.2)
            ja = [rng.uniform(-0.12, 0.12) for _ in range(4)]
            gap = 0.06
            p = [(X(u + gap + ja[0], ya), ya + 2), (X(u + w - gap + ja[1], ya), ya + 2),
                 (X(u + w - gap + ja[2], yb), yb - 2), (X(u + gap + ja[3], yb), yb - 2)]
            u += w
            if p[1][0] < x0 - 300 or p[0][0] > x1 + 300:
                continue
            col = (STONE2, "#4A3F28", "#3A3220", STONE2, "#5A4A2A")[int(rng.integers(0, 5))]
            o.append(D.poly(p, col))
            v = (ya - y_top) / (yb_all - y_top)
            o.append(D.poly([p[0], p[1], (p[1][0] - 3, p[1][1] + 3 + 8 * v), (p[0][0] + 3, p[0][1] + 3 + 8 * v)], "#8C7F66", 0.4))
            o.append(D.poly([p[3], p[2], (p[2][0], p[2][1] - 3 - 6 * v), (p[3][0], p[3][1] - 3 - 6 * v)], "#14110D", 0.35))
            if rng.uniform() < 0.3:
                cx, cy = (p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2
                o.append(D.thin([(cx - 26 * (1 + v), cy - 4), (cx, cy + 3), (cx + 30 * (1 + v), cy - 6)], 1.2 + v, "#14110D",
                                seed + j * 99 + int(u * 7)))
            if rng.uniform() < 0.2:
                cx, cy = (p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2
                o.append(dot(cx, cy, 3 + 4 * v, TEAL))
    o.append(D.poly([(x0, y_top), (x1, y_top), (x1, y_top + 40), (x0, y_top + 50)], "#000000", 0.4))
    return "".join(o)


# ============================================================================= KITCHEN
@lru_cache(None)
@toned
def stove():
    """cast-iron wood-burning range with a warming shelf; origin = floor centre. Firebox glow drawn separately."""
    o = []
    for x in (-180, 180):   # cabriole legs
        o.append(shape([(x - 16, -90), (x + 16, -90), (x + 8 + np.sign(x) * 10, 0), (x - 6 + np.sign(x) * 10, 0)], IRON,
                       seed=8600 + x, w=3, shade=0.25, hi=0.2))
    o.append(shape([(-206, -90), (206, -90), (210, -440), (-210, -440)], IRON2, seed=8602, w=5, shade=0.12, hi=0.06,
                   shade_col="#0E0B08", hi_col="#3A3028", smooth=False))
    o.append(shape([(-206, -96), (206, -96), (206, -120), (-206, -120)], IRON, seed=8603, w=3, shade=0.2, hi=0.2, smooth=False))
    # firebox door (left) with a grate window, ash door below
    o.append(box(-186, -400, -66, -250, IRON, 8604, w=3.4, shade=0.2, hi=0.2))
    o.append(box(-170, -380, -82, -300, "#0E0B08", 8605, w=2.4, shade=0, hi=0))
    o.append(box(-186, -230, -66, -140, IRON, 8606, w=3, shade=0.2, hi=0.2))
    for x in (-150, -126, -102):
        o.append(D.thin([(x, -214), (x, -156)], 3, "#0E0B08", 8607 + x))
    # oven door (right): nickel trim, temperature gauge, maker's plate
    o.append(box(-40, -410, 190, -130, IRON, 8610, w=3.8, shade=0.18, hi=0.15))
    o.append(D.thin([(-30, -400), (180, -400), (180, -140), (-30, -140), (-30, -400)], 2.4, "#8C8167", 8611))
    o.append(shape(ellipse_pts(75, -350, 30, 30, n=14), ENAMEL, seed=8612, w=2.8, shade=0.12, hi=0.1))
    o.append(D.thin([(75, -350), (92, -362)], 2.4, BRICK, 8613))
    o.append(box(10, -290, 140, -256, OCHRE, 8614, w=2.4, shade=0.25, hi=0.25, hi_col=GOLD_HI))
    o.append(P.text("HOME COMFORT", 75, -266, 16, "#5A3A14", family="Liberation Serif", weight=700, spacing=1))
    o.append(tube_([(10, -200), (140, -200)], 12, "#8C8167", 8615))
    for x in (-206, 206):
        o.append(D.thin([(x, -440), (x, -96)], 2.4, "#5A4F3C", 8616 + x))
    # cooktop + burner lids + lifter
    o.append(shape([(-236, -440), (236, -440), (230, -474), (-230, -474)], IRON, seed=8620, w=4.4, shade=0.2, hi=0.2,
                   smooth=False))
    for k, x in enumerate((-150, -50, 50, 150)):
        o.append(shape(ellipse_pts(x, -468, 40, 8, n=12), IRON2, seed=8621 + k, w=2.2, shade=0, hi=0.4, hi_col="#5A4F3C"))
    # warming closet + high shelf
    o.append(box(-206, -474, 206, -640, IRON2, 8630, w=4, shade=0.15, hi=0.1, shade_col="#0E0B08", hi_col="#3A3028"))
    for x0 in (-190, 10):
        o.append(box(x0, -500, x0 + 180, -620, IRON, 8631 + x0, w=2.6, shade=0.2, hi=0.2))
        o.append(tube_([(x0 + 60, -560), (x0 + 120, -560)], 9, "#8C8167", 8632 + x0))
    o.append(shape([(-224, -640), (224, -640), (220, -664), (-220, -664)], IRON, seed=8635, w=3.4, shade=0.2, hi=0.2, smooth=False))
    for k in range(9):   # scrolled cast-iron trim
        x = -180 + k * 45
        o.append(D.thin([(x - 14, -646), (x, -658), (x + 14, -646)], 1.8, "#5A4F3C", 8640 + k))
    # salt box + match tin on the shelf
    o.append(box(-180, -664, -120, -720, WOODM, 8650, w=2.4))
    o.append(box(120, -664, 170, -700, BRICK, 8651, w=2.2))
    o.append(P.text("MATCHES", 145, -678, 9, PAPER, family="Liberation Serif", weight=700))
    return "".join(o)


@lru_cache(None)
@toned
def stovepipe():
    """the pipe from the stove up into the chimney thimble (stove-local coords)"""
    o = [shape([(-130, -664), (-74, -664), (-74, -1110), (-130, -1110)], IRON, seed=8660, w=4, shade=0.22, hi=0.18,
               smooth=False)]
    for y in (-760, -900, -1040):
        o.append(ink([(-136, y), (-68, y)], w=4, seed=8661 + y, color="#0E0B08", taper=(0.02, 0.02)))
    o.append(tube_([(-150, -830), (-54, -830)], 7, OCHRE, 8664))                   # damper key
    o.append(shape(ellipse_pts(-102, -1130, 54, 40, n=14), IRON, seed=8665, w=3.4, shade=0.25, hi=0.2))
    o.append(shape(ellipse_pts(-102, -1130, 70, 52, n=14), "#5A4F3C", seed=8666, w=2.6, shade=0.25, hi=0.1))
    o.append(shape(ellipse_pts(-102, -1130, 54, 40, n=14), IRON, seed=8667, w=3, shade=0.25, hi=0.2))
    o.append(flat(ellipse_pts(-102, -1110, 60, 30, n=12), "#3A2A1A", 8668, op=0.3))   # soot
    return "".join(o)


@lru_cache(None)
@toned
def kettle():
    o = [shape([(-56, 0), (56, 0), (48, -70), (0, -86), (-48, -70)], TEAL, seed=8670, w=3.4, shade=0.22, hi=0.2),
         shape([(48, -30), (98, -76), (104, -70), (60, -10)], TEAL, seed=8671, w=2.8, shade=0.2, hi=0.1),
         ink([(-36, -76), (0, -134), (36, -76)], w=6, seed=8672, color=IRON),
         shape(ellipse_pts(0, -86, 14, 6, n=8), IRON, seed=8673, w=2, shade=0, hi=0.3)]
    for k in range(6):   # enamel chips
        o.append(dot(-30 + k * 12, -30 + (k % 2) * 16, 3.4, IRON))
    return "".join(o)


def steam(t, x, y, n=4, seed=0, h=220):
    o = []
    for k in range(n):
        u = (t * 0.35 + k / n) % 1
        yy = y - u * h
        xx = x + np.sin(u * 6 + k) * 16 + u * 30
        a = 0.35 * (1 - u)
        pts = [(xx - 16, yy + 10), (xx - 4, yy - 6), (xx + 10, yy + 4), (xx + 22, yy - 12)]
        o.append(D.thin(pts, 4 + 6 * u, PAPER, seed + k, op=f1(a)))
    return "".join(o)


@lru_cache(None)
@toned
def kitchen_table():
    """oilcloth-covered table, origin = floor centre under the front edge"""
    o = []
    for x, y1 in ((-230, -80), (230, -80)):   # back legs (shorter, further away)
        o.append(shape([(x - 12, y1), (x + 12, y1), (x + 10, -300), (x - 10, -300)], WOODM, seed=8700 + x, w=3,
                       shade=0.25, hi=0.15, smooth=False))
    o.append(shape([(-270, -330), (270, -330), (290, -260), (-290, -260)], D.WOOD2, seed=8702, w=3.5, shade=0.2, hi=0.1,
                   hi_col=D.WOOD_HI, smooth=False))
    # oilcloth: checked, hanging over the front
    cloth = [(-262, -334), (262, -334), (300, -262), (306, -200), (-306, -200), (-300, -262)]
    o.append(shape(cloth, PAPER, seed=8703, w=4, shade=0.1, hi=0.06))
    for k in range(-6, 7):
        xt, xb = k * 40, k * 46
        o.append(D.poly([(xt - 9, -332), (xt + 9, -332), (xb + 10, -262), (xb - 10, -262)], TEAL, 0.32))
        o.append(D.poly([(xb - 10, -258), (xb + 10, -258), (xb + 10, -204), (xb - 10, -204)], TEAL, 0.32))
    for y in (-318, -296, -274):
        o.append(D.poly([(-300 * (1 - (y + 334) / 300), y - 5), (300 * (1 - (y + 334) / 300), y - 5),
                         (300 * (1 - (y + 334) / 300), y + 5), (-300 * (1 - (y + 334) / 300), y + 5)], TEAL, 0.22))
    o.append(D.thin([(-306, -262), (306, -262)], 2.4, tone(PAPER)[1], 8704))
    for k in range(13):
        x = -300 + k * 50
        o.append(D.thin([(x, -258), (x + 4, -204)], 1.6, tone(PAPER)[1], 8705 + k))
    o.append(flat(ellipse_pts(120, -300, 30, 7, n=10), BRICK, 8720, op=0.35))   # a old stain
    for x in (-276, 276):   # front legs
        o.append(shape([(x - 15, -200), (x + 15, -200), (x + 12, 0), (x - 12, 0)], WOODM, seed=8730 + x, w=3.4, shade=0.25,
                       hi=0.15, smooth=False))
        for y in (-170, -60):
            o.append(D.thin([(x - 12, y), (x + 12, y + 2)], 2, D.GRAIN, 8740 + x + y))
    o.append(shape([(-276, -60), (276, -60), (276, -44), (-276, -44)], WOODM, seed=8750, w=2.6, shade=0.2, hi=0.1, smooth=False))
    # bread board + loaf, bowl, cups, sugar jar
    o.append(shape([(-210, -316), (-90, -316), (-86, -300), (-214, -300)], RAW, seed=8760, w=2.6, shade=0.25, hi=0.2))
    o.append(shape(ellipse_pts(-150, -334, 50, 24, n=12), OCHRE, seed=8761, w=3, shade=0.3, hi=0.2))
    for k in range(3):
        o.append(D.thin([(-180 + k * 28, -350), (-170 + k * 28, -330)], 2, "#946222", 8762 + k))
    o.append(shape([(110, -318), (196, -318), (184, -350), (122, -350)], ENAMEL, seed=8770, w=3, shade=0.2, hi=0.15))
    o.append(ink([(112, -346), (194, -346)], w=2.4, seed=8771, color=TEAL))
    o.append(g(jar(34, 56, PAPER, 8772, lid="metal", label=False), 232, -312, 0, 1))
    o.append(shape([(70, -312), (96, -312), (94, -344), (72, -344)], ENAMEL, seed=8773, w=2.4, shade=0.25, hi=0.1))
    return "".join(o)


@lru_cache(None)
@toned
def kitchen_window(night=False):
    """sash window with cafe curtains; origin = sill centre. 300 wide, 380 tall."""
    w, h = 300, 380
    o = []
    if night:
        o.append(box(-w / 2, 0, w / 2, -h, "#1F2C27", 8800, w=4, shade=0, hi=0))
        o.append(shape(ellipse_pts(70, -300, 34, 34, n=12), PAPER, seed=8801, w=2.6, shade=0.12, hi=0.1))
        for k in range(10):
            rng = np.random.default_rng(8802 + k)
            o.append(dot(rng.uniform(-w / 2, w / 2), rng.uniform(-h, -h * 0.4), rng.uniform(1, 2.2), PAPER))
        o.append(D.poly([(-w / 2, -90), (-60, -120), (40, -100), (w / 2, -130), (w / 2, 0), (-w / 2, 0)], "#14100C"))
    else:
        o.append(box(-w / 2, 0, w / 2, -h, "#C9D2C0", 8800, w=4, shade=0, hi=0))
        o.append(D.poly([(-w / 2, -110), (-40, -140), (60, -120), (w / 2, -150), (w / 2, 0), (-w / 2, 0)], "#8C8167"))
        o.append(D.poly([(-w / 2, -60), (w / 2, -80), (w / 2, 0), (-w / 2, 0)], "#A87A3A"))
        for k in range(14):   # stubble of the dead cornfield
            x = -w / 2 + 10 + k * 21
            o.append(D.thin([(x, -50), (x + 3, -86 + (k % 3) * 8)], 2, "#5A4A2A", 8803 + k))
        o.append(D.thin([(-90, -140), (-70, -240), (-40, -270)], 5, "#3A3020", 8820))   # the dead tree
        o.append(D.thin([(-74, -220), (-110, -260)], 3, "#3A3020", 8821))
    for x in (-50, 50):
        o.append(D.rect(x - 5, -h, x + 5, 0, D.WOOD))
    o.append(D.rect(-w / 2, -h * 0.5 - 6, w / 2, -h * 0.5 + 6, D.WOOD))
    o.append(D.thin([(-w / 2 + 20, -h + 30), (w / 2 - 60, -h * 0.55)], 1.6, "#F7EFDC", 8822, op=0.6))   # glass glint
    o.append(D.thin([(60, -h + 40), (110, -h + 140)], 1.4, "#14100C", 8823, op=0.7))                    # cracked pane
    o.append(shape([(-w / 2 - 26, 0), (-w / 2 - 26, -h - 26), (w / 2 + 26, -h - 26), (w / 2 + 26, 0), (w / 2, 0), (w / 2, -h),
                    (-w / 2, -h), (-w / 2, 0)], "#E8DCC0", seed=8824, w=4, shade=0.15, hi=0.1, smooth=False))
    o.append(box(-w / 2 - 44, 0, w / 2 + 44, 26, "#E8DCC0", 8825, w=3.5, shade=0.25, hi=0.15))
    # cafe curtains on a rod across the lower half: bone with dried-blood gingham
    o.append(D.rect(-w / 2 - 40, -h * 0.52 - 8, w / 2 + 40, -h * 0.52, OCHRE))
    for sx in (-1, 1):
        pts = [(sx * 4, -h * 0.52), (sx * (w / 2 + 30), -h * 0.52), (sx * (w / 2 + 32), -4), (sx * (w / 2 - 30), -4),
               (sx * 60, -30), (sx * 8, -h * 0.3)]
        o.append(shape(pts, PAPER, seed=8830 + sx, w=3.4, shade=0.15, hi=0.08, smooth=False))
        for k in range(6):   # gathers at the rod
            x = sx * (14 + k * 26)
            o.append(D.thin([(x - 8, -h * 0.52 + 2), (x, -h * 0.52 + 10), (x + 8, -h * 0.52 + 2)], 1.6, tone(PAPER)[1],
                            8836 + k + (sx > 0) * 7))
        for k in range(5):
            x = sx * (30 + k * 30)
            o.append(D.thin([(x, -h * 0.5), (x + sx * 6, -h * 0.3), (x + sx * 14, -10)], 1.8, BRICK, 8832 + k + (sx > 0) * 9,
                            op=0.55))
        for k in range(7):
            y = -h * 0.48 + k * 26
            o.append(D.thin([(sx * 20, y), (sx * (w / 2 + 26 - k * 3), y + 4)], 1.4, BRICK, 8850 + k + (sx > 0) * 9, op=0.4))
    # geranium pot on the sill (long dead)
    o.append(shape([(70, 0), (120, 0), (128, -44), (62, -44)], "#86301F", seed=8870, w=2.6, shade=0.25, hi=0.15))
    for k in range(4):
        o.append(D.thin([(95, -44), (80 + k * 12, -90 - (k % 2) * 20), (70 + k * 18, -100)], 2, "#3A2E1E", 8871 + k))
    return "".join(o)


@lru_cache(None)
@toned
def sink_cabinet():
    """dry-sink cabinet with an enamel basin and a cast-iron hand pump; origin = floor centre (x span +-200)"""
    o = [box(-200, 0, 200, -380, D.WOOD2, 8900, w=4, hi_col=D.WOOD_HI)]
    for x0 in (-186, 6):
        o.append(box(x0, -60, x0 + 180, -330, D.WOOD, 8901 + x0, w=3, shade=0.2, hi=0.1))
        o.append(box(x0 + 22, -84, x0 + 158, -306, "#33251A", 8902 + x0, w=2.2, shade=0.25, hi=0.15, hi_col=D.WOOD_HI))
        o.append(dot(x0 + (160 if x0 < 0 else 20), -200, 6, OCHRE))
    o.append(box(-220, -380, 220, -404, D.WOOD2, 8905, w=3.4, hi_col=D.WOOD_HI))
    o.append(box(-200, -20, 200, 0, "#24180F", 8906, w=2.4, shade=0, hi=0))
    o.append(shape([(-170, -404), (150, -404), (136, -480), (-156, -480)], ENAMEL, seed=8910, w=4, shade=0.15, hi=0.1))
    o.append(ink([(-156, -474), (136, -474)], w=3, seed=8911, color=TEAL))
    for k in range(5):   # chipped enamel
        o.append(dot(-120 + k * 60, -440 + (k % 2) * 14, 4, IRON))
    o.append(D.poly([(-150, -476), (130, -476), (120, -466), (-140, -466)], "#14110D", 0.55))
    # the pump (small, cast iron) at the left end of the basin
    pump = [shape([(-20, 0), (20, 0), (22, -60), (14, -90), (18, -150), (-18, -150), (-14, -90), (-22, -60)], IRON, seed=8920,
                  w=3.2, shade=0.2, hi=0.2),
            shape([(14, -120), (64, -108), (66, -96), (14, -104)], IRON, seed=8921, w=2.8, shade=0.2, hi=0.2),
            ink([(-14, -146), (-60, -200), (-84, -204)], w=8, seed=8922, color=IRON, taper=(0.05, 0.4)),
            shape(ellipse_pts(0, -152, 24, 8, n=10), IRON, seed=8923, w=2.4, shade=0.2, hi=0.3),
            flat([(56, -100), (64, -100), (64, -60), (58, -44), (54, -60)], BRICK, 8924, op=0.35)]
    o.append(g("".join(pump), -120, -474))
    # dish rack with plates + soap
    for k in range(4):
        o.append(g(plate_on_edge(36, 8930 + k, TEAL if k % 2 else BRICK), 40 + k * 26, -404, 6 - k * 4))
    o.append(box(-60, -404, -10, -422, PAPER, 8940, w=2, shade=0.25, hi=0.1))
    o.append(ink([(160, -404), (190, -420), (200, -470)], w=3, seed=8941, color=PAPER))   # rag
    return "".join(o)


@lru_cache(None)
@toned
def plank_door(w=300, h=760, ajar=0.0, seed=0):
    """board-and-batten pantry door with a thumb latch; origin = bottom centre. ajar shows a dark gap at the right."""
    o = []
    o.append(box(-w / 2 - 34, 0, -w / 2, -h - 30, "#5A4230", seed, w=4, shade=0.22, hi=0.12, hi_col="#7A5A40"))
    o.append(box(w / 2, 0, w / 2 + 34, -h - 30, "#5A4230", seed + 1, w=4, shade=0.22, hi=0.12, hi_col="#7A5A40"))
    o.append(box(-w / 2 - 50, -h - 30, w / 2 + 50, -h - 70, "#5A4230", seed + 2, w=4, shade=0.22, hi=0.12, hi_col="#7A5A40"))
    o.append(D.rect(-w / 2, -h, w / 2, 0, "#0E0B08"))
    dw = w * (1 - 0.18 * ajar)
    for k in range(5):
        x = -w / 2 + k * dw / 5
        col = (D.WOOD2, D.WOOD, "#3F2D20")[k % 3]
        o.append(box(x, 0, x + dw / 5 - 2, -h, col, seed + 10 + k, w=2.6, shade=0.15, hi=0.1, hi_col=D.WOOD_HI))
        o.append(D.thin([(x + 20, -h + 20), (x + 26, -h / 2), (x + 18, -30)], 1.2, D.GRAIN, seed + 20 + k, op=0.6))
    for y in (-h + 80, -h / 2, -90):   # battens + a Z brace
        o.append(box(-w / 2 + 4, y - 22, -w / 2 + dw - 4, y + 22, "#4A3526", seed + 30 + int(y), w=3, shade=0.2, hi=0.15,
                     hi_col=D.WOOD_HI))
        for x in (-w / 2 + 20, -w / 2 + dw - 20):
            o.append(dot(x, y, 3.4, "#0E0B08"))
    o.append(shape([(-w / 2 + 10, -112), (-w / 2 + 40, -112), (-w / 2 + dw - 10, -h / 2 + 10), (-w / 2 + dw - 40, -h / 2 + 10)],
                   "#4A3526", seed=seed + 40, w=2.6, shade=0.2, hi=0.15, hi_col=D.WOOD_HI))
    lx = -w / 2 + dw - 40
    o.append(shape([(lx - 8, -430), (lx + 8, -430), (lx + 10, -330), (lx - 10, -330)], IRON, seed=seed + 50, w=2.4,
                   shade=0.2, hi=0.3))
    o.append(shape([(lx - 40, -400), (lx + 12, -402), (lx + 12, -392), (lx - 40, -390)], IRON, seed=seed + 51, w=2.2,
                   shade=0.2, hi=0.3))
    for k in range(4):   # finger-worn grime
        o.append(dot(lx - 6 + k * 4, -360 + k * 6, 6, "#14110D"))
    return "".join(o)


@lru_cache(None)
@toned
def crayon_drawing(kind=0, seed=0):
    """a child's crayon drawing on a sheet (origin = sheet centre, 150x120). kinds 0-3."""
    o = []
    cr = lambda pts, col, w=3.2, sd=0: ink(pts, w=w, seed=seed + sd, color=col, taper=(0.1, 0.1), wobble=1.6)
    if kind == 0:   # the house with too many doors
        o.append(cr([(-50, 40), (-50, -10), (0, -44), (50, -10), (50, 40), (-50, 40)], INK, sd=1))
        for k, x in enumerate((-36, -16, 4, 24)):
            o.append(cr([(x, 40), (x, 18), (x + 12, 18), (x + 12, 40)], BRICK, 2.4, sd=2 + k))
        o.append(cr([(40, -36), (40, -56), (52, -56), (52, -24)], BRICK, sd=8))
        o.append(cr([(-64, 44), (64, 44)], TEAL, 3, sd=9))
    elif kind == 1:   # sun and the family
        pts = ellipse_pts(-44, -30, 16, 16, n=10)
        o.append(cr(pts + [pts[0]], OCHRE, sd=1))
        for k in range(8):
            a = k * np.pi / 4
            o.append(cr([(-44 + np.cos(a) * 22, -30 + np.sin(a) * 22), (-44 + np.cos(a) * 32, -30 + np.sin(a) * 32)], OCHRE, 2.4,
                        sd=2 + k))
        for k, (x, hh, c) in enumerate(((-10, 54, UMBER), (14, 48, TEAL), (34, 34, BRICK), (52, 28, OCHRE))):
            o.append(cr([(x, 40 - hh), (x, 40 - hh * 0.4)], c, sd=20 + k))
            pts = ellipse_pts(x, 40 - hh - 8, 7, 8, n=8)
            o.append(cr(pts + [pts[0]], INK, 2.2, sd=30 + k))
            o.append(cr([(x - 8, 42), (x, 40 - hh * 0.4), (x + 8, 42)], c, 2.6, sd=40 + k))
    elif kind == 2:   # a cat
        pts = ellipse_pts(0, 10, 40, 26, n=10)
        o.append(cr(pts + [pts[0]], INK, sd=1))
        pts = ellipse_pts(36, -22, 18, 16, n=8)
        o.append(cr(pts + [pts[0]], INK, sd=2))
        o.append(cr([(24, -34), (28, -48), (36, -36)], INK, 2.6, sd=3) + cr([(40, -36), (48, -48), (50, -32)], INK, 2.6, sd=4))
        o.append(cr([(-40, 10), (-62, -16), (-56, -40)], INK, 2.6, sd=5))
        o.append(dot(32, -24, 2.4, TEAL) + dot(42, -24, 2.4, TEAL))
    else:   # scribbled flowers + a big J
        for k in range(4):
            x = -50 + k * 30
            o.append(cr([(x, 44), (x + 2, -4)], TEAL, 2.4, sd=1 + k))
            pts = ellipse_pts(x + 2, -12, 10, 10, n=8)
            o.append(cr(pts + [pts[0]], (BRICK, OCHRE)[k % 2], 3, sd=10 + k))
        o.append(P.text("J", 52, -12, 44, BRICK, family="Caveat"))
    return "".join(o)


def pinned_drawings(drawings=None, x=380, y=870, seed=0):
    """children's crayon drawings tacked to the kitchen wall. `drawings` = list of svg strings drawn inside a 150x120
    sheet centred on (0, 0) (episode clues go here, e.g. Pip's drawing of the nice man); None = four default
    drawings. Up to 4 sheets, laid out around (x, y)."""
    items = list(drawings) if drawings is not None else [crayon_drawing(k, 9000 + k * 40) for k in range(4)]
    slots = ((-170, -40, -5), (-10, -60, 3), (150, -30, -2), (60, 90, 6))
    o = []
    for k, (svg, (dx, dy, rot)) in enumerate(zip(items, slots)):
        sd = seed + 9100 + k * 10
        sheet = [(-84, -66), (84, -68), (86, 66), (60, 70), (-82, 68)]
        sh = flat([(px + 8, py + 10) for px, py in sheet], "#000000", sd, op=0.18)
        paper = shape(sheet, "#E8DCC0", seed=sd + 1, w=2.4, shade=0.1, hi=0.05, hi_col="#F7EFDC", smooth=False)
        curl = shape([(86, 66), (60, 70), (78, 52)], "#BFAF8E", seed=sd + 2, w=1.8, shade=0, hi=0, smooth=False)
        tack = (shape(ellipse_pts(0, -58, 8, 8, n=8), BRICK if k % 2 else OCHRE, seed=sd + 3, w=2, shade=0.3, hi=0.35) +
                dot(-2, -60, 2, "#F7EFDC"))
        o.append(g(sh + paper + g(svg, 0, 4) + curl + tack, x + dx, y + dy, rot))
    return "".join(o)


@lru_cache(None)
@toned
def dresser():
    """tall kitchen hutch with plates behind glass; origin = floor centre (x span +-190)"""
    o = [box(-190, 0, 190, -420, D.WOOD2, 9200, w=4, hi_col=D.WOOD_HI),
         box(-210, -420, 210, -448, D.WOOD, 9201, w=3.4, hi_col=D.WOOD_HI),
         box(-170, -448, 170, -900, "#33251A", 9202, w=4, shade=0.1, hi=0.05)]
    for k in range(3):
        y = -470 - k * 140
        o.append(box(-166, y, 166, y - 12, D.WOOD, 9203 + k, w=2))
        for j in range(5):
            o.append(g(plate_on_edge(40, 9210 + k * 5 + j, (TEAL, BRICK, OCHRE)[(j + k) % 3]), -128 + j * 64, y - 12, 0, 0.9))
    for x0 in (-170, 0):   # glazed doors
        o.append(shape([(x0, -448), (x0 + 170, -448), (x0 + 170, -900), (x0, -900), (x0, -448), (x0 + 14, -462), (x0 + 14, -886),
                        (x0 + 156, -886), (x0 + 156, -462), (x0 + 14, -462)], D.WOOD2, seed=9230 + x0, w=3, shade=0.2,
                       hi=0.1, smooth=False))
        o.append(D.poly([(x0 + 20, -880), (x0 + 70, -880), (x0 + 20, -760)], "#F7EFDC", 0.18))
    o.append(box(-210, -900, 210, -940, D.WOOD, 9240, w=3.6, hi_col=D.WOOD_HI))
    for x0 in (-176, 4):
        o.append(box(x0, -40, x0 + 172, -380, D.WOOD, 9241 + x0, w=3, shade=0.2, hi=0.1))
        o.append(dot(x0 + (150 if x0 < 0 else 22), -220, 6, OCHRE))
    o.append(g(jar(46, 80, BRICK, 9250, lid="cloth"), -120, -940))
    o.append(g(jar(40, 64, OCHRE, 9251), -60, -940))
    return "".join(o)


@lru_cache(None)
@toned
def calendar_1931():
    o = [shape([(-70, 0), (70, 0), (70, -200), (-70, -200)], "#E8DCC0", seed=9300, w=2.6, shade=0.1, hi=0.05, smooth=False),
         box(-70, -200, 70, -140, BRICK, 9301, w=2.2),
         P.text("OCTOBER", 0, -164, 22, PAPER, family="Liberation Serif", weight=700, spacing=2),
         P.text("1931", 0, -120, 26, INK, family="Liberation Serif", weight=700, spacing=2)]
    for j in range(5):
        for k in range(7):
            x, y = -58 + k * 19, -94 + j * 20
            o.append(D.thin([(x, y), (x + 10, y)], 1.4, "#5A3A14", 9310 + j * 7 + k))
            if j * 7 + k < 13:   # the days already crossed out
                o.append(D.thin([(x - 2, y - 7), (x + 12, y + 5)], 1.4, BRICK, 9360 + j * 7 + k))
    o.append(dot(0, -204, 4, IRON))
    return "".join(o)


@lru_cache(None)
@toned
def woodbox():
    o = [box(-110, 0, 110, -150, D.WOOD2, 9400, w=4, hi_col=D.WOOD_HI)]
    for k in range(3):
        o.append(D.thin([(-106, -40 - k * 44), (106, -42 - k * 44)], 2, D.GRAIN, 9401 + k))
    for k in range(7):   # split logs
        x = -90 + k * 30
        o.append(shape(ellipse_pts(x, -160 - (k % 2) * 16, 22, 18, n=9, lump=0.1, seed=k), RAW, seed=9410 + k, w=2.6,
                       shade=0.25, hi=0.15))
        o.append(shape(ellipse_pts(x, -160 - (k % 2) * 16, 10, 8, n=8), "#B9A984", seed=9420 + k, w=1.2, shade=0, hi=0))
    o.append(ink([(-60, -210), (50, -260)], w=12, seed=9430, color="#5A4230", taper=(0.05, 0.05)))   # kindling
    return "".join(o)


@lru_cache(None)
@toned
def kitchen_static(night=False):
    o = [plain(S1.wallpaper, X0, 120, X1, 1010, step=130, seed=4)]
    o.append(D.age_wall(X0, 120, X1, 1010, seed=41))
    o.append(plain(D.cornice, 260))
    o.append(D.cobweb(-900, 260, 180, "tl", 51))
    o.append(D.cobweb(1980, 260, 200, "tr", 52))
    o.append(beadboard(X0, 1010, X1, 1450, SAGE, seed=5))
    o.append(plain(D.floor, 1450, 2100, 540, seed=12))
    # back wall, left to right: pantry door, window over the sink, shelves + drawings, stove + door three, dresser
    o.append(g(plank_door(300, 760, ajar=0.3, seed=9500), -620, 1450))
    o.append(D.thin([(-460, 1450), (-460, 1300)], 2, "#14110D", 9510))
    o.append(g(D.peel(-420, 520, 0.8, 53), 0, 0))
    o.append(g(kitchen_window(night), -150, 900))
    o.append(g(sink_cabinet(), -150, 1460))
    # shelves with jars + plates, cups hanging beneath
    for k, (y, items) in enumerate(((520, "pjjpjj"), (690, "jjjpjj"))):
        o.append(box(150, y, 640, y + 22, D.WOOD2, 9520 + k, w=3, hi_col=D.WOOD_HI))
        for x in (190, 600):
            o.append(shape([(x - 8, y + 22), (x + 8, y + 22), (x + 8, y + 70), (x - 30, y + 22)], D.WOOD, seed=9525 + x + k,
                           w=2.4, shade=0.2, hi=0.1, smooth=False))
        for j, it in enumerate(items):
            x = 190 + j * 80
            if it == "p":
                o.append(g(plate_on_edge(40, 9530 + k * 9 + j, (TEAL, BRICK)[j % 2]), x, y))
            else:
                c = (OCHRE, BRICK, TEAL, PAPER)[(j + k) % 4]
                o.append(g(jar(42, 60 + (j % 3) * 12, c, 9540 + k * 9 + j, lid="cloth" if (j + k) % 3 == 0 else "metal"), x, y))
        if k == 0:
            for j in range(5):
                o.append(g(cup(9560 + j, ENAMEL if j % 2 else "#C9D2C0"), 220 + j * 90, y + 24))
    # a little wall clock, stopped at three
    o.append(g(plain(P.clock_face), 700, 420, 0, 0.17))
    o.append(g(P.clock_hands(90, 0), 700, 420, 0, 0.17))
    # pot rack rail
    o.append(tube_([(690, 690), (920, 690)], 10, IRON, 9570))
    for x in (690, 920):
        o.append(dot(x, 690, 7, IRON2))
    # door three behind the stove
    o.append(g(plain(P.door_frame), 1240, 1450, 0, 0.92))
    o.append(g(plain(P.the_door, stain=False), 1240, 1450, 0, 0.92))
    o.append(D.poly([(1080, 1450), (1400, 1450), (1400, 1460), (1080, 1460)], "#000000", 0.5))
    o.append(g(stovepipe(), 1000, 1500))
    o.append(g(dresser(), 1690, 1470))
    o.append(g(calendar_1931(), 1470, 900, -3))
    o.append(ink([(1900, 1460), (1840, 820)], w=9, seed=9580, color=RAW, taper=(0.02, 0.02)))     # broom
    o.append(shape([(1880, 1460), (1940, 1460), (1922, 1330), (1898, 1330)], OCHRE, seed=9581, w=3, shade=0.3, hi=0.2))
    # rag rug, chairs, table, stove, woodbox (mid layer)
    for k in range(5):
        o.append(shape(ellipse_pts(430, 1700, 420 - k * 66, 92 - k * 16, n=22), (BRICK, OCHRE, TEAL, PAPER)[k % 4],
                       seed=9590 + k, w=2.2, shade=0.1, hi=0.05))
    o.append(g(ladder_chair(9600), 60, 1690, 0, 1.25))
    o.append(g(ladder_chair(9620, flip=True), 820, 1690, 0, 1.25))
    o.append(g(kitchen_table(), 440, 1730, 0, 1.28))
    o.append(g(stove(), 1000, 1500))
    o.append(g(woodbox(), 1330, 1560))
    # floor clutter: cat's saucer, a mouse hole, a dropped spoon, flour spill near the pantry
    o.append(shape(ellipse_pts(-360, 1560, 40, 10, n=10), ENAMEL, seed=9640, w=2.4, shade=0.2, hi=0.1))
    o.append(shape([(-830, 1450), (-830, 1418), (-806, 1404), (-782, 1418), (-782, 1450)], "#0E0B08", seed=9641, w=2, shade=0,
                   hi=0))
    o.append(tube_([(-200, 1620), (-150, 1640)], 7, "#8C8167", 9642))
    o.append(flat(ellipse_pts(-560, 1520, 70, 14, n=10, lump=0.3, seed=4), "#E8DCC0", 9643, op=0.5))
    return "".join(o)


def kitchen(t, night=False, drawings=None):
    """The farmhouse kitchen. Floor line y=1450. Stove at x~1000, door three at x~1240 (behind the stove),
    table at x~430 (front edge y~1350, floor 1680), window/sink at x~-150, pantry door at x~-620.
    drawings: list of up to 4 svg strings for the pinned crayon drawings (None = defaults)."""
    o = [kitchen_static(night)]
    o.append(pinned_drawings(drawings, 395, 880))
    # swinging cookware on the rail
    for k, (x, kind) in enumerate(((720, 3), (775, 1), (840, 0), (900, 2))):
        a = 3.5 * np.sin(t * 1.6 + k * 1.3)
        o.append(g(iron_pan(kind, 9700 + k * 7), x, 694, a, 0.8))
    # firebox glow through the grate (flickers)
    fl = 0.75 + 0.25 * np.sin(t * 11) * np.sin(t * 7.3 + 1)
    o.append(D.rect(830, 1120, 918, 1200, BRICK) + D.rect(836, 1138, 912, 1194, OCHRE, round(0.55 + 0.4 * fl, 2)))
    for k, x in enumerate((842, 862, 882, 902)):
        o.append(D.rect(x, 1120, x + 6, 1200, "#0E0B08"))
    o.append(g(kettle(), 1080, 1026))
    o.append(steam(t, 1180, 960, 5, 9760))
    # drip from the pump spout into the basin
    u = (t * 0.9) % 1
    o.append(dot(-150 - 12, 884 + u * 60, 3.2, "#C9D2C0") if u < 0.8 else "")
    if night:
        o.append(g(oil_lamp(t, True), 440, 1340, 0, 1.15))
    else:
        o.append(g(oil_lamp(t, False), 440, 1340, 0, 1.15))
        # hard-edged sunbeams from the window, split by the sash bars
        for (xa, xb) in ((-300, -160), (-140, 0)):
            o.append(D.poly([(xa, 530), (xb, 530), (xb + 760, 1820), (xa + 760, 1820)], "#F7EFDC", 0.13))
        o.append(D.poly([(440, 1700), (900, 1700), (1000, 1860), (520, 1860)], "#F7EFDC", 0.12))
        o.append(D.dust_motes(t, -200, 560, 800, 1700, 36, 31))
    return "".join(o)


def kitchen_lights(t, night=False):
    if night:
        return [(440, 1200, 380 * _flicker(t, 1) ** 0.3), (870, 1160, 200 * (0.95 + 0.05 * np.sin(t * 11))),
                (-150, 700, 220)]
    return [(-150, 700, 520), (300, 1300, 700), (900, 1200, 520)]


def kitchen_fx(t, night=False):
    if night:
        return (P.darkness(kitchen_lights(t, True), op=(0.56, 0.36)) + P.glow(440, 1180, 260, FLAME, 0.12) +
                P.glow(874, 1160, 120, OCHRE, 0.18))
    return P.darkness(kitchen_lights(t, False), op=(0.22, 0.12)) + P.glow(-150, 720, 300, "#F7EFDC", 0.08)


# ============================================================================= PANTRY
PVX, PVY = 600, 1010        # pantry vanishing point
PBACK = (280, 920, 360, 1450)   # back wall: x0, x1, y0 (ceiling), y1 (floor)
PNEAR = 3.4                  # how much bigger the near edge of the side walls is


def _pp(x, y, s):
    """pantry perspective: a point on the back-wall plane scaled toward the viewer by s (1 = back wall)"""
    return (PVX + (x - PVX) * s, PVY + (y - PVY) * s)


@lru_cache(None)
@toned
def pantry_static(strip=0.35):
    bx0, bx1, by0, by1 = PBACK
    o = [D.rect(X0, -900, X1, 3000, "#14110D")]
    # side walls (darker wallpaper ground) and floor/ceiling planes
    for sx, bx in ((-1, bx0), (1, bx1)):
        quad = [(bx, by0), _pp(bx, by0, PNEAR), _pp(bx, by1, PNEAR), (bx, by1)]
        o.append(D.poly(quad, "#A99B76"))
        for k in range(12):   # wallpaper stripes running back
            u = 1 + (PNEAR - 1) * (k / 12) ** 1.4
            xa = _pp(bx, by0, u)
            xb = _pp(bx, by1, u)
            o.append(D.thin([xa, xb], 1.6 * u, "#8C7F60", 9800 + k + sx * 20, op=0.6))
    o.append(D.poly([(bx0, by1), (bx1, by1), _pp(bx1, by1, PNEAR), _pp(bx0, by1, PNEAR)], D.WOOD))
    for k in range(9):   # floorboards converging
        x = bx0 + (bx1 - bx0) * k / 8
        o.append(D.thin([(x, by1), _pp(x, by1, PNEAR)], 2.4, D.WOOD_DK, 9830 + k))
    for k in range(5):
        u = 1 + (PNEAR - 1) * (k / 5) ** 1.5
        o.append(D.thin([_pp(bx0, by1, u), _pp(bx1, by1, u)], 1.4 * u, D.GRAIN, 9840 + k, op=0.7))
    o.append(D.poly([(bx0, by0), (bx1, by0), _pp(bx1, by0, PNEAR), _pp(bx0, by0, PNEAR)], "#2A2018"))
    for k in range(4):   # ceiling boards
        x = bx0 + (bx1 - bx0) * (k + 0.5) / 4
        o.append(D.thin([(x, by0), _pp(x, by0, PNEAR)], 2, "#14100C", 9850 + k))
    # back wall: wallpaper, the door, the loose strip
    o.append(plain(S1.wallpaper, bx0, by0, bx1, by1, step=110, seed=9))
    o.append(D.age_wall(bx0, by0, bx1, by1, seed=91))
    o.append(g(plank_door(300, 780, 0, seed=9860), 660, by1, 0, 0.82))
    sx0 = 330   # the wallpaper strip left of the door: peeled down from the top, hanging over itself
    peel_h = 60 + 560 * strip
    yt = by0 + 40
    o.append(D.rect(sx0, yt, sx0 + 96, yt + peel_h, "#3A2A1A"))
    o.append(D.thin([(sx0, yt), (sx0, yt + peel_h)], 2, "#14100C", 9869) + D.thin([(sx0 + 96, yt), (sx0 + 96, yt + peel_h)], 2,
                                                                                  "#14100C", 9868))
    for k in range(int((peel_h - 40) / 30)):   # something typed underneath...
        y = yt + 30 + k * 30
        o.append(D.thin([(sx0 + 10, y), (sx0 + 40 + (k * 23) % 44, y)], 2.4, "#BFAF8E", 9870 + k, op=0.85))
        o.append(dot(sx0 + 14, y, 2.4, "#BFAF8E"))
    yb = yt + peel_h
    o.append(shape([(sx0 - 2, yb), (sx0 + 98, yb), (sx0 + 112, yb + peel_h * 0.55), (sx0 + 86, yb + peel_h * 0.7),
                    (sx0 + 6, yb + peel_h * 0.62)], "#DED2B2", seed=9880, w=2.6, shade=0.2, hi=0.08, smooth=False))
    o.append(shape(ellipse_pts(sx0 + 50, yb + peel_h * 0.66, 50, 16, n=10, rot=0.12), "#C9BD9C", seed=9881, w=2.4, shade=0.3,
                   hi=0.1))
    o.append(D.thin([(sx0 + 30, yb + 20), (sx0 + 40, yb + peel_h * 0.5)], 1.4, "#A99B76", 9884))
    o.append(flat([(sx0 + 98, yb), (sx0 + 130, yb + peel_h * 0.5), (sx0 + 112, yb + peel_h * 0.55)], "#000000", 9885, op=0.3))
    o.append(D.cobweb(bx0, by0, 120, "tl", 9882))
    o.append(D.cobweb(bx1, by0, 100, "tr", 9883))
    # shelves on both side walls, receding: each a trapezoid with jars standing on it
    for sx, bx in ((-1, bx0), (1, bx1)):
        for j, sy in enumerate((520, 760, 1000, 1240)):
            a, b = (bx, sy), _pp(bx, sy, PNEAR)
            a2, b2 = (bx + sx * 60, sy), _pp(bx + sx * 60, sy, PNEAR)
            top = [a, b, b2, a2]
            o.append(D.poly(top, D.WOOD_HI))
            edge = [a2, b2, (b2[0], b2[1] + 26 * PNEAR), (a2[0], a2[1] + 22)]
            o.append(shape(edge, D.WOOD2, seed=9890 + j + sx * 10, w=3, shade=0.2, hi=0.15, hi_col=D.WOOD_HI, smooth=False))
            n = 9
            for k in range(n):   # jars from the back toward the viewer (so near ones overlap far ones)
                u = 1 + (PNEAR - 1) * ((k + 0.5) / n) ** 1.25
                px, py = _pp(bx + sx * 30, sy, u)
                rng = np.random.default_rng(j * 31 + k + (sx > 0) * 7)
                col = (OCHRE, BRICK, TEAL, PAPER, OCHRE)[int(rng.integers(0, 5))]
                if k == 5 and j == 2:
                    o.append(g(sack(120, 140, 9900 + j + sx, "SUGAR" if sx < 0 else None), px, py, 0, u * 0.5))
                else:
                    o.append(g(jar(40, 60 + int(rng.integers(0, 3)) * 12, col, 9910 + j * 9 + k + (sx > 0) * 50,
                                   lid="cloth" if k % 3 == 0 else "metal"), px, py, 0, u * 0.85))
    # sacks slumped on the floor
    o.append(g(sack(170, 200, 9950, "FLOUR"), 150, 1700, -4, 1.3))
    o.append(g(sack(150, 150, 9951, None, 0.5), 1010, 1740, 6, 1.4))
    o.append(g(sack(130, 170, 9952, "OATS"), 900, 1660, -2, 1.1))
    # a mousetrap and spilled beans
    o.append(g(box(-50, 0, 50, -16, RAW, 9960, w=2.4) + ink([(-40, -18), (30, -26)], w=3, seed=9961, color=WOOL), 420, 1560, 0, 1))
    for k in range(10):
        o.append(dot(520 + k * 13 + (k % 3) * 5, 1580 + (k % 4) * 6, 4, "#86301F"))
    return "".join(o)


def pantry(t, strip=0.35):
    """Inside the pantry facing its closed door (centre x~660, floor y=1450). Shelves of jars recede on both sides.
    strip = how far the loose wallpaper strip left of the door has peeled (0..1) - something is typed beneath."""
    o = [pantry_static(round(strip, 2))]
    # the crack of light under the door
    o.append(D.rect(540, 1442, 790, 1452, FLAME))
    o.append(D.poly([(540, 1452), (790, 1452), (900, 1700), (470, 1700)], FLAME, 0.1))
    # a string of onions + dried herbs hanging from a ceiling nail, swaying
    a = 3 * np.sin(t * 0.9)
    onion = "".join(shape(ellipse_pts(np.sin(k) * 10, 80 + k * 34, 20, 18, n=9, lump=0.1, seed=k), OCHRE, seed=9970 + k, w=2.4,
                          shade=0.3, hi=0.2) for k in range(5))
    herbs = "".join(D.thin([(0, 0), (np.cos(k) * 30, 140 + k * 10)], 2, "#5A4A2A", 9980 + k) for k in range(7))
    o.append(g(D.thin([(0, 0), (0, 80)], 2, PAPER, 9978) + onion, 470, 380, a))
    o.append(g(herbs, 840, 380, -a * 0.8))
    o.append(D.dust_motes(t, 520, 1250, 820, 1450, 14, 77, col=FLAME))
    return "".join(o)


def pantry_lights(t):
    return [(640, 1400, 330 + 10 * np.sin(t * 3))]


def pantry_fx(t):
    """very dark; the light comes from the crack under the door and a little spill on the shelves"""
    return P.darkness(pantry_lights(t), op=(0.6, 0.4)) + P.glow(660, 1460, 150, FLAME, 0.1)


# ============================================================================= CELLAR
@lru_cache(None)
@toned
def stairs():
    """steep open-riser cellar stairs coming down from the upper left; origin = foot of the stairs (floor)"""
    o = []
    n = 12
    dx, dy = -62, -92   # each step back/up
    # the dark void under the stairs
    o.append(D.poly([(0, 0), (n * dx, n * dy), (n * dx - 60, n * dy), (n * dx - 60, 0)], "#0E0B08"))
    for k in range(n, -1, -1):   # treads from the top down so lower ones overlap
        x, y = k * dx, k * dy
        o.append(shape([(x - 10, y - 6), (x + 190, y - 6), (x + 196, y + 14), (x - 4, y + 14)], D.WOOD2, seed=10000 + k, w=3,
                       shade=0.2, hi=0.2, hi_col=D.WOOD_HI, smooth=False))
        o.append(D.poly([(x - 4, y - 6), (x + 190, y - 6), (x + 186, y - 12), (x - 2, y - 12)], "#6A4E38"))
        if k % 3 == 1:   # worn centre of the tread
            o.append(flat(ellipse_pts(x + 96, y - 2, 40, 4, n=8), "#7A5A40", 10020 + k, op=0.6))
    # stringers
    o.append(shape([(-6, 30), (n * dx - 6, n * dy + 30), (n * dx - 6, n * dy - 10), (-6, -10)], D.WOOD, seed=10040, w=4,
                   shade=0.2, hi=0.12, hi_col=D.WOOD_HI, smooth=False))
    o.append(shape([(196, 20), (n * dx + 196, n * dy + 20), (n * dx + 196, n * dy - 20), (196, -20)], D.WOOD, seed=10041, w=4,
                   shade=0.2, hi=0.12, hi_col=D.WOOD_HI, smooth=False))
    # handrail on posts
    o.append(shape([(216, -40), (238, -40), (238, -300), (216, -300)], D.WOOD2, seed=10042, w=3, shade=0.2, hi=0.15, smooth=False))
    o.append(ink([(226, -300), (n * dx + 226, n * dy - 300)], w=14, seed=10043, color=D.WOOD2, taper=(0.02, 0.02)))
    for k in (4, 8):
        o.append(D.thin([(k * dx + 226, k * dy - 290), (k * dx + 226, k * dy - 10)], 6, D.WOOD, 10044 + k))
    o.append(D.cobweb(n * dx - 60, n * dy, 160, "tl", 10050))
    return "".join(o)


@lru_cache(None)
@toned
def joists(y=330, x0=X0, x1=X1, vx=540, vy=1000):
    """the cellar ceiling seen from below: joists running toward us (converging on the vanishing point), the kitchen
    floorboards above them, lamp-light leaking through the cracks"""
    top = -900
    k = (vy - top) / (vy - y)

    def near(x):
        return vx + (x - vx) * k
    o = [D.poly([(x0 - 400, y), (x1 + 400, y), (near(x1 + 400), top), (near(x0 - 400), top)], "#33251A")]
    for j in range(9):   # floorboards above run across, closer together toward the back
        yy = y - (y - top) * (j / 9) ** 1.6
        o.append(D.thin([(near(x0 - 400) * 0 + x0 - 2000, yy), (x1 + 2000, yy)], 2.4 + j * 0.4, "#1E140E", 10090 + j))
        if j % 3 == 1:
            o.append(D.rect(x0 - 2000, yy - 2, x1 + 2000, yy, FLAME, 0.45))
    for i, xb in enumerate(np.arange(x0 - 260, x1 + 300, 280)):   # joists
        w = 44
        bot = [(xb - w / 2, y), (xb + w / 2, y), (near(xb + w / 2), top), (near(xb - w / 2), top)]
        side = [(xb + w / 2, y), (xb + w / 2, y - 30), (near(xb + w / 2), top - 30 * k), (near(xb + w / 2), top)]
        if xb < vx:
            side = [(xb + w / 2, y), (xb + w / 2, y - 26), (near(xb + w / 2), top - 26 * k), (near(xb + w / 2), top)]
        o.append(D.poly(side, "#1B120B"))
        o.append(shape(bot, D.WOOD2, seed=10100 + i, w=3, shade=0.15, hi=0.1, hi_col=D.WOOD_HI, smooth=False))
        o.append(D.thin([(xb, y + 4), (near(xb), top)], 1.2, D.GRAIN, 10120 + i, op=0.6))
    o.append(shape([(x0, y - 20), (x1, y - 20), (x1, y + 40), (x0, y + 40)], D.WOOD, seed=10140, w=4, shade=0.25, hi=0.12,
                   hi_col=D.WOOD_HI, smooth=False))   # the main beam along the back wall
    for j in range(20):
        o.append(D.thin([(x0 + j * 150, y), (x0 + j * 150 + 40, y + 34)], 1.4, D.GRAIN, 10150 + j))
    return "".join(o)


@lru_cache(None)
@toned
def cellar_bench():
    """workbench against the cellar wall with tools hung above; origin = floor centre (x span +-260)"""
    o = []
    # tools on nails on the wall above (drawn first: they sit behind the bench top)
    o.append(g(saw(300, 10200), -190, -700, 4))
    o.append(g(saw(220, 10210), -110, -680, -3))
    for k in range(5):
        o.append(dot(-20 + k * 34, -690, 4, IRON))
        o.append(g(chisel(120 + k * 12, 10220 + k, 12 + k * 2), -20 + k * 34, -686, 0, 0.9))
    o.append(g(hammer(10230), 210, -690, 0, 0.9))
    o.append(g(brace_drill(10235), 130, -700, 0, 0.8))
    o.append(g(square(10240), -250, -620, -8, 0.7))
    # the bench
    for x in (-230, 230):
        o.append(shape([(x - 18, 0), (x + 18, 0), (x + 16, -330), (x - 16, -330)], D.WOOD2, seed=10250 + x, w=3.4,
                       shade=0.22, hi=0.15, hi_col=D.WOOD_HI, smooth=False))
    o.append(shape([(-230, -110), (230, -110), (230, -86), (-230, -86)], D.WOOD, seed=10252, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(shape([(-280, -330), (280, -330), (280, -372), (-280, -372)], D.WOOD2, seed=10253, w=4.2, shade=0.25, hi=0.2,
                   hi_col=D.WOOD_HI, smooth=False))
    for k in range(6):
        o.append(D.thin([(-270 + k * 90, -364), (-230 + k * 90, -340)], 1.6, D.GRAIN, 10254 + k))
    o.append(box(-300, -300, -260, -380, IRON, 10260, w=3))           # vise
    o.append(tube_([(-320, -330), (-240, -330)], 8, WOOL, 10261))
    o.append(g(plane(10262), 60, -372, 0, 0.9))
    o.append(g(mallet(10263), -150, -400, 80, 0.7))
    o.append(box(170, -372, 230, -440, "#5A4F3C", 10264, w=2.6))      # coffee can of nails
    for k in range(5):
        o.append(D.thin([(178 + k * 11, -440), (176 + k * 12, -470)], 2.2, WOOL, 10265 + k))
    o.append(shavings(-40, -380, 9, 0.9, 10270, 140))
    o.append(box(-200, -372, -60, -386, RAW, 10280, w=2.4))           # a half-planed board
    # under the bench: a crate, an old door panel leaning, sawdust drift
    o.append(box(-200, 0, -40, -110, D.WOOD, 10290, w=3))
    o.append(shape([(60, 0), (200, 0), (180, -280), (90, -300)], "#33241A", seed=10291, w=3, shade=0.2, hi=0.12,
                   hi_col=D.WOOD_HI))
    o.append(sawdust(-300, 320, 8, 30, 10295))
    return "".join(o)


@lru_cache(None)
@toned
def lantern(lit=True):
    """hanging tin lantern, origin = the hook it hangs from (chain 260 long)"""
    o = ["".join(dot(0, 8 + k * 18, 4, "#5A4F3C") + dot(0, 17 + k * 18, 2.6, IRON) for k in range(14))]
    o.append(shape(ellipse_pts(0, 270, 24, 14, n=10), IRON, seed=10300, w=2.6, shade=0.25, hi=0.25))
    o.append(shape([(-46, 300), (46, 300), (30, 266), (-30, 266)], IRON, seed=10301, w=3, shade=0.25, hi=0.2))
    o.append(shape([(-34, 300), (34, 300), (38, 420), (-38, 420)], FLAME if lit else GLASS, seed=10302, w=3, shade=0.2,
                   hi=0.3, shade_col=OCHRE if lit else None, hi_col=FLAME_CORE if lit else None))
    for x in (-38, 0, 38):
        o.append(ink([(x * 0.9, 300), (x, 420)], w=4, seed=10303 + x, color=IRON))
    o.append(shape([(-50, 420), (50, 420), (46, 440), (-46, 440)], IRON, seed=10306, w=3, shade=0.25, hi=0.2, smooth=False))
    o.append(ink([(-30, 270), (0, 230), (30, 270)], w=3, seed=10307, color=IRON))
    return "".join(o)


@lru_cache(None)
@toned
def cellar_static():
    o = [stone_wall(X0, 300, X1, 1470, seed=21)]
    o.append(joists(330))
    o.append(flagstones(1460, 2100, 540, seed=22))
    # door four: a dark door set in a heavy timber frame in the stone wall, on the right
    dx = -80
    o.append(shape([(1090 + dx, 1470), (1090 + dx, 640), (1420 + dx, 620), (1420 + dx, 1470), (1380 + dx, 1470), (1380 + dx, 680),
                    (1130 + dx, 690), (1130 + dx, 1470)], D.WOOD, seed=10400, w=4.5, shade=0.2, hi=0.12, hi_col=D.WOOD_HI,
                   smooth=False))
    o.append(shape([(1060 + dx, 640), (1450 + dx, 616), (1452 + dx, 660), (1062 + dx, 684)], D.WOOD2, seed=10401, w=4.5,
                   shade=0.25, hi=0.15, hi_col=D.WOOD_HI, smooth=False))
    o.append(g(plain(P.the_door, stain=False), 1255 + dx, 1462, 0, 0.7))
    o.append(D.poly([(1130 + dx, 1462), (1380 + dx, 1462), (1400 + dx, 1500), (1110 + dx, 1500)], "#000000", 0.35))
    # stairs + the shelf of preserves under them, bench, barrels, coal
    o.append(g(stairs(), 40, 1470))
    for k in range(3):   # shelf of old jars in the dark under the stairs
        y = 1180 + k * 100
        o.append(box(-560, y, -240, y + 14, D.WOOD, 10410 + k, w=2.4))
        for j in range(5):
            o.append(g(jar(34, 50 + (j % 2) * 10, (BRICK, OCHRE, TEAL)[(j + k) % 3], 10420 + k * 5 + j), -530 + j * 66, y, 0, 0.9))
    o.append(g(cellar_bench(), 640, 1470))
    for k, (x, s) in enumerate(((1420, 1.0), (1520, 0.86))):
        o.append(g(barrel(10450 + k), x, 1490 + k * 6, 0, s))
    o.append(shape([(1600, 1480), (1660, 1360), (1760, 1300), (1880, 1380), (1960, 1480)], "#14110D", seed=10460, w=3, shade=0,
                   hi=0.15, hi_col="#3A3220"))   # coal heap
    for k in range(18):
        rng = np.random.default_rng(10461 + k)
        o.append(dot(rng.uniform(1640, 1940), rng.uniform(1360, 1470), rng.uniform(4, 9), "#2A2A22"))
    o.append(g(D.cobweb(X1, 330, 220, "tr", 10470), 0, 0))
    o.append(D.cobweb(1010, 680, 120, "tl", 10471))
    # a puddle where the pipe drips
    o.append(flat(ellipse_pts(860, 1700, 120, 18, n=14, lump=0.2, seed=8), "#1F2C27", 10480, op=0.8))
    o.append(D.thin([(780, 1696), (850, 1694)], 1.6, "#9FB0A0", 10481, op=0.6))
    # pipe along the ceiling
    o.append(tube_([(X0, 390), (X1, 384)], 22, "#5A4F3C", 10482))
    o.append(tube_([(860, 386), (860, 430)], 16, "#5A4F3C", 10483))
    return "".join(o)


@lru_cache(None)
@toned
def barrel(seed=0):
    o = [shape([(-80, 0), (-92, -110), (-80, -220), (80, -220), (92, -110), (80, 0)], D.WOOD2, seed=seed, w=4, shade=0.2,
               hi=0.12, hi_col=D.WOOD_HI)]
    for k in range(5):
        x = -60 + k * 30
        o.append(D.thin([(x, -214), (x * 1.12, -110), (x, -6)], 1.6, D.GRAIN, seed + k))
    for y in (-30, -190):
        o.append(tube_([(-84, y), (84, y)], 10, IRON, seed + 10 + y))
    o.append(shape(ellipse_pts(0, -220, 80, 16, n=14), D.WOOD, seed=seed + 20, w=3, shade=0.2, hi=0.2, hi_col=D.WOOD_HI))
    return "".join(o)


def cellar(t):
    """The cellar. Floor line y=1460 (flagstones). Stairs come down from the upper left to x~40; workbench at x~640;
    door four at x~1175 in a timber frame; the lantern hangs from the beam at x~360 and sways; the pipe drips at x~860."""
    o = [cellar_static()]
    a = 7 * np.sin(t * 1.25)
    o.append(g(lantern(True) + flame(t, 0, 410, 0.9, 5), CELLAR_LAMP[0], CELLAR_LAMP[1], a))
    # drip from the pipe: forms, falls, splashes
    u = (t * 0.7) % 1
    if u < 0.5:
        o.append(dot(860, 440 + u * 4, 3 + u * 6, "#9FB0A0"))
    elif u < 0.9:
        fy = 450 + (u - 0.5) / 0.4 * 1240
        o.append(shape([(860, fy - 16), (866, fy), (860, fy + 6), (854, fy)], "#9FB0A0", seed=10490, w=1.4, shade=0, hi=0.4,
                       hi_col="#F7EFDC"))
    else:
        r = (u - 0.9) * 600
        o.append(D.thin([(860 - r, 1700), (860 - r * 0.5, 1696), (860, 1700), (860 + r * 0.5, 1696), (860 + r, 1700)], 1.6,
                        "#C9D2C0", 10491, op=0.7))
    o.append(D.dust_motes(t, 300, 500, 900, 1400, 22, 41, col=FLAME))
    return "".join(o)


CELLAR_LAMP = (360, 360)   # the beam hook the lantern hangs from


def _lamp_pos(t):
    a = np.radians(7 * np.sin(t * 1.25))
    return CELLAR_LAMP[0] - np.sin(a) * 370, CELLAR_LAMP[1] + np.cos(a) * 370


def cellar_lights(t):
    lx, ly = _lamp_pos(t)
    return [(lx, ly + 200, 460 * (1 + 0.03 * np.sin(t * 23))), (-560, 380, 220), (1175, 1100, 260)]


def cellar_fx(t):
    lx, ly = _lamp_pos(t)
    return P.darkness(cellar_lights(t), op=(0.56, 0.38)) + P.glow(lx, ly + 60, 220, FLAME, 0.14)


# ============================================================================= WORKSHOP (behind door twelve)
@lru_cache(None)
@toned
def half_door(stage=0, seed=0):
    """a door under construction; origin = bottom centre. stage 0 = bare frame, 1 = some panels, 2 = finished, raw"""
    W, H = 340, 760
    o = []
    rails = [(-W / 2, -H, W / 2, -H + 70), (-W / 2, -430, W / 2, -370), (-W / 2, -70, W / 2, 0)]
    stiles = [(-W / 2, -H, -W / 2 + 60, 0), (W / 2 - 60, -H, W / 2, 0), (-22, -H + 70, 22, -70)]
    if stage >= 1:
        panels = ((-W / 2 + 60, -H + 70, -22, -430), (22, -H + 70, W / 2 - 60, -430), (-W / 2 + 60, -370, -22, -70))
        if stage == 2:
            panels += ((22, -370, W / 2 - 60, -70),)
        for k, (a, b, c, d) in enumerate(panels):
            o.append(box(a, b, c, d, "#B9A984", seed + 10 + k, w=2.4, shade=0.2, hi=0.12, shade_col="#8A7058",
                         hi_col="#D8CCB0"))
    else:
        o.append(D.rect(-W / 2 + 60, -H + 70, W / 2 - 60, -70, "#14110D", 0.0))
    for k, (a, b, c, d) in enumerate(stiles + rails):
        o.append(box(a, b, c, d, RAW, seed + k, w=3.2, shade=0.18, hi=0.15))
        o.append(D.thin([(a + 8, b + 10), (c - 8, d - 10)], 1.2, "#6A4E38", seed + 20 + k, op=0.6))
    for k in range(6):   # pencil marks + dowel pegs
        o.append(dot(-W / 2 + 30, -H + 30 + k * 140, 4, "#6A4E38"))
    o.append(D.thin([(-W / 2 + 70, -460), (-W / 2 + 150, -460)], 1.4, "#3A2E20", seed + 40))
    return "".join(o)


@lru_cache(None)
@toned
def flat_door_on_bench(name=None):
    """a finished dark door lying flat on the long bench, seen from above at a steep angle (bench-top coords,
    origin = front-centre of the bench top). name = letters carved into its top rail (e.g. 'JUNE')."""
    q = [(-300, -10), (300, -10), (250, -110), (-250, -110)]
    o = [shape(q, D.WOOD, seed=10600, w=4.5, shade=0.12, hi=0.08, shade_col="#271B12", hi_col=D.WOOD_HI, smooth=False)]
    o.append(D.poly([(-300, -10), (300, -10), (300, 4), (-300, 4)], "#271B12"))
    for k, (u0, u1, v0, v1) in enumerate(((0.12, 0.46, 0.18, 0.44), (0.54, 0.88, 0.18, 0.44), (0.12, 0.46, 0.56, 0.84),
                                          (0.54, 0.88, 0.56, 0.84))):
        def m(u, v):
            xa = -300 + 50 * v
            xb = 300 - 50 * v
            return (xa + (xb - xa) * u, -10 - 100 * v)
        pts = [m(u0, v0), m(u1, v0), m(u1, v1), m(u0, v1)]
        o.append(shape(pts, "#33241A", seed=10601 + k, w=2.6, shade=0.15, hi=0.12, shade_col="#221710", hi_col=D.WOOD_HI,
                       smooth=False))
    o.append(shape(ellipse_pts(250, -50, 14, 6, n=8), OCHRE, seed=10610, w=2, shade=0.2, hi=0.3))      # escutcheon
    if name:
        o.append(P.text(name, -108, -38, 44, "#14100C", family="Liberation Serif", weight=700, spacing=8))   # carved
        o.append(P.text(name, -110, -40, 44, "#D8CCB0", family="Liberation Serif", weight=700, spacing=8))
    return "".join(o)


@lru_cache(None)
@toned
def tool_wall(x0, y0):
    """a long shadow board of tools: saws, chisel rack, mallets, squares, clamps, a bow saw; one painted outline is
    empty - the hammer is missing (Silas has it). Origin = top-left of the board."""
    o = [box(x0, y0, x0 + 900, y0 + 420, "#4A3B2C", 10700, w=4, shade=0.1, hi=0.06)]
    for k in range(5):
        o.append(D.thin([(x0, y0 + k * 84 + 40), (x0 + 900, y0 + k * 84 + 42)], 1.2, "#3A2E1E", 10701 + k, op=0.7))
    o.append(g(saw(320, 10710), x0 + 80, y0 + 20, 2))
    o.append(g(saw(240, 10711), x0 + 170, y0 + 30, -2))
    o.append(box(x0 + 240, y0 + 40, x0 + 520, y0 + 64, D.WOOD2, 10712, w=2.6))          # chisel rack
    for k in range(9):
        o.append(g(chisel(110 + (k % 4) * 15, 10720 + k, 10 + (k % 3) * 4), x0 + 262 + k * 30, y0 + 20, 0, 0.85))
    # the empty outline where the hammer belongs
    hpts = [(-56, -14), (40, -14), (44, 14), (10, 16), (10, 200), (-10, 200), (-10, 16), (-30, 30), (-60, 12)]
    o.append(g(flat(hpts, "#6E654E", 10741), x0 + 600, y0 + 80))
    o.append(g(D.thin(hpts + [hpts[0]], 2, "#B5A886", 10742), x0 + 600, y0 + 80))
    o.append(dot(x0 + 600, y0 + 60, 4, IRON))
    o.append(g(mallet(10750), x0 + 700, y0 + 60, 0, 0.8))
    o.append(g(square(10751), x0 + 760, y0 + 40, 0, 0.9))
    o.append(g(brace_drill(10752), x0 + 540, y0 + 170, 0, 0.7))
    # bow saw
    bs = g(ink([(0, 0), (0, 200)], w=10, seed=10760, color=RAW) + ink([(220, 0), (220, 200)], w=10, seed=10761, color=RAW) +
           ink([(0, 100), (220, 100)], w=8, seed=10762, color=RAW) + ink([(0, 190), (220, 190)], w=3, seed=10763, color=WOOL) +
           ink([(0, 10), (110, 30), (220, 10)], w=2, seed=10764, color="#C9BD9C"), x0 + 280, y0 + 200)
    o.append(bs)
    for k in range(3):   # clamps
        x = x0 + 40 + k * 70
        o.append(ink([(x, y0 + 360), (x, y0 + 250), (x + 40, y0 + 250), (x + 40, y0 + 290)], w=8, seed=10770 + k, color=IRON,
                     smooth=False))
        o.append(tube_([(x + 40, y0 + 290), (x + 40, y0 + 360)], 6, WOOL, 10775 + k))
    return "".join(o)


@lru_cache(None)
@toned
def workshop_static(name=None):
    o = [plank_wall(X0, 0, X1, 1450, seed=31)]
    o.append(D.rect(X0, 0, X1, 180, "#14110D"))
    for k, x in enumerate(np.arange(X0, X1, 340)):   # rafters
        o.append(shape([(x, 0), (x + 60, 0), (x + 60, 200), (x, 200)], D.WOOD, seed=10800 + k, w=3.4, shade=0.25, hi=0.12,
                       hi_col=D.WOOD_HI, smooth=False))
    o.append(shape([(X0, 180), (X1, 180), (X1, 236), (X0, 236)], D.WOOD2, seed=10820, w=4, shade=0.25, hi=0.12,
                   hi_col=D.WOOD_HI, smooth=False))
    o.append(D.cobweb(X0, 236, 240, "tl", 10821) + D.cobweb(X1, 236, 260, "tr", 10822))
    # a boarded window high on the left; green light through the slits
    o.append(box(-560, 360, -260, 700, "#14110D", 10830, w=4, shade=0, hi=0))
    for k in range(4):
        y = 380 + k * 82
        o.append(D.rect(-556, y + 60, -264, y + 70, "#4F6B4A", 0.8))
        o.append(shape([(-590, y), (-230, y + 10), (-232, y + 62), (-588, y + 54)], D.WOOD2, seed=10831 + k, w=3, shade=0.2,
                       hi=0.12, hi_col=D.WOOD_HI, smooth=False))
        o.append(dot(-570, y + 28, 3.4, "#0E0B08") + dot(-250, y + 36, 3.4, "#0E0B08"))
    o.append(tool_wall(110, 470))
    # shelves of lumber + a spare door hinge row
    o.append(box(1120, 520, 1700, 540, D.WOOD2, 10840, w=3))
    for k in range(5):
        o.append(box(1130, 520 - (k + 1) * 26, 1690 - k * 30, 520 - k * 26, (RAW, "#6A4E38")[k % 2], 10841 + k, w=2.2))
    for k in range(6):
        x = 1150 + k * 90
        o.append(shape([(x, 600), (x + 50, 600), (x + 50, 680), (x, 680)], IRON, seed=10850 + k, w=2.4, shade=0.25, hi=0.25,
                       smooth=False) + dot(x + 25, 640, 4, "#5A4F3C"))
    o.append(plain(D.floor, 1440, 2100, 540, seed=33))
    # half-built doors leaning against the walls, more of them in the dark to the right
    for k, (x, rot, stage, s) in enumerate(((-760, -4, 0, 1.0), (-560, -6, 1, 1.0), (-330, -3, 2, 0.98), (-120, -5, 0, 1.0),
                                            (1460, 6, 0, 1.0), (1640, 3, 2, 1.0), (1800, 7, 1, 1.0), (1240, 5, 1, 1.0),
                                            (60, -3, 1, 0.96), (1030, 4, 2, 0.96))):
        o.append(g(half_door(stage, 10860 + k * 20), x, 1460, rot, s))
    # the long bench with the door laid on it
    for x in (200, 880):
        o.append(shape([(x - 22, 1600), (x + 22, 1600), (x + 20, 1290), (x - 20, 1290)], D.WOOD2, seed=11000 + x, w=3.6,
                       shade=0.22, hi=0.15, hi_col=D.WOOD_HI, smooth=False))
    o.append(shape([(180, 1440), (900, 1440), (900, 1470), (180, 1470)], D.WOOD, seed=11002, w=3, smooth=False, shade=0.2, hi=0.1))
    o.append(shape([(150, 1300), (930, 1300), (900, 1220), (180, 1220)], D.WOOD_HI, seed=11003, w=4, shade=0.12, hi=0.08,
                   hi_col="#8A7058", smooth=False))
    o.append(shape([(150, 1300), (930, 1300), (930, 1336), (150, 1336)], D.WOOD2, seed=11004, w=4, shade=0.25, hi=0.15,
                   hi_col=D.WOOD_HI, smooth=False))
    for k in range(8):
        o.append(D.thin([(170 + k * 95, 1310), (220 + k * 95, 1326)], 1.4, D.GRAIN, 11005 + k))
    o.append(g(flat_door_on_bench(name), 540, 1300, 0, 1.0))
    o.append(g(plane(11020), 860, 1272, 0, 0.7))
    o.append(g(chisel(140, 11021), 200, 1270, -80, 0.7))
    o.append(shavings(420, 1250, 14, 1.0, 11030, 240))
    o.append(box(130, 1300, 152, 1220, IRON, 11040, w=2.4))
    # shavings and sawdust heaped on the floor
    o.append(sawdust(-500, 300, 1640, 40, 11050))
    o.append(sawdust(600, 1500, 1700, 50, 11051))
    o.append(shavings(200, 1660, 26, 1.4, 11060, 420))
    o.append(shavings(1200, 1760, 18, 1.5, 11061, 300))
    o.append(shavings(-300, 1800, 14, 1.6, 11062, 300))
    return "".join(o)


def workshop(t, name=None):
    """Silas's workshop behind door twelve. Floor line y=1440. Long bench x 150..930 (top y~1260) with a dark door laid
    flat on it (name = letters carved into it, e.g. 'JUNE'); tool board x 110..1010 y 470..890; half-built doors
    leaning left (x -760..60) and right (x 1030..1800). The lamp hangs over the bench at x~540."""
    o = [workshop_static(name)]
    a = 2.5 * np.sin(t * 0.8)
    o.append(g(lantern(True) + flame(t, 0, 410, 0.9, 7), 540, 236, a, 0.9))
    o.append(D.dust_motes(t, -300, 300, 1400, 1500, 70, 61, col="#F7EFDC"))
    o.append(D.dust_motes(t * 0.7, 200, 500, 900, 1300, 30, 62, col=FLAME))
    return "".join(o)


def workshop_lights(t):
    return [(540, 900, 560 * (1 + 0.03 * np.sin(t * 23))), (-410, 530, 200)]


def workshop_fx(t):
    return (P.darkness(workshop_lights(t), op=(0.56, 0.36)) + P.glow(540, 640, 300, FLAME, 0.12) +
            P.glow(-410, 530, 160, LEAF, 0.16))


# ============================================================================= THE CORRIDOR
CVX, CVY = 540, 1010         # vanishing point
CHW, CFL, CCE = 760, 610, 960   # half width, floor below VP, ceiling above VP (at Z = 0)
CD0 = 900.0                  # perspective distance


def _cs(Z):
    return CD0 / (CD0 + Z)


def _cp(X, Y, Z):
    s = _cs(Z)
    return (CVX + X * s, CVY + Y * s)


@lru_cache(None)
@toned
def corridor_static(depth=12):
    pitch = 620.0              # depth between doors
    z_near = -420.0
    z_far = pitch * depth + 600
    o = [D.rect(X0, -900, X1, 3200, "#0E0B08")]
    # floor, walls, ceiling as big quads from near to far
    o.append(D.poly([_cp(-CHW, CFL, z_near), _cp(CHW, CFL, z_near), _cp(CHW, CFL, z_far), _cp(-CHW, CFL, z_far)], D.WOOD))
    for sx in (-1, 1):
        o.append(D.poly([_cp(sx * CHW, -CCE, z_near), _cp(sx * CHW, CFL, z_near), _cp(sx * CHW, CFL, z_far),
                         _cp(sx * CHW, -CCE, z_far)], "#C4B691"))
    o.append(D.poly([_cp(-CHW, -CCE, z_near), _cp(CHW, -CCE, z_near), _cp(CHW, -CCE, z_far), _cp(-CHW, -CCE, z_far)],
                    "#8C7F60"))
    # floorboards converging on the vanishing point, cross joints getting closer together
    for k in range(-9, 10):
        X = k * CHW / 9
        o.append(D.thin([_cp(X, CFL, z_near), _cp(X, CFL, z_far)], 2.6, D.WOOD_DK, 11100 + k))
        if k % 3 == 0:
            o.append(D.poly([_cp(X, CFL, z_near), _cp(X + CHW / 9, CFL, z_near), _cp(X + CHW / 9, CFL, z_far), _cp(X, CFL, z_far)],
                            D.WOOD2))
    for j in range(int(z_far / 300)):
        Z = z_near + j * 300
        for k in range(-9, 9, 2):
            X = (k + (j % 2)) * CHW / 9
            o.append(D.thin([_cp(X, CFL, Z), _cp(X + CHW / 9, CFL, Z)], 2 * _cs(Z), D.WOOD_DK, 11200 + j * 20 + k))
    # the runner down the middle (the hall's runner, going on forever)
    rw = 230
    o.append(D.poly([_cp(-rw, CFL, z_near), _cp(rw, CFL, z_near), _cp(rw, CFL, z_far), _cp(-rw, CFL, z_far)], BRICK))
    o.append(D.poly([_cp(-rw + 26, CFL, z_near), _cp(rw - 26, CFL, z_near), _cp(rw - 26, CFL, z_far), _cp(-rw + 26, CFL, z_far)],
                    "#5A1E16"))
    for j in range(int(z_far / 160)):
        Z = z_near + 60 + j * 160
        pts = [_cp(0, CFL, Z - 50), _cp(70, CFL, Z), _cp(0, CFL, Z + 50), _cp(-70, CFL, Z)]
        o.append(D.poly(pts, OCHRE, 0.8))
    # wallpaper: damask tiles mapped onto each wall plane (affine per tile), via <use>
    tile = plain(D.damask_tile, 6000)
    o.append(f'<defs><g id="cdam">{tile}</g></defs>')
    for sx in (-1, 1):
        for j in range(int((z_far - z_near) / 170) + 1):
            Z = z_near + j * 170
            for i in range(-1, 9):
                Y = -CCE + i * 210 + (105 if j % 2 else 0)
                if Y > CFL - 300:
                    continue
                s = _cs(Z)
                ds = -CD0 / (CD0 + Z) ** 2
                # local axes: u along depth (tile x), v vertical (tile y)
                a = sx * CHW * ds * 1.0 * (170 / 160)
                b = Y * ds * (170 / 160)
                c = 0
                d = s * (210 / 220)
                x, y = _cp(sx * CHW, Y, Z)
                o.append(f'<use href="#cdam" xlink:href="#cdam" transform="matrix({a:.4f},{b:.4f},{c},{d:.4f},{x:.1f},{y:.1f})"/>')
    # wainscot band along both walls
    for sx in (-1, 1):
        o.append(D.poly([_cp(sx * CHW, CFL - 300, z_near), _cp(sx * CHW, CFL, z_near), _cp(sx * CHW, CFL, z_far),
                         _cp(sx * CHW, CFL - 300, z_far)], "#4A3526"))
        o.append(D.thin([_cp(sx * CHW, CFL - 300, z_near), _cp(sx * CHW, CFL - 300, z_far)], 8, "#5A4230", 11300 + sx))
        o.append(D.thin([_cp(sx * CHW, CFL - 2, z_near), _cp(sx * CHW, CFL - 2, z_far)], 5, D.GRAIN, 11303 + sx))
        o.append(D.thin([_cp(sx * CHW, -CCE + 4, z_near), _cp(sx * CHW, -CCE + 4, z_far)], 10, "#8C7F60", 11306 + sx))
    # ceiling beams crossing at every door
    for j in range(depth + 1):
        Z = z_near + 260 + j * pitch
        o.append(D.poly([_cp(-CHW, -CCE, Z), _cp(CHW, -CCE, Z), _cp(CHW, -CCE + 50, Z), _cp(-CHW, -CCE + 50, Z)], "#5A4230"))
        o.append(D.thin([_cp(-CHW, -CCE + 50, Z), _cp(CHW, -CCE + 50, Z)], 3 * _cs(Z), D.GRAIN, 11320 + j))
    # the doors, far to near so near ones overlap
    for j in range(depth - 1, -1, -1):
        Z = z_near + 400 + j * pitch
        for sx in (-1, 1):
            o.append(_corridor_door(sx, Z, j, sx * 7 + j))
    # stains / cracks on the near walls
    for sx in (-1, 1):
        for k in range(3):
            Z = z_near + 120 + k * 700
            p = _cp(sx * CHW, -200 + k * 80, Z)
            s = _cs(Z)
            o.append(flat([(p[0], p[1]), (p[0] + sx * 0 - 40 * s * sx, p[1] + 200 * s), (p[0] - 60 * s * sx, p[1] + 420 * s),
                           (p[0] - 10 * s * sx, p[1] + 300 * s)], "#6B5030", 11340 + k + sx * 9, op=0.2))
    # darkness thickening toward the far end in hard steps (two-tone light, no gradients)
    for j, op in enumerate((0.18, 0.18, 0.2, 0.24, 0.3)):
        Z = z_near + pitch * (2 + j * 1.7)
        q = [_cp(-CHW, -CCE, Z), _cp(CHW, -CCE, Z), _cp(CHW, CFL, Z), _cp(-CHW, CFL, Z)]
        o.append(D.poly(q, "#0E0B08", op))
    # the far end: black, and in it a faint mould-green rectangle of light (another door, open)
    q = [_cp(-CHW, -CCE, z_far), _cp(CHW, -CCE, z_far), _cp(CHW, CFL, z_far), _cp(-CHW, CFL, z_far)]
    o.append(D.poly(q, "#0E0B08"))
    return "".join(o)


def _corridor_door(sx, Z, j, seed):
    """a door on a side wall at depth Z (sx -1 left wall, +1 right wall)"""
    dw, dh = 380.0, 860.0
    X = sx * CHW
    za, zb = Z, Z + dw
    s = _cs(Z)

    def q(z0, z1, y0, y1):
        return [_cp(X, y1, z0), _cp(X, y1, z1), _cp(X, y0, z1), _cp(X, y0, z0)]
    lw = max(0.6, 4.0 * s)
    o = []
    # frame moulding
    o.append(shape(q(za - 50, zb + 50, CFL - dh - 60, CFL), "#5A4230", seed=11400 + seed, w=lw, shade=0, hi=0, smooth=False))
    rng = np.random.default_rng(seed + 50)
    col = (D.WOOD, "#33241A", D.WOOD2, "#271B12")[int(rng.integers(0, 4))]
    door_q = q(za, zb, CFL - dh, CFL)
    ajar = (j in (3,) and sx < 0)
    if ajar:   # one door stands a little open: green light spills out along its edge
        o.append(D.poly(door_q, "#1F2C27"))
        o.append(D.poly(q(za, za + 60, CFL - dh, CFL), LEAF, 0.55))
        inner = [door_q[0], _cp(X - sx * 190, CFL, za + 40), _cp(X - sx * 190, CFL - dh, za + 40), door_q[3]]
        o.append(shape(inner, col, seed=11500 + seed, w=lw, shade=0, hi=0, smooth=False))
        o.append(D.poly([_cp(X, CFL, za + 20), _cp(X, CFL, za + 120), _cp(X - sx * 420, CFL, za + 220),
                         _cp(X - sx * 300, CFL, za + 20)], LEAF, 0.16))
        return "".join(o)
    o.append(shape(door_q, col, seed=11500 + seed, w=lw, shade=0, hi=0, smooth=False))
    for (u0, u1, v0, v1) in ((0.12, 0.45, 0.08, 0.44), (0.55, 0.88, 0.08, 0.44), (0.12, 0.45, 0.52, 0.92),
                             (0.55, 0.88, 0.52, 0.92)):
        pq = q(za + dw * u0, za + dw * u1, CFL - dh * (1 - v0), CFL - dh * (1 - v1))
        o.append(D.poly(pq, "#221710"))
        o.append(D.poly([pq[2], pq[3], _cp(X, CFL - dh * (1 - v0) + 14, za + dw * u0), _cp(X, CFL - dh * (1 - v0) + 14, za + dw * u1)],
                        D.WOOD_HI, 0.5))
    kx = za + dw * (0.86 if sx > 0 else 0.14)
    o.append(dot(*_cp(X, CFL - dh * 0.47, kx), max(1.2, 10 * s), OCHRE))
    o.append(dot(*_cp(X, CFL - dh * 0.43, kx), max(0.8, 5 * s), "#0A0604"))
    if j % 4 == 1:   # a dried-blood smear, like the first door's
        p = _cp(X, CFL - 160, za + dw * 0.3)
        o.append(flat([(p[0] - 14 * s, p[1] - 40 * s), (p[0] + 10 * s, p[1] - 46 * s), (p[0] + 8 * s, p[1] + 10 * s),
                       (p[0] + 2 * s, p[1] + 50 * s), (p[0] - 4 * s, p[1] + 12 * s), (p[0] - 16 * s, p[1])], BRICK, seed + 3,
                      op=0.7))
    # brass number plate: the doors are numbered
    num = j * 2 + (1 if sx < 0 else 2)
    p = _cp(X, CFL - dh - 32, za + dw / 2)
    if s > 0.25:
        o.append(P.text(str(num), p[0], p[1] + 8 * s, max(8, 30 * s), OCHRE, family="Liberation Serif", weight=700))
    return "".join(o)


def corridor_place(Z, X=0.0):
    """where to stand someone in the corridor: Z = depth (0 = the first pair of doors, 620 per pair of doors further),
    X = lateral (-760 left wall .. 760 right wall). Returns (x, feet_y, s): s is the rig scale for an ADULT
    (Dad/Mom/Silas); use the same s for June (her rig is already child-sized)."""
    p = _cp(X, CFL, Z)
    return p[0], p[1], 0.95 * _cs(Z)


def corridor(t, depth=12):
    """The endless corridor behind all the doors. One-point perspective, vanishing point (540, 1010); the floor meets
    the near frame at y~1620 and recedes; numbered doors line both walls (depth pairs); one on the left (5) stands
    ajar, leaking mould-green light. A faint green light glows at the far end and slowly pulses."""
    o = [corridor_static(depth)]
    pulse = 0.5 + 0.5 * np.sin(t * 0.9)
    o.append(P.glow(CVX, CVY + 4, 44 + 8 * pulse, LEAF, 0.3 + 0.2 * pulse))
    # the far doorway itself, a slit of green
    o.append(D.rect(CVX - 9, CVY - 26, CVX + 9, CVY + 34, LEAF, round(0.5 + 0.3 * pulse, 2)))
    o.append(D.dust_motes(t, 200, 600, 900, 1700, 40, 71, col="#C9D2C0"))
    return "".join(o)


def corridor_lights(t):
    pulse = 0.5 + 0.5 * np.sin(t * 0.9)
    return [(CVX, CVY + 4, 120 + 20 * pulse), (CVX, 1500, 520)]


def corridor_fx(t):
    pulse = 0.5 + 0.5 * np.sin(t * 0.9)
    return (P.darkness(corridor_lights(t), op=(0.5, 0.3), col=INK) + P.glow(CVX, CVY + 4, 70, LEAF, 0.14 + 0.08 * pulse) +
            D.rect(CVX - 9, CVY - 26, CVX + 9, CVY + 34, LEAF, round(0.5 + 0.3 * pulse, 2)))


# ============================================================================= THE WHITLOCK PHOTOGRAPH (1882)
SEPIA = ("#1E1510", "#2E2018", "#4A3628", "#6B5040", "#8F7A60", "#B9A984", "#CFC2A0", "#E8DCC0")


def _sepia_filter(fid, fade=0.0):
    """posterise any drawing into the locked bone/umber ramp: grey first, then a discrete lookup into SEPIA, so every
    output pixel is exactly one of the palette tones above. fade lifts the darks (an old print)."""
    lum = "0.30 0.59 0.11 0 0"
    tones = [tuple(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)) for c in SEPIA]
    if fade:
        tones = tones[1:] + tones[-1:] if fade > 0.5 else tones
    tv = [" ".join(f"{t[ch]:.3f}" for t in tones) for ch in range(3)]
    return (f'<filter id="{fid}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="{lum}  {lum}  {lum}  '
            f'0 0 0 1 0"/><feComponentTransfer><feFuncR type="discrete" tableValues="{tv[0]}"/>'
            f'<feFuncG type="discrete" tableValues="{tv[1]}"/><feFuncB type="discrete" tableValues="{tv[2]}"/>'
            f'</feComponentTransfer></filter>')


@lru_cache(None)
@toned
def _photo_scene(faces=("calm", "calm", "calm")):
    """the porch scene in full colour (posterised to sepia later). Coordinates: photo window -300..300, -390..390."""
    import cast_extra as X
    import chars as C
    from rig import place
    o = [D.rect(-400, -500, 400, 500, "#B3A687")]
    # clapboard wall of the farmhouse, the front door behind them
    for k in range(22):
        y = -500 + k * 40
        o.append(D.poly([(-400, y), (400, y - 4), (400, y + 6), (-400, y + 10)], "#867B60", 0.7))
        o.append(D.thin([(-400, y), (400, y - 4)], 2, "#5A4F3C", 11700 + k))
    o.append(box(-120, 250, 120, -300, "#5A4230", 11710, w=3.4))                # the front door: frame, door, glass
    o.append(box(-96, 250, 96, -280, D.WOOD, 11711, w=3, shade=0.15, hi=0.1, hi_col=D.WOOD_HI))
    o.append(box(-70, -250, 70, -90, "#2A2418", 11712, w=2.6, shade=0, hi=0))
    o.append(D.thin([(0, -250), (0, -90)], 3, D.WOOD, 11713) + D.thin([(-70, -170), (70, -170)], 3, D.WOOD, 11714))
    for k, (a, b) in enumerate(((-70, -50), (10, 220))):
        o.append(box(-70, a + 10, -10, a + 140, "#33241A", 11715 + k, w=2.2) + box(10, a + 10, 70, a + 140, "#33241A", 11717 + k, w=2.2))
    o.append(dot(74, 20, 7, OCHRE))
    o.append(box(110, -230, 250, -40, "#16130F", 11720, w=3))                    # window to the right
    o.append(D.thin([(180, -230), (180, -40)], 4, "#2A2018", 11721) + D.thin([(110, -135), (250, -135)], 4, "#2A2018", 11722))
    o.append(box(-260, -230, -120, -40, "#16130F", 11723, w=3))
    o.append(D.thin([(-190, -230), (-190, -40)], 4, "#2A2018", 11724) + D.thin([(-260, -135), (-120, -135)], 4, "#2A2018", 11725))
    # porch floor + posts + rail
    o.append(D.rect(-400, 250, 400, 500, "#6E654E"))
    for k in range(8):
        o.append(D.thin([(-400, 260 + k * 30), (400, 262 + k * 30)], 1.6, "#3A3220", 11730 + k))
    for x in (-300, 300):
        o.append(box(x - 18, -500, x + 18, 260, "#B9AD8E", 11740 + x, w=3, shade=0.25, hi=0.1))
    o.append(box(-400, 120, -280, 136, "#B9AD8E", 11745, w=2.4) + box(280, 120, 400, 136, "#B9AD8E", 11746, w=2.4))
    for k in range(5):
        o.append(D.thin([(-390 + k * 22, 136), (-390 + k * 22, 250)], 4, "#8C8167", 11750 + k))
        o.append(D.thin([(300 + k * 22, 136), (300 + k * 22, 250)], 4, "#8C8167", 11760 + k))
    # mother seated on a chair (right): torso at seat height, skirt spread to the floor
    s = 0.5
    o.append(box(95, -40, 265, 0, D.WOOD2, 11770, w=3))                     # chair back behind her
    o.append(box(120, -40, 136, 240, D.WOOD2, 11771, w=2.6) + box(254, -40, 270, 240, D.WOOD2, 11772, w=2.6))
    mrig = X.whitlock_mother_rig()
    mpose = {"leg_f_s": 0.001, "leg_b_s": 0.001, "arm_f": 14, "fore_f": 52, "arm_b": -14, "fore_b": -52}
    hip = 140
    o.append(place(C.person(mrig, mpose, faces[1]), 180, hip, s))
    o.append(shape([(115, hip - 30), (247, hip - 32), (285, 200), (295, 252), (75, 254), (85, 200)], COAL, seed=11775, w=3,
                   shade=0.18, hi=0.1))
    for k in range(4):
        o.append(D.thin([(135 + k * 32, hip), (115 + k * 42, 250)], 1.8, "#1E1A16", 11776 + k))
    o.append(g(C.mitten(11780), 171, hip + 4, 60, s) + g(C.mitten(11781), 189, hip + 8, -50, s))   # hands in her lap
    o.append(shape([(125, 248), (165, 244), (171, 260), (121, 262)], UMBER, seed=11782, w=2, shade=0.2, hi=0.1))
    # father standing (left), hand on Clara's shoulder
    frig = X.whitlock_father_rig()
    fhip = 250 - (184 + 32) * s
    fpose = C.reach(frig, "f", C.world_to_local(-48, 104, -170, fhip, s), bend=-1)
    fpose.update({"arm_b": 6, "fore_b": 4})
    o.append(place(C.person(frig, fpose, faces[0]), -170, fhip, s))
    # Clara in the middle, in front
    crig = X.clara_child_rig()
    chip = 262 - (104 + 32) * s * 1.02
    o.append(place(C.person(crig, {"arm_f": -6, "arm_b": 6}, faces[2]), -10, chip, s * 1.02))
    o.append(g(C.mitten(11790), -46, 100, -10, s))   # father's hand on her shoulder
    return "".join(o)


@lru_cache(None)
def _photo_static(age=1.0, faces=("calm", "calm", "calm")):
    CW, CH = 700, 1000
    o = []
    # cabinet card mount: bone card, bevelled gilt edge, photographer's imprint
    f = 110   # the bent corner (top right)
    o.append(shape([(-CW / 2, -CH / 2), (CW / 2 - f, -CH / 2), (CW / 2, -CH / 2 + f), (CW / 2, CH / 2), (-CW / 2, CH / 2)],
                   "#E8DCC0", seed=11800, w=4, shade=0.04, hi=0.02, hi_col="#F7EFDC", smooth=False))
    e = 26
    for k, (a, b) in enumerate((((-CW / 2 + e, -CH / 2 + e), (CW / 2 - f + 4, -CH / 2 + e)),
                                ((CW / 2 - e, -CH / 2 + f + 4), (CW / 2 - e, CH / 2 - e)),
                                ((CW / 2 - e, CH / 2 - e), (-CW / 2 + e, CH / 2 - e)),
                                ((-CW / 2 + e, CH / 2 - e), (-CW / 2 + e, -CH / 2 + e)))):
        o.append(ink([a, b], w=2.4, seed=11801 + k, color=OCHRE, taper=(0.02, 0.02), wobble=0.4, smooth=False))
    o.append(P.text("J. ABERNATHY  &#183;  PORTRAITS", 0, CH / 2 - 92, 26, "#6B5040", family="Liberation Serif", weight=700,
                    spacing=3))
    o.append(P.text("CROWE COUNTY  &#183;  1882", 0, CH / 2 - 56, 20, "#8F7A60", family="Liberation Serif", weight=700, spacing=5))
    # the print, posterised to sepia, inside an oval vignette with hard stepped edges
    PW, PH = 300, 390
    fid = f"sep{int(age * 100)}"
    clip = f"oval{int(age * 100)}"
    o.append(_sepia_filter(fid))
    o.append(f'<clipPath id="{clip}"><path d="{D.poly(ellipse_pts(0, -60, PW - 20, PH - 10, n=40), "#000").split(chr(34))[1]}"/>'
             f'</clipPath>')
    o.append(f'<g clip-path="url(#{clip})"><g filter="url(#{fid})"><g transform="translate(0,-60)">'
             f'{_photo_scene(tuple(faces))}</g></g></g>')
    for k, (grow, op) in enumerate(((0, 0.35), (-14, 0.3), (-30, 0.2))):   # stepped vignette rings
        outer = ellipse_pts(0, -60, PW - 20, PH - 10, n=40)
        inner = ellipse_pts(0, -60, PW - 20 + grow - 14, PH - 10 + grow - 16, n=40)
        o.append(f'<path d="M{" ".join(f"{f1(x)},{f1(y)}" for x, y in outer)}Z M{" ".join(f"{f1(x)},{f1(y)}" for x, y in inner[::-1])}Z" '
                 f'fill="#E8DCC0" fill-opacity="{op}" fill-rule="evenodd"/>')
    pts = ellipse_pts(0, -60, PW - 20, PH - 10, n=40)
    o.append(D.thin(pts + [pts[0], pts[1]], 2.4, "#8F7A60", 11810))
    # age: silvering, foxing spots, scratches, a water ring
    rng = np.random.default_rng(118)
    n_fox = int(60 * age)
    for k in range(n_fox):
        x, y = rng.uniform(-CW / 2 + 10, CW / 2 - 10), rng.uniform(-CH / 2 + 10, CH / 2 - 10)
        r = rng.uniform(1.5, 6)
        o.append(dot(x, y, r, ("#8A7058", "#6B5030", "#B9A984")[k % 3]).replace("/>", f' fill-opacity="{0.35 + 0.4 * rng.uniform():.2f}"/>'))
    for k in range(int(6 * age)):
        x = rng.uniform(-PW + 40, PW - 40)
        y = rng.uniform(-PH, PH - 120)
        o.append(D.thin([(x, y), (x + rng.uniform(-30, 30), y + rng.uniform(40, 140))], 1.2, "#F7EFDC", 11820 + k, op=0.6))
    if age > 0.3:
        ring = ellipse_pts(180, 330, 90, 80, n=24, lump=0.06, seed=3)
        o.append(D.thin(ring + [ring[0], ring[1]], 3, "#8A7058", 11830, op=0.35 * age))
        o.append(D.poly([(-CW / 2, -CH / 2), (-CW / 2 + 160, -CH / 2), (-CW / 2, -CH / 2 + 120)], "#BFAF8E", 0.4 * age))
    # the bent top-right corner: folded toward us, showing the card's grey back
    o.append(shape([(CW / 2 - f, -CH / 2), (CW / 2, -CH / 2 + f), (CW / 2 - f * 0.86, -CH / 2 + f * 0.86)], "#CFC2A0",
                   seed=11840, w=3, shade=0.2, hi=0.1, shade_col="#B5A886", hi_col="#F7EFDC", smooth=False))
    o.append(flat([(CW / 2 - f, -CH / 2), (CW / 2 - f * 0.86, -CH / 2 + f * 0.86), (CW / 2 - f * 1.02, -CH / 2 + f * 0.8)],
                  "#000000", 11841, op=0.25))
    o.append(P.text("Clara", CW / 2 - f * 0.52, -CH / 2 + f * 0.66, 18, "#6B5040", family="Caveat", rot=-45))
    return "".join(o)


def photo_1882(t=0.0, age=1.0, faces=("calm", "calm", "calm")):
    """THE Whitlock family photograph: a sepia cabinet card (700 x 1000 units, origin = centre). Father standing left
    with his hand on Clara's shoulder, mother seated right, Clara (June's face, braids, ribbon) centre, on the
    farmhouse porch with the front door behind. age 0..1 adds foxing, scratches, a water ring and fading.
    faces = (father, mother, clara) expressions, e.g. ("haunted", "ghost", "scared") for a later, wrong copy.
    t drives a slow glint of light across the print (hold it in a hand under a lamp)."""
    o = [_photo_static(round(age, 2), tuple(faces))]
    u = (t * 0.25) % 1.6 - 0.3
    if 0 <= u <= 1:
        x = -350 + u * 700
        o.append(D.poly([(x - 30, -500), (x + 30, -500), (x - 120, 500), (x - 180, 500)], "#F7EFDC", 0.12))
    return "".join(o)
