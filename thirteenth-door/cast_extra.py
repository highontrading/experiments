"""THE THIRTEENTH DOOR - recurring cast beyond the Hollis family (shared by every episode).

SILAS CROWE  - "the Carpenter". Built the house in 1871. Very tall, gaunt, long dark beard streaked grey
               (the bearded man in props.portrait), deep-set hooded eyes, leather apron full of tools.
CLARA (10)   - June's grandmother as a girl in 1882. Looks almost exactly like June. Dress + pinafore.
CLARA (32)   - the same face grown up, 1904: freckles, pompadour bun, high lace collar.
SHERIFF PELL - 1931. Big, broad, wide-brim hat, star badge, droopy moustache, gun belt.
MISS AVERY   - elderly town librarian. Glasses on a chain, grey bun, cardigan, thin.
OLD JUNE     - June as an old woman telling the story: long white braid, the red shawl, same freckles.

Every rig is built with chars.human() like cast.june_rig(), so poses, IK (chars.reach) and
shotkit.person()/stand() work unchanged.  `register()` adds them to shotkit.RIGS by name.
Rig units match the Hollis family: adults are drawn at Dad/Mom proportions, children at June's.

    import cast_extra as X
    X.register()                                  # then shotkit.stand("silas", pose, "stern", x, feet, s)
    svg = C.person(X.silas_rig(), pose, "kind")   # or directly with chars.person
    X.ghost(svg)                                  # a lost soul: desaturated toward bone, translucent
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone, _TONES
from chars import human, eye, brow, tube, mitten, Part
from cast import mouth, HAIR
import cast as K


# ----------------------------------------------------------------------------- extra fill tones
# Every colour below already exists in the engine files (palette lock). Giving a base colour a shadow/highlight
# lets shape()/human() shade it like the cast. The tones are registered ONLY while our own drawing functions run
# (@toned), so the approved sets that use these colours flat (farmhouse posts, frames, the hall lamp) never change.
_EXTRA = {}


def _reg(base, sh, hi):
    _EXTRA[base] = (base, sh, hi)
    return base


def toned(fn):
    import functools

    @functools.wraps(fn)
    def wrapped(*a, **k):
        added = [c for c in _EXTRA if c not in _TONES]
        for c in added:
            _TONES[c] = _EXTRA[c]
        try:
            return fn(*a, **k)
        finally:
            for c in added:
                _TONES.pop(c, None)
    return wrapped


def plain(fn, *a, **k):
    """call an ENGINE drawing function with the extra tones switched off, so its (often lru-cached) output is exactly
    what the approved sets get, whichever module calls it first"""
    saved = {c: _TONES.pop(c) for c in list(_EXTRA) if c in _TONES}
    try:
        return fn(*a, **k)
    finally:
        _TONES.update(saved)


KHAKI = _reg("#B3A687", "#867B60", "#CFC2A0")      # sheriff's shirt
LEATHER = _reg("#6B5040", "#4A3628", "#8A7058")    # aprons, belts, hat
DARK = _reg("#2E2018", "#1E140E", "#4A3628")       # dark hair, trousers, stockings
WOOL = _reg("#8C8167", "#5A4F3C", "#B9AD8E")       # grey wool, steel
COAL = _reg("#3A3028", "#1E1A16", "#5A4F3C")       # black-brown skirts, beards
GREY = _reg("#BFAF8E", "#8C8167", "#E8DCC0")       # grey hair
OLIVE = _reg("#5A4F3C", "#3A3220", "#8C8167")      # trousers
SAGE = _reg("#6E8A6A", "#4F6B4A", "#9FB0A0")
PALE = _reg("#EDD1B1", "#D9B38E", "#F7EFDC")       # skin drained of colour
SOCKET = "#AF8763"                                 # skin shadow
SOCKET_DK = "#8F6E52"
CHEEK = "#C9876A"
TEAR = "#C9D2C0"
GOLD_HI = "#EDB65C"

EXPRESSIONS = {}      # rig name -> tuple of expression names (filled below)


def _parts(rig):
    out = {}

    def walk(p):
        out[p.name] = p
        for ch, _, _ in p.children:
            walk(ch)
    walk(rig)
    return out


def _over(pts, col, seed, op=None, w=0):
    s = shape(pts, col, seed=seed, w=w, shade=0, hi=0, outline=w > 0)
    if op is not None:
        s = s.replace(f'fill="{col}"', f'fill="{col}" fill-opacity="{op}"')
    return s


def _line(pts, w, seed, col=INK, taper=(0.3, 0.3)):
    return ink(pts, w=w, seed=seed, color=col, taper=taper)


def _tears(cx, cy, s, seed):
    """two wet streaks running from an eye, with a drop at the end"""
    o = []
    for k, dx in enumerate((-6, 8)):
        pts = [(cx + dx * s - 5 * s, cy + 8 * s), (cx + dx * s + 5 * s, cy + 8 * s), (cx + dx * s + 7 * s, cy + 60 * s + k * 20 * s),
               (cx + dx * s, cy + 74 * s + k * 20 * s), (cx + dx * s - 7 * s, cy + 60 * s + k * 20 * s)]
        pts = [(x, y) for x, y in pts]
        pts[0] = (pts[0][0] + 2 * s, pts[0][1]); pts[1] = (pts[1][0] - 2 * s, pts[1][1])
        pts[2] = (pts[2][0] - 3 * s, pts[2][1]); pts[4] = (pts[4][0] + 3 * s, pts[4][1])
        o.append(shape(pts, TEAR, seed=seed + k, w=1.4 * s, shade=0.2, hi=0.3, shade_col="#9FB0A0",
                       hi_col="#F7EFDC").replace(f'fill="{TEAR}"', f'fill="{TEAR}" fill-opacity="0.75"'))
        o.append(dot(pts[3][0], pts[3][1] + 4 * s, 5 * s, TEAR) + dot(pts[3][0] - 1.5 * s, pts[3][1] + 2 * s, 1.6 * s, "#F7EFDC"))
    return "".join(o)


def _smouth(kind, x, y, s, seed):
    """small mouths that sit under a moustache or in a thin face"""
    if kind == "sadsmile":
        return ink([(x - 20 * s, y + 2 * s), (x - 6 * s, y + 7 * s), (x + 8 * s, y + 5 * s), (x + 20 * s, y - 3 * s)], w=3.4 * s,
                   seed=seed) + ink([(x - 24 * s, y + 4 * s), (x - 18 * s, y)], w=2.2 * s, seed=seed + 1)
    if kind == "tight":
        return ink([(x - 18 * s, y + 2 * s), (x, y), (x + 18 * s, y + 3 * s)], w=4.2 * s, seed=seed) + \
            ink([(x - 6 * s, y + 10 * s), (x + 8 * s, y + 10 * s)], w=1.8 * s, seed=seed + 1)
    if kind == "sob":
        return shape([(x - 18 * s, y - 2 * s), (x + 18 * s, y - 4 * s), (x + 12 * s, y + 12 * s), (x, y + 16 * s),
                      (x - 12 * s, y + 12 * s)], "#3A1410", seed=seed, w=3 * s, shade=0, hi=0)
    if kind == "shh":
        return shape(ellipse_pts(x, y, 8 * s, 7 * s, n=8), "#3A1410", seed=seed, w=3 * s, shade=0, hi=0) + \
            ink([(x - 14 * s, y - 6 * s), (x - 9 * s, y - 2 * s)], w=1.8 * s, seed=seed + 1) + \
            ink([(x + 14 * s, y - 6 * s), (x + 9 * s, y - 2 * s)], w=1.8 * s, seed=seed + 2)
    if kind == "skew":
        return ink([(x - 18 * s, y + 4 * s), (x, y + 2 * s), (x + 20 * s, y - 6 * s)], w=3.6 * s, seed=seed)
    return mouth(kind, x, y, s, seed)


def _hand_variants(seed, extra=None):
    d = {"_": g(mitten(seed + 300), 0, 10), "fist": g(mitten(seed + 310), 0, 6, 0, 0.9)}
    if extra:
        d.update(extra)
    return d


# ============================================================================= SILAS CROWE
SILAS_EXPR = {  # eye kind, brow angles (l, r), brow lift, mouth, tears
    "calm": ("hood", (6, -6), 0, "flat", False),
    "kind": ("sad", (-12, 12), -4, "sadsmile", False),
    "grief": ("sad", (-24, 24), -10, "frown", False),
    "stern": ("narrow", (20, -20), 8, "tight", False),
    "weep": ("closed", (-26, 26), -8, "sob", True),
}
EXPRESSIONS["silas"] = tuple(SILAS_EXPR)


@lru_cache(None)
@toned
def silas_head(expr):
    ek, (bl, br), lift, mk, tears = SILAS_EXPR[expr]
    o = []
    # long lank hair behind the head
    o.append(shape([(-104, -236), (-62, -298), (10, -310), (78, -288), (108, -228), (114, -150), (104, -84), (86, -96),
                    (-94, -84), (-114, -150)], DARK, seed=4401, w=4.5, shade=0.18, hi=0.08, tex="ticks", tex_n=6))
    # ear + carpenter's pencil tucked behind it
    o.append(shape(ellipse_pts(-90, -156, 18, 30, n=10), SKIN, seed=4402, w=4, shade=0.22, hi=0.05))
    o.append(ink([(-96, -168), (-86, -152), (-96, -138)], w=2.2, seed=4403))
    # collarless shirt band either side of the beard
    o.append(shape([(-70, -6), (-20, 10), (-14, 44), (-66, 34)], PAPER, seed=4404, w=3.5, shade=0.2, hi=0.05))
    o.append(shape([(70, -6), (20, 10), (14, 44), (66, 34)], PAPER, seed=4405, w=3.5, shade=0.2, hi=0.05))
    # long gaunt face
    hp = [(-74, -262), (-8, -288), (66, -270), (90, -208), (92, -150), (82, -98), (70, -48), (42, -6), (4, 12), (-36, 2),
          (-64, -40), (-80, -98), (-90, -160), (-88, -222)]
    o.append(shape(hp, SKIN, seed=4406, w=5.5, shade=0.14, hi=0.06, tex="dots", tex_n=10))
    # hollow cheeks, deep sockets, sunken temples
    o.append(_over([(-80, -136), (-54, -112), (-46, -70), (-60, -50), (-78, -90)], SOCKET, 4407))
    o.append(_over([(86, -130), (60, -108), (56, -66), (70, -54), (84, -90)], SOCKET, 4408))
    o.append(_over([(-88, -206), (-72, -214), (-74, -178), (-88, -170)], SOCKET, 4409))
    for cx, sc in ((-24, 1.0), (46, 0.92)):
        o.append(_over(ellipse_pts(cx, -170, 34 * sc, 25 * sc, n=12, lump=0.08, seed=cx + 9), SOCKET, 4410 + cx))
        o.append(_over([(cx - 34 * sc, -178), (cx, -196), (cx + 34 * sc, -180), (cx + 30 * sc, -172), (cx, -184),
                        (cx - 30 * sc, -170)], SOCKET_DK, 4412 + cx))
    # carpenter's pencil behind the ear
    o.append(tube((-126, -196), (-72, -176), 11, 10, OCHRE, 4415, wline=2.4, shade=0.3))
    o.append(shape([(-126, -201), (-140, -198), (-126, -190)], PAPER, seed=4416, w=1.8, shade=0, hi=0, smooth=False))
    # hair cap with a widow's peak and grey streaks
    o.append(shape([(-92, -168), (-94, -238), (-48, -292), (14, -304), (76, -280), (102, -214), (96, -166), (84, -214),
                    (52, -244), (14, -236), (-2, -224), (-16, -240), (-52, -246), (-80, -214)], DARK, seed=4417, w=5,
                   shade=0.16, hi=0.1, tex="ticks", tex_n=9))
    for k, (x0, col) in enumerate(((-70, GREY), (-30, "#8C8167"), (30, GREY), (66, "#8C8167"), (-54, "#14100C"),
                                   (48, "#14100C"))):
        o.append(ink([(x0 * 0.6, -292 + abs(x0) * 0.16), (x0 * 0.92, -262), (x0 * 1.12, -214 + (k % 3) * 10)],
                     w=2.6 if col != "#14100C" else 1.8, seed=4420 + k, color=col, taper=(0.3, 0.6)))
    # forehead wrinkles
    for k in range(3):
        o.append(_line([(-36 + k * 4, -226 - k * 11 + lift * 0.3), (6, -230 - k * 11 + lift * 0.6),
                        (48 - k * 6, -226 - k * 11 + lift * 0.3)], 2.0, 4430 + k, taper=(0.35, 0.35)))
    # small hooded eyes deep in their sockets
    o.append(eye(-24, -168, 0.86, ek, 4440, lid=SOCKET))
    o.append(eye(46, -168, 0.8, ek, 4442, lid=SOCKET))
    if ek != "closed":
        for cx in (-24, 46):   # heavy upper lid fold
            o.append(_line([(cx - 24, -184), (cx, -192), (cx + 22, -184)], 2.4, 4444 + cx))
    for cx, sx in ((-24, -1), (46, 1)):   # crow's feet + bags
        for k in range(3):
            o.append(_line([(cx + sx * 28, -172 + k * 8), (cx + sx * 42, -176 + k * 12)], 1.6, 4450 + k + cx))
        o.append(_line([(cx - 20, -146), (cx, -138), (cx + 20, -146)], 1.8, 4460 + cx))
    # heavy grey-shot brows
    o.append(brow(-24, -204 + lift, bl, 4470, 0.78, DARK))
    o.append(brow(46, -204 + lift, br, 4471, 0.72, DARK))
    o.append(_line([(-40, -206 + lift), (-10, -210 + lift)], 1.6, 4472, GREY))
    if expr in ("stern", "grief", "weep"):   # the furrow between the brows
        o.append(_line([(8, -206), (10, -184)], 2.2, 4473))
        o.append(_line([(18, -204), (16, -186)], 1.8, 4474))
    # long hooked nose
    o.append(shape([(10, -186), (30, -150), (46, -110), (40, -96), (24, -92), (10, -100), (14, -120)], SKIN, seed=4475,
                   w=4.5, shade=0.25, hi=0.12))
    o.append(_line([(46, -150), (66, -88), (62, -60)], 2.2, 4476))           # nasolabial fold
    o.append(_line([(-6, -130), (-28, -80), (-30, -58)], 2.0, 4477))
    if tears:
        o.append(_tears(-24, -164, 0.9, 4478) + _tears(46, -164, 0.85, 4479))
    # the long beard, dark and streaked grey, falling onto the chest
    beard = [(-92, -150), (-76, -106), (-52, -76), (-22, -62), (12, -60), (44, -66), (74, -98), (92, -150), (102, -70),
             (100, 10), (84, 78), (52, 124), (20, 150), (-6, 162), (-34, 140), (-70, 90), (-96, 16), (-104, -70)]
    o.append(shape(beard, COAL, seed=4480, w=5, shade=0.16, hi=0.08, tex="ticks", tex_n=12))
    o.append(_over([(-46, -40), (-26, -30), (-12, 60), (-6, 140), (-24, 120), (-40, 50)], "#8C8167", 4481))
    o.append(_over([(30, -36), (46, -30), (44, 50), (26, 130), (20, 96), (28, 30)], GREY, 4482, op=0.85))
    o.append(_over([(-80, -30), (-70, -20), (-66, 50), (-76, 40)], "#8C8167", 4483))
    rng = np.random.default_rng(448)
    for k in range(22):   # strands
        x0 = rng.uniform(-80, 84)
        y0 = rng.uniform(-60, 40)
        L = rng.uniform(50, 120) * (1 - max(0, y0 + 20) / 140)
        bend = rng.uniform(-14, 14)
        col = ("#14100C", "#14100C", "#8C8167", GREY)[k % 4]
        o.append(ink([(x0, y0), (x0 * 0.85 + bend, y0 + L * 0.5), (x0 * 0.6, y0 + L)], w=1.8 if col == "#14100C" else 2.2,
                     seed=4490 + k, color=col, taper=(0.3, 0.7)))
    # mouth half hidden between moustache and beard
    o.append(_smouth(mk, 16, -40, 1.15, 4520))
    # drooping moustache
    o.append(shape([(-36, -54), (-20, -80), (8, -90), (24, -84), (44, -90), (70, -76), (82, -40), (66, -48), (40, -64),
                    (14, -66), (-12, -62), (-30, -40)], COAL, seed=4525, w=4, shade=0.18, hi=0.12, tex="ticks", tex_n=5))
    o.append(_line([(-6, -78), (-18, -56)], 1.8, 4526, GREY))
    o.append(_line([(44, -80), (62, -56)], 1.8, 4527, GREY))
    return "".join(o)


@lru_cache(None)
@toned
def _hammer():
    """claw hammer, handle along +y (fits a hanging hand: grip at the origin)"""
    o = [tube((0, -30), (0, 130), 16, 14, LEATHER, 4600, wline=3, shade=0.25),
         shape([(-46, 124), (40, 124), (44, 150), (-12, 154), (-30, 166), (-54, 150)], WOOL, seed=4601, w=3.5,
               shade=0.25, hi=0.2)]
    return "".join(o)


@lru_cache(None)
@toned
def _silas_apron(W, H, seed=4700):
    """leather apron over shirt + braces, with tools in the pockets. Torso coordinates (hip = 0)."""
    o = []
    for sx in (-1, 1):   # neck straps
        o.append(shape([(sx * W * 0.36, -H * 0.78), (sx * W * 0.5, -H * 0.78), (sx * W * 0.34, -H * 1.0),
                        (sx * W * 0.2, -H * 1.0)], LEATHER, seed=seed + sx, w=2.8, shade=0.2, hi=0.1, smooth=False))
    ap = [(-W * 0.56, -H * 0.8), (W * 0.56, -H * 0.8), (W * 0.62, -H * 0.36), (W * 1.04, -H * 0.24), (W * 1.12, 70),
          (W * 1.1, 172), (0, 180), (-W * 1.1, 172), (-W * 1.12, 70), (-W * 1.04, -H * 0.24), (-W * 0.62, -H * 0.36)]
    o.append(shape(ap, LEATHER, seed=seed + 3, w=5, shade=0.14, hi=0.06, tex="ticks", tex_n=16))
    for sx in (-1, 1):   # waist ties
        o.append(ink([(sx * W * 1.02, -H * 0.24), (sx * W * 1.22, -H * 0.2), (sx * W * 1.18, -H * 0.06)], w=4, seed=seed + 5 + sx,
                     color=LEATHER, taper=(0.05, 0.6)))
    # stitched hem + bib seam
    for k in range(14):
        x = -W * 1.0 + k * W * 2.0 / 13
        o.append(_line([(x, 160 + abs(x) * -0.06), (x + 6, 160 + abs(x) * -0.06)], 1.6, seed + 10 + k, "#8A7058"))
    o.append(_line([(-W * 0.5, -H * 0.74), (W * 0.5, -H * 0.74)], 1.8, seed + 30, "#4A3628"))
    # scorch, oil stains, scratches
    o.append(_over(ellipse_pts(-W * 0.4, 110, 22, 14, n=10, lump=0.2, seed=2), "#4A3628", seed + 31))
    o.append(_over(ellipse_pts(W * 0.5, -H * 0.55, 12, 18, n=9, lump=0.25, seed=3), "#4A3628", seed + 32))
    for k in range(5):
        o.append(_line([(W * (0.1 + 0.1 * k), 120 + k * 7), (W * (0.22 + 0.1 * k), 128 + k * 6)], 1.6, seed + 33 + k, "#8A7058"))
    # tools in the bib pocket: pencil + folding rule
    o.append(tube((-W * 0.2, -H * 0.72), (-W * 0.26, -H * 0.88), 9, 8, OCHRE, seed + 40, wline=2.2))
    o.append(shape([(W * 0.06, -H * 0.66), (W * 0.26, -H * 0.66), (W * 0.24, -H * 0.86), (W * 0.08, -H * 0.86)], PAPER,
                   seed=seed + 41, w=2.4, shade=0.2, hi=0.1, smooth=False))
    for k in range(4):
        o.append(_line([(W * 0.08, -H * (0.68 + 0.04 * k)), (W * 0.14, -H * (0.68 + 0.04 * k))], 1.4, seed + 42 + k))
    o.append(shape([(-W * 0.42, -H * 0.7), (W * 0.42, -H * 0.7), (W * 0.4, -H * 0.5), (-W * 0.4, -H * 0.5)], LEATHER,
                   seed=seed + 50, w=3.2, shade=0.25, hi=0.1, smooth=False))
    # big front pocket with three compartments; chisel, awl and nails poking out
    o.append(tube((-W * 0.6, 10), (-W * 0.66, -50), 14, 12, "#5A4230", seed + 60, wline=2.6))
    o.append(shape([(-W * 0.72, -46), (-W * 0.58, -50), (-W * 0.6, -84), (-W * 0.68, -84)], WOOL, seed=seed + 61, w=2.4,
                   shade=0.25, hi=0.2, smooth=False))
    o.append(tube((-W * 0.06, 10), (-W * 0.02, -34), 13, 11, OCHRE, seed + 62, wline=2.4))
    o.append(_line([(-W * 0.02, -34), (0, -70)], 3, seed + 63, WOOL))
    for k in range(3):
        o.append(_line([(W * 0.5 + k * 8, 14), (W * 0.48 + k * 9, -22)], 2.8, seed + 64 + k, WOOL))
        o.append(dot(W * 0.48 + k * 9, -24, 4, WOOL))
    o.append(shape([(-W * 0.98, 0), (W * 0.98, 0), (W * 0.96, 96), (-W * 0.96, 96)], LEATHER, seed=seed + 70, w=3.6,
                   shade=0.22, hi=0.12, smooth=False))
    for x in (-W * 0.34, W * 0.3):
        o.append(_line([(x, 4), (x + 2, 94)], 2.4, seed + 71 + int(x)))
    for x, y in ((-W * 0.94, 6), (W * 0.94, 6), (-W * 0.34, 6), (W * 0.3, 6)):
        o.append(dot(x, y, 4, OCHRE) + dot(x - 1, y - 1, 1.5, GOLD_HI))
    for k in range(18):   # pocket stitches
        x = -W * 0.9 + k * W * 1.8 / 17
        o.append(_line([(x, 88), (x + 5, 88)], 1.4, seed + 80 + k, "#8A7058"))
    return "".join(o)


@lru_cache(None)
@toned
def silas_rig():
    heads = {e: silas_head(e) for e in SILAS_EXPR}
    heads["_"] = heads["calm"]
    W, H, arm, aw = 66, 330, 138, 34
    rig = human(heads, dict(w=W, h=H, belly=0, top=PAPER, seed=4300, leg=232, arm=arm, tunic=False, pants=DARK,
                            puttee=DARK, leg_w=40, arm_w=aw, suspenders=True, pattern=None))
    parts = _parts(rig)
    rig.draw["_"] = rig.draw["_"] + _silas_apron(W, H)
    # rolled shirt sleeves: bone upper arm with a thick cuff, bare sinewy forearm
    for side, sd in (("f", 4320), ("b", 4330)):
        up = tube((0, 0), (0, arm), aw, aw * 0.85, PAPER, sd, bend=-4)
        cuff = shape([(-aw * 0.62, arm - 30), (aw * 0.62, arm - 34), (aw * 0.6, arm - 4), (-aw * 0.6, arm - 2)], PAPER,
                     seed=sd + 1, w=3.4, shade=0.25, hi=0.1)
        fold = _line([(-aw * 0.5, arm - 18), (aw * 0.5, arm - 20)], 1.8, sd + 2, tone(PAPER)[1])
        parts["arm_" + side].draw = {"_": up + cuff + fold}
        fa = tube((0, 0), (0, arm * 0.9), aw * 0.62, aw * 0.5, SKIN, sd + 5, bend=3)
        hairs = "".join(_line([(-6 + k * 5, 30 + k * 16), (-2 + k * 5, 40 + k * 16)], 1.4, sd + 10 + k) for k in range(4))
        vein = _line([(4, 20), (8, 60), (4, 100)], 1.4, sd + 20, SOCKET)
        parts["fore_" + side].draw = {"_": fa + hairs + vein}
    big = 1.12   # big knuckly hands
    parts["hand"].draw = {"_": g(mitten(4600 + 300), 0, 10, 0, big), "fist": g(mitten(4610), 0, 6, 0, big * 0.9),
                          "hammer": _hammer() + g(mitten(4610), 0, 6, 0, big * 0.9)}
    parts["hand_b"].draw = {"_": g(mitten(4620), 0, 10, 0, big)}
    return rig


@lru_cache(None)
@toned
def silas_back(lift=0.0):
    """Silas seen from behind at a workbench (bench not included: draw this IN FRONT of a bench).
    lift 0..1 raises the hammer arm (animate it: lift = max(0, sin(t*5)) for hammering).
    Origin = floor between his boots; same rig units as silas_rig() (about 880 tall)."""
    o = []
    # legs + boots
    for sx in (-1, 1):
        o.append(tube((sx * 28, -266), (sx * 32, -40), 44, 34, DARK, 4800 + sx, shade=0.2))
        o.append(shape([(sx * 32 - 26, -46), (sx * 32 + 26, -46), (sx * 32 + 30, 0), (sx * 32 - 30, 0)], UMBER,
                       seed=4803 + sx, w=4, shade=0.2, hi=0.1))
    # apron skirt seen from behind: only the edges wrap round the hips
    for sx in (-1, 1):
        o.append(shape([(sx * 62, -330), (sx * 78, -330), (sx * 82, -100), (sx * 60, -96)], LEATHER, seed=4806 + sx,
                       w=3.4, shade=0.25, hi=0.1))
    # back + braces (an X between the shoulder blades)
    bk = [(-62, -270), (-70, -420), (-66, -560), (-48, -598), (0, -606), (48, -598), (66, -560), (70, -420), (62, -270)]
    o.append(shape(bk, PAPER, seed=4810, w=5, shade=0.14, hi=0.06, tex="dots", tex_n=10))
    for k in range(4):   # shirt folds pulled by the arms
        o.append(_line([(-40 + k * 26, -560), (-30 + k * 22, -470), (-36 + k * 24, -360)], 2.0, 4811 + k, tone(PAPER)[1]))
    for sx in (-1, 1):
        o.append(shape([(sx * 40 - 9, -600), (sx * 40 + 9, -600), (sx * -16 + 9, -300), (sx * -16 - 9, -300)], UMBER,
                       seed=4820 + sx, w=2.8, shade=0.2, hi=0.1, smooth=False))
    o.append(shape(ellipse_pts(0, -460, 16, 14, n=8), OCHRE, seed=4823, w=2.4, shade=0.2, hi=0.3))
    # waistband + apron strings tied in a bow at the small of the back
    o.append(shape([(-66, -300), (66, -300), (64, -270), (-64, -270)], LEATHER, seed=4825, w=3.4, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(shape(ellipse_pts(-20, -286, 22, 12, n=9, rot=-0.3), LEATHER, seed=4826, w=2.8, shade=0.2, hi=0.1))
    o.append(shape(ellipse_pts(20, -286, 22, 12, n=9, rot=0.3), LEATHER, seed=4827, w=2.8, shade=0.2, hi=0.1))
    o.append(ink([(-4, -280), (-16, -236), (-8, -210)], w=5, seed=4828, color=LEATHER, taper=(0.1, 0.6)))
    o.append(ink([(4, -280), (18, -230), (14, -200)], w=5, seed=4829, color=LEATHER, taper=(0.1, 0.6)))
    # neck strap of the apron + shirt collar
    o.append(ink([(-30, -606), (0, -616), (30, -606)], w=7, seed=4830, color=LEATHER, taper=(0.05, 0.05)))
    # left arm reaching forward onto the bench: only the shoulder + elbow show
    o.append(tube((-64, -580), (-92, -430), 36, 30, PAPER, 4835, bend=-6))
    o.append(shape([(-108, -470), (-76, -474), (-74, -440), (-106, -434)], PAPER, seed=4836, w=3, shade=0.25, hi=0.1))
    o.append(tube((-92, -440), (-70, -380), 22, 18, SKIN, 4837))
    # right arm: lift 0 = forearm resting forward on the bench, 1 = hammer raised over the shoulder
    S = np.array([62.0, -578.0])
    E = S + np.array([40 + 50 * lift, 136 - 170 * lift])
    Hd = E + np.array([-18 + 8 * lift, 58 - 216 * lift])
    o.append(tube(tuple(S), tuple(E), 36, 30, PAPER, 4840, bend=-4))
    d = (E - S) / np.linalg.norm(E - S)
    n = np.array([-d[1], d[0]])
    cuff = [tuple(E - d * 30 + n * 21), tuple(E - d * 30 - n * 21), tuple(E - d * 4 - n * 20), tuple(E - d * 4 + n * 20)]
    o.append(shape(cuff, PAPER, seed=4841, w=3, shade=0.25, hi=0.1))
    if lift > 0.15:   # the hammer shows above the shoulder only once it is raised
        u = (Hd - E) / np.linalg.norm(Hd - E)
        ang = np.degrees(np.arctan2(-u[0], u[1]))
        o.append(g(_hammer(), Hd[0], Hd[1], ang))
    o.append(tube(tuple(E), tuple(Hd), 22, 18, SKIN, 4842))
    if lift > 0.15:   # a fist wrapped round the handle
        u = (Hd - E) / np.linalg.norm(Hd - E)
        ang = np.degrees(np.arctan2(-u[0], u[1]))
        fist = (shape(ellipse_pts(0, 6, 22, 26, n=10), SKIN, seed=4843, w=3.2, shade=0.25, hi=0.12) +
                "".join(_line([(-16, k * 10 - 6), (14, k * 10 - 4)], 1.6, 4844 + k) for k in range(3)))
        o.append(g(fist, Hd[0], Hd[1], ang))
    # back of the head: lank hair over the collar, ears, the beard showing past the jaw
    for sx in (-1, 1):
        o.append(shape([(sx * 70, -730), (sx * 96, -700), (sx * 92, -650), (sx * 70, -640), (sx * 62, -690)], COAL,
                       seed=4850 + sx, w=3.4, shade=0.2, hi=0.08))
        o.append(shape(ellipse_pts(sx * 86, -760, 16, 28, n=10), SKIN, seed=4852 + sx, w=3.6, shade=0.25, hi=0.05))
    o.append(shape([(-28, -640), (28, -640), (24, -600), (-24, -600)], SKIN, seed=4855, w=3, shade=0.3, hi=0))  # nape
    hb = [(-86, -700), (-94, -790), (-70, -862), (0, -892), (70, -862), (94, -790), (86, -700), (78, -648), (60, -664),
          (46, -622), (24, -650), (4, -612), (-18, -646), (-40, -618), (-58, -660), (-78, -640)]
    o.append(shape(hb, DARK, seed=4856, w=5, shade=0.16, hi=0.1, tex="ticks", tex_n=10))
    for k in range(9):
        x = -70 + k * 17
        col = (GREY, "#14100C", "#8C8167")[k % 3]
        o.append(ink([(x * 0.6, -880), (x * 0.95, -790), (x * 0.9, -640)], w=2.2, seed=4860 + k, color=col,
                     taper=(0.2, 0.6)))
    o.append(tube((-132, -790), (-80, -770), 11, 10, OCHRE, 4870, wline=2.4, shade=0.3))   # the pencil
    return "".join(o)


@toned
def silas_silhouette(pose=None, expr="stern", hammer=True, col=INK, op=1.0, fid="silsil"):
    """Silas as a flat black cut-out (for shadows on walls, drawings, doorways). Same origin/scale as the rig
    (hip at 0,0) - place it with rig.place(). Give each silhouette in a frame its own fid."""
    from chars import person
    svg = person(silas_rig(), pose or {"arm_f": -10, "fore_f": -20}, expr, hand="hammer" if hammer else None)
    r, gg, b = (int(col[i:i + 2], 16) / 255 for i in (1, 3, 5))
    flt = (f'<filter id="{fid}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 {r:.3f}  0 0 0 0 {gg:.3f}  '
           f'0 0 0 0 {b:.3f}  0 0 0 {op} 0"/></filter>')
    return f'{flt}<g filter="url(#{fid})">{svg}</g>'


# ============================================================================= CLARA (child, 1882)
CLARA_CHILD_EXPR = dict(K.JUNE_EXPR)
CLARA_CHILD_EXPR["sad"] = ("sad", (-18, 18), -6, "frown")
EXPRESSIONS["clara_child"] = tuple(CLARA_CHILD_EXPR)


@lru_cache(None)
@toned
def clara_child_head(expr):
    """June's face (same eyes, freckles, braids, red ribbon) with an 1880s centre parting and a lace collar."""
    ek, (bl, br), lift, mk = CLARA_CHILD_EXPR[expr]
    o = []
    for k in range(5):   # back braid, one link longer than June's
        o.append(shape(ellipse_pts(-104 - k * 4, -86 + k * 34, 22, 20, n=9), HAIR, seed=4900 + k, w=3.5, shade=0.2, hi=0.1))
    o.append(shape([(-130, 86), (-98, 80), (-88, 104), (-114, 100), (-136, 112)], BRICK, seed=4906, w=3, shade=0.2, hi=0.15))
    o.append(shape(ellipse_pts(-106, -122, 22, 30, n=10), SKIN, seed=4907, w=4, shade=0.2, hi=0.05))
    hp = [(-90, -200), (0, -222), (88, -198), (116, -120), (108, -48), (70, 4), (0, 18), (-70, 4), (-110, -50), (-116, -130)]
    o.append(shape(hp, SKIN, seed=4908, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=10))
    o.append("".join(dot(20 + np.cos(k * 1.7) * 30, -62 + np.sin(k * 2.3) * 10, 2.6, tone(SKIN)[1]) for k in range(7)))
    o.append("".join(dot(-60 + np.cos(k * 1.3) * 16, -64 + np.sin(k * 2.1) * 8, 2.4, tone(SKIN)[1]) for k in range(5)))
    # smooth hair, centre parting, pulled tight to the braids (no fringe)
    o.append(shape([(-116, -110), (-110, -196), (-50, -234), (0, -240), (56, -232), (108, -196), (118, -120), (100, -150),
                    (70, -184), (24, -196), (4, -206), (-16, -196), (-60, -186), (-100, -150)], HAIR, seed=4910, w=5,
                   shade=0.18, hi=0.12, tex="ticks", tex_n=6))
    o.append(ink([(2, -238), (4, -206)], w=3, seed=4911))
    for k in range(8):
        sx = -1 if k < 4 else 1
        j = k % 4
        o.append(ink([(sx * (8 + j * 6), -232 + j * 2), (sx * (40 + j * 18), -214 + j * 6), (sx * (80 + j * 8), -170 + j * 12)],
                     w=1.8, seed=4912 + k, color="#2E2018", taper=(0.3, 0.6)))
    o.append(eye(-22, -112, 1.25, ek, 3030, lid=SKIN))
    o.append(eye(54, -112, 1.12, ek, 3040, lid=SKIN))
    o.append(brow(-22, -150 + lift, bl, 3050, 0.75, HAIR))
    o.append(brow(54, -150 + lift, br, 3051, 0.7, HAIR))
    o.append(shape(ellipse_pts(20, -74, 14, 11, n=8), SKIN, seed=3060, w=3.5, shade=0.25, hi=0.2))
    o.append(mouth(mk, 18, -28, 1.0, 3070))
    o.append("".join(dot(86 + k * 5, -70 + k * 4, 3, CHEEK) for k in range(4)))
    for k in range(4):   # front braid + ribbon
        o.append(shape(ellipse_pts(92 + k * 3, -60 + k * 32, 20, 18, n=9), HAIR, seed=4920 + k, w=3.5, shade=0.2, hi=0.1))
    o.append(shape([(80, 70), (112, 66), (124, 92), (98, 86), (76, 96)], BRICK, seed=4925, w=3, shade=0.2, hi=0.15))
    for k in range(4):
        for sx, bx in ((-1, -104), (1, 92)):
            yy = -86 + k * 34 if sx < 0 else -60 + k * 32
            o.append(ink([(bx - 14, yy - 8), (bx + 2, yy + 6), (bx + 14, yy - 2)], w=1.8, seed=4930 + k * 2 + (sx > 0),
                         color="#2E2018"))
    if ek not in ("closed", "happy"):
        for ex, sc in ((-22, 1.25), (54, 1.12)):
            for k in range(3):
                o.append(ink([(ex - 12 * sc + k * 9 * sc, -112 - 12 * sc), (ex - 16 * sc + k * 9 * sc, -112 - 20 * sc)],
                             w=2, seed=3240 + k + ex, taper=(0.2, 0.8)))
    # high round lace collar of the dress, with a cameo button
    o.append(shape([(-60, -2), (0, 14), (60, -2), (70, 30), (0, 50), (-70, 30)], PAPER, seed=4940, w=3.5, shade=0.15, hi=0.1))
    for k in range(9):
        x = -60 + k * 15
        o.append(ink([(x - 7, 34 + abs(x) * -0.1), (x, 44 - abs(x) * 0.2), (x + 7, 34 + abs(x) * -0.1)], w=1.6,
                     seed=4941 + k, color=tone(PAPER)[1]))
    o.append(shape(ellipse_pts(0, 30, 9, 11, n=8), OCHRE, seed=4955, w=2.4, shade=0.25, hi=0.3))
    return "".join(o)


