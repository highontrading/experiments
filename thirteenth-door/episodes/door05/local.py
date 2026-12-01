"""Door 5 - The Drawings: episode-specific sets, props and the storytelling device (Pip's crayon drawings)."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1, poly_d
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import chars as C
import cast as K
import sets2 as S2

# crayon colours: the locked palette only
CR_RED, CR_GREEN, CR_YEL, CR_BLK, CR_BRN = BRICK, TEAL, OCHRE, INK, "#4A3628"
CR_PINK, CR_SKY = tone(BRICK)[2], tone(TEAL)[2]
DW, DH = 600, 780            # drawing sheet size (origin = centre)


# ------------------------------------------------------------------ crayon kit
def cray(pts, col, w=7.0, seed=0, op=0.9):
    """one waxy crayon stroke: a wobbly line laid twice, the second pass thinner and offset (wax skips)"""
    a = ink(pts, w=w, seed=seed, color=col, taper=(0.04, 0.06), wobble=2.6, swell=0.5, min_w=0.5, opacity=op)
    P2 = [(x + 1.8, y - 1.4) for x, y in pts]
    b = ink(P2, w=w * 0.55, seed=seed + 1, color=col, taper=(0.1, 0.1), wobble=3.2, swell=0.8, min_w=0.3,
            opacity=round(op * 0.55, 2))
    return a + b


def scribble(pts, col, seed=0, step=11, ang=0.6, op=0.7, w=6):
    """a child's back-and-forth crayon fill, clipped to the shape, with paper showing through"""
    from shapely.geometry import Polygon
    Pg = Polygon(pts).buffer(0)
    minx, miny, maxx, maxy = Pg.bounds
    rng = np.random.default_rng(seed)
    span = max(maxx - minx, maxy - miny) * 1.6
    cx, cy = (minx + maxx) / 2, (miny + maxy) / 2
    ca, sa = np.cos(ang), np.sin(ang)
    zz = []
    k = 0
    for d in np.arange(-span / 2, span / 2, step):
        s = 1 if k % 2 == 0 else -1
        x0, y0 = cx + ca * (-span / 2) * s - sa * d, cy + sa * (-span / 2) * s + ca * d
        x1, y1 = cx + ca * (span / 2) * s - sa * d, cy + sa * (span / 2) * s + ca * d
        zz += [(x0 + rng.uniform(-6, 6), y0 + rng.uniform(-6, 6)), (x1 + rng.uniform(-6, 6), y1 + rng.uniform(-6, 6))]
        k += 1
    cid = f"cl{abs(seed)}"
    line = ink(zz, w=w, seed=seed, color=col, taper=(0.01, 0.01), wobble=1.5, swell=0.6, min_w=0.6, smooth=False,
               opacity=op)
    return f'<clipPath id="{cid}"><path d="{poly_d(Pg)}"/></clipPath><g clip-path="url(#{cid})">{line}</g>'


def circ(cx, cy, r, n=16, seed=0, wob=0.12):
    pts = ellipse_pts(cx, cy, r, r * 0.95, n=n, lump=wob, seed=seed)
    return pts + [pts[0], (pts[1][0] + 3, pts[1][1] + 2)]       # overshoot, like a kid closing the loop


def cr_text(txt, x, y, size, col, rot=0, seed=0):
    """big uneven crayon capitals (a backwards letter or two)"""
    rng = np.random.default_rng(seed)
    o = []
    for k, ch in enumerate(txt):
        r = rot + rng.uniform(-12, 12)
        flip = ch in "SNR" and rng.uniform() < 0.5
        tr = f"translate({f1(x + k * size * 0.62)},{f1(y + rng.uniform(-6, 6))}) rotate({f1(r)})" + (" scale(-1,1)" if flip else "")
        o.append(f'<text transform="{tr}" font-family="Fredoka" font-weight="700" font-size="{size}" fill="{col}" '
                 f'fill-opacity="0.85" text-anchor="middle">{ch}</text>')
    return "".join(o)


