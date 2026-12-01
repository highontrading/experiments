"""Door 11 - "The Corridor": episode-specific drawings.

The storytelling device is A MONTAGE THROUGH THE DOORS: every room is introduced by its own door -
a brass number plate, the door swinging in, and the room seen through the frame.
Rooms drawn here: the nursery (a rocking horse rocking by itself), the parlor of stopped clocks,
the black water of the drowned kitchen, the door with JUNE carved into it.
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1, poly_d
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import sets2 as S2

WATER = "#1E2A20"
WATER_HI = "#2B3A30"
WATER_LINE = "#5E6B57"


def T(txt, x, y, size, col=INK, fam="Liberation Serif", weight=700, anchor="middle", rot=0, spacing=0):
    return P.text(txt, x, y, size, col, family=fam, weight=weight, anchor=anchor, rot=rot, spacing=spacing)


# =========================================================================== the montage device: numbered doors
@lru_cache(None)
def door_plate(n):
    """a brass number plate, screwed to a door. Origin = centre."""
    o = [shape(ellipse_pts(0, 0, 70, 92, n=18), OCHRE, seed=11200 + n, w=5, shade=0.22, hi=0.25, hi_col="#EDB65C"),
         shape(ellipse_pts(0, 0, 54, 74, n=16), "#946222", seed=11220 + n, w=2.4, shade=0.15, hi=0.2,
               hi_col="#EDB65C")]
    o.append(T(str(n), 2, 30 if n < 10 else 26, 92 if n < 10 else 74, INK))
    for y in (-80, 80):
        o.append(dot(0, y, 5, "#5A3A14") + D.thin([(-4, y), (4, y)], 1.4, "#EDB65C", 11240 + n + y))
    o.append(D.thin([(-40, -50), (-20, -72)], 3, "#F7EFDC", 11250 + n, op=0.7))
    return "".join(o)


@lru_cache(None)
def door_leaf(n, w=360, h=780):
    """a corridor door (same make as the first one, four panels) with its number plate and a knob.
    Origin = bottom of the hinge side (left edge); it swings by scaling x."""
    o = [shape([(0, 0), (0, -h), (w, -h), (w, 0)], D.WOOD, seed=11300 + n, w=6, shade=0.1, hi=0.05,
               shade_col="#271B12", hi_col=D.WOOD_HI, smooth=False)]
    for k, (x0, y0, x1, y1) in enumerate(((40, -740, 160, -430), (200, -740, 320, -430), (40, -380, 160, -50),
                                          (200, -380, 320, -50))):
        o.append(shape([(x0, y1), (x0, y0), (x1, y0), (x1, y1)], "#33241A", seed=11310 + k + n * 4, w=4, shade=0.18,
                       hi=0.12, shade_col="#221710", hi_col=D.WOOD_HI, smooth=False))
    rng = np.random.default_rng(11330 + n)
    for k in range(12):
        x, y = rng.uniform(20, w - 20), rng.uniform(-h + 20, -60)
        o.append(ink([(x, y), (x + rng.uniform(-4, 4), y + rng.uniform(30, 60))], w=2, seed=11340 + k + n, color="#1A120C"))
    o.append(g(door_plate(n), w / 2, -560, 0, 0.55))
    o.append(shape(ellipse_pts(w - 40, -390, 20, 20, n=10), OCHRE, seed=11360 + n, w=3, shade=0.25, hi=0.35,
                   hi_col="#EDB65C"))
    return "".join(o)


def doorway(t, n, room, open_t=0.4, open_dur=0.7, cx=540, base=1700, s=1.0, light=None):
    """THE DEVICE SHOT: a door with its number in a dark corridor wall swings inward and the room
    appears through the frame. `room` is SVG drawn in world coords (it is clipped to the opening)."""
    W_, H_ = 360 * s, 780 * s
    x0, x1 = cx - W_ / 2, cx + W_ / 2
    y0 = base - H_
    p = 0.0 if t < open_t else min(1.0, (t - open_t) / open_dur)
    p = 1 - (1 - p) ** 3
    cid = f"dw{n}"
    o = [f'<clipPath id="{cid}"><rect x="{f1(x0)}" y="{f1(y0)}" width="{f1(W_)}" height="{f1(H_)}"/></clipPath>',
         f'<g clip-path="url(#{cid})">{room}</g>']
    # the door leaf swinging into the room (hinge on the left)
    sx = np.cos(p * np.pi * 0.46)
    if sx > 0.05:
        o.append(g(door_leaf(n), x0, base, 0, s * sx, s))
        o.append(D.poly([(x0, y0), (x0 + W_ * sx, y0 + 30 * p), (x0 + W_ * sx, base - 10 * p), (x0, base)], "#000000",
                        0.25 * p))
    return "".join(o)


@lru_cache(None)
def corridor_wall(cx=540, base=1700, s=1.0, seed=0):
    """a slab of the dark corridor around one doorway: wallpaper, wainscot, moulded frame. The opening is left
    EMPTY (evenodd hole) so whatever is drawn first shows through."""
    W_, H_ = 360 * s, 780 * s
    x0, x1, y0 = cx - W_ / 2, cx + W_ / 2, base - H_
    hole = (f"M{f1(x0)},{f1(y0)} L{f1(x1)},{f1(y0)} L{f1(x1)},{f1(base)} L{f1(x0)},{f1(base)} Z")
    cid = f"cw{seed}"
    wall = (D.wallpaper(-900, -400, 1980, base - 300 * s, seed=40 + seed) + D.wainscot(base - 300 * s, 300 * s, seed=seed)
            + D.floor(base, 2600, cx, seed=50 + seed))
    o = [f'<clipPath id="{cid}"><path clip-rule="evenodd" d="M-1000,-1000 L3000,-1000 L3000,3500 L-1000,3500 Z {hole}"/>'
         f'</clipPath>', f'<g clip-path="url(#{cid})">{wall}</g>']
    # moulding around the opening
    m = 46 * s
    for k, pts in enumerate(([(x0 - m, base), (x0 - m, y0 - m), (x0, y0 - m), (x0, base)],
                             [(x1, base), (x1, y0 - m), (x1 + m, y0 - m), (x1 + m, base)],
                             [(x0 - m - 20 * s, y0 - m), (x1 + m + 20 * s, y0 - m), (x1 + m + 20 * s, y0 - m - 50 * s),
                              (x0 - m - 20 * s, y0 - m - 50 * s)])):
        o.append(shape(pts, "#5A4230", seed=11400 + k + seed * 3, w=4.5, shade=0.22, hi=0.12, hi_col="#7A5A40",
                       smooth=False))
    return "".join(o)


# =========================================================================== door one: the nursery
@lru_cache(None)
def nursery_static():
    """an 1870s nursery: faded wallpaper, a crib with a moth-eaten blanket, a mobile of wooden birds,
    a shelf of tin soldiers, everything grey with dust. Floor line at y=1500."""
    o = [D.cornice(260), D.wallpaper(-900, 260, 1980, 1150, seed=61)]
    o.append(D.cobweb(-40, 260, 260, "tl", 11500))
    o.append(D.cobweb(1120, 260, 220, "tr", 11501))
    o.append(D.peel(600, 300, 1.0, 11502))
    o.append(D.wainscot(1150, 350, seed=6))
    o.append(D.floor(1500, 2300, 540, seed=61))
    o.append(g(D.curtained_window(260, 400, night=True, seed=3), 220, 900, 0, 1.0))
    # crib on the right
    cr = []
    cr.append(shape([(-260, 0), (-260, -420), (-230, -440), (-200, -420), (-200, 0)], D.WOOD2, seed=11510, w=4, shade=0.2,
                    hi=0.12, hi_col=D.WOOD_HI))
    cr.append(shape([(200, 0), (200, -420), (230, -440), (260, -420), (260, 0)], D.WOOD2, seed=11511, w=4, shade=0.2,
                    hi=0.12, hi_col=D.WOOD_HI))
    cr.append(shape([(-230, -380), (230, -380), (230, -350), (-230, -350)], D.WOOD, seed=11512, w=3.5, shade=0.2, hi=0.1,
                    smooth=False))
    cr.append(shape([(-230, -120), (230, -120), (230, -90), (-230, -90)], D.WOOD, seed=11513, w=3.5, shade=0.2, hi=0.1,
                    smooth=False))
    cr.append(shape([(-226, -130), (-120, -200), (60, -190), (226, -150), (226, -124), (-226, -124)], "#C9BD9C",
                    seed=11514, w=3, shade=0.2, hi=0.1, tex="dots", tex_n=12))
    for k in range(9):
        x = -180 + k * 45
        cr.append(shape([(x - 6, -350), (x + 6, -350), (x + 6, -120), (x - 6, -120)], D.WOOD, seed=11520 + k, w=2.2,
                        shade=0.25, hi=0.1, smooth=False))
    o.append(g("".join(cr), 820, 1520, 0, 1.0))
    # shelf with tin soldiers and a china doll
    o.append(shape([(-200, 620), (420, 620), (420, 644), (-200, 644)], D.WOOD2, seed=11530, w=3, shade=0.25, hi=0.2,
                   smooth=False))
    for k in range(5):
        x = -150 + k * 50
        o.append(shape([(x - 12, 620), (x + 12, 620), (x + 10, 560), (x - 10, 560)], BRICK if k % 2 else TEAL,
                       seed=11531 + k, w=2.2, shade=0.25, hi=0.2, smooth=False))
        o.append(shape(ellipse_pts(x, 548, 10, 12, n=8), SKIN, seed=11540 + k, w=2, shade=0.2, hi=0))
        o.append(shape([(x - 10, 540), (x + 10, 540), (x + 8, 520), (x - 8, 520)], "#14100C", seed=11550 + k, w=1.6,
                       shade=0, hi=0, smooth=False))
    o.append(shape(ellipse_pts(250, 560, 30, 34, n=10), "#EDE3CC", seed=11560, w=2.6, shade=0.2, hi=0.1))
    o.append(dot(240, 556, 3.6, INK) + dot(262, 556, 3.6, INK))
    o.append(D.thin([(228, 540), (262, 584)], 1.6, "#2A1D14", 11561))                # cracked china face
    o.append(shape([(220, 596), (280, 596), (300, 620), (200, 620)], BRICK, seed=11562, w=2.4, shade=0.2, hi=0.1))
    return "".join(o)


@lru_cache(None)
def _horse_static():
    """the rocking horse, origin = centre of the rockers' curve (floor contact)"""
    o = []
    # rockers (two curved runners)
    for k, dy in enumerate((0, -10)):
        pts = [(-330, -60 + dy), (-180, -6 + dy), (0, 10 + dy), (180, -6 + dy), (330, -60 + dy), (330, -36 + dy),
               (180, 18 + dy), (0, 34 + dy), (-180, 18 + dy), (-330, -36 + dy)]
        o.append(shape(pts, D.WOOD2 if k else D.WOOD, seed=11600 + k, w=4.5, shade=0.2, hi=0.15, hi_col=D.WOOD_HI))
    # legs
    for k, (a, b) in enumerate((((-160, -10), (-120, -210)), ((-60, 0), (-80, -210)), ((90, 0), (80, -210)),
                                ((180, -10), (130, -210)))):
        o.append(shape([(a[0] - 14, a[1]), (a[0] + 14, a[1]), (b[0] + 14, b[1]), (b[0] - 14, b[1])], PAPER,
                       seed=11610 + k, w=3.5, shade=0.2, hi=0.1, smooth=False))
    # body: dappled bone-white with a red saddle
    body = [(-200, -200), (-120, -250), (100, -250), (190, -220), (200, -170), (120, -150), (-140, -150), (-210, -170)]
    o.append(shape(body, PAPER, seed=11620, w=5, shade=0.18, hi=0.08, tex="dots", tex_n=18))
    for k in range(7):
        o.append(dot(-150 + k * 45, -205 + (k % 2) * 14, 9, "#BFAF8E"))
    o.append(shape([(-60, -250), (60, -252), (70, -200), (-70, -198)], BRICK, seed=11621, w=3.5, shade=0.2, hi=0.15))
    o.append(shape([(-40, -200), (-30, -140), (-20, -200)], OCHRE, seed=11622, w=2, shade=0.2, hi=0.2, smooth=False))
    # neck and head, a flat painted eye that stares
    neck = [(150, -240), (190, -330), (230, -420), (290, -440), (340, -400), (310, -370), (270, -360), (230, -230)]
    o.append(shape(neck, PAPER, seed=11623, w=5, shade=0.18, hi=0.08))
    o.append(shape([(290, -440), (360, -380), (380, -350), (350, -330), (300, -360)], PAPER, seed=11624, w=4.5,
                   shade=0.2, hi=0.08))
    o.append(dot(318, -404, 9, INK) + dot(316, -407, 2.8, "#F7EFDC"))
    o.append(dot(368, -352, 3, INK))
    # mane and tail of real hair, thinned
    for k in range(9):
        x = 170 + k * 14
        y = -260 - k * 20
        o.append(ink([(x, y), (x - 30, y + 20), (x - 46, y + 50)], w=4, seed=11630 + k, color="#2E2018"))
    for k in range(5):
        o.append(ink([(-200, -190), (-250 - k * 6, -150 + k * 10), (-270 - k * 8, -90 + k * 12)], w=3.4,
                     seed=11640 + k, color="#2E2018"))
    # reins
    o.append(D.thin([(340, -360), (240, -300), (80, -250)], 2.4, BRICK, 11650))
    return "".join(o)