@lru_cache(None)
@toned
def _pinafore(W, H, sk, seed=4960):
    """white pinafore over the dress: ruffled shoulder straps, bib, apron skirt with eyelets + lace hem"""
    o = []
    sk_pts = [(-W * 0.78, -H * 0.2), (W * 0.8, -H * 0.2), (W * 0.96, sk * 0.5), (W * 1.02, sk * 0.82), (0, sk * 0.86),
              (-W * 1.0, sk * 0.82), (-W * 0.94, sk * 0.5)]
    o.append(shape(sk_pts, PAPER, seed=seed, w=4.2, shade=0.16, hi=0.08, tex="ticks", tex_n=6))
    for k in range(3):
        x = -W * 0.45 + k * W * 0.45
        o.append(_line([(x, -H * 0.12), (x * 1.2, sk * 0.78)], 2.0, seed + 1 + k, tone(PAPER)[1]))
    for k in range(13):   # lace hem scallops + eyelets
        x = -W * 0.96 + k * W * 1.92 / 12
        y = sk * 0.83 + (4 if abs(x) < W * 0.5 else 0)
        o.append(ink([(x - 7, y - 2), (x, y + 9), (x + 7, y - 2)], w=1.8, seed=seed + 10 + k, color=tone(PAPER)[1]))
        o.append(dot(x, y - 12, 2.2, tone(PAPER)[1]))
    bib = [(-W * 0.5, -H * 0.86), (W * 0.5, -H * 0.86), (W * 0.56, -H * 0.18), (-W * 0.56, -H * 0.18)]
    o.append(shape(bib, PAPER, seed=seed + 30, w=3.8, shade=0.14, hi=0.08))
    for sx in (-1, 1):   # ruffles over the shoulders
        for k in range(4):
            o.append(shape(ellipse_pts(sx * (W * 0.62 + k * 4), -H * (0.96 - k * 0.1), 20, 14, n=9, rot=sx * 0.4), PAPER,
                           seed=seed + 40 + k + (sx > 0) * 5, w=2.6, shade=0.2, hi=0.1))
    o.append(shape([(-W * 0.8, -H * 0.24), (W * 0.82, -H * 0.24), (W * 0.8, -H * 0.15), (-W * 0.78, -H * 0.15)], PAPER,
                   seed=seed + 50, w=3, shade=0.25, hi=0.1, smooth=False))
    for k in range(4):
        o.append(dot(0, -H * (0.76 - k * 0.14), 4, tone(PAPER)[1]) + dot(-1, -H * (0.76 - k * 0.14) - 1, 1.4, "#F7EFDC"))
    return "".join(o)