# ------------------------------------------------------------------ crayon people
def cr_person(x, feet, h, who, seed=0, arms=((-0.2, 0.22), (0.2, 0.22)), smile=True, holding=None):
    """a crayon stick-family member. who: dad, mom, june, pip, man, mom_sink"""
    o = []
    rng = np.random.default_rng(seed)
    hr = h * (0.13 if who != "man" else 0.08)
    top = feet - h
    hy = top + hr
    neck = hy + hr
    hip = feet - h * 0.36
    body_col = {"dad": PAPER, "mom": CR_GREEN, "june": PAPER, "pip": CR_YEL, "man": CR_BRN}[who]
    # body
    if who in ("mom", "june"):
        dress = [(x, neck), (x - h * 0.17, feet - h * 0.22), (x + h * 0.17, feet - h * 0.22)]
        o.append(scribble(dress, body_col if who == "mom" else CR_SKY, seed + 1, op=0.6))
        o.append(cray(dress + [dress[0]], CR_BLK if who == "mom" else CR_SKY, 5, seed + 2))
        if who == "mom":   # the red shawl
            sh = [(x - h * 0.1, neck + 8), (x + h * 0.1, neck + 8), (x, neck + h * 0.16)]
            o.append(scribble(sh, CR_RED, seed + 3, op=0.85, step=8))
        legs_from = feet - h * 0.22
    else:
        bw = h * (0.07 if who == "man" else 0.11)
        torso = [(x - bw, neck), (x + bw, neck), (x + bw, hip), (x - bw, hip)]
        o.append(scribble(torso, body_col, seed + 1, op=0.7))
        o.append(cray(torso + [torso[0]], CR_BLK, 4.5, seed + 2))
        if who == "dad":
            o.append(cray([(x - bw * 0.5, neck), (x - bw * 0.5, hip)], CR_BRN, 4, seed + 4))
            o.append(cray([(x + bw * 0.5, neck), (x + bw * 0.5, hip)], CR_BRN, 4, seed + 5))
        if who == "pip":
            for k in range(3):
                yy = neck + (hip - neck) * (0.25 + k * 0.25)
                o.append(cray([(x - bw, yy), (x + bw, yy)], CR_BRN, 3.5, seed + 6 + k))
        if who == "man":   # the apron, long, to the shins
            ap = [(x - bw * 1.3, neck + h * 0.08), (x + bw * 1.3, neck + h * 0.08), (x + bw * 2.0, feet - h * 0.12),
                  (x - bw * 2.0, feet - h * 0.12)]
            o.append(scribble(ap, PAPER, seed + 9, op=0.9, step=7))
            o.append(cray(ap + [ap[0]], CR_BLK, 4.5, seed + 10))
            o.append(cray([(x - bw * 1.3, neck + h * 0.08), (x - bw * 0.5, neck - 6), (x + bw * 0.5, neck - 6),
                           (x + bw * 1.3, neck + h * 0.08)], CR_BLK, 3.5, seed + 11))   # strap
            o.append(cray([(x - bw * 1.6, hip - 20), (x + bw * 1.6, hip - 22)], CR_BLK, 3.5, seed + 12))     # ties
        legs_from = hip
    # legs
    for s in (-1, 1):
        lx = x + s * h * (0.05 if who != "man" else 0.04)
        o.append(cray([(lx, legs_from), (lx + s * 4, feet)], CR_BLK, 5, seed + 20 + s))
        o.append(cray([(lx + s * 4, feet), (lx + s * 22, feet + 2)], CR_BLK, 5, seed + 22 + s))
    # arms: hands land at shoulder + (dx, dy) * h
    for k, (s, (dx, dy)) in enumerate(((-1, arms[0]), (1, arms[1]))):
        sx, sy = x + s * h * 0.05, neck + h * 0.05
        ex, ey = sx + dx * h, sy + dy * h
        mx, my = (sx + ex) / 2 + s * h * 0.02, (sy + ey) / 2 + h * 0.02
        o.append(cray([(sx, sy), (mx, my), (ex, ey)], CR_BLK, 4.5, seed + 30 + k))
        a = np.arctan2(ey - my, ex - mx)
        for j in range(3):   # a kid's sunburst hand
            fa = a + (j - 1) * 0.6
            o.append(cray([(ex, ey), (ex + 14 * np.cos(fa), ey + 14 * np.sin(fa))], CR_BLK, 3, seed + 34 + k * 3 + j))
        if holding == "hammer" and k == 1:
            o.append(cr_hammer(ex, ey + h * 0.03, h * 0.2, seed + 60))
    # head
    o.append(scribble(ellipse_pts(x, hy, hr, hr, n=14), CR_PINK, seed + 40, op=0.45, step=9))
    o.append(cray(circ(x, hy, hr, seed=seed + 41), CR_BLK, 5, seed + 41))
    # faces
    ex = hr * 0.38
    if who == "man":
        # no eyes he would let Pip draw: two pressed-hard black dots and a long thin smile
        o.append(dot(x - ex, hy - hr * 0.15, 4.5, CR_BLK) + dot(x + ex, hy - hr * 0.15, 4.5, CR_BLK))
        o.append(cray([(x - hr * 0.7, hy + hr * 0.3), (x, hy + hr * 0.55), (x + hr * 0.7, hy + hr * 0.3)], CR_RED, 4, seed + 42))
        o.append(cray([(x - hr * 1.0, hy - hr * 0.7), (x, hy - hr * 1.15), (x + hr * 1.0, hy - hr * 0.7)], CR_BLK, 6, seed + 43))
    else:
        o.append(dot(x - ex, hy - hr * 0.15, 3.6, CR_BLK) + dot(x + ex, hy - hr * 0.15, 3.6, CR_BLK))
        if smile:
            o.append(cray([(x - hr * 0.5, hy + hr * 0.3), (x, hy + hr * 0.55), (x + hr * 0.5, hy + hr * 0.3)], CR_RED, 4, seed + 42))
        else:
            o.append(cray([(x - hr * 0.4, hy + hr * 0.4), (x + hr * 0.4, hy + hr * 0.4)], CR_BLK, 4, seed + 42))
        # hair
        if who == "dad":
            o.append(cray([(x - hr, hy - hr * 0.3), (x - hr * 0.6, hy - hr * 0.95), (x + hr * 0.6, hy - hr * 0.95),
                           (x + hr, hy - hr * 0.3)], CR_BRN, 6, seed + 44))
            o.append(cray(circ(x - ex, hy - hr * 0.15, hr * 0.28, n=10, seed=seed), CR_BLK, 2.6, seed + 45))
            o.append(cray(circ(x + ex, hy - hr * 0.15, hr * 0.28, n=10, seed=seed + 1), CR_BLK, 2.6, seed + 46))
            o.append(cray([(x - hr * 0.45, hy + hr * 0.12), (x + hr * 0.45, hy + hr * 0.12)], CR_BRN, 6, seed + 47))
        elif who == "mom":
            o.append(scribble(ellipse_pts(x, hy - hr * 1.05, hr * 0.5, hr * 0.38, n=10), CR_BRN, seed + 44, op=0.8, step=6))
            o.append(cray([(x - hr, hy - hr * 0.1), (x - hr * 0.7, hy - hr * 0.9), (x + hr * 0.7, hy - hr * 0.9),
                           (x + hr, hy - hr * 0.1)], CR_BRN, 6, seed + 45))
        elif who == "june":
            for s in (-1, 1):
                o.append(cray([(x + s * hr * 0.9, hy - hr * 0.2), (x + s * hr * 1.3, hy + hr * 0.6),
                               (x + s * hr * 1.2, hy + hr * 1.4)], CR_BRN, 6, seed + 44 + s))
            o.append(cray([(x - hr, hy - hr * 0.3), (x, hy - hr * 1.0), (x + hr, hy - hr * 0.3)], CR_BRN, 6, seed + 47))
        elif who == "pip":
            o.append(cray([(x, hy - hr), (x + 8, hy - hr * 1.6), (x + 20, hy - hr * 1.4)], CR_BRN, 5, seed + 44))
            for s in (-1, 1):
                o.append(cray(circ(x + s * hr * 1.1, hy, hr * 0.3, n=8, seed=seed + s), CR_BLK, 3.5, seed + 48 + s))
    return "".join(o)