def rocking_horse(t, amp=1.0):
    a = 9 * amp * np.sin(t * 2 * np.pi / 1.6)
    # rock around the contact point: lift slightly with the angle
    return g(_horse_static(), 0, -abs(a) * 0.6, a)


def nursery(t):
    """with a mobile of wooden birds turning slowly over the crib"""
    o = [nursery_static()]
    rot = t * 0.6
    cx, cy = 820, 760
    o.append(D.thin([(cx, 260), (cx, cy)], 2, INK, 11660))
    for k in range(4):
        a = rot + k * np.pi / 2
        x = cx + np.cos(a) * 110
        sy = 0.5 + 0.5 * abs(np.sin(a))
        o.append(D.thin([(cx, cy), (x, cy + 10)], 2, INK, 11661 + k))
        o.append(D.thin([(x, cy + 10), (x, cy + 70)], 1.4, INK, 11665 + k))
        o.append(g(shape([(-30, 0), (0, -12), (30, 0), (0, 10)], (OCHRE, TEAL, BRICK, PAPER)[k], seed=11670 + k, w=2.4,
                         shade=0.2, hi=0.2), x, cy + 80, 0, np.cos(a) * 1.0 + 0.001, 1.0))
    o.append(D.dust_motes(t, -200, 300, 1200, 1500, 30, 11680))
    return "".join(o)


