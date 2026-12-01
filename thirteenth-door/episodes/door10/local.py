"""Door 10 - "The Countdown": episode-specific drawings.

The storytelling device is a REAL-TIME COUNTDOWN: a big kitchen regulator clock and typed time cards
(12:00, 1:00, 2:00, 2:47) cut between the beats while the hammering comes closer.
Also here: the typed rules sheet, kitchen oil lamps that jump on every blow, the back stairs,
June's hand crushing Pip's, the pantry door seen from inside (a strip of lamplight with two feet in it),
and the long thin hand.
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import chars as C

PALE = "#BFAF8E"          # the hand: bone gone grey
PALE_SH = "#8C8167"
PALE_HI = "#DCCFAE"
NAIL = "#5A4F3C"
COAT = "#2A2018"
LAMPGLOW = "#FFE7A8"


def T(txt, x, y, size, col=INK, fam="Liberation Serif", weight=700, anchor="middle", rot=0, spacing=0):
    return P.text(txt, x, y, size, col, family=fam, weight=weight, anchor=anchor, rot=rot, spacing=spacing)


# =========================================================================== the countdown clock
ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"]


@lru_cache(None)
def regulator_case():
    """A kitchen regulator clock: carved crown, round face, glass door with a pendulum window.
    Origin = centre of the face (face radius 230)."""
    o = []
    # long case behind everything
    body = [(-260, -40), (-250, 760), (-200, 840), (200, 840), (250, 760), (260, -40)]
    o.append(shape(body, D.WOOD2, seed=10100, w=6, shade=0.14, hi=0.06, hi_col=D.WOOD_HI, tex="ticks", tex_n=18))
    # pendulum window (dark glass) with a painted gold border
    win = [(-150, 330), (150, 330), (150, 720), (-150, 720)]
    o.append(shape(win, "#14100C", seed=10101, w=4, shade=0, hi=0, smooth=False))
    o.append(D.thin([(-138, 344), (138, 344), (138, 706), (-138, 706), (-138, 344)], 2.4, OCHRE, 10102, op=0.8))
    for k, (x, y) in enumerate(((-120, 360), (120, 360), (-120, 690), (120, 690))):
        o.append(dot(x, y, 5, OCHRE))
    # round bezel
    o.append(shape(ellipse_pts(0, 0, 286, 286, n=28), D.WOOD2, seed=10103, w=6, shade=0.15, hi=0.1, hi_col=D.WOOD_HI))
    o.append(shape(ellipse_pts(0, 0, 254, 254, n=28), OCHRE, seed=10104, w=5, shade=0.2, hi=0.2, hi_col="#EDB65C"))
    # crown with a carved scroll and finials
    crown = [(-250, -250), (-150, -330), (-60, -350), (0, -420), (60, -350), (150, -330), (250, -250), (200, -230),
             (0, -300), (-200, -230)]
    o.append(shape(crown, D.WOOD, seed=10105, w=5, shade=0.2, hi=0.12, hi_col=D.WOOD_HI))
    for sx in (-1, 1):
        o.append(ink([(sx * 40, -360), (sx * 100, -330), (sx * 130, -300), (sx * 100, -290)], w=3, seed=10106 + sx,
                     color=D.GRAIN))
        o.append(shape(ellipse_pts(sx * 262, -246, 18, 18, n=9), OCHRE, seed=10108 + sx, w=3, shade=0.2, hi=0.3))
        o.append(shape(ellipse_pts(sx * 230, 830, 16, 16, n=9), OCHRE, seed=10110 + sx, w=3, shade=0.2, hi=0.3))
    o.append(shape(ellipse_pts(0, -420, 20, 24, n=9), OCHRE, seed=10112, w=3, shade=0.2, hi=0.3))
    # age: a crack in the case, worn varnish
    o.append(D.crack(-210, 120, 160, 10113))
    o.append(D.thin([(180, 500), (210, 560), (196, 640)], 2.2, D.WOOD_HI, 10114, op=0.6))
    return "".join(o)


@lru_cache(None)
def regulator_face():
    """the dial, centred at 0,0. The HIDDEN CLUE: a tiny thirteenth numeral, XIII, squeezed in between XII and I."""
    o = [shape(ellipse_pts(0, 0, 226, 226, n=28), PAPER, seed=10120, w=4, shade=0.07, hi=0.04, tex="dots", tex_n=30)]
    # yellowed rim stain
    o.append(D.thin(ellipse_pts(0, 0, 200, 200, n=40) + ellipse_pts(0, 0, 200, 200, n=40)[:2], 1.8, "#8C7F66", 10121,
                    op=0.7))
    for k in range(60):
        a = k * np.pi / 30 - np.pi / 2
        r0 = 186 if k % 5 else 172
        o.append(ink([(np.cos(a) * r0, np.sin(a) * r0), (np.cos(a) * 200, np.sin(a) * 200)],
                     w=5 if k % 5 == 0 else 2.2, seed=10122 + k, taper=(0.1, 0.1)))
    for k, n in enumerate(ROMAN):
        a = k * np.pi / 6 - np.pi / 2
        r = 140
        o.append(T(n, np.cos(a) * r, np.sin(a) * r + 15, 40 if len(n) < 4 else 32, INK,
                   rot=np.degrees(a + np.pi / 2) if False else 0))
    a = -np.pi / 2 + np.pi / 12          # halfway between XII and I
    o.append(T("XIII", np.cos(a) * 104, np.sin(a) * 104 + 6, 15, BRICK))
    o.append(T("CROWE &amp; SONS", 0, 46, 16, "#6B5030", spacing=2))
    o.append(T("1871", 0, 66, 15, "#6B5030", spacing=4))
    return "".join(o)


def clock_hands(hh, mm):
    """hour and minute hands (spade tips) for hh:mm"""
    ha = (hh % 12 + mm / 60) * 30
    ma = mm * 6
    hour = shape([(-9, 24), (9, 24), (7, -70), (22, -96), (0, -128), (-22, -96), (-7, -70)], INK, seed=10140, w=2.4,
                 shade=0, hi=0)
    mins = shape([(-6, 30), (6, 30), (4, -150), (14, -168), (0, -190), (-14, -168), (-4, -150)], INK, seed=10141, w=2,
                 shade=0, hi=0)
    return g(hour, 0, 0, ha) + g(mins, 0, 0, ma) + dot(0, 0, 14, OCHRE) + dot(0, 0, 6, INK)


def pendulum(t, stopped=False, shake=0.0):
    a = 0 if stopped else 11 * np.sin(t * 2 * np.pi / 2.0)
    a += shake * 6 * np.sin(t * 40)
    rod = D.thin([(0, 0), (0, 300)], 4, OCHRE, 10150)
    bob = shape(ellipse_pts(0, 330, 46, 46, n=14), OCHRE, seed=10151, w=4, shade=0.22, hi=0.35, hi_col="#EDB65C")
    bob += dot(-14, 318, 7, "#FFF3CF")
    return g(rod + bob, 0, 350, a)


def regulator(t, hh, mm, stopped=False, shake=0.0):
    """the whole clock, origin = face centre"""
    o = [regulator_case(), g(pendulum(t, stopped, shake), 0, 0), regulator_face(), clock_hands(hh, mm)]
    # reflection on the glass over the face (hard-edged)
    o.append(D.poly([(-170, -150), (-120, -190), (60, 0), (20, 40)], "#F7EFDC", 0.12))
    return "".join(o)


@lru_cache(None)
def time_card_static(big, small, red=False):
    """A typed time card on a torn scrap of paper, pinned to the wall."""
    w, h = 300, 150
    pts = [(-w, -h), (-w * 0.3, -h - 6), (w * 0.4, -h + 4), (w, -h - 2), (w + 6, h * 0.2), (w - 4, h),
           (w * 0.2, h + 8), (-w * 0.5, h - 4), (-w - 4, h + 2), (-w + 6, 0)]
    o = [shape(pts, PAPER, seed=10160 + len(big), w=4, shade=0.1, hi=0.05, tex="dots", tex_n=20)]
    o.append(D.poly(ellipse_pts(w * 0.55, h * 0.4, 70, 40, n=12, lump=0.3, seed=3), "#6B5030", 0.14))   # tea stain
    o.append(T(big, 0, 46, 150, "#C0392B" if red else INK, fam="Liberation Mono", spacing=2))
    o.append(T(small, 0, 112, 36, "#5A4F3C", fam="Liberation Mono", spacing=8))
    # a brass tack
    o.append(shape(ellipse_pts(0, -h + 26, 16, 16, n=9), OCHRE, seed=10170, w=3, shade=0.25, hi=0.35, hi_col="#EDB65C"))
    return "".join(o)


def time_card(t, big, small, red=False):
    """slaps onto the wall with a spring and a small swing"""
    from rig import spring
    s = 0.7 + 0.3 * spring(t, 12, 20)
    rot = -4 + 3 * np.exp(-t * 3) * np.sin(t * 12)
    return g(time_card_static(big, small, red), 0, 0, rot, s)


@lru_cache(None)
def kitchen_wall():
    """a stretch of the kitchen wall for the countdown cards: wallpaper, wainscot, a shelf of jars, a calendar"""
    o = [D.cornice(140), D.wallpaper(-900, 140, 1980, 1380, seed=21)]
    o.append(D.cobweb(-40, 140, 200, "tl", 10180))
    o.append(D.peel(80, 1000, 0.9, 10181))
    o.append(D.wainscot(1380, 600, seed=5))
    # calendar: the month of nights, crossed off up to twelve
    cal = [(-120, -170), (120, -170), (120, 170), (-120, 170)]
    c = [shape(cal, PAPER, seed=10185, w=3.5, shade=0.1, hi=0.05, smooth=False),
         T("OCTOBER 1931", 0, -128, 26, BRICK, spacing=2)]
    for k in range(28):
        x = -96 + (k % 7) * 32
        y = -86 + (k // 7) * 44
        c.append(T(str(k + 1), x, y + 8, 18, "#5A4F3C"))
        if k < 11:
            c.append(D.thin([(x - 12, y - 10), (x + 12, y + 12)], 2.6, BRICK, 10190 + k))
            c.append(D.thin([(x + 12, y - 10), (x - 12, y + 12)], 2.6, BRICK, 10230 + k))
        if k == 11:
            c.append(D.thin(ellipse_pts(x, y, 18, 16, n=12) + ellipse_pts(x, y, 18, 16, n=12)[:2], 2.6, BRICK, 10270))
    o.append(g("".join(c), 900, 700, 3))
    # a shelf of jars on the left
    o.append(shape([(-300, 1060), (240, 1060), (240, 1084), (-300, 1084)], D.WOOD2, seed=10280, w=3.5, shade=0.25,
                   hi=0.2, smooth=False))
    for k, (x, hgt, col) in enumerate(((-200, 120, TEAL), (-100, 90, OCHRE), (0, 140, "#C9D2C0"), (110, 100, BRICK),
                                       (190, 70, PAPER))):
        o.append(shape([(x - 36, 1060), (x + 36, 1060), (x + 34, 1060 - hgt), (x - 34, 1060 - hgt)], col,
                       seed=10281 + k, w=3, shade=0.22, hi=0.25, hi_col="#F7EFDC"))
        o.append(shape([(x - 38, 1060 - hgt), (x + 38, 1060 - hgt), (x + 34, 1046 - hgt), (x - 34, 1046 - hgt)], PAPER,
                       seed=10290 + k, w=2.4, shade=0.2, hi=0, smooth=False))
    return "".join(o)


def countdown_card(t, hh, mm, big, small, red=False, stopped=False, blows=(), lamp=True):
    """THE DEVICE: the regulator clock big in frame, a typed time card slapped on the wall beside it.
    blows = local times of hammer blows (the clock shakes, dust falls)."""
    shake = sum(np.exp(-max(0, t - b) * 14) * (t > b) for b in blows)
    jx = shake * 5 * np.sin(t * 61)
    o = [kitchen_wall()]
    o.append(g(regulator(t, hh, mm, stopped, shake), 540 + jx, 960, shake * 1.5, 1.0))
    o.append(g(time_card(t, big, small, red), 540, 330, 0, 0.9))
    for k, b in enumerate(blows):
        o.append(P.dust_fall(t, b, 540 + (k % 3 - 1) * 220, 150, 9, 10300 + k))
    if lamp:
        o.append(g(oil_lamp(t, shake, 3), 120, 1640, 0, 0.9))
    return "".join(o)


# =========================================================================== typed rules
RULES = ["1. Count the doors every morning.", "2. Never open a new door alone.",
         "3. If the hammering stops before dawn, hide.", "4. If it calls you by name, do not answer.",
         "5. Keep a lamp lit in every room.", "6. Do not nail the doors shut. It only makes him angry.",
         "7. Never sleep with your back to a wall.", "8. If you hear a child laughing in the walls, do not laugh back.",
         "9. Do not go down to the cellar after dark.", "10. Count your family at supper.",
         "11. If the count is wrong, leave the table.", "12. Never speak to the Carpenter."]
RW, RH, RY0, RDY = 480, 560, -560 + 190, 62     # sheet half-size, first rule baseline, line pitch


@lru_cache(None)
def rules_sheet():
    """the canonical typed list (RULES.md): yellowed, water-stained, rule 13 in shaky pencil, torn after 'never'.
    Origin = centre."""
    w, h = RW, RH
    edge = [(-w, -h), (-w * 0.4, -h - 8), (w * 0.3, -h + 6), (w, -h - 4), (w + 6, -h * 0.2), (w - 4, h * 0.62),
            (w * 0.7, h * 0.74), (w * 0.4, h * 0.82), (w * 0.15, h * 0.76), (-w * 0.05, h * 0.9), (-w * 0.3, h * 0.8),
            (-w * 0.7, h * 0.9), (-w - 6, h * 0.84), (-w + 4, 0)]
    o = [shape(edge, PAPER, seed=10400, w=4.5, shade=0.08, hi=0.04, tex="dots", tex_n=40)]
    for k, (x, y, r) in enumerate(((-300, -330, 110), (280, 240, 90))):
        pts = ellipse_pts(x, y, r, r * 1.3, n=12, lump=0.25, seed=k)
        o.append(D.poly(pts, "#6B5030", 0.12))
        o.append(D.thin(pts + pts[:1], 1.4, "#6B5030", 10401 + k, op=0.5))
    o.append(D.thin([(-w + 10, -h + 120), (w - 10, -h + 122)], 2, BRICK, 10403, op=0.5))       # margin rule
    o.append(T("THE RULES OF THIS HOUSE", 0, -h + 90, 40, INK, fam="Liberation Mono", spacing=2))
    for k, line in enumerate(RULES):
        o.append(T(line.replace(" ", "\u00a0"), -w + 34, RY0 + k * RDY, 23, "#2A1D14", fam="Liberation Mono",
                   anchor="start"))
    # rule 13: shaky pencil, torn away after "never"
    o.append(T("13.\u00a0Whatever\u00a0you\u00a0do,\u00a0never", -w + 34, RY0 + 12 * RDY + 6, 40, "#5A4F3C",
               fam="Caveat", weight=600, anchor="start", rot=-1.5))
    # fold creases
    o.append(D.thin([(-w, -40), (w, -30)], 1.6, "#BFAF8E", 10404))
    o.append(D.thin([(0, -h), (6, h * 0.8)], 1.6, "#BFAF8E", 10405))
    return "".join(o)


def rules(t, mark):
    """mark = which rule is being said (0..2) gets a hand-inked underline, drawn on over 0.4 s"""
    o = [rules_sheet()]
    lens = (540, 500, 760)
    for rl in range(3):
        if rl > mark:
            continue
        p = 1.0 if rl < mark else min(1, max(0, t / 0.4))
        if p <= 0.02:
            continue
        y = RY0 + rl * RDY + 10
        x0 = -RW + 30
        L = lens[rl]
        o.append(ink([(x0, y), (x0 + L * p * 0.5, y + 3), (x0 + L * p, y - 1)], w=5, seed=10410 + rl, color=BRICK,
                     taper=(0.05, 0.3)))
    return "".join(o)


# =========================================================================== kitchen oil lamp
@lru_cache(None)
def _lamp_body(seed=0):
    o = [shape([(-56, 0), (56, 0), (40, -26), (-40, -26)], OCHRE, seed=10500 + seed, w=3.5, shade=0.25, hi=0.3,
               hi_col="#EDB65C"),
         shape([(-14, -26), (14, -26), (10, -70), (-10, -70)], OCHRE, seed=10501 + seed, w=3, shade=0.25, hi=0.3),
         shape(ellipse_pts(0, -110, 52, 46, n=14), "#6E8A6A", seed=10502 + seed, w=3.5, shade=0.2, hi=0.3,
               hi_col="#F7EFDC"),
         D.thin([(-40, -128), (20, -150)], 2, "#F7EFDC", 10503 + seed, op=0.6),
         shape([(-30, -150), (30, -150), (24, -166), (-24, -166)], OCHRE, seed=10504 + seed, w=3, shade=0.2, hi=0.3,
               smooth=False),
         dot(36, -158, 6, OCHRE)]
    return "".join(o)


def oil_lamp(t, jump=0.0, seed=0, lit=True):
    """a kitchen oil lamp with a glass chimney. jump (0..1) = a hammer blow lifts it and flares the flame.
    Origin = base."""
    lift = -34 * jump
    rattle = 5 * jump * np.sin(t * 70 + seed)
    o = [_lamp_body(seed % 3)]
    if lit:
        fl = (1 + 0.1 * np.sin(t * 21 + seed) + 0.07 * np.sin(t * 33 + 2 * seed)) * (1 + 0.9 * jump)
        sway = 3 * np.sin(t * 8 + seed) + 6 * jump * np.sin(t * 50)
        o.append(g(shape([(0, -50), (13, -20), (9, 0), (-9, 0), (-13, -20)], OCHRE, seed=10510, w=2, shade=0, hi=0.45,
                         hi_col=LAMPGLOW), sway, -168, sway * 2, 1, fl))
        o.append(g(shape(ellipse_pts(0, -12, 5, 10, n=8), "#FFF3CF", seed=10511, w=0, outline=False, shade=0, hi=0),
                   sway, -168, 0, 1, fl))
    # glass chimney (drawn over the flame, mostly transparent)
    ch = [(-22, -166), (22, -166), (26, -200), (34, -232), (20, -300), (-20, -300), (-34, -232), (-26, -200)]
    o.append(D.poly(ch, "#F7EFDC", 0.18))
    o.append(D.thin(ch + ch[:1], 2.6, "#8C8167", 10512 + seed, op=0.9))
    o.append(D.thin([(-14, -290), (-22, -220)], 2.4, "#FFFFFF", 10513, op=0.6))
    return g("".join(o), rattle, lift, rattle * 0.6)


# =========================================================================== the back stairs (from the kitchen door)
@lru_cache(None)
def stairs_static():
    """The narrow back stairs seen from the bottom: they climb up and away to the left into the dark.
    Wallpapered wall on the right, a banister with spindles on the left, a worn runner."""
    o = [D.wallpaper(-900, -200, 1980, 2100, seed=17)]
    o.append(D.cobweb(1080, -200, 260, "tr", 10600))
    o.append(D.peel(780, 520, 1.1, 10601, flip=True))
    # stairwell ceiling sloping down from upper left
    o.append(D.poly([(-900, -200), (1980, -200), (1980, 80), (-900, 520)], "#2A2018"))
    o.append(D.thin([(-900, 520), (1980, 80)], 4, D.GRAIN, 10602))
    # steps: trapezoids getting smaller toward the top-left vanishing point
    vx, vy = 200, 300
    for k in range(12, -1, -1):
        u0 = (k + 1) / 13.0
        u1 = k / 13.0
        def P_(u, side):
            bx = 1080 + 500 * (side)            # bottom step edges
            by = 2000
            return (vx + (bx - vx) * (1 - u) ** 1.0 if False else vx + (bx - vx) * (1 - u), vy + (by - vy) * (1 - u))
        # tread (lit top) and riser (dark front)
        yt = vy + (2000 - vy) * (1 - u1)
        yb = vy + (2000 - vy) * (1 - u0) if k < 12 else 2100
        sc = 1 - u1
        xl = vx + (-300 - vx) * sc
        xr = vx + (1250 - vx) * sc
        rise = 120 * sc
        tread = [(xl, yt - rise), (xr, yt - rise), (xr + 30 * sc, yt - rise + 34 * sc), (xl - 20 * sc, yt - rise + 34 * sc)]
        riser = [(xl - 20 * sc, yt - rise + 34 * sc), (xr + 30 * sc, yt - rise + 34 * sc), (xr + 30 * sc, yt + 34 * sc),
                 (xl - 20 * sc, yt + 34 * sc)]
        o.append(shape(riser, D.WOOD_DK, seed=10610 + k, w=3 * sc + 1, shade=0.1, hi=0, smooth=False))
        o.append(shape(tread, D.WOOD2, seed=10630 + k, w=3 * sc + 1, shade=0.2, hi=0.2, hi_col=D.WOOD_HI, smooth=False))
        # runner down the middle with brass rods
        rx0, rx1 = xl + (xr - xl) * 0.3, xl + (xr - xl) * 0.72
        o.append(D.poly([(rx0, yt - rise + 4), (rx1, yt - rise + 4), (rx1 + 6 * sc, yt + 34 * sc), (rx0 - 6 * sc, yt + 34 * sc)],
                        BRICK, 0.95))
        o.append(D.poly([(rx0 + 10 * sc, yt - rise + 40 * sc), (rx1 - 10 * sc, yt - rise + 40 * sc),
                         (rx1 - 6 * sc, yt + 20 * sc), (rx0 + 6 * sc, yt + 20 * sc)], "#5A1E16", 0.9))
        o.append(D.thin([(rx0 - 8 * sc, yt - rise + 34 * sc), (rx1 + 8 * sc, yt - rise + 34 * sc)], 5 * sc + 1, OCHRE,
                        10650 + k))
        # spindles on the left
        for j in range(2):
            sx = xl + 40 * sc + j * 90 * sc
            o.append(shape([(sx - 9 * sc, yt - rise), (sx + 9 * sc, yt - rise), (sx + 7 * sc, yt - rise - 380 * sc),
                            (sx - 7 * sc, yt - rise - 380 * sc)], D.WOOD, seed=10670 + k * 3 + j, w=2.4 * sc + 0.6,
                           shade=0.25, hi=0.15, smooth=False))
    # handrail
    o.append(ink([(-420, 1520), (-60, 820), (140, 380), (190, 260)], w=34, seed=10700, color=D.WOOD2, taper=(0.0, 0.9)))
    o.append(ink([(-420, 1508), (-60, 808), (140, 370)], w=8, seed=10701, color=D.WOOD_HI, taper=(0.0, 0.9)))
    # newel post (foreground, left)
    o.append(shape([(-360, 2100), (-360, 1540), (-380, 1500), (-300, 1440), (-220, 1500), (-240, 1540), (-240, 2100)],
                   D.WOOD2, seed=10702, w=6, shade=0.2, hi=0.15, hi_col=D.WOOD_HI, tex="ticks", tex_n=10))
    o.append(shape(ellipse_pts(-300, 1430, 60, 40, n=12), D.WOOD, seed=10703, w=5, shade=0.2, hi=0.2, hi_col=D.WOOD_HI))
    # top landing: the dark mouth of the upstairs hall, and a door at the top
    o.append(shape([(130, 120), (290, 110), (300, 330), (140, 330)], "#0E0B08", seed=10704, w=4, shade=0, hi=0,
                   smooth=False))
    o.append(D.poly([(150, 330), (280, 330), (320, 360), (130, 360)], "#2A2018"))
    # a framed sampler on the wall: COUNT THEM
    fr = [(560, 600), (780, 590), (790, 780), (570, 790)]
    o.append(shape(fr, OCHRE, seed=10705, w=4, shade=0.25, hi=0.2, smooth=False))
    o.append(shape([(590, 624), (760, 616), (766, 756), (596, 764)], PAPER, seed=10706, w=2, shade=0.1, hi=0,
                   smooth=False))
    o.append(T("COUNT", 678, 680, 34, BRICK, spacing=4) + T("THEM", 680, 730, 34, BRICK, spacing=4))
    return "".join(o)


def stairs(t, blows=(), dent_from=0):
    """dust jumps off each step as the hammering comes down. blows: list of (local time, step index)"""
    o = [stairs_static()]
    vx, vy = 200, 300
    for k, (b, step) in enumerate(blows):
        if t < b:
            continue
        sc = 1 - step / 13.0
        x = vx + (480 - vx) * sc
        y = vy + (2000 - vy) * sc - 120 * sc
        o.append(g(P.dust_fall(t, b, 0, 0, 10, 10720 + k), x, y - 30 * sc, 0, max(0.4, sc)))
        p = min(1, (t - b) / 0.12)
        o.append(D.thin([(x - 40 * sc, y + 8), (x - 5 * sc, y + 14 * sc), (x + 40 * sc, y + 6)], 4 * sc + 1, "#14100C",
                        10740 + k, op=0.8 * p))
    return "".join(o)


# =========================================================================== hands
@lru_cache(None)
def clasped_hands(squeeze=0):
    """close-up: June's hand (lace cuff) crushing Pip's small hand (striped sleeve). Origin = the knot of hands."""
    sq = squeeze
    o = []
    # Pip's sleeve from the right
    pip_sl = [(140, -40), (700, -120), (720, 110), (150, 70)]
    o.append(shape(pip_sl, OCHRE, seed=10800, w=6, shade=0.15, hi=0.08))
    for k in range(7):
        x = 220 + k * 70
        o.append(ink([(x, -50 - k * 10), (x + 6, 70 - k * 4)], w=9, seed=10801 + k, color="#946222", taper=(0.05, 0.05)))
    # Pip's hand: small, fingers pointing left, half hidden in June's grip
    o.append(C.tube((150, 10), (40, 0), 110, 100, SKIN, 10810, wline=5))
    for k in range(4):
        o.append(C.tube((40, -36 + k * 24), (-40 + k * 6, -30 + k * 26), 26, 22, SKIN, 10812 + k, wline=4))
    # June's sleeve from the left (nightgown, lace cuff)
    j_sl = [(-700, -60), (-150, -150), (-120, 120), (-720, 160)]
    o.append(shape(j_sl, PAPER, seed=10820, w=6, shade=0.15, hi=0.08, tex="ticks", tex_n=10))
    for k in range(10):
        y = -140 + k * 28
        o.append(ink([(-150, y), (-122, y + 12), (-150, y + 24)], w=2.4, seed=10821 + k, color=tone(PAPER)[1]))
        o.append(dot(-160, y + 12, 3, tone(PAPER)[1]))
    # June's hand wrapped over the top: palm, four fingers curling down over Pip's, knuckles white with squeeze
    palm = [(-140, -110), (40, -130 + 6 * sq), (120, -90), (110, 40), (-130, 70)]
    o.append(shape(palm, SKIN, seed=10830, w=5.5, shade=0.15, hi=0.1, tex="dots", tex_n=8))
    for k in range(4):
        x = -50 + k * 52
        top = (x, -110 + abs(k - 1.5) * 8)
        mid = (x + 14, 20 + 4 * sq)
        o.append(C.tube(top, mid, 44, 40, SKIN, 10831 + k, wline=4.5))
        o.append(C.tube(mid, (x + 4, 90 + 8 * sq), 38, 34, SKIN, 10836 + k, wline=4))
        o.append(dot(x + 6, -60, 9, "#EDD1B1" if sq else tone(SKIN)[1]))       # whitened knuckle
        o.append(ink([(x - 6, 26 + 4 * sq), (x + 22, 22 + 4 * sq)], w=2.2, seed=10840 + k, taper=(0.3, 0.3)))
    o.append(C.tube((-130, 40), (-20, 120), 52, 42, SKIN, 10845, wline=4.5))      # thumb
    return "".join(o)


@lru_cache(None)
def long_hand(curl=0.0):
    """THE hand: impossibly long, thin, grey fingers with dirty nails, a black cuff dusted with sawdust.
    Origin = wrist, fingers reach toward +x. curl 0 = open and reaching, 1 = clenched around something."""
    o = []
    # cuff and a stretch of black sleeve trailing back into the dark
    o.append(shape([(-700, -70), (-20, -56), (-10, 60), (-700, 80)], COAT, seed=10900, w=6, shade=0.15, hi=0.05,
                   hi_col="#4A3B2C"))
    rng = np.random.default_rng(10901)
    for k in range(26):
        o.append(dot(rng.uniform(-500, -30), rng.uniform(-50, 60), rng.uniform(1.6, 3.4), "#C99A56"))   # sawdust
    o.append(shape([(-40, -64), (10, -60), (20, 66), (-30, 70)], "#2A2418", seed=10902, w=4, shade=0.2, hi=0))
    # back of the hand: bony, long
    palm = [(0, -52), (150, -62), (230, -40), (240, 30), (160, 58), (0, 50)]
    o.append(shape(palm, PALE, seed=10903, w=5, shade=0.2, hi=0.1, shade_col=PALE_SH, hi_col=PALE_HI, tex="dots",
                   tex_n=14))
    for k in range(4):                      # tendons
        y = -38 + k * 26
        o.append(D.thin([(20, y * 0.8), (120, y * 0.9), (220, y)], 2.4, PALE_SH, 10904 + k, op=0.9))
    # fingers: three long joints each, curling down (+y) by `curl`
    for k in range(4):
        base = np.array([232.0, -44 + k * 28])
        ang = np.radians(-6 + k * 4)
        L = (150, 170, 160, 120)[k]
        pts = [base]
        for j in range(3):
            ang += np.radians(10 + 58 * curl)
            seg = L * (1.0, 0.8, 0.6)[j]
            pts.append(pts[-1] + seg * np.array([np.cos(ang), np.sin(ang)]))
        for j in range(3):
            w0, w1 = (26, 22, 18)[j], (22, 18, 12)[j]
            o.append(_bone_tube(pts[j], pts[j + 1], w0, w1, 10910 + k * 5 + j))
            if j < 2:   # knuckle wrinkles
                kx, ky = pts[j + 1]
                o.append(D.thin([(kx - 8, ky - 9), (kx + 2, ky), (kx - 8, ky + 9)], 2, PALE_SH, 10940 + k * 3 + j))
        tip, pre = pts[3], pts[2]
        d = (tip - pre) / (np.linalg.norm(tip - pre) + 1e-9)
        nail = [tuple(tip - d * 22 + np.array([-d[1], d[0]]) * 8), tuple(tip + d * 10), tuple(tip - d * 22 - np.array([-d[1], d[0]]) * 8)]
        o.append(shape(nail, NAIL, seed=10960 + k, w=2, shade=0.2, hi=0, smooth=False))
    # thumb
    o.append(_bone_tube((120, 50), (200, 110 + 30 * curl), 30, 24, 10970))
    o.append(_bone_tube((200, 110 + 30 * curl), (270 - 20 * curl, 140 + 40 * curl), 24, 16, 10971))
    return "".join(o)


def _bone_tube(p0, p1, w0, w1, seed):
    p0, p1 = np.array(p0, float), np.array(p1, float)
    d = p1 - p0
    L = np.linalg.norm(d) + 1e-9
    u = d / L
    n = np.array([-u[1], u[0]])
    pts = [tuple(p0 + n * w0 / 2), tuple((p0 + p1) / 2 + n * w0 * 0.42), tuple(p1 + n * w1 / 2), tuple(p1 + u * w1 * 0.4),
           tuple(p1 - n * w1 / 2), tuple((p0 + p1) / 2 - n * w0 * 0.42), tuple(p0 - n * w0 / 2), tuple(p0 - u * w0 * 0.3)]
    return shape(pts, PALE, seed=seed, w=3.5, shade=0.2, hi=0.08, shade_col=PALE_SH, hi_col=PALE_HI)


# =========================================================================== the pantry door from inside
@lru_cache(None)
def pantry_door_inside_static():
    """the inside of the pantry door, low on the floor: rough planks, a Z-brace, a latch,
    and a hard strip of lamplight in the gap underneath. Origin = middle of the gap."""
    o = []
    # floor inside the pantry
    o.append(D.rect(-900, 0, 1980, 900, "#24180F"))
    for k in range(10):
        o.append(D.thin([(-900, 30 + k * 60 + k * k * 4), (1980, 26 + k * 60 + k * k * 4)], 2, D.GRAIN, 11000 + k,
                        op=0.7))
    # the door: planks
    for k in range(7):
        x0 = -520 + k * 150
        o.append(shape([(x0, -1300), (x0 + 150, -1300), (x0 + 150, -14), (x0, -14)], (D.WOOD, D.WOOD2)[k % 2],
                       seed=11010 + k, w=4, shade=0.18, hi=0.1, hi_col=D.WOOD_HI, tex="ticks", tex_n=8, smooth=False))
    # Z brace
    o.append(shape([(-520, -1000), (530, -1000), (530, -900), (-520, -900)], D.WOOD2, seed=11020, w=4, shade=0.2,
                   hi=0.15, hi_col=D.WOOD_HI, smooth=False))
    o.append(shape([(-520, -300), (530, -300), (530, -200), (-520, -200)], D.WOOD2, seed=11021, w=4, shade=0.2,
                   hi=0.15, hi_col=D.WOOD_HI, smooth=False))
    o.append(shape([(-500, -300), (-380, -300), (530, -900), (410, -900)], D.WOOD, seed=11022, w=4, shade=0.2, hi=0.1,
                   smooth=False))
    for x in (-470, -170, 130, 430):
        for y in (-950, -250):
            o.append(dot(x, y, 7, "#14100C") + dot(x - 2, y - 2, 2.4, "#8C8167"))
    # latch
    o.append(shape([(380, -640), (560, -640), (560, -600), (380, -600)], "#3A3020", seed=11030, w=3, shade=0.2, hi=0.2,
                   smooth=False))
    # the gap: a hard, bright strip of lamplight
    o.append(D.poly([(-520, -14), (630, -14), (630, 4), (-520, 4)], LAMPGLOW))
    # light spilling a little way onto the pantry floor (two hard steps)
    o.append(D.poly([(-520, 4), (630, 4), (760, 120), (-640, 120)], OCHRE, 0.35))
    o.append(D.poly([(-520, 4), (630, 4), (680, 50), (-570, 50)], "#EDB65C", 0.35))
    # shelves and jars at the sides inside the pantry
    for sx in (-1, 1):
        x0 = sx * 760 + (90 if sx > 0 else -10)
        for j, y in enumerate((-1100, -760, -420)):
            o.append(shape([(x0 - 220, y), (x0 + 220, y), (x0 + 220, y + 22), (x0 - 220, y + 22)], D.WOOD2,
                           seed=11040 + j + (sx > 0) * 5, w=3, shade=0.25, hi=0.2, smooth=False))
            for i in range(3):
                jx = x0 - 150 + i * 120
                col = (TEAL, OCHRE, PAPER, BRICK)[(i + j) % 4]
                hj = 90 + 20 * ((i + j) % 3)
                o.append(shape([(jx - 40, y), (jx + 40, y), (jx + 36, y - hj), (jx - 36, y - hj)], col,
                               seed=11050 + i + j * 3 + (sx > 0) * 20, w=3, shade=0.25, hi=0.2, hi_col="#F7EFDC"))
    o.append(D.cobweb(-900, -1300, 260, "tl", 11090))
    return "".join(o)


def feet_shadows(t, x, op=1.0):
    """two dark shapes standing in the strip of light (heels toward us)"""
    o = []
    for k, dx in enumerate((-70, 70)):
        o.append(D.poly([(x + dx - 50, -14), (x + dx + 50, -14), (x + dx + 46, 4), (x + dx - 46, 4)], "#14100C", op))
        o.append(D.poly([(x + dx - 50, 4), (x + dx + 50, 4), (x + dx + 64, 110), (x + dx - 64, 110)], "#14100C",
                        0.55 * op))
    return "".join(o)


# =========================================================================== recap: the saw in the cellar
@lru_cache(None)
def cellar_recap_static():
    """Door 9's last image: the workbench in the cellar, the closed journal, a candle - and the dark behind."""
    o = [D.rect(-900, -900, 1980, 2400, "#1A1410")]
    rng = np.random.default_rng(11100)
    for j in range(16):                       # fieldstone wall
        for i in range(10):
            x = -700 + i * 190 + (j % 2) * 95 + rng.uniform(-20, 20)
            y = -400 + j * 110 + rng.uniform(-10, 10)
            pts = ellipse_pts(x, y, 86 + rng.uniform(-10, 10), 46 + rng.uniform(-6, 6), n=10, lump=0.12, seed=i * 31 + j)
            o.append(shape(pts, ("#3A3020", "#2E2A22", "#3A3220")[(i + j) % 3], seed=11101 + i * 17 + j, w=3, shade=0.25,
                           hi=0.1, hi_col="#5A4F3C"))
    o.append(D.cobweb(-100, -400, 300, "tl", 11110))
    # tools hanging on the wall: a mallet, a chisel, an empty outline where the saw should hang
    o.append(D.thin([(700, 700), (740, 760), (820, 760), (860, 700)], 2.4, PAPER, 11111, op=0.5))
    o.append(D.thin([(700, 700), (860, 700)], 2.4, PAPER, 11112, op=0.5))
    o.append(T("SAW", 780, 740, 22, PAPER, spacing=4).replace('fill="', 'fill-opacity="0.5" fill="'))
    o.append(dot(780, 690, 6, "#14100C"))
    o.append(shape([(400, 640), (420, 640), (424, 840), (396, 840)], D.WOOD, seed=11113, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(shape([(370, 600), (450, 600), (450, 650), (370, 650)], D.WOOD2, seed=11114, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    # workbench
    o.append(shape([(-300, 1300), (1300, 1280), (1300, 1340), (-300, 1360)], D.WOOD2, seed=11115, w=5, shade=0.25,
                   hi=0.18, hi_col=D.WOOD_HI, tex="ticks", tex_n=14))
    for x in (-200, 1180):
        o.append(shape([(x, 1350), (x + 60, 1350), (x + 60, 2200), (x, 2200)], D.WOOD, seed=11116 + x, w=4, shade=0.2,
                       hi=0.1, smooth=False))
    # the journal, closed, leather with a strap
    jb = [(260, 1300), (700, 1290), (690, 1240), (270, 1248)]
    o.append(shape(jb, "#6B4A2E", seed=11120, w=4.5, shade=0.25, hi=0.15, tex="dots", tex_n=12))
    o.append(shape([(280, 1250), (680, 1242), (676, 1228), (284, 1236)], PAPER, seed=11121, w=2, shade=0.2, hi=0,
                   smooth=False))
    o.append(shape([(600, 1300), (630, 1300), (626, 1236), (596, 1240)], "#3A2E1E", seed=11122, w=2.4, shade=0.2, hi=0,
                   smooth=False))
    o.append(T("S. C. 1871", 450, 1282, 26, OCHRE, spacing=3))
    # sawdust on the bench
    for k in range(40):
        o.append(dot(rng.uniform(-200, 1200), rng.uniform(1282, 1300), rng.uniform(1.5, 3.5), "#C99A56"))
    return "".join(o)


def saw_in_dark(t, x, y, s=1.0):
    """a hand saw working in the dark: the blade slides back and forth, teeth catching the candlelight"""
    dx = 70 * np.sin(t * 2 * np.pi / 0.9)
    blade = [(-360, -40), (200, -60), (210, 40), (-360, 30)]
    o = [shape(blade, "#8C8167", seed=11130, w=3.5, shade=0.25, hi=0.3, hi_col="#DCCFAE", smooth=False)]
    for k in range(28):
        xx = -350 + k * 20
        o.append(D.poly([(xx, 30), (xx + 20, 30), (xx + 10, 46)], "#5A4F3C"))
    o.append(shape([(200, -80), (330, -90), (360, 80), (220, 70)], D.WOOD2, seed=11131, w=4, shade=0.2, hi=0.15,
                   hi_col=D.WOOD_HI))
    o.append(shape(ellipse_pts(285, -6, 36, 26, n=10), "#14100C", seed=11132, w=3, shade=0, hi=0))
    o.append(D.thin([(-300, -30), (100, -46)], 2.4, "#F7EFDC", 11133, op=0.6))
    return g("".join(o), x + dx, y, -8, s)


def tears(t, s=1.0, seed=0):
    """two wet streaks and a falling drop, in head-local coords of Pip's head (eyes at y -100)"""
    o = []
    for k, x in enumerate((-30, 50)):
        o.append(ink([(x, -86), (x - 4, -60), (x - 2, -30)], w=5 * s, seed=10990 + k + seed, color="#C9D2C0",
                     taper=(0.2, 0.4)))
        ph = (t * 0.8 + k * 0.5) % 1
        o.append(shape(ellipse_pts(x - 2, -30 + ph * 60, 6, 8, n=8), "#C9D2C0", seed=10995 + k, w=1.6, shade=0,
                       hi=0.4, hi_col="#F7EFDC"))
    return "".join(o)


@lru_cache(None)
def pantry_door_leaf(w=320, h=760):
    """the pantry door from the kitchen side: planks, a Z-brace and a wooden latch. Origin = bottom of the hinge edge."""
    o = []
    for k in range(4):
        x0 = k * w / 4
        o.append(shape([(x0, 0), (x0, -h), (x0 + w / 4, -h), (x0 + w / 4, 0)], (D.WOOD, D.WOOD2)[k % 2], seed=13950 + k,
                       w=4, shade=0.18, hi=0.1, hi_col=D.WOOD_HI, tex="ticks", tex_n=5, smooth=False))
    for y in (-h + 90, -110):
        o.append(shape([(0, y), (w, y), (w, y + 50), (0, y + 50)], D.WOOD2, seed=13960 + y, w=3.5, shade=0.2, hi=0.15,
                       hi_col=D.WOOD_HI, smooth=False))
    o.append(shape([(10, -110), (60, -110), (w - 10, -h + 140), (w - 60, -h + 140)], D.WOOD, seed=13962, w=3.5,
                   shade=0.2, hi=0.1, smooth=False))
    o.append(shape([(w - 70, -400), (w - 10, -400), (w - 10, -370), (w - 70, -370)], "#3A3020", seed=13963, w=3,
                   shade=0.2, hi=0.2, smooth=False))
    o.append(T("PANTRY", w / 2, -h + 200, 30, PAPER, spacing=6).replace('fill="', 'fill-opacity="0.7" fill="'))
    return "".join(o)


@lru_cache(None)
def ceiling_plaster():
    """the kitchen ceiling seen from below: cracked, water-stained plaster between the beams"""
    o = [D.rect(-900, -500, 1980, 240, "#C9BD9C")]
    o.append(D.age_wall(-900, -500, 1980, 640, seed=14))
    o.append(D.rect(-900, 200, 1980, 240, "#8C7F60"))
    o.append(D.thin([(-900, 240), (1980, 240)], 4, D.GRAIN, 14001))
    return "".join(o)


@lru_cache(None)
def floor_clutter():
    """sacks, a crate and jars on the pantry floor either side of the door, near the strip of light"""
    o = []
    o.append(shape([(-500, 60), (-470, -150), (-400, -200), (-330, -160), (-300, 70)], "#C9BD9C", seed=14010, w=4,
                   shade=0.22, hi=0.1, tex="dots", tex_n=14))                                  # flour sack
    o.append(T("FLOUR", -400, -40, 30, "#6B5030", spacing=3))
    o.append(shape([(360, 70), (620, 70), (620, -160), (360, -160)], D.WOOD2, seed=14011, w=4, shade=0.2, hi=0.15,
                   hi_col=D.WOOD_HI, smooth=False))                                           # crate
    for k in range(3):
        o.append(D.thin([(370, -100 + k * 60), (610, -100 + k * 60)], 3, D.GRAIN, 14012 + k))
    for k, (x, col) in enumerate(((-250, TEAL), (-190, OCHRE), (420, PAPER), (500, BRICK), (570, TEAL))):
        y = 60 if x < 0 else -160
        o.append(shape([(x - 26, y), (x + 26, y), (x + 24, y - 90), (x - 24, y - 90)], col, seed=14020 + k, w=3,
                       shade=0.22, hi=0.3, hi_col="#F7EFDC"))
        o.append(shape([(x - 28, y - 90), (x + 28, y - 90), (x + 24, y - 104), (x - 24, y - 104)], PAPER, seed=14030 + k,
                       w=2, shade=0.2, hi=0, smooth=False))
    return "".join(o)