def cr_hammer(x, y, L, seed):
    return (cray([(x, y + L * 0.2), (x, y - L * 0.9)], CR_BRN, 7, seed) +
            scribble([(x - L * 0.32, y - L * 0.95), (x + L * 0.3, y - L * 0.95), (x + L * 0.3, y - L * 0.72),
                      (x - L * 0.32, y - L * 0.72)], CR_BLK, seed + 1, op=0.9, step=5) +
            cray([(x - L * 0.32, y - L * 0.95), (x + L * 0.3, y - L * 0.95), (x + L * 0.3, y - L * 0.72),
                  (x - L * 0.32, y - L * 0.72), (x - L * 0.32, y - L * 0.95)], CR_BLK, 4, seed + 2))


def cr_door(x, feet, w, h, num=None, col=CR_BRN, seed=0, open_=False):
    pts = [(x - w / 2, feet), (x - w / 2, feet - h), (x + w / 2, feet - h), (x + w / 2, feet)]
    o = [scribble(pts, CR_BLK if open_ else col, seed, op=0.75, step=9), cray(pts, CR_BLK, 5, seed + 1)]
    if not open_:
        o.append(dot(x + w * 0.3, feet - h * 0.5, 5, CR_YEL))
    if num is not None:
        o.append(cr_text(str(num), x, feet - h - 16, 46, CR_RED, seed=seed + 2))
    return "".join(o)