# =========================================================================== door two: the parlor of stopped clocks
@lru_cache(None)
def _clock_dial(r, hh, mm, seed, col=PAPER):
    o = [shape(ellipse_pts(0, 0, r, r, n=18), col, seed=seed, w=max(2, r / 22), shade=0.1, hi=0.05)]
    for k in range(12):
        a = k * np.pi / 6
        o.append(D.thin([(np.cos(a) * r * 0.78, np.sin(a) * r * 0.78), (np.cos(a) * r * 0.92, np.sin(a) * r * 0.92)],
                        max(1.2, r / 40), INK, seed + 1 + k))
    ha = np.radians((hh % 12 + mm / 60) * 30 - 90)
    ma = np.radians(mm * 6 - 90)
    o.append(ink([(0, 0), (np.cos(ha) * r * 0.5, np.sin(ha) * r * 0.5)], w=max(2.4, r / 14), seed=seed + 20,
                 taper=(0.1, 0.6)))
    o.append(ink([(0, 0), (np.cos(ma) * r * 0.78, np.sin(ma) * r * 0.78)], w=max(1.8, r / 20), seed=seed + 21,
                 taper=(0.1, 0.7)))
    o.append(dot(0, 0, max(2.4, r / 12), OCHRE))
    return "".join(o)