@lru_cache(None)
@toned
def clara_child_rig():
    heads = {e: clara_child_head(e) for e in CLARA_CHILD_EXPR}
    heads["_"] = heads["calm"]
    W, H, sk = 74, 190, 112
    rig = human(heads, dict(w=W, h=H, belly=4, top=LEATHER, seed=4980, leg=104, arm=88, tunic=False, pants=DARK,
                            puttee=DARK, leg_w=28, arm_w=32, skirt=sk, skirt_col=LEATHER))
    rig.draw["_"] = rig.draw["_"] + _pinafore(W, H, sk)
    return rig


# ============================================================================= CLARA (adult, 1904)
CLARA_EXPR = {   # eye kind, brows, lift, mouth
    "calm": ("hood", (4, -4), 0, "smile"),
    "worried": ("sad", (-16, 16), -6, "wobble"),
    "sad": ("sad", (-24, 24), -2, "frown"),
    "ghost": ("blank", (-10, 10), -4, "o"),
}
EXPRESSIONS["clara"] = tuple(CLARA_EXPR)


def _blank_eye(cx, cy, s, seed):
    """a lost soul's eye: no pupil, a dark ring beneath"""
    return (_over(ellipse_pts(cx, cy + 4 * s, 22 * s, 18 * s, n=10), SOCKET_DK, seed + 1) +
            shape(ellipse_pts(cx, cy, 14 * s, 12 * s, n=10), "#F7EFDC", seed=seed, w=2.8 * s, shade=0.1, hi=0,
                  shade_col=TEAR) + _line([(cx - 16 * s, cy - 8 * s), (cx + 16 * s, cy - 9 * s)], 3.6 * s, seed + 2))