def cr_house(x, base, w, seed):
    o = []
    body = [(x - w / 2, base), (x - w / 2, base - w * 0.7), (x + w / 2, base - w * 0.7), (x + w / 2, base)]
    roof = [(x - w * 0.6, base - w * 0.68), (x, base - w * 1.2), (x + w * 0.6, base - w * 0.68)]
    o.append(scribble(body, PAPER, seed, op=0.5))
    o.append(scribble(roof, CR_BRN, seed + 1, op=0.8))
    o.append(cray(body + [body[0]], CR_BLK, 5, seed + 2) + cray(roof + [roof[0]], CR_BLK, 5, seed + 3))
    o.append(scribble([(x + w * 0.25, base - w * 1.0), (x + w * 0.36, base - w * 1.0), (x + w * 0.36, base - w * 0.84),
                       (x + w * 0.25, base - w * 0.84)], CR_RED, seed + 4, op=0.9, step=5))
    for k, (wx, wy) in enumerate(((x - w * 0.28, base - w * 0.5), (x + w * 0.28, base - w * 0.5))):
        win = [(wx - 26, wy - 26), (wx + 26, wy - 26), (wx + 26, wy + 26), (wx - 26, wy + 26)]
        o.append(scribble(win, CR_YEL if k else CR_SKY, seed + 5 + k, op=0.8, step=6) + cray(win + [win[0]], CR_BLK, 4, seed + 7 + k))
    return "".join(o)


def cr_sun(x, y, r, seed):
    o = [scribble(ellipse_pts(x, y, r, r, n=12), CR_YEL, seed, op=0.85, step=7), cray(circ(x, y, r, seed=seed), CR_YEL, 5, seed + 1)]
    for k in range(9):
        a = k * 2 * np.pi / 9
        o.append(cray([(x + np.cos(a) * r * 1.3, y + np.sin(a) * r * 1.3), (x + np.cos(a) * r * 1.9, y + np.sin(a) * r * 1.9)],
                      CR_YEL, 4.5, seed + 2 + k))
    return "".join(o)


# ------------------------------------------------------------------ the sheets
def _sheet(seed, curl=0.0):
    rng = np.random.default_rng(seed)
    pts = [(-DW / 2 + rng.uniform(-4, 4), -DH / 2), (DW / 2, -DH / 2 + rng.uniform(-4, 4)),
           (DW / 2 + rng.uniform(-6, 6), DH / 2), (-DW / 2, DH / 2 + rng.uniform(-6, 6))]
    o = [shape(pts, PAPER, seed=seed, w=3, shade=0.03, hi=0.02, smooth=False, wobble=0.5)]
    o.append(D.poly(pts, OCHRE, 0.07))
    if curl:     # bottom corner curling off the wall
        o.append(shape([(DW / 2 - 90, DH / 2), (DW / 2, DH / 2 - 90), (DW / 2 - 40, DH / 2 - 30)], tone(PAPER)[1],
                       seed=seed + 1, w=2.4, shade=0.2, hi=0, smooth=False))
    return "".join(o)


def pin(col=BRICK, seed=0):
    return shape(ellipse_pts(0, 0, 12, 12, n=8), col, seed=6900 + seed, w=2.4, shade=0.3, hi=0.3)


