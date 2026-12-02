"""KATHPUTLI - the rest of the cast (Shows 2-13). Same conventions as kcast.py (head origin at the neck).

BAPU (Bhanwar)   - camel-cart driver: big moustache, saffron pagri, white kurta, ochre dhoti.
THANEDAR Pratap  - district police inspector: khaki, peaked cap, clipped moustache, swagger stick (prop).
VIKRAM           - the zamindar's grandson, ~16: oiled side-parted hair, embroidered teal achkan.
RAMKISHAN        - the 1912 puppeteer. "living": a gentle face, small turban, grey stubble.
                   "charred": the same face in blackened wood with ember cracks (the workshop above the sky).
GAURI (1912), 10 - Dadi as a child: Chhoti's face (same family), a red odhni and the silver nose ring.
POTTER           - an old villager: white turban, grey beard, clay-smeared kurta.
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, WOOD, tone
from chars import human, eye, brow
from cast import mouth
from kcast import HAIR, GREY, kohl_eye, plait, odhni_back, odhni_front, turban, CHHOTI_EXPR

KHAKI, KHAKI_SH = "#9C8A5A", "#6E6040"
CHAR, CHAR_HI, EMBER = "#2A201C", "#4A3A32", "#E0702A"
EXPR = {  # generic adult set: eye, brows, lift, mouth
    "calm": ("hood", (4, -4), 0, "flat"), "smile": ("happy", (4, -4), 0, "smile"), "laugh": ("happy", (6, -6), -4, "grin"),
    "stern": ("narrow", (14, -14), 4, "frown"), "shock": ("wide", (-12, 12), -10, "o"), "fear": ("wide", (-16, 16), -12, "scream"),
    "sad": ("sad", (-18, 18), -6, "frown"), "smug": ("hood", (10, -18), 0, "smile"), "side": ("side", (6, -10), 0, "flat"),
}


def _face(o, seed, skin=SKIN, nose=True, cheek=True):
    hp = [(-92, -190), (0, -212), (90, -188), (112, -114), (102, -40), (64, 10), (0, 24), (-64, 10), (-104, -44),
          (-112, -122)]
    o.append(shape(hp, skin, seed=seed, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=10))
    if nose:
        o.append(shape([(10, -96), (30, -56), (34, -48), (12, -44), (2, -52)], skin, seed=seed + 1, w=3.5, shade=0.25,
                       hi=0.15))


def _eyes(o, ek, bl, br, lift, seed, col=HAIR, s=1.05):
    o.append(eye(-24, -112, s, ek, seed, lid=SKIN))
    o.append(eye(52, -112, s * 0.94, ek, seed + 2, lid=SKIN))
    o.append(brow(-24, -146 + lift, bl, seed + 4, 0.78, col))
    o.append(brow(52, -146 + lift, br, seed + 5, 0.74, col))


# ------------------------------------------------------------------ BAPU
@lru_cache(None)
def bapu_head(expr):
    ek, (bl, br), lift, mk = EXPR[expr]
    o = []
    for sx in (-1, 1):
        o.append(shape(ellipse_pts(sx * 108, -104, 20, 28, n=10), SKIN, seed=6400 + sx, w=4, shade=0.22, hi=0.05))
    _face(o, 6410)
    _eyes(o, ek, bl, br, lift, 6420)
    o.append(mouth(mk, 16, -16, 0.9, 6430))
    # the big moustache, curled up at the ends
    for sx in (-1, 1):
        o.append(shape([(16, -46), (16 + sx * 40, -54), (16 + sx * 84, -44), (16 + sx * 100, -70), (16 + sx * 92, -36),
                        (16 + sx * 50, -30), (16, -34)], HAIR, seed=6440 + sx, w=3.5, shade=0.15, hi=0.2))
    o.append(shape([(-60, 4), (0, 26), (64, 6), (40, 30), (0, 40), (-40, 30)], HAIR, seed=6445, w=0, outline=False,
                   shade=0, hi=0).replace(f'fill="{HAIR}"', f'fill="{HAIR}" fill-opacity="0.35"', 1))   # stubble
    # saffron pagri, wound low
    o.append(shape([(-118, -126), (-112, -220), (-40, -262), (60, -264), (118, -214), (120, -128), (60, -170),
                    (-60, -168)], OCHRE, seed=6450, w=5, shade=0.2, hi=0.12, tex="ticks", tex_n=8))
    for k in range(3):
        y = -150 - k * 34
        o.append(ink([(-116, y + 8), (0, y - 22), (118, y)], w=6 if k % 2 else 3, seed=6455 + k,
                     color=BRICK if k % 2 else tone(OCHRE)[1], taper=(0.1, 0.1)))
    return "".join(o)


@lru_cache(None)
def bapu_rig():
    heads = {e: bapu_head(e) for e in EXPR}
    heads["_"] = heads["calm"]
    return human(heads, dict(w=96, h=230, belly=16, top=PAPER, seed=6460, leg=150, arm=112, tunic=False, pants=OCHRE,
                             puttee=SKIN, leg_w=40, arm_w=38, skirt=60, skirt_col=PAPER))


# ------------------------------------------------------------------ THANEDAR
@lru_cache(None)
def thanedar_head(expr):
    ek, (bl, br), lift, mk = EXPR[expr]
    o = []
    for sx in (-1, 1):
        o.append(shape(ellipse_pts(sx * 106, -100, 18, 26, n=10), SKIN, seed=6500 + sx, w=4, shade=0.22, hi=0.05))
    _face(o, 6510, skin="#A8764E")
    _eyes(o, ek, bl, br, lift, 6520)
    o.append(mouth(mk, 16, -18, 0.85, 6530))
    o.append(shape([(-26, -42), (58, -44), (54, -32), (-22, -30)], HAIR, seed=6535, w=2.5, shade=0, hi=0))   # clipped
    # peaked cap
    o.append(shape([(-112, -150), (-104, -236), (0, -262), (104, -238), (114, -150)], KHAKI, seed=6540, w=5, shade=0.2,
                   hi=0.1))
    o.append(shape([(-116, -152), (116, -152), (116, -130), (-116, -130)], BRICK, seed=6545, w=3.5, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(shape([(-60, -132), (150, -136), (120, -110), (-40, -112)], HAIR, seed=6548, w=3, shade=0, hi=0.2))
    o.append(shape(ellipse_pts(0, -196, 18, 20, n=10), OCHRE, seed=6549, w=2.6, shade=0.25, hi=0.3))   # badge
    return "".join(o)


@lru_cache(None)
def thanedar_rig():
    heads = {e: thanedar_head(e) for e in EXPR}
    heads["_"] = heads["stern"]
    return human(heads, dict(w=92, h=226, belly=20, top=KHAKI, seed=6560, leg=150, arm=108, tunic=True, pants=KHAKI,
                             puttee=KHAKI_SH, leg_w=40, arm_w=36, sam_browne=True))


# ------------------------------------------------------------------ VIKRAM
@lru_cache(None)
def vikram_head(expr):
    ek, (bl, br), lift, mk = EXPR[expr]
    o = []
    for sx in (-1, 1):
        o.append(shape(ellipse_pts(sx * 104, -102, 18, 26, n=10), SKIN, seed=6600 + sx, w=4, shade=0.22, hi=0.05))
    _face(o, 6610, skin="#BE8A5E")
    o.append(shape([(-112, -112), (-104, -200), (-20, -232), (70, -222), (116, -170), (112, -110), (90, -168),
                    (20, -190), (-40, -170)], HAIR, seed=6620, w=5, shade=0.12, hi=0.25))     # oiled side part
    o.append(ink([(-40, -226), (-30, -186)], w=2.4, seed=6621, color="#4A3426"))
    _eyes(o, ek, bl, br, lift, 6630)
    o.append(mouth(mk, 16, -24, 0.9, 6640))
    return "".join(o)


@lru_cache(None)
def vikram_rig():
    heads = {e: vikram_head(e) for e in EXPR}
    heads["_"] = heads["smug"]
    r = human(heads, dict(w=74, h=210, belly=0, top=TEAL, seed=6650, leg=140, arm=100, tunic=False, pants=PAPER,
                          puttee=PAPER, leg_w=30, arm_w=30, skirt=80, skirt_col=TEAL, pattern="sprig"))
    return r


# ------------------------------------------------------------------ RAMKISHAN
@lru_cache(None)
def ramkishan_head(expr, charred=False):
    ek, (bl, br), lift, mk = EXPR[expr]
    skin = CHAR if charred else "#A87048"
    o = []
    for sx in (-1, 1):
        o.append(shape(ellipse_pts(sx * 106, -104, 18, 26, n=10), skin, seed=6700 + sx, w=4, shade=0.22, hi=0.05))
    _face(o, 6710, skin=skin)
    if charred:
        rng = np.random.default_rng(67)
        for k in range(9):   # glowing ember cracks in the charred wood
            x, y = rng.uniform(-80, 80), rng.uniform(-180, -10)
            o.append(ink([(x, y), (x + rng.uniform(-20, 20), y + rng.uniform(14, 34)), (x + rng.uniform(-30, 30), y + 44)],
                         w=2.6, seed=6720 + k, color=EMBER, taper=(0.3, 0.3)))
        for ex in (-24, 52):   # eyes: two calm embers in carved sockets
            o.append(shape(ellipse_pts(ex, -112, 18, 11, n=10), "#120C0A", seed=6740 + ex, w=2.4, shade=0, hi=0))
            o.append(dot(ex + 3, -111, 5, "#F6C060"))
        o.append(brow(-24, -146 + lift, bl, 6744, 0.74, "#120C0A"))
        o.append(brow(52, -146 + lift, br, 6745, 0.7, "#120C0A"))
    else:
        _eyes(o, ek, bl, br, lift, 6740, col=GREY)
        for k in range(16):   # grey stubble
            a = 0.2 + k * 0.17
            o.append(dot(np.cos(a) * 70 + 10, -20 + np.sin(a) * 30, 2, GREY))
    o.append(mouth(mk, 16, -24, 0.9, 6750))
    o.append(ink([(-10, -40), (16, -46), (44, -40)], w=5, seed=6752, color=GREY if not charred else "#3A2E28"))
    # small white turban
    tc = PAPER if not charred else CHAR_HI
    o.append(shape([(-114, -132), (-108, -214), (0, -248), (108, -216), (116, -134), (60, -168), (-60, -166)], tc,
                   seed=6760, w=5, shade=0.2, hi=0.12, tex="ticks", tex_n=6))
    for k in range(2):
        y = -160 - k * 34
        o.append(ink([(-112, y + 6), (0, y - 18), (112, y)], w=3, seed=6765 + k, color=tone(PAPER)[1] if not charred else EMBER,
                     taper=(0.1, 0.1)))
    return "".join(o)


@lru_cache(None)
def ramkishan_rig(charred=False):
    heads = {e: ramkishan_head(e, charred) for e in EXPR}
    heads["_"] = heads["calm"]
    top = PAPER if not charred else CHAR_HI
    return human(heads, dict(w=84, h=220, belly=4, top=top, seed=6780 + int(charred), leg=146, arm=108, tunic=False,
                             pants=PAPER if not charred else CHAR, puttee="#A87048" if not charred else CHAR,
                             leg_w=34, arm_w=32, skirt=90, skirt_col=top))


# ------------------------------------------------------------------ GAURI (Dadi at ten: Chhoti's face, Dadi's ring)
@lru_cache(None)
def gauri_head(expr):
    ek, (bl, br), lift, mk = CHHOTI_EXPR[expr]
    o = [odhni_back(6800, BRICK)]
    o.append(plait(-104, -70, 5, 6805))
    hp = [(-90, -196), (0, -216), (88, -194), (114, -118), (104, -46), (66, 6), (0, 20), (-66, 6), (-106, -48), (-114, -128)]
    o.append(shape(hp, SKIN, seed=6810, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=10))
    o.append(shape([(-114, -118), (-104, -202), (-4, -236), (100, -206), (116, -128), (96, -150), (70, -186), (6, -200),
                    (-2, -206), (-60, -190), (-96, -150)], HAIR, seed=6820, w=5, shade=0.16, hi=0.2))
    o.append(odhni_front(6830, BRICK))
    o.append(kohl_eye(-24, -110, 1.25, ek, 6840))
    o.append(kohl_eye(52, -110, 1.12, ek, 6850))
    o.append(brow(-24, -148 + lift, bl, 6860, 0.72, HAIR))
    o.append(brow(52, -148 + lift, br, 6861, 0.68, HAIR))
    o.append(shape(ellipse_pts(18, -72, 14, 11, n=8), SKIN, seed=6870, w=3.5, shade=0.25, hi=0.2))
    ring = ellipse_pts(34, -56, 11, 13, n=14)              # the silver nose ring
    o.append(ink(ring[2:] + ring[:1], w=3.2, seed=6872, color=tone(PAPER)[2]))
    o.append(mouth(mk, 16, -28, 0.95, 6880))
    o.append(plait(92, -50, 5, 6890, dx=3))
    return "".join(o)


@lru_cache(None)
def gauri_rig():
    heads = {e: gauri_head(e) for e in CHHOTI_EXPR}
    heads["_"] = heads["calm"]
    return human(heads, dict(w=70, h=176, belly=4, top=PAPER, seed=6900, leg=98, arm=84, tunic=False, pants=SKIN,
                             puttee=SKIN, leg_w=28, arm_w=30, skirt=110, skirt_col=TEAL, pattern="sprig"))


# ------------------------------------------------------------------ POTTER
@lru_cache(None)
def potter_head(expr):
    ek, (bl, br), lift, mk = EXPR[expr]
    o = []
    _face(o, 6950, skin="#9A6A44")
    _eyes(o, ek, bl, br, lift, 6960, col=GREY)
    o.append(shape([(-100, -50), (-70, 20), (0, 80), (70, 20), (102, -50), (40, -34), (0, -30), (-40, -34)], PAPER,
                   seed=6970, w=4.5, shade=0.2, hi=0.08, tex="ticks", tex_n=8))       # grey beard
    o.append(mouth(mk, 16, -20, 0.8, 6975))
    o.append(shape([(-116, -130), (-110, -214), (0, -248), (110, -214), (118, -130), (60, -166), (-60, -164)], PAPER,
                   seed=6980, w=5, shade=0.2, hi=0.12, tex="ticks", tex_n=6))
    return "".join(o)


@lru_cache(None)
def potter_rig():
    heads = {e: potter_head(e) for e in EXPR}
    heads["_"] = heads["calm"]
    return human(heads, dict(w=82, h=210, belly=8, top="#B89A70", seed=6990, leg=136, arm=100, tunic=False, pants=PAPER,
                             puttee="#9A6A44", leg_w=34, arm_w=32, skirt=60, skirt_col=PAPER))