@lru_cache(None)
@toned
def clara_head(expr):
    ek, (bl, br), lift, mk = CLARA_EXPR[expr]
    skin = PALE if expr == "ghost" else SKIN
    o = []
    # Gibson-girl pompadour + top bun
    o.append(shape(ellipse_pts(4, -268, 64, 42, n=12, lump=0.08, seed=4), HAIR, seed=5101, w=4.5, shade=0.2, hi=0.1,
                   tex="ticks", tex_n=6))
    o.append(shape([(-108, -100), (-118, -180), (-90, -236), (0, -258), (92, -236), (118, -178), (110, -100)], HAIR,
                   seed=5102, w=5, shade=0.18, hi=0.1))
    o.append(shape(ellipse_pts(-96, -116, 18, 26, n=10), skin, seed=5103, w=4, shade=0.2, hi=0.05))
    hp = [(-84, -206), (0, -224), (84, -204), (102, -130), (94, -54), (58, 2), (0, 16), (-58, 2), (-94, -54), (-104, -136)]
    o.append(shape(hp, skin, seed=5104, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=8))
    # June's freckles (the family face)
    o.append("".join(dot(20 + np.cos(k * 1.7) * 28, -66 + np.sin(k * 2.3) * 9, 2.4, tone(skin)[1]) for k in range(7)))
    o.append("".join(dot(-54 + np.cos(k * 1.3) * 15, -68 + np.sin(k * 2.1) * 7, 2.2, tone(skin)[1]) for k in range(5)))
    # swept-up front hair rolling back from the brow
    o.append(shape([(-104, -132), (-100, -200), (-60, -244), (0, -256), (62, -246), (104, -200), (106, -132), (88, -168),
                    (50, -192), (0, -198), (-50, -192), (-86, -168)], HAIR, seed=5105, w=5, shade=0.18, hi=0.12,
                   tex="ticks", tex_n=6))
    for k in range(8):
        x = -84 + k * 24
        o.append(ink([(x * 0.9, -186 - (90 - abs(x)) * 0.1), (x * 0.8, -226), (x * 0.3, -254)], w=1.8, seed=5110 + k,
                     color="#2E2018", taper=(0.3, 0.6)))
    o.append(ink([(-30, -296), (0, -306), (34, -296)], w=1.8, seed=5119, color="#2E2018"))
    if ek == "blank":
        o.append(_blank_eye(-20, -116, 1.15, 5120) + _blank_eye(50, -116, 1.05, 5124))
    else:
        o.append(eye(-20, -116, 1.15, ek, 5120, lid=skin))
        o.append(eye(50, -116, 1.05, ek, 5124, lid=skin))
        for ex, sc in ((-20, 1.15), (50, 1.05)):
            for k in range(2):
                o.append(ink([(ex - 8 * sc + k * 10 * sc, -116 - 12 * sc), (ex - 12 * sc + k * 10 * sc, -116 - 19 * sc)],
                             w=1.8, seed=5128 + k + ex, taper=(0.2, 0.8)))
    o.append(brow(-20, -152 + lift, bl, 5130, 0.62, HAIR))
    o.append(brow(50, -152 + lift, br, 5131, 0.58, HAIR))
    o.append(shape([(14, -110), (34, -78), (26, -68), (12, -74)], skin, seed=5132, w=3.8, shade=0.25, hi=0.12))
    o.append(mouth(mk, 18, -32, 0.9, 5133))
    if expr != "ghost":
        o.append("".join(dot(78 + k * 5, -72 + k * 4, 2.6, CHEEK) for k in range(4)))
    else:
        for cx in (-20, 50):
            o.append(_line([(cx - 18, -92), (cx, -86), (cx + 18, -92)], 2.0, 5134 + cx, SOCKET_DK))
    o.append(_line([(-30, -56), (-24, -36)], 1.8, 5136))
    # high boned lace collar up to the jaw, cameo brooch
    o.append(shape([(-46, -10), (0, 4), (46, -10), (50, 52), (0, 60), (-50, 52)], PAPER, seed=5140, w=3.6, shade=0.16,
                   hi=0.08))
    for k in range(4):
        o.append(_line([(-40 + k * 26, -2), (-40 + k * 26, 50)], 1.6, 5141 + k, tone(PAPER)[1]))
    for k in range(8):
        x = -44 + k * 12.5
        o.append(ink([(x - 6, -6 + abs(x) * -0.2), (x, 2 - abs(x) * 0.25), (x + 6, -6 + abs(x) * -0.2)], w=1.6,
                     seed=5150 + k, color=tone(PAPER)[1]))
    o.append(shape(ellipse_pts(0, 64, 16, 20, n=10), OCHRE, seed=5160, w=3, shade=0.25, hi=0.3, hi_col=GOLD_HI))
    o.append(shape(ellipse_pts(0, 64, 9, 13, n=9), PAPER, seed=5161, w=0, outline=False, shade=0.2, hi=0))
    o.append(_over(ellipse_pts(2, 62, 4, 7, n=7), tone(PAPER)[1], 5162))
    return "".join(o)