@lru_cache(None)
def drawing(kind, man=1.0):
    """Pip's crayon drawings. Origin = centre of the sheet (600x780).
    kinds: house, family, doors, family_man, workshop, sink (the newest: Mom at the sink + the man with the hammer),
    sink_plain (the same drawing with the man not yet seen)"""
    o = [_sheet(6000 + sum(map(ord, kind)) % 97, curl=0.0 if kind.startswith("sink") else 1.0)]
    G = DH / 2 - 70        # ground line
    o.append(cray([(-DW / 2 + 20, G + 10), (DW / 2 - 20, G)], CR_GREEN, 9, 6010))
    if kind == "house":
        o.append(cr_sun(200, -270, 46, 6020))
        o.append(cr_house(-30, G, 380, 6030))
        o.append(cr_door(-30, G, 70, 120, None, seed=6040))
        o.append(cr_text("OUR HOUSE", -170, -300, 54, CR_RED, seed=6050))
        for k in range(5):
            o.append(cray([(-260 + k * 30, G), (-262 + k * 30, G - 40)], CR_GREEN, 4, 6060 + k))
    elif kind == "family":
        o.append(cr_sun(-210, -280, 40, 6100))
        for k, (who, x, h) in enumerate((("dad", -190, 470), ("mom", -60, 400), ("june", 70, 320), ("pip", 190, 240))):
            o.append(cr_person(x, G, h, who, 6110 + k * 100))
        o.append(cr_text("MY FAMLY", -60, -320, 50, CR_RED, seed=6150))
    elif kind == "doors":
        for k in range(5):
            x = -220 + k * 110
            o.append(cr_door(x, G - 10, 84, 170 + 20 * (k % 2), k + 1, (CR_BRN, CR_RED, CR_GREEN, CR_BRN, CR_BLK)[k],
                             seed=6200 + k * 10, open_=(k == 4)))
        o.append(cr_text("DOORS", -60, -260, 64, CR_BLK, seed=6260))
        o.append(cr_person(240, G, 210, "pip", 6270))
    elif kind.startswith("man_") or kind == "family_man":
        behind = {"family_man": 2, "man_dad": 0, "man_mom": 1, "man_pip": 3}[kind]
        o.append(cr_sun((220, -230, 200, 220)[behind], -290, 36, 6300 + behind))
        fam = (("dad", -200, 470), ("mom", -80, 400), ("june", 40, 320), ("pip", 180, 240))
        for k, (who, x, h) in enumerate(fam):
            o.append(cr_person(x, G, h, who, 6310 + k * 100 + behind))
        who, x, h = fam[behind]
        o.append(cr_person(x + 34, G - 24, 600, "man", 6400 + behind, arms=((-0.12, 0.3), (0.12, 0.3))))
        o.append(cr_person(x, G, h, who, 6310 + behind * 101))          # the family member redrawn over him
        if kind == "family_man":
            o.append(cr_text("NICE MAN", 40, -340, 46, CR_BRN, seed=6450))
    elif kind == "workshop":
        o.append(cr_door(-200, G, 150, 300, 5, CR_BLK, 6500, open_=True))
        bench = [(-40, G - 120), (260, G - 120), (260, G - 96), (-40, G - 96)]
        o.append(scribble(bench, CR_BRN, 6510, op=0.85) + cray(bench + [bench[0]], CR_BLK, 4, 6511))
        for x in (-30, 250):
            o.append(cray([(x, G - 96), (x, G)], CR_BLK, 5, 6512 + x))
        o.append(cr_person(170, G, 560, "man", 6520, arms=((-0.2, 0.12), (0.16, -0.08)), holding="hammer"))
        o.append(cr_person(-40, G, 220, "pip", 6530))
        for k in range(6):   # little doors stacked against the wall
            o.append(cr_door(-100 + k * 44, G - 130, 34, 60, None, CR_BRN, 6540 + k * 3))
        o.append(cr_text("HE MAKS DOORS", -10, -320, 44, CR_RED, seed=6560))
    elif kind in ("sink", "sink_plain"):
        # the kitchen at night: a window with the moon, the sink, Mom smiling at it
        win = [(-250, -300), (-40, -300), (-40, -120), (-250, -120)]
        o.append(scribble(win, CR_BLK, 6600, op=0.8, step=8) + cray(win + [win[0]], CR_BRN, 5, 6601) +
                 cray([(-145, -300), (-145, -120)], CR_BRN, 4, 6602) + cray([(-250, -210), (-40, -210)], CR_BRN, 4, 6603))
        o.append(scribble(ellipse_pts(-200, -260, 22, 22, n=10), CR_YEL, 6604, op=0.9, step=4))   # moon
        sink = [(-270, G - 200), (-30, G - 200), (-50, G), (-250, G)]
        o.append(scribble(sink, CR_SKY, 6610, op=0.55) + cray(sink + [sink[0]], CR_BLK, 5, 6611))
        o.append(cray([(-150, G - 200), (-150, G - 260), (-190, G - 260), (-190, G - 236)], CR_BLK, 5, 6612))      # tap
        for k in range(3):   # plates
            o.append(cray(circ(-210 + k * 50, G - 214, 22, n=10, seed=k), CR_BLK, 3.5, 6613 + k))
        if kind == "sink":   # right behind her, so close he could whisper in her ear (pale wax: shows up against the lamp)
            o.append(f'<g opacity="{man:.2f}">' +
                     cr_person(110, G, 600, "man", 6700, arms=((-0.17, 0.14), (0.14, -0.12)), holding="hammer") + "</g>")
        o.append(cr_person(30, G, 420, "mom", 6620, arms=((-0.22, 0.06), (-0.14, 0.1))))
        o.append(cr_text("MAMA", 30, -340, 48, CR_RED, seed=6640))
    return "".join(o)


# ------------------------------------------------------------------ the kitchen wall of drawings (pinned over any set)
WALL_LAYOUT = [("house", -330, -10, -4), ("family", 330, 30, 3), ("doors", -300, 900, 5), ("family_man", 330, 940, -3)]


