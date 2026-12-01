"""Sets. Each is drawn larger than the frame so the camera can drift and push.
Every set has two-tone hard-edged light (lit plane + cast-shadow plane) and
something that always moves in the background."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1, texture
from palette import INK, PAPER, OCHRE, BRICK, TEAL, UMBER, tone
from props import gum_tree, bush, wheat_clump, fence, text_path, australia, chalkboard, smoke_puff

X0, X1, Y0, Y1 = -900, 1980, -900, 2900   # set extents (world px)
SKY_HI = "#F8EBCB"


def rect(x0, y0, x1, y1, col):
    return f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="{col}"/>'


@lru_cache(None)
def sky(horizon, seed=0):
    o = [rect(X0, Y0, X1, horizon + 40, PAPER)]
    # hard-edged light band in the sky (two-tone)
    o.append(f'<path d="M{X0},{Y0} L{X1},{Y0} L{X1},{horizon - 520} L{X0},{horizon - 380} Z" fill="{SKY_HI}"/>')
    # sun
    o.append(shape(ellipse_pts(820, horizon - 760, 110, 110, n=16), OCHRE, seed=3000, w=5, shade=0.1, hi=0.18,
                   hi_col="#F6CF7A"))
    for k in range(12):
        a = k * np.pi / 6
        o.append(ink([(820 + np.cos(a) * 140, horizon - 760 + np.sin(a) * 140),
                      (820 + np.cos(a) * 190, horizon - 760 + np.sin(a) * 190)], w=5, seed=3001 + k, color=tone(OCHRE)[1]))
    return "".join(o)


@lru_cache(None)
def cloud(seed):
    pts = []
    rng = np.random.default_rng(seed)
    for k in range(12):
        a = np.pi * 2 * k / 12
        r = 1 + 0.25 * rng.uniform(-1, 1)
        pts.append((np.cos(a) * 170 * r, np.sin(a) * 60 * r - (20 if np.sin(a) < 0 else 0)))
    return shape(pts, "#FBF1D8", seed=seed, w=4.5, shade=0.18, hi=0, shade_col="#E2CDA0")


def clouds(t, horizon, speed=12):
    o = []
    for k, (x, y, s) in enumerate(((-200, -620, 1.0), (500, -820, 0.8), (1300, -560, 1.2), (2000, -900, 0.7))):
        xx = ((x + t * speed * (1 + k * 0.3) + 900) % 2880) - 900
        o.append(g(cloud(3100 + k), xx, horizon + y, 0, s))
    return "".join(o)


@lru_cache(None)
def hills(horizon, seed=0):
    rng = np.random.default_rng(seed)
    xs = np.linspace(X0, X1, 18)
    top = [(x, horizon - 90 - 70 * np.sin(i * 0.8 + seed) - rng.uniform(0, 50)) for i, x in enumerate(xs)]
    pts = top + [(X1, horizon + 10), (X0, horizon + 10)]
    return shape(pts, TEAL, seed=3200 + seed, w=5, shade=0.05, hi=0.03, tex="dots", tex_n=40, shade_col=tone(TEAL)[1])


@lru_cache(None)
def plain(horizon, seed=0, road=True):
    o = [rect(X0, horizon, X1, Y1, OCHRE)]
    # cast-shadow plane: hard edged diagonal band (two-tone light)
    o.append(f'<path d="M{X0},{horizon + 300} L{X1},{horizon + 120} L{X1},{horizon + 420} L{X0},{horizon + 700} Z" '
             f'fill="{tone(OCHRE)[1]}"/>')
    o.append(f'<path d="M{X0},{horizon} L{X1},{horizon} L{X1},{horizon + 40} L{X0},{horizon + 70} Z" '
             f'fill="{tone(OCHRE)[2]}"/>')
    if road:
        o.append(shape([(380, horizon), (470, horizon), (1100, Y1), (-300, Y1)], BRICK, seed=3300, w=5, shade=0.04,
                       hi=0.02, smooth=False, tex="dots", tex_n=60))
    # ground ticks + dots texture
    rng = np.random.default_rng(seed + 9)
    for k in range(70):
        x = rng.uniform(X0, X1)
        y = horizon + 30 + (rng.uniform(0, 1) ** 1.6) * (Y1 - horizon)
        ln = 8 + (y - horizon) * 0.012
        o.append(ink([(x, y), (x + ln, y - ln * 0.6)], w=2 + (y - horizon) * 0.002, seed=3310 + k,
                     color=tone(OCHRE)[1] if k % 3 else UMBER))
    return "".join(o)


def outback(t, horizon=980, trees=True, road=True, seed=0, wind=1.0):
    o = [sky(horizon), clouds(t, horizon), hills(horizon, seed), plain(horizon, seed, road)]
    if trees:
        for k, (x, s) in enumerate(((-260, 0.9), (1240, 1.1), (170, 0.55), (920, 0.6))):
            sway = np.sin(t * 1.4 + k) * 1.2 * wind
            o.append(g(gum_tree(700, k), x, horizon + 20 + (0 if s < 0.8 else 60), sway, s))
    for k, (x, y, s) in enumerate(((60, 140, 0.7), (980, 110, 0.6), (-200, 300, 1.0), (1240, 360, 1.1))):
        o.append(g(bush(300, 190, k), x, horizon + y, np.sin(t * 2 + k) * 2 * wind, s, s * (1 + 0.02 * np.sin(t * 3 + k))))
    # drifting dust motes / tumbling seed (background always moving)
    rng = np.random.default_rng(seed + 3)
    for k in range(14):
        x = (rng.uniform(X0, X1) + t * rng.uniform(30, 80)) % 2880 - 900
        y = horizon - 80 + rng.uniform(0, 900) + np.sin(t * 2 + k) * 20
        o.append(dot(x, y, rng.uniform(2, 4.5), tone(OCHRE)[2]))
    return "".join(o)


@lru_cache(None)
def farmhouse():
    o = [shape([(-200, 0), (-200, -220), (200, -220), (200, 0)], PAPER, seed=3400, w=5, shade=0.12, hi=0.06,
               smooth=False, tex="ticks", tex_n=12),
         shape([(-240, -210), (0, -380), (240, -210)], BRICK, seed=3401, w=5.5, shade=0.18, hi=0.08, smooth=False,
               tex="ticks", tex_n=10),
         shape([(-140, -160), (-60, -160), (-60, -80), (-140, -80)], TEAL, seed=3402, w=4, shade=0.2, hi=0.1, smooth=False),
         shape([(40, -150), (110, -150), (110, 0), (40, 0)], UMBER, seed=3403, w=4, shade=0.2, hi=0.1, smooth=False),
         shape([(200, 0), (200, -220), (240, -210), (250, 0)], tone(PAPER)[1], seed=3404, w=4, shade=0, hi=0, smooth=False)]
    return "".join(o)


@lru_cache(None)
def windmill_tower():
    o = [ink([(-60, 0), (-12, -420)], w=8, seed=3410), ink([(60, 0), (12, -420)], w=8, seed=3411)]
    for k in range(5):
        y = -k * 80
        o.append(ink([(-60 + k * 9.6, y), (60 - k * 9.6 - 9.6, y - 80)], w=4, seed=3412 + k))
    return "".join(o)


@lru_cache(None)
def windmill_wheel():
    o = []
    for k in range(10):
        a = k * np.pi / 5
        c, s = np.cos(a), np.sin(a)
        p = [(c * 20 - s * 6, s * 20 + c * 6), (c * 110 - s * 16, s * 110 + c * 16), (c * 110 + s * 16, s * 110 - c * 16),
             (c * 20 + s * 6, s * 20 - c * 6)]
        o.append(shape(p, PAPER, seed=3420 + k, w=3.5, shade=0.15, hi=0, smooth=False))
    o.append(shape(ellipse_pts(0, 0, 18, 18, n=8), BRICK, seed=3431, w=3.5, shade=0.2, hi=0.2))
    return "".join(o)


def wheatfield(t, horizon=1000, eaten=0.0, seed=0, house=True):
    o = [sky(horizon), clouds(t, horizon, 16), hills(horizon, 2), plain(horizon, 2, road=False)]
    if house:
        o.append(g(farmhouse(), 1180, horizon + 40, 0, 0.8))
        o.append(g(windmill_tower(), -160, horizon + 50, 0, 0.9))
        o.append(g(windmill_wheel(), -160, horizon + 50 - 380, t * 160, 0.9))
        o.append(g(fence(1400, 1), -400, horizon + 140, 0, 0.8))
    # wheat rows: perspective rows of clumps, swaying
    rng = np.random.default_rng(seed + 50)
    for row in range(5):
        y = horizon + 180 + row * 170
        s = 0.55 + row * 0.22
        nx = 9 - row
        for k in range(nx + 3):
            x = -300 + k * (1700 / nx) + (row % 2) * 70 + rng.uniform(-30, 30)
            if eaten and rng.uniform() < eaten:
                o.append(g(ink([(-40, 0), (40, -2)], w=5, seed=3500 + row * 20 + k, color=tone(OCHRE)[1]), x, y, 0, s))
                continue
            sway = np.sin(t * 2.2 + x * 0.01 + row) * 6
            o.append(g(wheat_clump(k % 5, 7, 210), x, y, sway, s))
    return o and "".join(o)


@lru_cache(None)
def tent_static():
    o = [rect(X0, Y0, X1, Y1, tone(OCHRE)[2])]
    # sun-lit patch through the tent flap: hard-edged two-tone
    o.append(f'<path d="M{X0},{Y0} L{X1},{Y0} L{X1},{Y1} L{X0},{Y1} Z" fill="#E8C784"/>')
    o.append(f'<path d="M-200,{Y0} L700,{Y0} L1500,{Y1} L300,{Y1} Z" fill="{tone(OCHRE)[2]}"/>')
    # canvas seams (ticks)
    for k in range(9):
        x = -600 + k * 330
        o.append(ink([(x, Y0), (x + 160, 1400)], w=4, seed=3600 + k, color=tone(OCHRE)[1]))
    # floor
    o.append(rect(X0, 1400, X1, Y1, UMBER))
    o.append(f'<path d="M300,1400 L900,1400 L1700,{Y1} L500,{Y1} Z" fill="{tone(UMBER)[2]}"/>')
    # pinned map
    o.append(shape([(-300, 420), (300, 410), (310, 900), (-290, 910)], PAPER, seed=3610, w=5, shade=0.08, hi=0.04,
                   smooth=False, hi_col="#FFF8E6"))
    o.append(g(australia(220), 0, 660))
    o.append(dot(-150, 610, 14, BRICK))
    return "".join(o)


def tent(t):
    o = [tent_static()]
    # swinging lantern
    a = np.sin(t * 2.4) * 10
    lant = ink([(0, 0), (0, 160)], w=3, seed=3620) + \
        shape([(-34, 160), (34, 160), (40, 250), (-40, 250)], OCHRE, seed=3621, w=4, shade=0.2, hi=0.3,
              hi_col="#FFF0B0", smooth=False)
    o.append(g(lant, 860, 200, a))
    return "".join(o)


@lru_cache(None)
def map_static():
    o = [rect(X0, Y0, X1, Y1, PAPER)]
    o.append(f'<path d="M{X0},{Y0} L{X1},{Y0} L{X1},300 L{X0},900 Z" fill="#F6E8C6"/>')
    rng = np.random.default_rng(4)
    for k in range(40):  # sea ticks
        x, y = rng.uniform(-300, 1400), rng.uniform(100, 1800)
        o.append(ink([(x, y), (x + 16, y - 4), (x + 32, y)], w=2.4, seed=3700 + k, color=tone(PAPER)[1]))
    o.append(g(australia(470), 540, 960))
    o.append(ink([(-40, 280), (1120, 270)], w=5, seed=3790))
    o.append(ink([(-40, 1660), (1120, 1670)], w=5, seed=3791))
    return "".join(o)


def map_set(t):
    return map_static() + g(compass(), 900, 1460, t * 20, 0.8)


@lru_cache(None)
def compass():
    o = [shape(ellipse_pts(0, 0, 90, 90, n=14), PAPER, seed=3800, w=4, shade=0.15, hi=0)]
    for k in range(4):
        a = k * np.pi / 2
        c, s = np.cos(a), np.sin(a)
        o.append(shape([(c * 110, s * 110), (-s * 20, c * 20), (s * 20, -c * 20)], BRICK if k == 0 else UMBER,
                       seed=3801 + k, w=3, shade=0.3, hi=0, smooth=False))
    return "".join(o)


def burst(t, col=BRICK, col2=None, cx=540, cy=900):
    col2 = col2 or tone(col)[1]
    o = [rect(X0, Y0, X1, Y1, col)]
    n = 16
    for k in range(n):
        a0 = k * 2 * np.pi / n + t * 0.4
        a1 = a0 + np.pi / n
        R = 3000
        o.append(f'<path d="M{cx},{cy} L{f1(cx + np.cos(a0) * R)},{f1(cy + np.sin(a0) * R)} '
                 f'L{f1(cx + np.cos(a1) * R)},{f1(cy + np.sin(a1) * R)} Z" fill="{col2}"/>')
    return "".join(o)


@lru_cache(None)
def classroom_static():
    o = [rect(X0, Y0, X1, Y1, tone(PAPER)[1])]
    o.append(f'<path d="M{X0},{Y0} L600,{Y0} L1400,{Y1} L{X0},{Y1} Z" fill="{PAPER}"/>')
    o.append(rect(X0, 1500, X1, Y1, UMBER))
    o.append(g(chalkboard(), 540, 820, 0, 1.15))
    return "".join(o)


def space(t, seed=0):
    o = [rect(X0, Y0, X1, Y1, "#24443F")]
    rng = np.random.default_rng(seed)
    for k in range(60):
        x, y = rng.uniform(X0, X1), rng.uniform(Y0, Y1)
        r = rng.uniform(2, 5) * (0.6 + 0.4 * np.sin(t * 4 + k))
        o.append(dot(x, y, max(0.5, r), PAPER))
    return "".join(o)


@lru_cache(None)
def stage_static():
    o = [rect(X0, Y0, X1, Y1, tone(BRICK)[1])]
    # spotlight cone: hard-edged two-tone
    o.append(f'<path d="M440,{Y0} L640,{Y0} L1100,1500 L-20,1500 Z" fill="{BRICK}"/>')
    o.append(rect(X0, 1500, X1, Y1, UMBER))
    o.append(shape(ellipse_pts(540, 1520, 560, 70, n=16), tone(UMBER)[2], seed=3900, w=0, outline=False, shade=0, hi=0))
    # curtains
    for sx in (-1, 1):
        x = 540 + sx * 640
        pts = [(x - 260, Y0), (x + 260, Y0), (x + 200 * -sx + 60, 1500), (x - 60 + 200 * -sx * 0.2, 1500)]
        o.append(shape(pts, BRICK, seed=3910 + sx, w=6, shade=0.2, hi=0.08, smooth=False, tex="ticks", tex_n=10))
    return "".join(o)


def stage(t):
    o = [stage_static()]
    # bunting swaying
    for k in range(9):
        x = -60 + k * 150
        y = 140 + 30 * np.sin(k * 0.7) + np.sin(t * 3 + k) * 6
        col = (OCHRE, TEAL, PAPER)[k % 3]
        o.append(shape([(x - 50, y), (x + 50, y), (x, y + 90 + np.sin(t * 4 + k) * 6)], col, seed=3920 + k, w=3.5,
                       shade=0.2, hi=0, smooth=False))
    o.append(ink([(-120, 140), (1300, 150)], w=4, seed=3930))
    return "".join(o)