@lru_cache(None)
@toned
def clara_adult_rig():
    heads = {e: clara_head(e) for e in CLARA_EXPR}
    heads["_"] = heads["calm"]
    W, H = 86, 250
    rig = human(heads, dict(w=W, h=H, belly=4, top=PAPER, seed=5200, leg=150, arm=106, tunic=False, pants=BRICK,
                            puttee=UMBER, leg_w=42, arm_w=44, skirt=162, skirt_col=BRICK, pattern="pinstripe"))
    extra = []
    # 1904 shirtwaist: pin-tucked front, a dark belt at a narrow waist
    for k in range(4):
        x = -W * 0.3 + k * W * 0.2
        extra.append(_line([(x, -H * 0.94), (x * 1.06, -H * 0.3)], 1.8, 5210 + k, tone(PAPER)[1]))
    extra.append(shape([(-W * 0.9, -H * 0.2), (W * 0.92, -H * 0.22), (W * 0.9, -H * 0.1), (-W * 0.88, -H * 0.08)], COAL,
                       seed=5220, w=3.4, shade=0.2, hi=0.12))
    extra.append(shape([(-10, -H * 0.23), (14, -H * 0.24), (14, -H * 0.08), (-10, -H * 0.07)], OCHRE, seed=5221, w=2.4,
                       shade=0.25, hi=0.25))
    rig.draw["_"] = rig.draw["_"] + "".join(extra)
    parts = _parts(rig)
    for side, sd in (("f", 5230), ("b", 5240)):   # leg-o'-mutton sleeves: puffed above, tight below
        up = tube((0, 0), (0, 106), 58, 40, PAPER, sd, bend=-6)
        parts["arm_" + side].draw = {"_": up + _line([(-20, 20), (-8, 70)], 1.8, sd + 1, tone(PAPER)[1]) +
                                     _line([(14, 16), (10, 60)], 1.8, sd + 2, tone(PAPER)[1])}
        fa = tube((0, 0), (0, 95), 32, 28, PAPER, sd + 5, bend=3)
        cuff = shape([(-17, 78), (17, 78), (17, 96), (-17, 96)], PAPER, seed=sd + 6, w=2.6, shade=0.25, hi=0.1, smooth=False)
        parts["fore_" + side].draw = {"_": fa + cuff + "".join(dot(0, 82 + k * 6, 2, tone(PAPER)[1]) for k in range(2))}
    return rig


# ============================================================================= SHERIFF PELL (1931)
PELL_EXPR = {   # eye kind (l, r), brows, lift (l, r), mouth
    "neutral": (("hood", "hood"), (6, -6), (0, 0), "flat"),
    "doubtful": (("narrow", "side"), (14, -26), (6, -14), "skew"),
    "stern": (("narrow", "narrow"), (20, -20), (8, 8), "frown"),
}
EXPRESSIONS["pell"] = tuple(PELL_EXPR)