def drawings_wall(scale=0.62, layout=WALL_LAYOUT, flutter=0.0, t=0.0):
    o = []
    for k, (kind, x, y, rot) in enumerate(layout):
        r = rot + flutter * np.sin(t * 2.2 + k)
        o.append(g(drawing(kind) + g(pin((BRICK, TEAL, OCHRE, BRICK)[k % 4], k), 0, -DH / 2 + 26), x * scale, y * scale,
                   r, scale))
    return "".join(o)


# ------------------------------------------------------------------ under the bed
@lru_cache(None)
def under_bed_static():
    """looking in under Mom and Dad's bed from floor level: rail and slats above, the family lying in the dust,
    and the far gap showing the moonlit room on the other side. Covers -900..1980 x 0..1920."""
    o = [D.rect(-900, 0, 1980, 1920, "#14100C")]
    # the far gap: the room beyond at floor height (wainscot + moonlit floor)
    o.append(D.wainscot(560, 260, seed=5))
    o.append(D.floor(820, 1000, 540, seed=11))
    o.append(g(D.clock_case(), 1260, 880, 0, 0.45))
    o.append(D.rect(-900, 990, 1980, 1060, "#14100C", op=0.7))
    # the floor under the bed, running toward us
    o.append(D.floor(1000, 2200, 540, seed=12))
    o.append(D.rect(-900, 1000, 1980, 2200, "#14100C", op=0.45))
    # underside of the bed: slats with mattress ticking between, then the near rail
    o.append(shape([(-900, 0), (1980, 0), (1980, 560), (-900, 600)], "#2E2018", seed=5600, w=0, outline=False, shade=0, hi=0))
    for k in range(7):
        y = 20 + k * 74
        o.append(shape([(-900, y), (1980, y - 10), (1980, y + 30), (-900, y + 40)], D.WOOD2, seed=5610 + k, w=3.5,
                       shade=0.3, hi=0.15, hi_col=D.WOOD_HI, smooth=False, tex="ticks", tex_n=10))
        o.append(D.thin([(-900, y + 58), (1980, y + 48)], 2.2, tone(PAPER)[1], 5630 + k, op=0.5))
    for x in (-200, 1280):
        o.append(D.cobweb(x, 560, 200, "tl" if x < 0 else "tr", 5650 + x))
    return "".join(o)


@lru_cache(None)
def under_bed_front():
    """foreground: the near bed rail across the top and dust in front of the faces"""
    o = [shape([(-900, 540), (1980, 520), (1980, 640), (-900, 660)], D.WOOD, seed=5640, w=5, shade=0.25, hi=0.12,
               hi_col=D.WOOD_HI, smooth=False, tex="ticks", tex_n=12)]
    rng = np.random.default_rng(5660)
    for k in range(9):
        x, y = rng.uniform(-150, 1250), rng.uniform(1560, 1900)
        o.append(shape(ellipse_pts(x, y, rng.uniform(30, 60), rng.uniform(16, 26), n=12, lump=0.35, seed=k), tone(PAPER)[1],
                       seed=5661 + k, w=2, shade=0.3, hi=0.1, tex="dots", tex_n=6))
    o.append(shape(ellipse_pts(860, 1820, 14, 12, n=8), TEAL, seed=5670, w=2, shade=0.3, hi=0.4))
    o.append(dot(300, 1700, 10, OCHRE) + dot(297, 1697, 3, tone(OCHRE)[2]))
    return "".join(o)


def under_bed(t):
    return under_bed_static() + D.dust_motes(t, -100, 820, 1200, 1500, 26, 5680, tone(PAPER)[2])


def face_down(who, expr, x, y, s, look=0.0):
    """a family member lying on their stomach under the bed, facing us: head and hands only (body behind)"""
    rig = {"june": K.june_rig, "dad": K.dad_rig, "mom": K.mom_rig, "pip": K.pip_rig}[who]()
    H = rig.meta["H"]
    cid = f"fd_{who}"
    body = C.person(rig, {"head": look}, expr)
    clip = f'<clipPath id="{cid}"><rect x="-400" y="{-H - 600}" width="800" height="{600 + H * 0.02}"/></clipPath>'
    top = {"june": PAPER, "dad": PAPER, "mom": BRICK, "pip": OCHRE}[who]
    sh = shape(ellipse_pts(0, -H + 40, 190, 80, n=14), top, seed=7210 + len(who), w=4.5, shade=0.2, hi=0.08,
               tex="dots", tex_n=12)
    hands = "".join(g(C.mitten(7200 + k + len(who)), dx, -H + 20, 0, 1.1) for k, dx in enumerate((-90, 90)))
    return g(sh + clip + f'<g clip-path="url(#{cid})">{body}</g>' + hands, x, y + H * s, 0, s)