@lru_cache(None)
def parlor_static():
    """Mrs Crowe's parlor: dozens of clocks on every wall and the mantel, all stopped at 2:47.
    A velvet settee under dust sheets, a fireplace gone cold. Floor line at y=1500."""
    o = [D.cornice(220), D.wallpaper(-900, 220, 1980, 1150, seed=71)]
    o.append(D.cobweb(-40, 220, 240, "tl", 11700))
    o.append(D.cobweb(1120, 220, 240, "tr", 11701))
    o.append(D.wainscot(1150, 350, seed=7))
    o.append(D.floor(1500, 2300, 540, seed=71))
    o.append(D.runner_rug(-200, 1300, 1620, 100))
    rng = np.random.default_rng(11710)
    # wall clocks: round, octagonal, sunbursts, cuckoo; all saying 2:47
    spots = [(-60, 420, 70), (150, 360, 50), (330, 450, 90), (560, 340, 56), (760, 430, 80), (960, 360, 60),
             (1120, 470, 64), (40, 640, 56), (240, 640, 44), (450, 660, 66), (680, 640, 48), (880, 650, 70),
             (1080, 690, 46), (-80, 860, 60), (130, 900, 40), (980, 900, 52)]
    for k, (x, y, r) in enumerate(spots):
        kind = k % 4
        if kind == 1:      # sunburst
            for j in range(16):
                a = j * np.pi / 8
                o.append(D.thin([(x + np.cos(a) * r, y + np.sin(a) * r), (x + np.cos(a) * r * 1.5, y + np.sin(a) * r * 1.5)],
                                max(2, r / 12), OCHRE, 11720 + k * 20 + j))
        elif kind == 2:    # octagon wood frame
            o.append(shape(ellipse_pts(x, y, r * 1.28, r * 1.28, n=8), D.WOOD2, seed=11800 + k, w=3.5, shade=0.2,
                           hi=0.15, hi_col=D.WOOD_HI, smooth=False))
        elif kind == 3:    # cuckoo house
            o.append(shape([(x - r * 1.2, y + r * 1.3), (x - r * 1.2, y - r * 0.8), (x, y - r * 1.7), (x + r * 1.2, y - r * 0.8),
                            (x + r * 1.2, y + r * 1.3)], D.WOOD, seed=11820 + k, w=3.5, shade=0.2, hi=0.12,
                           hi_col=D.WOOD_HI, smooth=False))
            o.append(D.thin([(x - 10, y + r * 1.3), (x - 14, y + r * 2.6)], 2, OCHRE, 11840 + k))
            o.append(shape(ellipse_pts(x - 14, y + r * 2.7, 10, 18, n=8), OCHRE, seed=11850 + k, w=2, shade=0.2, hi=0.3))
        else:
            o.append(shape(ellipse_pts(x, y, r * 1.18, r * 1.18, n=16), OCHRE, seed=11860 + k, w=3.5, shade=0.2,
                           hi=0.25, hi_col="#EDB65C"))
        o.append(g(_clock_dial(r, 2, 47, 11900 + k * 40), x, y))
    # mantel with a fireplace and more clocks
    o.append(shape([(-120, 1500), (-120, 1060), (560, 1060), (560, 1500)], "#5A4F3C", seed=12500, w=5, shade=0.15, hi=0.08,
                   tex="dots", tex_n=30))
    o.append(shape([(30, 1500), (30, 1200), (410, 1200), (410, 1500)], "#14100C", seed=12501, w=4, shade=0, hi=0,
                   smooth=False))
    for k in range(6):  # cold ashes and grate
        o.append(D.thin([(60 + k * 60, 1440), (60 + k * 60, 1500)], 5, "#3A3020", 12502 + k))
    o.append(shape(ellipse_pts(220, 1490, 150, 22, n=12), "#8C8167", seed=12510, w=2, shade=0.2, hi=0))
    o.append(shape([(-160, 1060), (600, 1060), (600, 1030), (-160, 1030)], D.WOOD2, seed=12511, w=4, shade=0.25, hi=0.2,
                   hi_col=D.WOOD_HI, smooth=False))
    for k, (x, kind) in enumerate(((-80, "dome"), (120, "carriage"), (330, "dome"), (500, "carriage"))):
        if kind == "dome":
            o.append(shape([(x - 50, 1030), (x - 50, 930), (x - 30, 880), (x + 30, 880), (x + 50, 930), (x + 50, 1030)],
                           "#C9D2C0", seed=12520 + k, w=3, shade=0.1, hi=0.35, hi_col="#F7EFDC"))
            o.append(g(_clock_dial(30, 2, 47, 12540 + k * 30), x, 960))
        else:
            o.append(shape([(x - 60, 1030), (x - 60, 900), (x + 60, 900), (x + 60, 1030)], OCHRE, seed=12600 + k, w=3,
                           shade=0.2, hi=0.25, hi_col="#EDB65C", smooth=False))
            o.append(g(_clock_dial(40, 2, 47, 12620 + k * 30), x, 962))
    # dust-sheeted settee on the right
    o.append(shape([(620, 1520), (640, 1250), (720, 1200), (1180, 1210), (1240, 1280), (1240, 1530)], "#C9BD9C",
                   seed=12700, w=5, shade=0.18, hi=0.08, tex="ticks", tex_n=12))
    for k in range(4):
        o.append(D.thin([(700 + k * 140, 1230), (690 + k * 150, 1380), (710 + k * 140, 1520)], 2.2, "#A99B76", 12701 + k))
    # a tall grandfather clock (stopped) at the far right
    o.append(g(D.clock_case(), 1300, 1520, 0, 0.9))
    return "".join(o)


