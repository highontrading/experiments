"""THE THIRTEENTH DOOR - sets. Drawn bigger than the frame; every set has hard-edged
two-tone light and something always moving (dust in the sunbeam, crows, a candle)."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, UMBER, tone
import props as P

X0, X1, Y0, Y1 = -900, 1980, -900, 2900
WALL = "#C9BD9C"        # wallpaper ground (bone in shadow)
WALL_HI = "#DCCFAE"


def rect(x0, y0, x1, y1, col, op=None):
    o = f' fill-opacity="{op}"' if op is not None else ""
    return f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="{col}"{o}/>'


@lru_cache(None)
def motif(seed):
    """one wallpaper motif: a little mould-green leaf sprig drawn in ink ticks"""
    o = [ink([(0, 30), (0, -30)], w=3, seed=seed, color=tone(TEAL)[1], taper=(0.2, 0.3))]
    for k, (dx, dy) in enumerate(((-16, -8), (16, -16), (-14, 12), (14, 4))):
        o.append(shape(ellipse_pts(dx, dy, 10, 5, n=7, rot=0.6 if dx > 0 else -0.6), TEAL, seed=seed + k + 1, w=1.8,
                       shade=0.2, hi=0))
    return "".join(o)


@lru_cache(None)
def wallpaper(x0, y0, x1, y1, step=130, seed=0):
    o = [rect(x0, y0, x1, y1, WALL)]
    for j, y in enumerate(range(int(y0), int(y1) + step, step)):
        for i, x in enumerate(range(int(x0), int(x1) + step, step)):
            xx = x + (step / 2 if j % 2 else 0)
            o.append(g(motif(6000 + (i + j) % 4), xx, y))
        o.append(ink([(x0, y + step / 2), (x1, y + step / 2 + 3)], w=1.4, seed=6100 + j, color="#B5A886",
                     taper=(0.01, 0.01)))
    return "".join(o)


@lru_cache(None)
def floorboards(y_top, y_bot, vx=540):
    o = [rect(X0, y_top, X1, Y1, "#3B2A1E")]
    for k in range(-12, 14):
        xb = vx + k * 170
        xt = vx + k * 60
        o.append(ink([(xt, y_top), (xb, y_bot)], w=3, seed=6200 + k, color="#1E140E", taper=(0.02, 0.02)))
    for k in range(6):
        y = y_top + (y_bot - y_top) * (k / 6) ** 1.6
        o.append(ink([(X0, y), (X1, y + 2)], w=2, seed=6230 + k, color="#2A1D14", taper=(0.02, 0.02)))
    return "".join(o)


@lru_cache(None)
def wainscot(y, h=360):
    o = [rect(X0, y, X1, y + h, "#4A3628")]
    o.append(rect(X0, y - 18, X1, y + 6, "#5A4230"))
    for k in range(-6, 14):
        x = k * 220
        o.append(shape([(x + 20, y + 40), (x + 200, y + 40), (x + 200, y + h - 30), (x + 20, y + h - 30)], "#4A3628",
                       seed=6300 + k, w=3, shade=0.2, hi=0.1, smooth=False))
    return "".join(o)


# --------------------------------------------------------------------------- hallway
@lru_cache(None)
def hallway_static(morning=True, door=True):
    o = [wallpaper(X0, Y0, X1, 1450)]
    o.append(wainscot(1100, 350))
    o.append(floorboards(1450, 2400))
    o.append(g(P.portrait(), 1050, 560, 2))           # the stern man in the oval frame (a clue)
    o.append(g(P.window(moon=not morning), -220, 1000, 0, 0.9))
    if morning:  # hard-edged sunbeam from the side window across wall and floor (two-tone light)
        o.append(f'<path d="M-60,640 L120,640 L760,2400 L380,2400 Z" fill="#F6EAD0" fill-opacity="0.32"/>')
    if door:
        o.append(g(P.door_frame(), 540, 1450))
    return "".join(o)


def hallway(t, morning=True, door=True):
    o = [hallway_static(morning, door)]
    if morning:  # dust motes drifting in the sunbeam
        rng = np.random.default_rng(3)
        for k in range(22):
            u = (rng.uniform() + t * 0.04 * rng.uniform(0.5, 1.5)) % 1
            x = lerp_beam(u) + rng.uniform(-80, 80) + np.sin(t * 1.3 + k) * 12
            y = 700 + u * 1500
            o.append(dot(x, y, rng.uniform(2, 4), "#F6EAD0"))
    return "".join(o)


def lerp_beam(u):
    return 30 + u * 540


# --------------------------------------------------------------------------- bedroom
@lru_cache(None)
def bedroom_static():
    o = [wallpaper(X0, Y0, X1, 1400, 140, 1)]
    o.append(wainscot(1080, 320))
    o.append(floorboards(1400, 2400, 400))
    o.append(g(P.window(moon=True), 820, 900, 0, 1.0))
    # moonlight shaft through the window: hard-edged
    o.append(f'<path d="M650,480 L990,480 L1300,2400 L700,2400 Z" fill="#E6D3A8" fill-opacity="0.18"/>')
    return "".join(o)


def bedroom(t):
    return bedroom_static()


# --------------------------------------------------------------------------- farmhouse at dusk
@lru_cache(None)
def farmhouse():
    o = []
    # crooked two-storey farmhouse, leaning slightly
    body = [(-300, 0), (-290, -520), (300, -540), (310, 0)]
    o.append(shape(body, "#B9AD8E", seed=6500, w=6, shade=0.18, hi=0.06, tex="ticks", tex_n=26, shade_col="#8C8167",
                   smooth=False))
    for k in range(9):  # clapboard siding
        y = -50 - k * 55
        o.append(ink([(-296, y), (304, y - 8)], w=2, seed=6501 + k, color="#8C8167", taper=(0.02, 0.02)))
    o.append(shape([(-350, -500), (0, -820), (350, -530)], "#2A1F18", seed=6510, w=6, shade=0.1, hi=0.06,
                   smooth=False, tex="ticks", tex_n=14))
    # attic window (the clue lives here)
    o.append(shape([(-46, -640), (46, -642), (46, -560), (-46, -558)], "#1C1712", seed=6511, w=4, shade=0, hi=0,
                   smooth=False))
    # windows: one lit (candle amber), others dark
    for k, (x, y, lit) in enumerate(((-180, -400, False), (180, -410, True), (-180, -170, False), (180, -180, False))):
        o.append(shape([(x - 56, y - 70), (x + 56, y - 72), (x + 56, y + 70), (x - 56, y + 72)],
                       OCHRE if lit else "#1C1712", seed=6520 + k, w=4, shade=0.1, hi=0.3 if lit else 0,
                       hi_col="#FFE7A8", smooth=False))
        o.append(ink([(x, y - 70), (x, y + 70)], w=4, seed=6530 + k, color="#2A1F18"))
        o.append(ink([(x - 56, y), (x + 56, y)], w=4, seed=6540 + k, color="#2A1F18"))
    # porch
    o.append(shape([(-330, -230), (330, -240), (340, -200), (-340, -190)], "#2A1F18", seed=6550, w=4, shade=0.1, hi=0.05,
                   smooth=False))
    for k in range(5):
        x = -300 + k * 150
        o.append(ink([(x, -200), (x + 2, 0)], w=8, seed=6551 + k, color="#2A1F18"))
    o.append(shape([(-30, 0), (-30, -140), (40, -142), (40, 0)], "#1C1712", seed=6560, w=4, shade=0, hi=0, smooth=False))
    return "".join(o)


@lru_cache(None)
def dead_tree():
    o = [ink([(0, 0), (10, -300), (-20, -560)], w=46, seed=6600, color="#1A1410", taper=(0.0, 0.9))]
    for k, (a, L) in enumerate(((-2.4, 260), (-0.6, 300), (-2.0, 200), (-1.0, 220), (-2.7, 160))):
        y0 = -260 - k * 60
        o.append(ink([(0, y0), (np.cos(a) * L * 0.5, y0 + np.sin(a) * L * 0.5 - 20), (np.cos(a) * L, y0 + np.sin(a) * L)],
                     w=18 - k * 2, seed=6601 + k, color="#1A1410", taper=(0.0, 0.95)))
    return "".join(o)


@lru_cache(None)
def dusk_static(horizon=1300):
    o = [rect(X0, Y0, X1, horizon, "#283150")]
    # two-tone dusk: hard band of amber near the horizon
    o.append(f'<path d="M{X0},{horizon - 330} L{X1},{horizon - 420} L{X1},{horizon} L{X0},{horizon} Z" fill="#7A5A32"/>')
    o.append(f'<path d="M{X0},{horizon - 150} L{X1},{horizon - 200} L{X1},{horizon} L{X0},{horizon} Z" fill="#A87A3A"/>')
    o.append(shape(ellipse_pts(240, 420, 90, 90, n=16), PAPER, seed=6700, w=4, shade=0.12, hi=0.1))   # moon
    hills = [(X0, horizon - 60), (-200, horizon - 140), (300, horizon - 70), (900, horizon - 160), (X1, horizon - 80),
             (X1, horizon + 10), (X0, horizon + 10)]
    o.append(shape(hills, "#1A2034", seed=6701, w=4, shade=0, hi=0, smooth=True))
    o.append(rect(X0, horizon, X1, Y1, "#2A2418"))
    o.append(f'<path d="M{X0},{horizon + 200} L{X1},{horizon + 120} L{X1},{horizon + 360} L{X0},{horizon + 480} Z" '
             f'fill="#3A3220"/>')
    for k in range(30):
        rng = np.random.default_rng(6710 + k)
        x, y = rng.uniform(X0, X1), horizon + 40 + rng.uniform(0, 1) ** 1.5 * 1400
        o.append(ink([(x, y), (x + 6, y - 22 - (y - horizon) * 0.02)], w=3, seed=6720 + k, color="#4A3F28"))
    o.append(g(farmhouse(), 560, horizon + 80, -1.5, 1.0))
    o.append(g(dead_tree(), 60, horizon + 120, 0, 1.0))
    return "".join(o)


def dusk(t, horizon=1300, attic_figure=False):
    o = [dusk_static(horizon)]
    for k in range(4):  # crows circling
        a = t * 0.6 + k * 1.6
        x = 560 + np.cos(a) * (320 + k * 40)
        y = horizon - 900 + np.sin(a) * 90 + k * 30
        o.append(g(P.crow(t, k), x, y, 0, 0.8 if np.cos(a + np.pi / 2) > 0 else -0.8, 0.8))
    if attic_figure:  # two frames of a pale face in the attic window
        o.append(shape(ellipse_pts(560 - 6, horizon + 80 - 612, 18, 22, n=10), "#CFC2A0", seed=6800, w=2.5, shade=0.2,
                       hi=0))
        o.append(dot(560 - 12, horizon + 80 - 616, 3, INK) + dot(560 + 2, horizon + 80 - 616, 3, INK))
    return "".join(o)


# --------------------------------------------------------------------------- desk + diary
@lru_cache(None)
def desk_static():
    o = [rect(X0, Y0, X1, Y1, "#2E2018")]
    for k in range(14):
        y = -400 + k * 240
        o.append(ink([(X0, y), (X1, y + 30)], w=3, seed=6900 + k, color="#24180F", taper=(0.02, 0.02)))
    return "".join(o)


# --------------------------------------------------------------------------- void
def void(col="#0D0907"):
    return rect(X0, Y0, X1, Y1, col)