# ------------------------------------------------------------------ the feet sticking out from under the bed
def bare_foot(seed, s=1.0):
    o = [shape([(-26, 0), (-30, -60), (-14, -96), (14, -96), (30, -60), (26, 0)], SKIN, seed=7300 + seed, w=3.4, shade=0.2,
               hi=0.12)]
    for k in range(5):
        o.append(shape(ellipse_pts(-20 + k * 10, -100 - 6 * np.sin(k * 0.9), 6, 7, n=7), SKIN, seed=7310 + seed * 5 + k, w=2,
                       shade=0.2, hi=0.1))
    o.append(D.thin([(-10, -30), (8, -36)], 1.8, tone(SKIN)[1], 7330 + seed))
    return g("".join(o), 0, 0, 0, s)


@lru_cache(None)
def parents_bed():
    """Mom and Dad's bed seen from its foot: brass rails, quilt hanging down, a dark gap beneath. Origin = floor centre"""
    o = [D.rect(-520, -170, 520, 0, "#0B0806")]
    o.append(shape([(-520, -170), (520, -170), (520, -500), (-520, -500)], BRICK, seed=7400, w=5, shade=0.15, hi=0.08,
                   tex="dots", tex_n=40))
    for k in range(8):
        x = -470 + k * 134
        o.append(D.thin([(x, -480), (x + 6, -190)], 2, tone(BRICK)[1], 7410 + k))
    o.append(shape([(-520, -500), (520, -500), (500, -560), (-500, -560)], PAPER, seed=7420, w=4, shade=0.2, hi=0.1))
    for x in (-540, 540):
        o.append(shape([(x - 14, 0), (x - 14, -760), (x + 14, -760), (x + 14, 0)], OCHRE, seed=7430 + x, w=3.5, shade=0.3,
                       hi=0.3, hi_col=tone(OCHRE)[2], smooth=False))
        o.append(shape(ellipse_pts(x, -780, 26, 26, n=10), OCHRE, seed=7440 + x, w=3, shade=0.3, hi=0.3, hi_col=tone(OCHRE)[2]))
    for k in range(6):
        x = -400 + k * 160
        o.append(shape([(x - 8, -560), (x - 8, -720), (x + 8, -720), (x + 8, -560)], OCHRE, seed=7450 + k, w=2.4, shade=0.3,
                       hi=0.2, smooth=False))
    o.append(shape([(-540, -730), (540, -730), (540, -700), (-540, -700)], OCHRE, seed=7460, w=3, shade=0.3, hi=0.3,
                   hi_col=tone(OCHRE)[2], smooth=False))
    return "".join(o)


def feet_row(t, curl=0.0):
    """eight feet poking out from under the quilt edge: Dad's, Mom's, June's, and Pip's small ones"""
    o = []
    for k, (x, s) in enumerate(((-390, 1.15), (-300, 1.15), (-160, 1.0), (-80, 1.0), (60, 0.85), (130, 0.85), (300, 0.62),
                                (350, 0.62))):
        wig = 4 * np.sin(t * 3 + k) if k >= 6 else 0
        o.append(g(bare_foot(k, s * 1.7), x * 1.15, -6, wig - curl * 6 * (1 if k % 2 else -1)))
    return "".join(o)