@lru_cache(None)
@toned
def _pell_hat():
    o = []
    brim = [(-210, -186), (-120, -206), (0, -212), (120, -206), (214, -184), (190, -168), (100, -176), (0, -178),
            (-100, -176), (-190, -168)]
    crown = [(-104, -186), (-110, -270), (-80, -316), (-20, -300), (0, -320), (24, -302), (84, -318), (110, -272),
             (106, -186)]
    o.append(shape(crown, LEATHER, seed=5301, w=5, shade=0.16, hi=0.1, tex="ticks", tex_n=6))
    o.append(_line([(-30, -304), (0, -282), (30, -304)], 2.6, 5302, "#4A3628"))      # the pinch
    o.append(shape([(-106, -216), (106, -216), (106, -190), (-106, -190)], COAL, seed=5303, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(shape(brim, LEATHER, seed=5304, w=5, shade=0.18, hi=0.12))
    o.append(_line([(-190, -176), (0, -186), (190, -176)], 1.8, 5305, "#4A3628"))
    for k in range(5):   # sweat stains + dents
        o.append(_line([(-70 + k * 34, -212), (-64 + k * 34, -230)], 1.6, 5306 + k, "#4A3628"))
    return "".join(o)


@lru_cache(None)
@toned
def pell_head(expr):
    (el, er), (bl, br), (ll, lr), mk = PELL_EXPR[expr]
    o = []
    for sx in (-1, 1):   # ears
        o.append(shape(ellipse_pts(sx * 118, -120, 22, 32, n=10), SKIN, seed=5320 + sx, w=4, shade=0.2, hi=0.05))
    # big broad face with jowls and a double chin
    hp = [(-104, -200), (0, -214), (104, -200), (122, -130), (120, -60), (100, -10), (60, 22), (0, 34), (-60, 22),
          (-100, -10), (-120, -60), (-122, -130)]
    o.append(shape(hp, SKIN, seed=5323, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=12))
    o.append(_line([(-70, 20), (0, 46), (70, 20)], 2.6, 5324))
    o.append(_line([(-98, -40), (-84, 4)], 2.2, 5325))
    o.append(_line([(98, -40), (84, 4)], 2.2, 5326))
    # cropped greying sideburns
    for sx in (-1, 1):
        o.append(shape([(sx * 104, -190), (sx * 120, -180), (sx * 120, -130), (sx * 108, -128)], GREY, seed=5327 + sx,
                       w=3, shade=0.2, hi=0.1))
    o.append(eye(-30, -136, 1.0, el, 5330, lid=SKIN))
    o.append(eye(44, -136, 0.95, er, 5332, lid=SKIN))
    for cx, sx in ((-30, -1), (44, 1)):   # squint lines from years of sun
        for k in range(3):
            o.append(_line([(cx + sx * 22, -138 + k * 8), (cx + sx * 36, -142 + k * 13)], 1.6, 5334 + k + cx))
    o.append(brow(-30, -166 + ll, bl, 5340, 0.8, GREY))
    o.append(brow(44, -166 + lr, br, 5341, 0.76, GREY))
    # bulbous nose, ruddy
    o.append(shape(ellipse_pts(10, -92, 26, 22, n=10), SKIN, seed=5342, w=4.5, shade=0.25, hi=0.2))
    o.append("".join(dot(-6 + k * 9, -86 + (k % 2) * 6, 2.2, CHEEK) for k in range(4)))
    o.append(_over(ellipse_pts(-62, -80, 18, 10, n=8), CHEEK, 5343, op=0.6))
    o.append(_over(ellipse_pts(80, -80, 18, 10, n=8), CHEEK, 5344, op=0.6))
    o.append(_smouth(mk, 12, -30, 1.0, 5345))
    # droopy moustache, ends hanging past the mouth
    o.append(shape([(-58, -6), (-48, -52), (-20, -70), (10, -66), (40, -72), (68, -54), (78, -4), (64, -10), (52, -42),
                    (12, -50), (-30, -44), (-46, -10)], GREY, seed=5350, w=4.2, shade=0.2, hi=0.12, tex="ticks", tex_n=8))
    for k in range(5):
        o.append(_line([(-30 + k * 20, -60), (-34 + k * 21, -44)], 1.6, 5351 + k, "#8C8167"))
    o.append(shape([(-60, 30), (-10, 44), (-6, 70), (-56, 60)], KHAKI, seed=5360, w=3.5, shade=0.2, hi=0.05))   # collar
    o.append(shape([(60, 30), (10, 44), (6, 70), (56, 60)], KHAKI, seed=5361, w=3.5, shade=0.2, hi=0.05))
    o.append(shape([(-12, 44), (12, 44), (10, 70), (-10, 70)], COAL, seed=5362, w=2.6, shade=0.2, hi=0.1))   # tie knot
    o.append(_pell_hat())
    return "".join(o)


@lru_cache(None)
@toned
def _star(r=30, seed=5400):
    pts = []
    for k in range(10):
        a = -np.pi / 2 + k * np.pi / 5
        rr = r if k % 2 == 0 else r * 0.45
        pts.append((np.cos(a) * rr, np.sin(a) * rr))
    o = [shape(pts, OCHRE, seed=seed, w=2.8, shade=0.25, hi=0.3, hi_col=GOLD_HI, smooth=False)]
    for k in range(5):
        a = -np.pi / 2 + k * 2 * np.pi / 5
        o.append(dot(np.cos(a) * r * 0.95, np.sin(a) * r * 0.95, 3.4, OCHRE))
    o.append(dot(0, 0, 5, "#946222"))
    return "".join(o)


@lru_cache(None)
@toned
def pell_rig():
    heads = {e: pell_head(e) for e in PELL_EXPR}
    heads["_"] = heads["neutral"]
    W, H, belly = 112, 300, 46
    rig = human(heads, dict(w=W, h=H, belly=belly, top=KHAKI, seed=5500, leg=176, arm=122, tunic=True, pants=OLIVE,
                            puttee=OLIVE, leg_w=58, arm_w=54))
    extra = []
    extra.append(shape([(-10, -H * 0.98), (10, -H * 0.98), (18, -H * 0.62), (0, -H * 0.54), (-16, -H * 0.62)], COAL,
                       seed=5510, w=3, shade=0.2, hi=0.12))                                             # necktie
    extra.append(g(_star(), -W * 0.5, -H * 0.66))
    # low-slung gun belt with cartridge loops and a holster on the hip
    gb = [(-W * 0.96, -H * 0.08), (W * 0.98 + belly * 0.5, -H * 0.1), (W * 0.96 + belly * 0.4, H * 0.04),
          (-W * 0.92, H * 0.06)]
    extra.append(shape(gb, LEATHER, seed=5520, w=3.6, shade=0.22, hi=0.12))
    for k in range(9):
        x = -W * 0.8 + k * 22
        extra.append(shape([(x, -H * 0.08), (x + 12, -H * 0.08), (x + 12, H * 0.03), (x, H * 0.03)], "#4A3628", seed=5521 + k,
                           w=1.6, shade=0, hi=0, smooth=False) + dot(x + 6, -H * 0.06, 3, OCHRE))
    extra.append(shape([(W * 0.62, -H * 0.02), (W * 1.0, -H * 0.02), (W * 1.04, H * 0.42), (W * 0.82, H * 0.5),
                        (W * 0.66, H * 0.4)], LEATHER, seed=5540, w=3.6, shade=0.22, hi=0.12))          # holster
    extra.append(shape([(W * 0.68, -H * 0.02), (W * 0.78, -H * 0.16), (W * 0.98, -H * 0.14), (W * 0.94, -H * 0.02)],
                       "#2A2A22", seed=5541, w=3, shade=0.2, hi=0.2, hi_col="#5A4F3C"))                  # revolver grip
    extra.append(_line([(W * 0.72, H * 0.1), (W * 0.96, H * 0.08)], 1.8, 5542, "#4A3628"))
    extra.append(shape(ellipse_pts(0, -H * 0.02, 16, 12, n=8), OCHRE, seed=5543, w=2.6, shade=0.25, hi=0.3))
    rig.draw["_"] = rig.draw["_"] + "".join(extra)
    return rig


# ============================================================================= MISS AVERY (librarian)
AVERY_EXPR = {   # eye kind, brows, lift, mouth, pale
    "calm": ("hood", (4, -4), 0, "flat", False),
    "pale": ("tiny", (-22, 22), -10, "wobble", True),
    "whisper": ("side", (-8, 8), -2, "shh", False),
}
AVERY_EXPR["afraid"] = AVERY_EXPR["pale"]
EXPRESSIONS["avery"] = tuple(AVERY_EXPR)


@lru_cache(None)
@toned
def avery_head(expr):
    ek, (bl, br), lift, mk, pale = AVERY_EXPR[expr]
    skin = PALE if pale else SKIN
    o = []
    o.append(shape(ellipse_pts(4, -246, 50, 40, n=12, lump=0.1, seed=7), GREY, seed=5601, w=4.5, shade=0.2, hi=0.12,
                   tex="ticks", tex_n=6))                                                                  # top bun
    o.append(tube((-40, -280), (44, -226), 6, 6, OCHRE, 5602, wline=1.8, shade=0.3))                      # hairpin
    o.append(shape(ellipse_pts(-84, -112, 16, 26, n=10), skin, seed=5603, w=4, shade=0.2, hi=0.05))
    hp = [(-70, -210), (0, -228), (72, -208), (88, -134), (80, -62), (44, -6), (6, 14), (-36, 0), (-74, -52), (-88, -134)]
    o.append(shape(hp, skin, seed=5604, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=8))
    o.append(_line([(-66, -96), (-56, -70), (-58, -52)], 1.6, 5605))     # hollow cheek
    o.append(shape([(-90, -112), (-84, -196), (-40, -232), (10, -236), (60, -222), (90, -180), (90, -120), (70, -174),
                    (30, -196), (-20, -194), (-64, -170)], GREY, seed=5606, w=4.5, shade=0.18, hi=0.12, tex="ticks",
                   tex_n=6))
    for k in range(7):
        x = -70 + k * 24
        o.append(ink([(x * 0.5, -232), (x * 0.9, -206), (x * 1.08, -170 + (k % 2) * 10)], w=1.6, seed=5607 + k,
                     color="#8C8167", taper=(0.3, 0.6)))
    o.append(eye(-18, -132, 0.95, ek, 5620, lid=skin))
    o.append(eye(44, -132, 0.88, ek, 5622, lid=skin))
    for cx, sx in ((-18, -1), (44, 1)):
        for k in range(3):
            o.append(_line([(cx + sx * 22, -134 + k * 7), (cx + sx * 34, -138 + k * 11)], 1.5, 5624 + k + cx))
        o.append(_line([(cx - 16, -110), (cx, -104), (cx + 16, -110)], 1.6, 5630 + cx))
    o.append(brow(-18, -164 + lift, bl, 5640, 0.55, "#8C8167"))
    o.append(brow(44, -164 + lift, br, 5641, 0.5, "#8C8167"))
    for k in range(3):
        o.append(_line([(-24, -192 + k * 9), (40, -194 + k * 9)], 1.6, 5642 + k, taper=(0.35, 0.35)))
    # thin pointed nose and pursed mouth with fine lines
    o.append(shape([(10, -132), (34, -82), (24, -74), (10, -80)], skin, seed=5650, w=4, shade=0.25, hi=0.12))
    o.append(_smouth(mk, 14, -36, 0.85, 5651))
    for k in range(4):
        o.append(_line([(4 + k * 6, -46), (5 + k * 6, -40)], 1.3, 5652 + k))
    o.append(_line([(-30, -62), (-22, -30)], 1.8, 5660))
    o.append(_line([(58, -62), (50, -30)], 1.8, 5661))
    # reading glasses low on the nose, the chain looping down to the collar
    for cx, r in ((-18, 26), (44, 24)):
        pts = ellipse_pts(cx, -118, r, r * 0.7, n=14)
        o.append(ink(pts + [pts[0], pts[1]], w=3.0, seed=5670 + cx, taper=(0.05, 0.05), color="#5A3A14"))
    o.append(ink([(8, -118), (20, -122)], w=2.6, seed=5673, color="#5A3A14"))
    for sx, x0 in ((-1, -44), (1, 68)):
        chain = [(x0 + sx * 2, -116), (x0 + sx * 18, -60), (x0 + sx * 12, 10), (sx * 20, 40)]
        from ink import catmull
        C = catmull(chain)
        o.append("".join(dot(x, y, 2.2, OCHRE) for x, y in C[::3]))
    o.append(shape([(-54, -2), (0, 16), (54, -2), (46, 30), (0, 40), (-46, 30)], PAPER, seed=5680, w=3.2, shade=0.18,
                   hi=0.08))                                                                               # blouse collar
    o.append(shape(ellipse_pts(0, 34, 10, 9, n=8), BRICK, seed=5681, w=2.2, shade=0.25, hi=0.3))      # garnet brooch
    return "".join(o)


@lru_cache(None)
@toned
def avery_rig():
    heads = {e: avery_head(e) for e in AVERY_EXPR}
    heads["_"] = heads["calm"]
    W, H = 70, 236
    rig = human(heads, dict(w=W, h=H, belly=2, top=WOOL, seed=5700, leg=150, arm=104, tunic=False, pants=COAL,
                            puttee=UMBER, leg_w=34, arm_w=34, skirt=160, skirt_col=COAL))
    extra = []
    # open cardigan: blouse showing down the middle, buttons, ribbed hem and pockets
    extra.append(shape([(-W * 0.24, -H * 0.98), (W * 0.26, -H * 0.98), (W * 0.18, -H * 0.2), (-W * 0.16, -H * 0.2)], PAPER,
                       seed=5710, w=3, shade=0.15, hi=0.08))
    for k in range(4):
        extra.append(dot(W * 0.22, -H * (0.86 - k * 0.17), 4.2, "#5A4F3C"))
    extra.append(shape([(-W * 0.94, -H * 0.26), (W * 0.96, -H * 0.28), (W * 0.94, -H * 0.12), (-W * 0.92, -H * 0.1)], WOOL,
                       seed=5715, w=3, shade=0.25, hi=0.1))
    for k in range(16):
        x = -W * 0.88 + k * W * 1.8 / 15
        extra.append(_line([(x, -H * 0.26), (x + 1, -H * 0.13)], 1.4, 5716 + k, "#5A4F3C"))
    for sx in (-1, 1):
        extra.append(shape([(sx * W * 0.4, -H * 0.5), (sx * W * 0.8, -H * 0.5), (sx * W * 0.78, -H * 0.32),
                            (sx * W * 0.42, -H * 0.32)], WOOL, seed=5740 + sx, w=2.6, shade=0.2, hi=0.1, smooth=False))
    extra.append(tube((-W * 0.66, -H * 0.5), (-W * 0.6, -H * 0.62), 8, 7, OCHRE, 5745, wline=2))     # a pencil
    rig.draw["_"] = rig.draw["_"] + "".join(extra)
    parts = _parts(rig)
    for side, sd in (("f", 5750), ("b", 5760)):   # ribbed cardigan cuffs
        fa = tube((0, 0), (0, 94), 30, 26, WOOL, sd, bend=3)
        rib = "".join(_line([(-12 + k * 6, 76), (-12 + k * 6, 92)], 1.3, sd + 2 + k, "#5A4F3C") for k in range(5))
        parts["fore_" + side].draw = {"_": fa + rib}
    return rig


# ============================================================================= OLD JUNE
OLD_JUNE_EXPR = {
    "calm": ("sad", (4, -4), 0, "smile"),
    "afraid": ("tiny", (-20, 20), -8, "wobble"),
}
EXPRESSIONS["old_june"] = tuple(OLD_JUNE_EXPR)


@lru_cache(None)
@toned
def old_june_head(expr):
    ek, (bl, br), lift, mk = OLD_JUNE_EXPR[expr]
    o = []
    o.append(shape(ellipse_pts(-100, -122, 20, 30, n=10), SKIN, seed=5801, w=4, shade=0.2, hi=0.05))
    hp = [(-86, -196), (0, -218), (86, -196), (108, -120), (100, -50), (64, 4), (0, 18), (-64, 4), (-102, -50), (-110, -128)]
    o.append(shape(hp, SKIN, seed=5802, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=10))
    # the same freckles as ten-year-old June, faded among the wrinkles
    o.append("".join(dot(20 + np.cos(k * 1.7) * 30, -62 + np.sin(k * 2.3) * 10, 2.4, SOCKET) for k in range(7)))
    o.append("".join(dot(-60 + np.cos(k * 1.3) * 16, -64 + np.sin(k * 2.1) * 8, 2.2, SOCKET) for k in range(5)))
    # white hair, softly waved and pulled back from a centre parting
    for sx in (-1, 1):
        o.append(shape([(0, -238), (sx * 56, -232), (sx * 100, -196), (sx * 114, -130), (sx * 108, -96), (sx * 96, -130),
                        (sx * 84, -170), (sx * 44, -194), (sx * 10, -198)], PAPER, seed=5803 + sx, w=4.6, shade=0.22,
                       hi=0.1, tex="ticks", tex_n=5))
        for k in range(5):
            o.append(ink([(sx * 4, -234 + k * 3), (sx * (44 + k * 10), -216 + k * 6), (sx * (92 + k * 3), -150 + k * 10)],
                         w=1.7, seed=5806 + k + (sx > 0) * 6, color=GREY if k % 2 else "#8C8167", taper=(0.3, 0.6)))
    o.append(ink([(0, -238), (0, -200)], w=2.4, seed=5819, color="#8C8167"))
    o.append(eye(-22, -112, 1.12, ek, 5820, lid=SKIN))
    o.append(eye(54, -112, 1.02, ek, 5822, lid=SKIN))
    for cx, sx in ((-22, -1), (54, 1)):   # laugh lines, crow's feet, soft bags
        for k in range(3):
            o.append(_line([(cx + sx * 24, -114 + k * 8), (cx + sx * 38, -118 + k * 13)], 1.5, 5824 + k + cx))
        o.append(_line([(cx - 18, -88), (cx, -82), (cx + 18, -88)], 1.6, 5830 + cx))
    o.append(brow(-22, -150 + lift, bl, 5840, 0.7, GREY))
    o.append(brow(54, -150 + lift, br, 5841, 0.66, GREY))
    for k in range(3):
        o.append(_line([(-30, -170 - k * 11), (60, -172 - k * 11)], 1.6, 5842 + k, taper=(0.35, 0.35)))
    o.append(shape(ellipse_pts(20, -72, 15, 12, n=8), SKIN, seed=5850, w=3.5, shade=0.25, hi=0.2))
    o.append(mouth(mk, 18, -30, 0.95, 5851))
    o.append(_line([(-34, -58), (-28, -24)], 1.8, 5852))
    o.append(_line([(72, -58), (64, -24)], 1.8, 5853))
    o.append(_line([(-10, -6), (18, 2), (44, -6)], 1.6, 5854))
    o.append("".join(dot(84 + k * 5, -70 + k * 4, 2.6, CHEEK) for k in range(4)))
    # one long white braid over the shoulder, still tied with a red ribbon
    for k in range(7):
        bx, by = 96 + k * 2 + (k % 2) * 4, -50 + k * 30
        o.append(shape(ellipse_pts(bx, by, 17 - k * 0.8, 20, n=9, rot=0.5 if k % 2 else -0.5), GREY, seed=5860 + k,
                       w=3.2, shade=0.22, hi=0.15))
        o.append(ink([(bx - 12, by - 10), (bx + 2, by + 2), (bx + 12, by + 12)], w=1.6, seed=5870 + k, color="#8C8167"))
    for k in range(4):   # the loose tuft below the ribbon
        o.append(ink([(106 + k * 3, 182), (104 + k * 5, 206), (100 + k * 7, 222)], w=2.2, seed=5878 + k, color=GREY,
                     taper=(0.1, 0.8)))
    o.append(shape([(90, 168), (122, 162), (134, 188), (108, 182), (86, 192)], BRICK, seed=5880, w=3, shade=0.2, hi=0.15))
    return "".join(o)


@lru_cache(None)
@toned
def _old_shawl(W, H):
    """knitted shawl over the shoulders with a fringe (the red of Mom's shawl, handed down)"""
    o = [shape([(-W * 1.2, -H * 0.98), (0, -H * 1.06), (W * 1.22, -H * 0.98), (W * 1.3, -H * 0.56), (W * 0.6, -H * 0.24),
                (0, -H * 0.5), (-W * 0.6, -H * 0.24), (-W * 1.32, -H * 0.56)], BRICK, seed=5890, w=5, shade=0.18, hi=0.08,
               tex="ticks", tex_n=12)]
    for k in range(9):   # knit ridges
        x = -W * 1.0 + k * W * 0.25
        o.append(_line([(x, -H * 0.94), (x * 1.05, -H * 0.62)], 1.8, 5891 + k, tone(BRICK)[1]))
    for k in range(26):  # fringe
        u = k / 25
        if u < 0.5:
            x, y = -W * 1.32 + u * 2 * W * 0.72, -H * 0.56 + u * 2 * H * 0.32
        else:
            x, y = W * 0.6 + (u - 0.5) * 2 * W * 0.7, -H * 0.24 - (u - 0.5) * 2 * H * 0.32
        o.append(_line([(x, y), (x + 2, y + 26)], 2.2, 5900 + k, tone(BRICK)[1]))
    return "".join(o)


@lru_cache(None)
@toned
def old_june_rig():
    heads = {e: old_june_head(e) for e in OLD_JUNE_EXPR}
    heads["_"] = heads["calm"]
    W, H = 84, 230
    rig = human(heads, dict(w=W, h=H, belly=10, top=COAL, seed=5950, leg=140, arm=100, tunic=False, pants=COAL,
                            puttee=UMBER, leg_w=40, arm_w=36, skirt=150, skirt_col=COAL))
    rig.draw["_"] = rig.draw["_"] + _old_shawl(W, H)
    return rig


OLD_JUNE_POSE = {"head": 6, "arm_f": 10, "fore_f": 24, "arm_b": -8, "fore_b": -22}   # a gentle stoop


# ============================================================================= THE WHITLOCKS (1882)
WHITLOCK_FATHER_EXPR = {   # eye kind, brows, lift, mouth, haunted rings
    "calm": ("hood", (6, -6), 0, "flat", False),
    "stern": ("narrow", (18, -18), 6, "frown", False),
    "haunted": ("tiny", (-18, 18), -12, "o", True),
}
EXPRESSIONS["whitlock_father"] = tuple(WHITLOCK_FATHER_EXPR)


@lru_cache(None)
@toned
def whitlock_father_head(expr):
    """1882 farmer: square clean-shaven jaw, bushy mutton-chop sideburns, slicked side parting. No glasses,
    no moustache, no beard on the chin (he must never read as Dad or as Silas)."""
    ek, (bl, br), lift, mk, rings = WHITLOCK_FATHER_EXPR[expr]
    o = []
    for sx in (-1, 1):
        o.append(shape(ellipse_pts(sx * 100, -124, 18, 30, n=10), SKIN, seed=6001 + sx, w=4, shade=0.2, hi=0.05))
    hp = [(-86, -232), (0, -248), (86, -232), (100, -150), (100, -70), (84, -12), (40, 16), (-40, 16), (-84, -12),
          (-100, -70), (-100, -150)]
    o.append(shape(hp, SKIN, seed=6003, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=12))
    o.append(_line([(-30, 4), (0, 12), (30, 4)], 2.0, 6004))                                # cleft chin
    o.append(_line([(0, 10), (0, -4)], 1.6, 6005))
    # slicked side parting, sun-browned forehead band
    o.append(shape([(-100, -150), (-98, -224), (-50, -262), (10, -268), (70, -254), (102, -214), (100, -160), (86, -200),
                    (40, -218), (-30, -212), (-62, -226), (-84, -190)], UMBER, seed=6006, w=5, shade=0.18, hi=0.12,
                   tex="ticks", tex_n=6))
    o.append(ink([(-62, -264), (-60, -226)], w=2.6, seed=6007))
    for k in range(7):
        x = -50 + k * 22
        o.append(ink([(-60, -250 + k * 2), (x, -236 + k), (x + 30, -214 + (k % 2) * 6)], w=1.6, seed=6008 + k,
                     color="#2E2018", taper=(0.3, 0.6)))
    # mutton chops: broad whiskers down each cheek to the jaw corner, chin shaved clean
    for sx in (-1, 1):
        o.append(shape([(sx * 96, -176), (sx * 102, -120), (sx * 98, -64), (sx * 84, -22), (sx * 54, -16), (sx * 46, -40),
                        (sx * 62, -70), (sx * 80, -112), (sx * 84, -176)], UMBER, seed=6020 + sx, w=4, shade=0.2, hi=0.1,
                       tex="ticks", tex_n=6))
        for k in range(5):   # bristly whisker ticks
            y0 = -150 + k * 24
            o.append(_line([(sx * (92 - k * 6), y0), (sx * (78 - k * 7), y0 + 18)], 1.5, 6024 + k + sx * 9, "#2E2018"))
    if rings:
        for cx in (-22, 44):
            o.append(_over(ellipse_pts(cx, -132, 30, 24, n=10), SOCKET, 6030 + cx))
    o.append(eye(-22, -140, 1.0, ek, 6040, lid=SKIN))
    o.append(eye(44, -140, 0.94, ek, 6042, lid=SKIN))
    for cx, sx in ((-22, -1), (44, 1)):
        o.append(_line([(cx + sx * 22, -140), (cx + sx * 34, -146)], 1.5, 6044 + cx))
    o.append(brow(-22, -176 + lift, bl, 6050, 0.8, UMBER))
    o.append(brow(44, -176 + lift, br, 6051, 0.76, UMBER))
    for k in range(2):
        o.append(_line([(-20, -206 + k * 10), (40, -208 + k * 10)], 1.8, 6052 + k, taper=(0.35, 0.35)))
    # straight broad nose, plain mouth, square jaw
    o.append(shape([(6, -140), (26, -88), (14, -78), (0, -84)], SKIN, seed=6060, w=4.4, shade=0.25, hi=0.12))
    o.append(_smouth(mk, 12, -42, 0.95, 6061))
    o.append(_line([(-40, -70), (-34, -44)], 1.8, 6062))
    o.append(_line([(60, -70), (54, -44)], 1.8, 6063))
    # collarless shirt band + stud
    o.append(shape([(-58, 4), (58, 4), (54, 34), (-54, 34)], PAPER, seed=6070, w=3.4, shade=0.2, hi=0.06, smooth=False))
    o.append(dot(0, 20, 4, OCHRE))
    return "".join(o)


@lru_cache(None)
@toned
def whitlock_father_rig():
    heads = {e: whitlock_father_head(e) for e in WHITLOCK_FATHER_EXPR}
    heads["_"] = heads["calm"]
    W, H = 92, 280
    rig = human(heads, dict(w=W, h=H, belly=6, top=PAPER, seed=6100, leg=184, arm=116, tunic=False, pants=OLIVE,
                            puttee=OLIVE, leg_w=48, arm_w=40))
    o = []
    # buttoned waistcoat with a watch chain
    for sx in (-1, 1):
        o.append(shape([(sx * 4, -H * 0.86), (sx * W * 0.5, -H * 1.0), (sx * W * 0.92, -H * 0.86), (sx * W * 0.98, -H * 0.3),
                        (sx * W * 0.84, -H * 0.02), (sx * 30, H * 0.04), (sx * 2, -H * 0.12)], COAL, seed=6110 + sx, w=4.4,
                       shade=0.16, hi=0.1, tex="dots", tex_n=8))
        o.append(_line([(sx * W * 0.28, -H * 0.9), (sx * W * 0.12, -H * 0.62)], 2.0, 6113 + sx, "#5A4F3C"))   # lapel edge
        o.append(shape([(sx * W * 0.4, -H * 0.36), (sx * W * 0.76, -H * 0.38), (sx * W * 0.74, -H * 0.3), (sx * W * 0.4, -H * 0.28)],
                       COAL, seed=6116 + sx, w=2.2, shade=0.2, hi=0.1, smooth=False))
    for k in range(5):
        o.append(dot(4, -H * (0.76 - k * 0.15), 4.4, "#5A4F3C") + dot(3, -H * (0.76 - k * 0.15) - 1.5, 1.4, "#B9AD8E"))
    from ink import catmull
    C = catmull([(4, -H * 0.46), (-W * 0.3, -H * 0.38), (-W * 0.6, -H * 0.34)])
    o.append("".join(dot(x, y, 2.4, OCHRE) for x, y in C[::3]))
    o.append(shape(ellipse_pts(-W * 0.62, -H * 0.32, 9, 9, n=8), OCHRE, seed=6120, w=2.2, shade=0.25, hi=0.3))
    o.append(shape([(-W * 0.92, -H * 0.06), (W * 0.94, -H * 0.08), (W * 0.9, H * 0.04), (-W * 0.88, H * 0.06)], LEATHER,
                   seed=6121, w=3.2, shade=0.2, hi=0.1))
    rig.draw["_"] = rig.draw["_"] + "".join(o)
    parts = _parts(rig)
    for side, sd in (("f", 6130), ("b", 6140)):   # shirt sleeves with an arm garter
        up = tube((0, 0), (0, 116), 40, 34, PAPER, sd, bend=-4)
        band = shape([(-19, 50), (19, 48), (19, 60), (-19, 62)], BRICK, seed=sd + 1, w=2, shade=0.2, hi=0.1, smooth=False)
        parts["arm_" + side].draw = {"_": up + band}
    return rig


WHITLOCK_MOTHER_EXPR = {
    "calm": ("hood", (4, -4), 0, "smile"),
    "worried": ("sad", (-18, 18), -6, "wobble"),
    "ghost": ("blank", (-10, 10), -4, "flat"),
}
EXPRESSIONS["whitlock_mother"] = tuple(WHITLOCK_MOTHER_EXPR)


@lru_cache(None)
@toned
def whitlock_mother_head(expr):
    """Clara's mother: gentle oval face, hair parted in the middle and drawn down into a low bun."""
    ek, (bl, br), lift, mk = WHITLOCK_MOTHER_EXPR[expr]
    skin = PALE if expr == "ghost" else SKIN
    o = []
    for sx in (-1, 1):   # the low bun shows either side of the neck
        o.append(shape(ellipse_pts(sx * 84, -40, 36, 32, n=10, lump=0.1, seed=sx + 3), HAIR, seed=6201 + sx, w=4,
                       shade=0.2, hi=0.1, tex="ticks", tex_n=3))
    hp = [(-80, -206), (0, -224), (80, -206), (96, -130), (86, -54), (48, 4), (0, 16), (-48, 4), (-86, -54), (-96, -134)]
    o.append(shape(hp, skin, seed=6204, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=8))
    # smooth centre-parted hair over the ears
    for sx in (-1, 1):
        o.append(shape([(0, -228), (sx * 60, -220), (sx * 98, -170), (sx * 104, -100), (sx * 92, -60), (sx * 80, -110),
                        (sx * 74, -170), (sx * 30, -196), (0, -204)], HAIR, seed=6206 + sx, w=4.5, shade=0.18, hi=0.12))
        for k in range(4):
            o.append(ink([(sx * 4, -222 + k * 4), (sx * (50 + k * 8), -200 + k * 6), (sx * (88 + k * 3), -120 + k * 8)],
                         w=1.6, seed=6210 + k + (sx > 0) * 5, color="#2E2018", taper=(0.3, 0.6)))
    o.append(ink([(0, -228), (0, -202)], w=2.6, seed=6220))
    if ek == "blank":
        o.append(_blank_eye(-20, -122, 1.05, 6221) + _blank_eye(46, -122, 0.98, 6225))
    else:
        o.append(eye(-20, -122, 1.05, ek, 6221, lid=skin))
        o.append(eye(46, -122, 0.98, ek, 6225, lid=skin))
        for ex, sc in ((-20, 1.05), (46, 0.98)):
            for k in range(2):
                o.append(ink([(ex - 8 * sc + k * 10 * sc, -122 - 12 * sc), (ex - 12 * sc + k * 10 * sc, -122 - 19 * sc)],
                             w=1.7, seed=6228 + k + ex, taper=(0.2, 0.8)))
    o.append(brow(-20, -158 + lift, bl, 6230, 0.56, HAIR))
    o.append(brow(46, -158 + lift, br, 6231, 0.52, HAIR))
    o.append(shape([(12, -114), (30, -80), (22, -72), (10, -78)], skin, seed=6232, w=3.8, shade=0.25, hi=0.12))
    o.append(mouth(mk, 16, -34, 0.85, 6233))
    if expr == "ghost":
        for cx in (-20, 46):
            o.append(_line([(cx - 16, -98), (cx, -92), (cx + 16, -98)], 2.0, 6234 + cx, SOCKET_DK))
    else:
        o.append(_over(ellipse_pts(-52, -70, 16, 9, n=8), CHEEK, 6236, op=0.45))
        o.append(_over(ellipse_pts(72, -70, 14, 9, n=8), CHEEK, 6237, op=0.45))
    # dark high collar up under the chin + cameo
    o.append(shape([(-44, -8), (0, 6), (44, -8), (48, 50), (0, 58), (-48, 50)], COAL, seed=6240, w=3.6, shade=0.16, hi=0.1))
    o.append(_line([(-44, -4), (0, 8), (44, -4)], 1.6, 6241, "#F7EFDC"))
    o.append(shape(ellipse_pts(0, 34, 15, 19, n=10), OCHRE, seed=6242, w=2.8, shade=0.25, hi=0.3, hi_col=GOLD_HI))
    o.append(shape(ellipse_pts(0, 34, 9, 13, n=9), PAPER, seed=6243, w=0, outline=False, shade=0.2, hi=0))
    o.append(_over(ellipse_pts(2, 32, 4, 7, n=7), tone(PAPER)[1], 6244))
    return "".join(o)


@lru_cache(None)
@toned
def whitlock_mother_rig():
    heads = {e: whitlock_mother_head(e) for e in WHITLOCK_MOTHER_EXPR}
    heads["_"] = heads["calm"]
    W, H = 88, 246
    rig = human(heads, dict(w=W, h=H, belly=6, top=COAL, seed=6300, leg=150, arm=104, tunic=False, pants=COAL,
                            puttee=UMBER, leg_w=42, arm_w=38, skirt=160, skirt_col=COAL))
    o = []
    for k in range(7):   # bodice buttons down the front, darts, a bone lace edge at the cuffs
        o.append(dot(0, -H * (0.9 - k * 0.11), 3.6, "#5A4F3C") + dot(-1, -H * (0.9 - k * 0.11) - 1.2, 1.2, "#B9AD8E"))
    for sx in (-1, 1):
        o.append(_line([(sx * W * 0.4, -H * 0.62), (sx * W * 0.34, -H * 0.18)], 2.0, 6310 + sx, "#1E1A16"))
    rig.draw["_"] = rig.draw["_"] + "".join(o)
    parts = _parts(rig)
    for side, sd in (("f", 6320), ("b", 6330)):
        fa = tube((0, 0), (0, 94), 34, 28, COAL, sd, bend=3)
        lace = "".join(ink([(-16 + k * 8, 90), (-12 + k * 8, 98), (-8 + k * 8, 90)], w=1.6, seed=sd + 2 + k, color=PAPER)
                       for k in range(4))
        parts["fore_" + side].draw = {"_": fa + lace}
    return rig


# ============================================================================= the lost souls
_ghost_n = [0]


def ghost(svg, opacity=0.55, fid=None, tint="bone"):
    """Make any drawing look like a lost soul: colours drained toward bone, lines softened to grey, translucent.
    tint='mould' greens it instead (souls deep in the corridor). Works like detail.cast_shadow(): an SVG
    feColorMatrix on a group, so overlapping parts never double up in opacity."""
    if fid is None:
        _ghost_n[0] += 1
        fid = f"ghost{_ghost_n[0]}"
    tr, tg, tb = (0.91, 0.86, 0.75) if tint == "bone" else (0.44, 0.56, 0.42)
    k = 0.62   # how much of the drawing's own lightness survives
    rows = []
    for c in (tr, tg, tb):
        rows.append(f"{0.3 * k:.3f} {0.59 * k:.3f} {0.11 * k:.3f} 0 {c * (1 - k) + 0.04:.3f}")
    flt = (f'<filter id="{fid}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="'
           + "  ".join(rows) + f'  0 0 0 {opacity} 0"/></filter>')
    return f'{flt}<g filter="url(#{fid})">{svg}</g>'


# ----------------------------------------------------------------------------- registry
RIGS = {   # name -> (rig builder, leg length) like shotkit.RIGS
    "silas": (silas_rig, 232),
    "clara_child": (clara_child_rig, 104),
    "clara": (clara_adult_rig, 150),
    "pell": (pell_rig, 176),
    "avery": (avery_rig, 150),
    "old_june": (old_june_rig, 140),
    "whitlock_father": (whitlock_father_rig, 184),
    "whitlock_mother": (whitlock_mother_rig, 150),
}


# alias: the guides call the 1904 Clara "clara_adult"
RIGS["clara_adult"] = RIGS["clara"]
if "clara" in EXPRESSIONS:
    EXPRESSIONS["clara_adult"] = EXPRESSIONS["clara"]


def register(rigs=None):
    """Add the recurring cast to shotkit.RIGS so shotkit.person()/stand()/hold() work with them by name."""
    if rigs is None:
        import shotkit
        rigs = shotkit.RIGS
    rigs.update(RIGS)
    return rigs
