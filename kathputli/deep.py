"""KATHPUTLI - deep sets (ENGINE). Builds a set as depth planes so the 2D world reads as 3D.

A set is a list of planes, each wrapped in plane(svg, f, blur, haze):
    f     parallax factor: 0 = sky (doesn't move), 1 = the action plane, >1 = foreground (moves faster)
    blur  depth-of-field blur in px at 1080x1920
    haze  0..1 atmospheric haze toward the sky colour (far things go pale and cool)
render splits them back out (split_planes) and gives each its own camera transform, blur and haze.

Pieces: sky(kind), far_hills(kind), village_row(...), houses (flat mud, thatched round jhonpa, two-storey
haveli), khejri trees, charpai, haystack, goats, pots, washing lines, cooking smoke, foreground framing.
kind is "dawn" or "night".
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, tone
import detail as D

X0, X1 = -1400, 2480
SAND, SAND_SH, SAND_HI = "#BCA77E", "#8C7F60", "#E6D3A8"
MUD, MUD_SH = "#B89A70", "#8C7458"
WOODD, WOODD_DK, WOODD_HI = "#4A3426", "#2D1F16", "#6B5040"
THATCH, THATCH_SH = "#A88A52", "#76603A"
LIME = "#E9DFC6"


def plane(svg, f=1.0, blur=0.0, haze=0.0, anim=False):
    """anim=True for a background plane that changes every frame (smoke, flicker): it is redrawn per frame
    instead of being cached once per shot"""
    return f'<!--P {f:.3f} {blur:.2f} {haze:.3f} {int(anim)}-->{svg}<!--/P-->'


def split_planes(svg):
    """-> list of (f, blur, haze, svg) in paint order; anything outside markers is the action plane"""
    out, i = [], 0
    rest = []
    while True:
        a = svg.find("<!--P ", i)
        if a < 0:
            rest.append(svg[i:])
            break
        rest.append(svg[i:a])
        e = svg.find("-->", a)
        vals = [float(v) for v in svg[a + 6:e].split()]
        f, b, h = vals[:3]
        an = len(vals) > 3 and vals[3] > 0
        z = svg.find("<!--/P-->", e)
        out.append((f, b, h, svg[e + 3:z]) if not an else (f, b, h, svg[e + 3:z], True))
        i = z + 9
    tail = "".join(rest).strip()
    if tail:
        out.append((1.0, 0.0, 0.0, tail))
    return out


def _grad(gid, stops, x1=0, y1=0, x2=0, y2=1, radial=False):
    st = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    if radial:
        return f'<defs><radialGradient id="{gid}" cx="0.5" cy="0.5" r="0.5">{st}</radialGradient></defs>'
    return f'<defs><linearGradient id="{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{st}</linearGradient></defs>'


def soft_blob(x, y, rx, ry, col, a, gid):
    return (_grad(gid, [(0, col, a), (0.55, col, a * 0.55), (1, col, 0)], radial=True) +
            f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(rx)}" ry="{f1(ry)}" fill="url(#{gid})"/>')


# ------------------------------------------------------------------ sky
SKY = {
    "dawn": dict(stops=[(0, "#27304F", 1), (0.38, "#5B5878", 1), (0.62, "#B9776A", 1), (0.82, "#E3A35E", 1),
                        (1, "#F3D29A", 1)], sun=(1500, 1020), cloud="#C98C78", cloud_hi="#F2C48C", haze="#E8B987"),
    "night": dict(stops=[(0, "#0B1022", 1), (0.5, "#16203B", 1), (0.85, "#24345A", 1), (1, "#3B4C72", 1)],
                  moon=(1320, 210), cloud="#2A3656", cloud_hi="#6C7DA6", haze="#2E3D63"),
}


@lru_cache(None)
def sky(kind="dawn", horizon=1150, light=None):
    k = dict(SKY[kind])
    if light:
        k["sun" if kind == "dawn" else "moon"] = light
    o = [_grad("sky" + kind, k["stops"]),
         f'<rect x="{X0}" y="-1400" width="{X1 - X0}" height="{horizon + 1500}" fill="url(#sky{kind})"/>']
    rng = np.random.default_rng(11 if kind == "dawn" else 12)
    if kind == "night":
        for i in range(260):
            x, y = rng.uniform(X0, X1), rng.uniform(-1300, horizon - 250)
            r = rng.choice([0.9, 1.2, 1.6, 2.4], p=[0.5, 0.3, 0.15, 0.05])
            o.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{r}" fill="#F3EBD8" fill-opacity="{rng.uniform(0.35, 1):.2f}"/>')
        mx, my = k["moon"]
        o.append(soft_blob(mx, my, 420, 420, "#9FB2DA", 0.35, "moonhalo"))
        o.append(f'<circle cx="{mx}" cy="{my}" r="78" fill="#F4ECD6"/>')
        for (dx, dy, r) in ((-22, -14, 13), (18, 22, 9), (26, -26, 6), (-8, 30, 7)):
            o.append(f'<circle cx="{mx + dx}" cy="{my + dy}" r="{r}" fill="#D9CFB6"/>')
    else:
        sx, sy = k["sun"]
        o.append(soft_blob(sx, sy, 900, 520, "#FFE2A8", 0.75, "sunglow"))
        o.append(soft_blob(sx, sy, 260, 200, "#FFF4D6", 0.9, "sundisc"))
    # long layered clouds: dark body, lit rim toward the light
    for i in range(9):
        x = rng.uniform(X0, X1)
        y = rng.uniform(-200, horizon - 380) if kind == "dawn" else rng.uniform(-300, horizon - 500)
        w = rng.uniform(380, 900)
        pts = []
        n = 9
        for j in range(n):
            px = x - w / 2 + w * j / (n - 1)
            pts.append((px, y - rng.uniform(18, 60) * np.sin(np.pi * j / (n - 1))))
        pts += [(x + w / 2 - 40, y + 22), (x - w / 2 + 40, y + 24)]
        a = rng.uniform(0.55, 0.85)
        o.append(shape(pts, k["cloud"], seed=3000 + i, w=0, outline=False, shade=0, hi=0)
                 .replace(f'fill="{k["cloud"]}"', f'fill="{k["cloud"]}" fill-opacity="{a:.2f}"', 1))
        o.append(ink([(p[0], p[1] + 3) for p in pts[:n]], w=5, seed=3100 + i, color=k["cloud_hi"], taper=(0.4, 0.4))
                 .replace("<path", f'<path fill-opacity="{0.8 * a:.2f}"', 1))
    if kind == "dawn":   # flock of birds
        for i in range(9):
            x, y = 300 + rng.uniform(-260, 260), 380 + rng.uniform(-90, 90)
            s = rng.uniform(0.5, 0.9)
            o.append(ink([(x - 16 * s, y - 5 * s), (x, y + 3 * s), (x + 16 * s, y - 5 * s)], w=3 * s, seed=3200 + i,
                         color="#3A3448"))
    return "".join(o)


# ------------------------------------------------------------------ far: hills, hill fort, temple
@lru_cache(None)
def far_hills(kind="dawn", horizon=1150):
    c1, c2, cl = (("#8E7484", "#A98A8A", "#C29C8E") if kind == "dawn" else ("#1A2440", "#222E4E", "#2C3A60"))
    o = []
    # far ridge
    pts = [(X0, horizon)] + [(x, horizon - 160 - 120 * np.sin(x / 420 + 1.2) - 60 * np.sin(x / 170))
                             for x in np.linspace(X0, X1, 40)] + [(X1, horizon)]
    o.append(shape(pts, c1, seed=3300, w=0, outline=False, shade=0, hi=0))
    # hill with the fort
    hill = [(-500, horizon + 20), (-200, horizon - 260), (60, horizon - 420), (420, horizon - 450), (700, horizon - 320),
            (980, horizon + 20)]
    o.append(shape(hill, c2, seed=3301, w=3, shade=0, hi=0, line_color=c1))
    fx, fy = 300, horizon - 440
    wall = []
    for i in range(7):   # crenellated wall with round bastions
        bx = fx - 330 + i * 110
        o.append(shape([(bx - 36, fy + 30), (bx + 36, fy + 30), (bx + 32, fy - 90), (bx - 32, fy - 90)], cl, seed=3310 + i,
                       w=2.4, shade=0.18, hi=0, line_color=c1, smooth=False))
        for c in range(3):
            o.append(D.rect(bx - 30 + c * 24, fy - 104, bx - 18 + c * 24, fy - 88, cl))
    o.append(D.rect(fx - 330, fy - 60, fx + 330, fy + 30, cl))
    # palace block + chhatris (domed pavilions)
    o.append(shape([(fx - 140, fy - 60), (fx + 160, fy - 60), (fx + 160, fy - 230), (fx - 140, fy - 230)], cl, seed=3330,
                   w=2.4, shade=0.15, hi=0, line_color=c1, smooth=False))
    for i in range(5):
        wx = fx - 110 + i * 62
        lit = kind == "night" and i in (1, 3)
        o.append(D.rect(wx, fy - 190, wx + 22, fy - 150, "#E9A54A" if lit else c1))
    for cx in (fx - 100, fx + 30, fx + 130):
        o.append(shape(ellipse_pts(cx, fy - 256, 34, 30, n=12), cl, seed=3340 + cx, w=2.2, shade=0.2, hi=0, line_color=c1))
        o.append(ink([(cx, fy - 286), (cx, fy - 310)], w=2.5, seed=3350 + cx, color=c1))
    # temple shikhara on the plain, right
    tx, ty = 1500, horizon - 10
    o.append(shape([(tx - 70, ty), (tx + 70, ty), (tx + 46, ty - 160), (tx, ty - 230), (tx - 46, ty - 160)], cl,
                   seed=3360, w=2.4, shade=0.2, hi=0, line_color=c1))
    o.append(ink([(tx, ty - 230), (tx + 4, ty - 280)], w=2.5, seed=3361, color=c1))
    o.append(shape([(tx + 4, ty - 280), (tx + 40, ty - 270), (tx + 4, ty - 258)], BRICK, seed=3362, w=0, outline=False,
                   shade=0, hi=0))
    return "".join(o)


# ------------------------------------------------------------------ houses & life
def _lit(kind):
    return "#F0B458" if kind == "night" else WOODD_DK


def flat_house(w, h, seed, kind, door=True, win=True, steps=False):
    rng = np.random.default_rng(seed)
    o = [shape([(-w / 2, 0), (w / 2, 0), (w / 2 - 6, -h), (-w / 2 + 4, -h)], MUD, seed=seed, w=4, shade=0.18, hi=0.08,
               tex="dots", tex_n=int(w / 14), smooth=False)]
    o.append(shape([(-w / 2 - 12, -h), (w / 2 + 12, -h), (w / 2 + 8, -h - 26), (-w / 2 - 8, -h - 26)], MUD_SH,
                   seed=seed + 1, w=3.4, shade=0.2, hi=0.2, smooth=False))
    for k in range(int(w / 70)):   # roof beam ends
        x = -w / 2 + 30 + k * 70
        o.append(D.rect(x - 6, -h - 4, x + 6, -h + 12, WOODD))
    o.append(D.rect(-w / 2, -24, w / 2, 0, LIME))           # lime plinth band
    for k in range(int(w / 36)):
        x = -w / 2 + 6 + k * 36
        o.append(ink([(x, -32), (x + 18, -50), (x + 36, -32)], w=2.6, seed=seed + 10 + k, color=LIME))
    if door:
        dx = rng.uniform(-w * 0.25, w * 0.1)
        o.append(shape([(dx - 42, 0), (dx + 42, 0), (dx + 42, -150), (dx, -172), (dx - 42, -150)], WOODD, seed=seed + 2,
                       w=3.5, shade=0.2, hi=0.1, smooth=False, tex="ticks", tex_n=5))
        o.append(shape([(dx - 52, -150), (dx, -184), (dx + 52, -150), (dx + 52, -142), (dx, -174), (dx - 52, -142)],
                       BRICK, seed=seed + 3, w=2, shade=0, hi=0, smooth=False))
    if win:
        wx = w / 2 - 90
        o.append(shape([(wx - 30, -110), (wx + 30, -110), (wx + 30, -170), (wx - 30, -170)], _lit(kind), seed=seed + 4,
                       w=3, shade=0, hi=0, smooth=False))
        o.append(ink([(wx, -110), (wx, -170)], w=2.4, seed=seed + 5, color=WOODD))
        o.append(ink([(wx - 30, -140), (wx + 30, -140)], w=2.4, seed=seed + 6, color=WOODD))
    # handprints / cow-dung cakes drying on the wall
    for k in range(int(rng.integers(0, 4))):
        o.append(dot(rng.uniform(-w / 2 + 30, w / 2 - 30), rng.uniform(-h + 50, -80), 11, MUD_SH))
    o.append(ink([(-w / 2 + 30, -h + 16), (-w / 2 + 48, -h + 60), (-w / 2 + 36, -h + 100)], w=2, seed=seed + 7,
                 color=MUD_SH))
    if steps:
        o.append(shape([(w / 2, 0), (w / 2 + 60, 0), (w / 2 + 60, -h * 0.5), (w / 2, -h * 0.9)], MUD_SH, seed=seed + 8,
                       w=3, shade=0, hi=0, smooth=False))
    return "".join(o)


def jhonpa(r, seed, kind):
    """round mud hut with a conical thatch roof"""
    h = r * 1.1
    o = [shape([(-r, 0), (r, 0), (r * 0.96, -h), (-r * 0.96, -h)], MUD, seed=seed, w=4, shade=0.22, hi=0.08,
               tex="dots", tex_n=12, smooth=False)]
    o.append(D.rect(-r, -22, r, 0, LIME))
    o.append(shape([(-30, 0), (30, 0), (30, -110), (-30, -110)], WOODD_DK if kind == "dawn" else _lit(kind),
                   seed=seed + 1, w=3, shade=0, hi=0, smooth=False))
    roof = [(-r * 1.25, -h + 10), (r * 1.25, -h + 10), (r * 0.1, -h - r * 1.25), (-r * 0.1, -h - r * 1.25)]
    o.append(shape(roof, THATCH, seed=seed + 2, w=4, shade=0.22, hi=0.12, tex="ticks_v", tex_n=24))
    for k in range(9):   # thatch strands at the eave
        x = -r * 1.2 + k * r * 0.3
        o.append(ink([(x, -h + 4), (x + 4, -h + 26)], w=2.4, seed=seed + 20 + k, color=THATCH_SH))
    o.append(ink([(0, -h - r * 1.25), (6, -h - r * 1.25 - 40)], w=3, seed=seed + 3, color=WOODD))
    return "".join(o)


def haveli(w, h, seed, kind):
    """two-storey house with a carved jharokha balcony"""
    o = [flat_house(w, h, seed, kind, door=True, win=False)]
    o.append(shape([(-w / 2 + 20, -h), (w / 2 - 20, -h), (w / 2 - 24, -h * 1.7), (-w / 2 + 24, -h * 1.7)], MUD,
                   seed=seed + 40, w=4, shade=0.18, hi=0.08, smooth=False, tex="dots", tex_n=10))
    o.append(shape([(-w / 2 + 10, -h * 1.7), (w / 2 - 10, -h * 1.7), (w / 2 - 14, -h * 1.7 - 26),
                    (-w / 2 + 14, -h * 1.7 - 26)], MUD_SH, seed=seed + 41, w=3, shade=0.2, hi=0.2, smooth=False))
    jx, jy = 0, -h * 1.32
    o.append(shape([(jx - 80, jy + 40), (jx + 80, jy + 40), (jx + 70, jy - 70), (jx, jy - 104), (jx - 70, jy - 70)],
                   "#7C5A3A", seed=seed + 42, w=3.5, shade=0.2, hi=0.12, smooth=False))
    for k in range(3):
        x = jx - 46 + k * 46
        o.append(shape([(x - 14, jy + 20), (x + 14, jy + 20), (x + 14, jy - 46), (x, jy - 60), (x - 14, jy - 46)],
                       _lit(kind), seed=seed + 43 + k, w=2.2, shade=0, hi=0, smooth=False))
    o.append(shape(ellipse_pts(jx, jy - 104, 40, 18, n=10), "#7C5A3A", seed=seed + 47, w=2.4, shade=0.2, hi=0))
    for k in range(4):   # brackets
        o.append(ink([(jx - 70 + k * 46, jy + 40), (jx - 62 + k * 46, jy + 66)], w=4, seed=seed + 50 + k, color=WOODD))
    return "".join(o)


def khejri(s, seed, kind):
    """khejri tree: twisted trunk, layered flat canopy"""
    rng = np.random.default_rng(seed)
    leaf = "#5E6B3E" if kind == "dawn" else "#1E2A33"
    leaf_hi = "#8A9554" if kind == "dawn" else "#34465A"
    o = [ink([(0, 0), (8, -120), (-14, -240), (6, -330)], w=34, seed=seed, color=WOODD, taper=(0.0, 0.6))]
    o.append(ink([(-6, -200), (-90, -280), (-150, -310)], w=16, seed=seed + 1, color=WOODD, taper=(0.0, 0.8)))
    o.append(ink([(6, -260), (100, -330), (170, -350)], w=14, seed=seed + 2, color=WOODD, taper=(0.0, 0.8)))
    for k in range(7):
        x = rng.uniform(-200, 200)
        y = -330 - rng.uniform(0, 140)
        o.append(shape(ellipse_pts(x, y, rng.uniform(80, 140), rng.uniform(34, 56), n=14, lump=0.25, seed=seed + k),
                       leaf, seed=seed + 10 + k, w=3, shade=0.3, hi=0.18, hi_col=leaf_hi, tex="dots", tex_n=8))
    return g("".join(o), 0, 0, 0, s)


def charpai(seed):
    o = [shape([(-120, -50), (120, -50), (130, -36), (-130, -36)], WOODD, seed=seed, w=3, shade=0, hi=0, smooth=False)]
    for k in range(12):
        x = -110 + k * 20
        o.append(ink([(x, -48), (x + 10, -38)], w=1.6, seed=seed + k, color=SAND_HI))
    for x in (-118, 118):
        o.append(D.rect(x - 6, -40, x + 6, 0, WOODD))
    return "".join(o)


def haystack(seed):
    return (shape([(-90, 0), (90, 0), (60, -110), (0, -150), (-60, -110)], THATCH, seed=seed, w=3.5, shade=0.25, hi=0.15,
                  tex="ticks_v", tex_n=18) + ink([(-70, -60), (70, -66)], w=3, seed=seed + 1, color=THATCH_SH))


def goat(seed, col=PAPER):
    o = [shape(ellipse_pts(0, -60, 54, 30, n=12, seed=seed), col, seed=seed, w=3, shade=0.25, hi=0.1)]
    o.append(shape(ellipse_pts(56, -86, 18, 14, n=8, rot=0.4), col, seed=seed + 1, w=3, shade=0.2, hi=0))
    o.append(ink([(64, -98), (54, -118)], w=3, seed=seed + 2, color=WOODD))
    for x in (-34, -18, 22, 38):
        o.append(ink([(x, -36), (x, 0)], w=5, seed=seed + 3 + x, color=WOODD_DK))
    o.append(ink([(-54, -66), (-68, -78)], w=4, seed=seed + 9, color=col))
    return "".join(o)


def pots(seed, n=3):
    o = []
    for k in range(n):
        x = k * 46 - (n - 1) * 23
        c = [BRICK, OCHRE, "#8A5A30"][k % 3]
        o.append(shape(ellipse_pts(x, -30, 24, 28, n=12), c, seed=seed + k, w=2.6, shade=0.25, hi=0.25))
        o.append(D.rect(x - 10, -64, x + 10, -54, tone(c)[1]))
    return "".join(o)


def washing_line(x0, x1, y, seed):
    o = [ink([(x0, y), ((x0 + x1) / 2, y + 30), (x1, y)], w=2, seed=seed, color=WOODD_DK)]
    rng = np.random.default_rng(seed)
    for k in range(4):
        u = 0.15 + k * 0.22
        x = x0 + (x1 - x0) * u
        yy = y + 30 * np.sin(np.pi * u)
        c = [BRICK, OCHRE, TEAL, "#B4483A"][k]
        o.append(shape([(x - 30, yy), (x + 30, yy), (x + 26, yy + rng.uniform(60, 110)), (x - 26, yy + 90)], c,
                       seed=seed + 1 + k, w=2.4, shade=0.2, hi=0.1, smooth=False))
    return "".join(o)


def smoke(t, x, y, s=1.0, seed=0, col="#D8C9B0", a=0.35):
    """cooking-fire smoke: a drifting column of soft puffs"""
    o = []
    for k in range(9):
        p = ((t * 0.12 + k / 9) % 1.0)
        px = x + (np.sin(p * 4 + seed) * 30 + p * 160) * s
        py = y - p * 520 * s
        r = (30 + p * 110) * s
        o.append(soft_blob(px, py, r * 1.3, r, col, a * (1 - p) ** 1.2, f"smk{seed}_{k}"))
    return "".join(o)


@lru_cache(None)
def village_row(kind, seed, y, s, x0=X0, x1=X1, density=1.0, props=True):
    """a row of village buildings standing on the line y, at scale s"""
    rng = np.random.default_rng(seed)
    o = []
    x = x0 + rng.uniform(0, 120)
    i = 0
    while x < x1:
        r = rng.uniform()
        if r < 0.45:
            w = rng.uniform(320, 460)
            o.append(g(flat_house(w, rng.uniform(220, 300), seed * 100 + i, kind, steps=rng.uniform() < 0.3), x, y, 0, s))
        elif r < 0.75:
            w = rng.uniform(220, 280)
            o.append(g(jhonpa(w / 2, seed * 100 + i, kind), x, y, 0, s))
        elif r < 0.88:
            w = rng.uniform(360, 420)
            o.append(g(haveli(w, rng.uniform(230, 270), seed * 100 + i, kind), x, y, 0, s))
        else:
            w = 260
            o.append(g(khejri(1.0, seed * 100 + i, kind), x, y, 0, s))
        if props and rng.uniform() < 0.55:
            px = x + (w / 2 + rng.uniform(20, 80)) * s
            pick = rng.integers(0, 5)
            item = [charpai(seed * 7 + i), haystack(seed * 7 + i), goat(seed * 7 + i, [PAPER, WOODD_HI, "#A88A6A"][i % 3]),
                    pots(seed * 7 + i), khejri(0.7, seed * 9 + i, kind)][pick]
            o.append(g(item, px, y + 6 * s, 0, s))
        x += (w + rng.uniform(40, 160) / density) * s
        i += 1
    return "".join(o)


def ground(kind, horizon, y1=3200):
    c = (("#C9A878", "#B59265", "#9C7D58") if kind == "dawn" else ("#25304D", "#1E2742", "#171E33"))
    o = [_grad("gnd" + kind, [(0, c[0], 1), (0.4, c[1], 1), (1, c[2], 1)]),
         f'<rect x="{X0}" y="{horizon - 10}" width="{X1 - X0}" height="{y1 - horizon + 10}" fill="url(#gnd{kind})"/>']
    rng = np.random.default_rng(91)
    for k in range(90):   # ruts, pebbles, tufts
        x = rng.uniform(X0, X1)
        y = rng.uniform(horizon + 40, y1)
        L = 20 + (y - horizon) * 0.06
        col = "#8C7458" if kind == "dawn" else "#141A2C"
        o.append(ink([(x, y), (x + L * 0.5, y - 4), (x + L, y)], w=1.5 + (y - horizon) / 900, seed=3400 + k, color=col))
    return "".join(o)


def scrub(seed, s=1.0, kind="dawn"):
    """dry desert grass tuft"""
    rng = np.random.default_rng(seed)
    col = "#7A6A3A" if kind == "dawn" else "#1A2236"
    o = []
    for k in range(int(rng.integers(7, 13))):
        a = rng.uniform(-1.1, 1.1)
        L = rng.uniform(40, 110)
        o.append(ink([(0, 0), (np.sin(a) * L * 0.5, -L * 0.6), (np.sin(a) * L, -L)], w=4, seed=seed + k, color=col,
                     taper=(0.0, 0.9)))
    return g("".join(o), 0, 0, 0, s)


def stones(seed, n=5, kind="dawn"):
    rng = np.random.default_rng(seed)
    col = "#7E6C52" if kind == "dawn" else "#2A3352"
    return "".join(shape(ellipse_pts(rng.uniform(-80, 80), -rng.uniform(4, 14), rng.uniform(10, 26), rng.uniform(7, 14),
                                     n=8, lump=0.2, seed=seed + k), col, seed=seed + k, w=2.2, shade=0.3, hi=0.2)
                   for k in range(n))


def lane(kind, y0, y1, xa0, xa1, xb0, xb1, seed=0):
    """a trodden path, wider toward the camera"""
    col = "#D2B588" if kind == "dawn" else "#2C3858"
    pts = [(xa0, y0), (xa1, y0), (xb1, y1), (xb0, y1)]
    o = [shape(pts, col, seed=seed, w=0, outline=False, shade=0, hi=0).replace(f'fill="{col}"', f'fill="{col}" fill-opacity="0.3"', 1)]
    rng = np.random.default_rng(seed)
    for k in range(30):   # cart ruts and hoof marks along it
        u = rng.uniform(0, 1)
        y = y0 + (y1 - y0) * u
        xl = xa0 + (xb0 - xa0) * u
        xr = xa1 + (xb1 - xa1) * u
        x = rng.uniform(xl, xr)
        L = 14 + 50 * u
        o.append(ink([(x, y), (x + L, y + 2)], w=1.5 + 2 * u, seed=seed + 10 + k,
                     color="#A88E66" if kind == "dawn" else "#1C2440"))
    return "".join(o)


def fg_grass(kind, y, seed=0, x0=-200, x1=1300):
    rng = np.random.default_rng(seed)
    o = []
    x = x0
    while x < x1:
        o.append(g(scrub(seed + int(x), 1.0, kind), x, y + rng.uniform(-40, 60), 0, rng.uniform(2.2, 3.4)))
        x += rng.uniform(120, 300)
    return "".join(o)


def fg_frame(kind, side="left", seed=0):
    """big near-camera framing: thorn branch + pot stack, drawn dark (it is in front of the light)"""
    col = "#2A1E17" if kind == "dawn" else "#0D0F18"
    o = []
    sx = -1 if side == "left" else 1
    bx = -60 if side == "left" else 1140
    o.append(ink([(bx, 2200), (bx - sx * 40, 1500), (bx + sx * 80, 900), (bx + sx * 60, 500)], w=70, seed=3500 + seed,
                  color=col, taper=(0.0, 0.85)))
    rng = np.random.default_rng(seed)
    for k in range(12):
        y = rng.uniform(500, 1500)
        L = rng.uniform(80, 220)
        o.append(ink([(bx + sx * 40, y), (bx + sx * (40 + L), y - L * 0.4)], w=10, seed=3510 + k + seed, color=col,
                      taper=(0.0, 0.9)))
        o.append(shape(ellipse_pts(bx + sx * (40 + L), y - L * 0.4, 46, 20, n=10, lump=0.3, seed=k), col,
                       seed=3530 + k + seed, w=0, outline=False, shade=0, hi=0))
    return "".join(o)


@lru_cache(None)
def banyan(kind="dawn"):
    """a living banyan: several trunks, a dome built from many leaf clumps lit from the sun side, aerial roots.
    Origin = trunk base; about 1700 wide, 1500 tall."""
    if kind == "dawn":
        cols = ["#2F3A22", "#3E4A2A", "#55613A", "#6E7A44", "#8E9650"]
        rim, bark, bark_dk = "#D7BE72", "#5A4232", "#3A2A20"
    else:
        cols = ["#0E1424", "#141C30", "#1B263E", "#223050", "#2B3B60"]
        rim, bark, bark_dk = "#4D6090", "#1E1A22", "#120F16"
    rng = np.random.default_rng(77)
    o = []
    # trunks and limbs (behind the canopy front)
    for k, (x0, x1, w) in enumerate(((-90, -40, 150), (60, 20, 130), (-220, -120, 60), (230, 140, 56))):
        o.append(ink([(x0, 0), (x0 * 0.8, -380), (x1, -760), (x1 * 0.5, -1000)], w=w, seed=4000 + k, color=bark,
                      taper=(0.0, 0.55)))
    for sx in (-1, 1):
        o.append(ink([(sx * 30, -880), (sx * 360, -1040), (sx * 720, -1080)], w=60, seed=4010 + sx, color=bark,
                      taper=(0.0, 0.9)))
        o.append(ink([(sx * 120, -960), (sx * 380, -1240), (sx * 560, -1330)], w=34, seed=4012 + sx, color=bark,
                      taper=(0.0, 0.9)))
    for k in range(14):   # bark grooves
        x = rng.uniform(-150, 150)
        y = -rng.uniform(40, 820)
        o.append(ink([(x, y), (x + rng.uniform(-10, 10), y - rng.uniform(60, 140))], w=3, seed=4020 + k, color=bark_dk))
    # canopy: back to front, darker to lighter; clumps near the sun side (right) get a lit rim
    for layer in range(5):
        n = 22 - layer * 2
        for k in range(n):
            a = rng.uniform(np.pi * 1.02, np.pi * 1.98)
            rr = rng.uniform(0.35, 1.0) ** 0.6
            x = np.cos(a) * 820 * rr
            y = -1180 + np.sin(a) * 380 * rr + layer * 46 + rng.uniform(-30, 30)
            rx, ry = rng.uniform(110, 190) * (1 - layer * 0.08), rng.uniform(70, 110) * (1 - layer * 0.08)
            c = cols[min(4, layer + (1 if x > 200 else 0))]
            o.append(shape(ellipse_pts(x, y, rx, ry, n=16, lump=0.22, seed=4100 + layer * 50 + k), c,
                           seed=4100 + layer * 50 + k, w=3.2, shade=0.28, hi=0.16 if x > 0 else 0.06,
                           hi_col=rim if x > 250 else cols[min(4, layer + 1)], tex="dots", tex_n=6,
                           line_color="#1E2416" if kind == "dawn" else "#06080F"))
    # leaf sprigs fringing the underside
    for k in range(60):
        x = rng.uniform(-760, 760)
        y = -980 + abs(x) * 0.12 + rng.uniform(-20, 40)
        o.append(shape(ellipse_pts(x, y, 16, 8, n=8, rot=rng.uniform(-1, 1), seed=k), cols[2], seed=4400 + k, w=1.6,
                       shade=0.2, hi=0, line_color="#1E2416" if kind == "dawn" else "#06080F"))
    # aerial roots hanging down
    for k in range(46):
        x = rng.uniform(-760, 760)
        if abs(x) < 170:
            continue
        y0 = -1000 + abs(x) * 0.1
        L = rng.uniform(250, 1000)
        o.append(ink([(x, y0), (x + rng.uniform(-14, 14), y0 + L * 0.5), (x + rng.uniform(-24, 24), y0 + L)],
                     w=rng.uniform(2.5, 6), seed=4500 + k, color=bark, taper=(0.0, 0.7)))
    # roots spreading on the ground
    for k in range(6):
        sx = -1 if k % 2 else 1
        o.append(ink([(sx * 40, -10), (sx * (140 + k * 30), 10), (sx * (260 + k * 50), 24)], w=26 - k * 2,
                     seed=4600 + k, color=bark, taper=(0.0, 0.9)))
    return "".join(o)


def villager(seed, kind="dawn", carry=None, phase=0.0):
    """small background villager walking (seen at a distance): odhni/turban, kurta or ghagra, optional pot on head.
    Origin = feet; about 330 tall at s=1."""
    rng = np.random.default_rng(seed)
    woman = rng.uniform() < 0.5
    cloth = [BRICK, OCHRE, TEAL, "#B4483A", "#6E7A44"][int(rng.integers(0, 5))]
    cloth2 = [OCHRE, BRICK, PAPER, TEAL][int(rng.integers(0, 4))]
    skin = ["#9A6A44", "#B07C52", "#86583A"][int(rng.integers(0, 3))]
    sw = 14 * np.sin(phase)
    o = []
    for side in (-1, 1):   # legs
        a = side * sw
        o.append(ink([(side * 10, -120), (side * 10 + a * 0.9, -60), (side * 10 + a * 1.4, 0)], w=13, seed=seed + side,
                     color=skin if not woman else WOODD_DK))
    if woman:
        o.append(shape([(-26, -190), (26, -190), (58, -40), (-58, -40)], cloth, seed=seed + 2, w=3, shade=0.25, hi=0.1,
                       tex="dots", tex_n=6))
        o.append(ink([(-56, -50), (56, -50)], w=6, seed=seed + 3, color=OCHRE))
    else:
        o.append(shape([(-30, -200), (30, -200), (36, -110), (-36, -110)], PAPER, seed=seed + 2, w=3, shade=0.25, hi=0.1))
        o.append(shape([(-26, -112), (26, -112), (22, -70), (-22, -70)], PAPER, seed=seed + 4, w=2.6, shade=0.2, hi=0))
    o.append(shape([(-28, -260), (28, -260), (32, -186), (-32, -186)], cloth2 if not woman else cloth, seed=seed + 5, w=3,
                   shade=0.25, hi=0.1))
    o.append(ink([(-26, -250), (-34 - sw * 0.4, -190), (-30 - sw * 0.6, -150)], w=11, seed=seed + 6, color=skin))
    o.append(shape(ellipse_pts(0, -292, 24, 28, n=10), skin, seed=seed + 7, w=3, shade=0.25, hi=0.1))
    if woman:
        o.append(shape([(-30, -300), (0, -330), (30, -300), (40, -200), (-40, -200)], cloth, seed=seed + 8, w=3,
                       shade=0.25, hi=0.1).replace("<path", '<path fill-opacity="0.92"', 1))
    else:
        o.append(shape(ellipse_pts(0, -318, 32, 18, n=12, lump=0.2), [BRICK, OCHRE, "#E9DFC6"][seed % 3], seed=seed + 9,
                       w=3, shade=0.25, hi=0.15))
    if carry == "pot":
        o.append(shape(ellipse_pts(0, -352, 28, 24, n=12), "#B87A3A", seed=seed + 10, w=3, shade=0.25, hi=0.25))
        o.append(ink([(26, -260), (30, -320), (20, -350)], w=10, seed=seed + 11, color=skin))
    return "".join(o)