# ------------------------------------------------------------------ Pip's room with door five
@lru_cache(None)
def pip_room_static():
    X0, X1 = -900, 1980
    o = [D.cornice(280), D.wallpaper(X0, 280, X1, 1090, seed=21)]
    o.append(D.cobweb(-20, 280, 200, "tl", 6801))
    o.append(D.peel(990, 700, 0.9, 6802, flip=True))
    o.append(D.wainscot(1090, 330, seed=6))
    o.append(D.floor(1420, 2100, 560, seed=9))
    # door five, set into the wall where no door should be: the wallpaper runs behind its frame
    o.append(g(P.door_frame(), 600, 1420, 0, 0.92))
    for x in (430, 770):
        for y in (690, 800, 910, 1020):
            o.append(g(D.damask_tile(6000), x, y, 0, 0.2))
    # Pip's little bed at the left, a toy chest, crayons and paper on the floor, a hobby horse
    o.append(g(S2.bed_detailed(3, (OCHRE, TEAL, BRICK, PAPER)), -40, 1720, 0, 0.75))
    o.append(g(P.pillow(3), -250, 1600, 0, 0.75))
    o.append(g(S2.quilt_detailed(3, (OCHRE, TEAL, BRICK, "#C9BD9C")), -40, 1720, 0, 0.75))
    o.append(shape([(860, 1560), (1120, 1560), (1120, 1400), (860, 1400)], D.WOOD2, seed=6810, w=4, shade=0.2, hi=0.12,
                   hi_col=D.WOOD_HI, smooth=False))
    o.append(shape([(850, 1400), (1130, 1400), (1120, 1370), (860, 1370)], D.WOOD, seed=6811, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(P.text("PIP", 990, 1500, 56, OCHRE, family="Liberation Serif", weight=700))
    # drawings pinned up over the bed
    for k, (kind, x, y, r) in enumerate((("house", -150, 640, -5), ("doors", 130, 600, 4))):
        o.append(g(drawing(kind) + g(pin(BRICK, k), 0, -DH / 2 + 26), x, y, r, 0.36))
    # floor: loose sheets and crayon stubs
    for k, (x, y, r) in enumerate(((330, 1840, 12), (480, 1900, -20))):
        o.append(g(_sheet(6820 + k), x, y, r, 0.3, 0.16))
    for k, (x, c) in enumerate(((390, BRICK), (420, TEAL), (450, OCHRE), (520, INK))):
        o.append(g(shape([(-24, -6), (24, -6), (30, 0), (24, 6), (-24, 6)], c, seed=6830 + k, w=2, shade=0.3, hi=0.3,
                         smooth=False), x, 1980 - k * 8, 18 * k - 20, 1.0))
    o.append(g(D.curtained_window(260, 380, night=True), 1280, 900, 0, 0.9))
    return "".join(o)


def door_five(open_=0.0, glow=0.0):
    """door five: the series door. open_ 0..1 swings it inward onto a lamp-lit workshop glow. Origin = floor centre."""
    o = [D.rect(-180, -780, 180, 0, "#0B0806")]
    if open_ > 0:
        o.append(D.rect(-180, -780, 180, 0, OCHRE, op=0.25 + 0.3 * glow))
        o.append(D.thin([(-150, -40), (150, -40)], 3, tone(OCHRE)[1], 6850, op=0.6))
    o.append(g(P.the_door(stain=False), -180 + 180 * (1 - open_ * 0.7), 0, 0, 1 - open_ * 0.7, 1))
    # warm light leaking under the door
    o.append(D.poly([(-170, 0), (170, 0), (230, 40), (-230, 40)], OCHRE, 0.22 + 0.2 * glow))
    return "".join(o)


def pip_room(t, door_open=0.0, glow=0.0):
    return pip_room_static() + g(door_five(door_open, glow), 600, 1420, 0, 0.92)


# ------------------------------------------------------------------ Pip's drawings on the shared kitchen wall
KW_X, KW_Y, KW_S = 395, 855, 0.18        # under the plate shelves, above the wainscot (sets_shared.kitchen)
KW_SLOTS = [("house", -930, -400, -4), ("family", -310, -420, 3), ("man_dad", 310, -390, -2), ("doors", 930, -410, 5),
            ("family_man", -930, 400, 3), ("workshop", -310, 420, -3), ("man_pip", 310, 390, 4), ("sink", 930, 410, -5)]


def slot(kind):
    """world position (x, y, rot) of a drawing pinned on the kitchen wall"""
    for k, x, y, r in KW_SLOTS:
        if k == kind:
            return KW_X + x * KW_S, KW_Y + y * KW_S, r
    raise KeyError(kind)


def kitchen_wall(t=0.0, newest=False, taken=0.0, man=1.0, flutter=0.6):
    """all of Pip's drawings tacked up. newest: the sink drawing is up (it appears the night Pip pins it);
    taken 0..1: June is pulling it off its pin."""
    o = []
    for k, (kind, x, y, r) in enumerate(KW_SLOTS):
        if kind == "sink" and not newest:
            continue
        wx, wy = KW_X + x * KW_S, KW_Y + y * KW_S
        rr = r + flutter * np.sin(t * 2.1 + k)
        if kind == "sink" and taken > 0:
            o.append(g(pin(BRICK, k), wx, wy - (DH / 2 - 26) * KW_S, 0, KW_S))
            wy += 120 * taken
            rr += 14 * taken
        art = drawing(kind, man) if kind == "sink" else drawing(kind)
        sheet = art + ("" if kind == "sink" and taken > 0 else g(pin((BRICK, TEAL, OCHRE)[k % 3], k), 0, -DH / 2 + 26))
        o.append(g(sheet, wx, wy, rr, KW_S))
    return "".join(o)