def parlor(t):
    """one clock's pendulum still trembles: its last swing dying away"""
    o = [parlor_static()]
    o.append(g(D.pendulum(t, swing=False), 1300, 1520, 0, 0.9))
    o.append(D.dust_motes(t, -200, 300, 1200, 1500, 34, 11950))
    return "".join(o)


# =========================================================================== door three: black water
def black_water(t, level, x0=-900, x1=1980, depth=900, seed=0, wade=None):
    """cold black water filling a room to `level` (y). Ripples move; `wade` = (x, t0) adds rings round June."""
    o = [D.poly([(x0, level), (x1, level), (x1, level + depth), (x0, level + depth)], WATER, 0.92)]
    rng = np.random.default_rng(12800 + seed)
    for k in range(18):
        y = level + 14 + (k % 6) * 40 + (k // 6) * 9
        x = rng.uniform(x0 + 200, x1 - 200) + 30 * np.sin(t * 0.8 + k)
        L = rng.uniform(80, 240)
        o.append(D.thin([(x - L, y), (x, y + 3), (x + L, y)], 2.4, WATER_LINE, 12810 + k, op=0.55))
    # surface line with a glint
    o.append(D.thin([(x0, level), (x1, level + 2)], 3, WATER_HI, 12840 + seed, op=0.9))
    for k in range(6):
        x = rng.uniform(x0 + 300, x1 - 300) + 20 * np.sin(t * 1.3 + k)
        o.append(D.thin([(x - 30, level + 6), (x + 30, level + 6)], 2, "#C9D2C0", 12850 + k, op=0.35))
    for k in range(5):        # the lamp's reflection broken up on the surface
        y = level + 30 + k * 34
        x = 440 + 14 * np.sin(t * 2 + k)
        o.append(D.thin([(x - 70 + k * 8, y), (x + 70 - k * 8, y + 2)], 5 - k * 0.6, "#EDB65C", 12870 + k, op=0.5 - k * 0.08))
    if wade:
        wx, wt0 = wade
        for k in range(3):
            ph = ((t - wt0) * 0.7 + k / 3) % 1
            r = 60 + ph * 260
            pts = ellipse_pts(wx, level + 8, r, r * 0.12, n=24)
            o.append(D.thin(pts + pts[:2], 2.6, "#C9D2C0", 12860 + k, op=0.45 * (1 - ph)))
    return "".join(o)


def floating_things(t, level, seed=0):
    """a chair on its side, plates and a child's shoe adrift on the black water"""
    o = []
    bob = lambda k: 6 * np.sin(t * 1.4 + k)
    chair = (shape([(-90, 0), (90, 0), (90, -24), (-90, -24)], D.WOOD2, seed=12900, w=3.5, shade=0.2, hi=0.15,
                   smooth=False) +
             shape([(70, -24), (90, -24), (100, -150), (80, -150)], D.WOOD2, seed=12901, w=3, shade=0.2, hi=0.1,
                   smooth=False) +
             "".join(D.thin([(80 - j * 20, -40 - j * 30), (100 - j * 4, -40 - j * 30)], 3, D.WOOD, 12902 + j) for j in range(3)))
    o.append(g(chair, 120 + 10 * np.sin(t * 0.3), level + bob(0), -12))
    for k, x in enumerate((420, 560, 900)):
        o.append(g(shape(ellipse_pts(0, 0, 34, 9, n=12), PAPER, seed=12910 + k, w=2.6, shade=0.2, hi=0.2) +
                   D.thin([(-22, -2), (22, -2)], 1.6, TEAL, 12915 + k), x + 8 * np.sin(t * 0.5 + k), level + 3 + bob(k + 1) * 0.5))
    shoe = shape([(-30, 0), (34, 0), (40, -16), (10, -22), (-24, -28), (-34, -12)], BRICK, seed=12920, w=2.6, shade=0.2,
                 hi=0.1)
    o.append(g(shoe, 760 + 12 * np.sin(t * 0.4), level + bob(5) * 0.6, 8))
    return "".join(o)


# =========================================================================== door twelve: JUNE
@lru_cache(None)
def carved_door(letters="JUNE", carved=1.0):
    """a new door on the workbench, fresh pale wood, with JUNE gouged into it in letters as tall as a hand.
    carved = how much of the name is cut (0..1, letters appear left to right). Origin = bottom centre."""
    W_, H_ = 400, 820
    o = [shape([(-W_ / 2, 0), (-W_ / 2, -H_), (W_ / 2, -H_), (W_ / 2, 0)], "#A87A3A", seed=13000, w=6, shade=0.1, hi=0.06,
               shade_col="#7A5A32", hi_col="#C99A56", smooth=False)]
    rng = np.random.default_rng(13001)
    for k in range(26):  # fresh grain
        x = rng.uniform(-W_ / 2 + 10, W_ / 2 - 10)
        y = rng.uniform(-H_ + 10, -40)
        o.append(ink([(x, y), (x + rng.uniform(-3, 3), y + rng.uniform(50, 120))], w=2, seed=13002 + k, color="#7A5A32"))
    for k, (x0, y0, x1, y1) in enumerate(((-160, -780, -20, -560), (20, -780, 160, -560), (-160, -230, -20, -40),
                                          (20, -230, 160, -40))):
        o.append(shape([(x0, y1), (x0, y0), (x1, y0), (x1, y1)], "#946222", seed=13030 + k, w=3.5, shade=0.18, hi=0.12,
                       shade_col="#7A5A32", hi_col="#C99A56", smooth=False))
    n = len(letters)
    shown = int(np.ceil(carved * n - 1e-6))
    for k, ch in enumerate(letters[:shown]):
        x = -150 + k * 100
        # gouge: dark cut, pale fresh edge
        o.append(T(ch, x + 4, -330, 190, "#5A1E12", spacing=0))
        o.append(T(ch, x, -334, 190, "#2A1D14", spacing=0))
    # curls of shavings under the letters
    for k in range(10):
        x = rng.uniform(-170, 170)
        y = rng.uniform(-300, -260)
        o.append(ink([(x, y), (x + 10, y - 8), (x + 16, y + 2), (x + 8, y + 10)], w=2.4, seed=13060 + k, color="#C99A56"))
    return "".join(o)


# =========================================================================== the lost families' rooms
@lru_cache(None)
def dining_static():
    """a long-dead dining room: a table laid for a supper that never comes. Floor line y=1500, table top y=1300."""
    o = [D.cornice(240), D.wallpaper(-900, 240, 1980, 1150, seed=81)]
    o.append(D.cobweb(-40, 240, 260, "tl", 13100))
    o.append(D.wainscot(1150, 350, seed=8))
    o.append(D.floor(1500, 2300, 540, seed=81))
    o.append(g(D.frame_cluster(), 540, 640, 0, 0.7))
    o.append(g(D.sconce(lit=True), 180, 760, 0, 1.0))
    o.append(g(D.sconce(lit=True), 900, 760, 0, -1.0, 1.0))
    # table with a long cloth
    o.append(shape([(-200, 1300), (1280, 1300), (1300, 1560), (-220, 1560)], PAPER, seed=13110, w=5, shade=0.15, hi=0.06,
                   tex="ticks", tex_n=14))
    for k in range(8):
        o.append(D.thin([(-150 + k * 200, 1320), (-160 + k * 200, 1550)], 2, "#BFAF8E", 13111 + k))
    for k in range(5):                    # empty plates, cutlery
        x = 0 + k * 260
        o.append(shape(ellipse_pts(x, 1296, 70, 16, n=14), "#EDE3CC", seed=13120 + k, w=2.6, shade=0.2, hi=0.2))
        o.append(shape(ellipse_pts(x, 1294, 40, 9, n=12), "#C9BD9C", seed=13130 + k, w=1.6, shade=0, hi=0))
        o.append(D.thin([(x - 90, 1280), (x - 90, 1308)], 3, "#8C8167", 13140 + k))
        o.append(D.thin([(x + 90, 1280), (x + 90, 1308)], 3, "#8C8167", 13150 + k))
    # candelabra, unlit, wax run
    o.append(shape([(500, 1300), (580, 1300), (560, 1270), (520, 1270)], OCHRE, seed=13160, w=3, shade=0.2, hi=0.3))
    o.append(D.thin([(540, 1270), (540, 1180)], 6, OCHRE, 13161))
    o.append(D.thin([(480, 1180), (600, 1180)], 6, OCHRE, 13162))
    for k, x in enumerate((480, 540, 600)):
        o.append(shape([(x - 10, 1180), (x + 10, 1180), (x + 10, 1110), (x - 10, 1110)], PAPER, seed=13163 + k, w=2.4,
                       shade=0.2, hi=0.1, smooth=False))
    return "".join(o)


@lru_cache(None)
def tally_wall():
    """room six: bare plaster scratched with thousands of tally marks (Dad has been counting)"""
    o = [D.cornice(200), D.wallpaper(-900, 200, 1980, 1150, seed=91), D.wainscot(1150, 350, seed=9),
         D.floor(1500, 2300, 540, seed=91)]
    o.append(D.poly([(-900, 300), (1980, 300), (1980, 1120), (-900, 1120)], "#DED2B2", 0.55))
    rng = np.random.default_rng(13200)
    for gx in range(-6, 16):
        for gy in range(9):
            x = gx * 110 + rng.uniform(-8, 8)
            y = 340 + gy * 86
            for k in range(4):
                o.append(D.thin([(x + k * 16, y), (x + k * 16 + 3, y + 56)], 2.4, "#2A1D14", 13210 + gx * 50 + gy * 5 + k,
                                op=0.75))
            o.append(D.thin([(x - 6, y + 46), (x + 60, y + 10)], 2.4, "#2A1D14", 13900 + gx * 20 + gy, op=0.75))
    # the clue: one bundle circled in dried red, with a tiny 13 beside it
    ring = ellipse_pts(822, 812, 70, 50, n=16, lump=0.08, seed=4)
    o.append(D.thin(ring + ring[:3], 3, BRICK, 13202))
    o.append(T("13", 912, 790, 30, BRICK, fam="Caveat"))
    o.append(D.cobweb(1120, 200, 220, "tr", 13201))
    return "".join(o)


@lru_cache(None)
def chair():
    """a plain kitchen chair, side-on, facing right. Origin = floor under the seat."""
    o = [shape([(-70, 0), (-60, -230), (-44, -230), (-54, 0)], D.WOOD2, seed=13300, w=3.5, shade=0.2, hi=0.1, smooth=False),
         shape([(60, 0), (64, -230), (80, -230), (76, 0)], D.WOOD2, seed=13301, w=3.5, shade=0.2, hi=0.1, smooth=False),
         shape([(-90, -230), (110, -230), (110, -260), (-90, -260)], D.WOOD, seed=13302, w=3.5, shade=0.25, hi=0.15,
               smooth=False),
         shape([(-90, -260), (-60, -260), (-70, -560), (-100, -560)], D.WOOD2, seed=13303, w=3.5, shade=0.2, hi=0.12,
               smooth=False)]
    for k in range(3):
        o.append(D.thin([(-92, -330 - k * 70), (-66, -330 - k * 70)], 5, D.WOOD, 13304 + k))
    return "".join(o)


def drips(t, level, xs, top=300, period=1.3, seed=0):
    """water dripping from the ceiling into the black water: falling drops and a ring where each lands"""
    o = []
    for k, x in enumerate(xs):
        ph = ((t + k * 0.47) / period) % 1
        y = top + (level - top) * ph ** 2
        if ph < 0.85:
            o.append(shape(ellipse_pts(x, y, 5, 9, n=8), "#C9D2C0", seed=14500 + k, w=1.4, shade=0, hi=0.4,
                           hi_col="#F7EFDC"))
        else:
            r = 20 + (ph - 0.85) * 600
            pts = ellipse_pts(x, level + 6, r, r * 0.16, n=18)
            o.append(D.thin(pts + pts[:2], 2.2, "#C9D2C0", 14510 + k, op=0.6))
    return "".join(o)
