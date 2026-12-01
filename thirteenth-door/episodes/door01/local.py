"""Door 1 ("The Keyhole") - episode-specific sets, props and diary pages.
Everything is built from the engine kit (ink/detail/props) inside the locked palette."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import chars as C
import detail as D
import props as P
import sets2 as S2

X0, X1 = -900, 1980
GREEN = "#71906A"          # mould-green light (TEAL highlight)
GREEN_DK = "#6E8A6A"
DAY = "#F7EFDC"


# =========================================================================== entry hall with the staircase
STEP = 70                  # rise and run of each stair
STAIR_X0, FLOOR = 700, 1450   # front edge of the bottom step, floor line


def stair_y(x):
    """height of the tread line above the floor at world x (stairs climb up to the left)"""
    n = np.clip(np.ceil((STAIR_X0 - x) / STEP), 0, 20)
    return FLOOR - n * STEP


@lru_cache(None)
def entry_hall_static():
    o = [D.cornice(300), D.wallpaper(X0, 300, X1, 1110, seed=12)]
    o.append(D.wainscot(1110, 340, seed=5))
    o.append(D.floor(FLOOR, 2100, 700, seed=9))
    # the stairwell opening at the top left: the upstairs is a black mouth
    o.append(shape([(-600, 140), (-600, 300), (60, 300), (110, 330), (110, 780), (-600, 780)], "#0E0B08", seed=12010,
                   w=5, shade=0, hi=0, smooth=False))
    o.append(shape([(96, 300), (130, 300), (130, 800), (96, 800)], D.WOOD2, seed=12011, w=3.5, shade=0.25, hi=0.15,
                   smooth=False))
    o.append(D.cobweb(130, 300, 190, "tl", 12012, op=0.6))
    o.append(D.peel(560, 330, 1.0, 12013))
    o.append(D.peel(780, 1000, 0.7, 12014, flip=True))
    o.append(D.crack(300, 420, 160, 12015))
    # pictures climbing the stair wall
    for k, (x, y, s) in enumerate(((240, 560, 0.42), (470, 640, 0.36))):
        o.append(g(D.frame_cluster(), x, y, -3 + 4 * k, s))
    o.append(g(D.sconce(lit=False), 610, 520, 0, 1.0))
    # under-stair panelling with the little cupboard door
    tri = [(160, FLOOR), (STAIR_X0, FLOOR), (STAIR_X0 - 40, FLOOR - 70)]
    for x in range(STAIR_X0 - 40, 120, -STEP):
        tri.append((x - STEP, stair_y(x - STEP + 1) + 40))
    tri.append((160, stair_y(161) + 40))
    o.append(shape(tri, "#3F2D20", seed=12020, w=4, shade=0.12, hi=0.06, smooth=False))
    o.append(shape([(230, FLOOR - 10), (230, 1190), (370, 1190), (370, FLOOR - 10)], D.WOOD, seed=12021, w=4, shade=0.2,
                   hi=0.12, hi_col=D.WOOD_HI, smooth=False))
    o.append(D.thin([(244, 1204), (356, 1204), (356, FLOOR - 24), (244, FLOOR - 24), (244, 1204)], 1.8, D.GRAIN, 12022))
    o.append(dot(352, 1330, 6, OCHRE) + D.thin([(340, 1300), (346, 1316)], 2, INK, 12023))   # a latch and a keyhole
    o.append(g(shape(P.keyhole_shape(0.4), "#0A0604", seed=12024, w=1, shade=0, hi=0, smooth=False), 300, 1300))
    # the stairs: risers, treads with nosings, stringer
    for k in range(16):
        x1 = STAIR_X0 - k * STEP
        x0 = x1 - STEP
        yt = FLOOR - (k + 1) * STEP
        o.append(shape([(x0 - 10, yt + STEP), (x0 - 10, yt + 8), (x1, yt + 8), (x1, yt + STEP)], "#3F2D20",
                       seed=12100 + k, w=2.6, shade=0.2, hi=0.05, smooth=False))           # riser
        o.append(shape([(x0 - 14, yt), (x1 + 12, yt), (x1 + 12, yt + 14), (x0 - 14, yt + 14)], D.WOOD2,
                       seed=12130 + k, w=3, shade=0.3, hi=0.3, hi_col=D.WOOD_HI, smooth=False))  # tread nosing
        if k % 3 == 1:
            o.append(D.thin([(x0 + 10, yt + 4), (x0 + 40, yt + 5)], 1.6, "#8A7058", 12160 + k, op=0.7))   # worn edge
        o.append(D.poly([(x0 + 6, yt + 16), (x1 - 4, yt + 16), (x1 - 4, yt + 26), (x0 + 6, yt + 26)], BRICK, 0.85))  # runner
    o.append(ink([(STAIR_X0 + 14, FLOOR), (STAIR_X0 - 16 * STEP, FLOOR - 16 * STEP)], w=7, seed=12190, color=D.GRAIN,
                 taper=(0.02, 0.02)))
    # banister: spindles, handrail, the big newel post with its ball
    for k in range(16):
        x = STAIR_X0 - 30 - k * STEP
        yb = FLOOR - (k + 1) * STEP
        o.append(shape([(x - 5, yb), (x - 6, yb - 300), (x + 6, yb - 300), (x + 5, yb)], D.WOOD2, seed=12200 + k, w=2.2,
                       shade=0.3, hi=0.2, hi_col=D.WOOD_HI, smooth=False))
        o.append(shape(ellipse_pts(x, yb - 150, 9, 16, n=8), D.WOOD2, seed=12230 + k, w=1.8, shade=0.3, hi=0.2))
    rail = [(STAIR_X0 + 40, FLOOR - 410), (STAIR_X0 - 17 * STEP, FLOOR - 17 * STEP - 340)]
    o.append(ink(rail, w=26, seed=12260, color=D.WOOD2, taper=(0.0, 0.0)))
    o.append(ink([(rail[0][0], rail[0][1] - 10), (rail[1][0], rail[1][1] - 10)], w=6, seed=12261, color=D.WOOD_HI,
                 taper=(0.0, 0.0)))
    o.append(D.thin([(rail[0][0], rail[0][1] + 12), (rail[1][0], rail[1][1] + 12)], 2.4, D.GRAIN, 12262))
    nx = STAIR_X0 + 40
    o.append(shape([(nx - 34, FLOOR + 10), (nx - 30, FLOOR - 430), (nx + 30, FLOOR - 430), (nx + 34, FLOOR + 10)],
                   D.WOOD2, seed=12270, w=4.5, shade=0.22, hi=0.12, hi_col=D.WOOD_HI, smooth=False, tex="ticks", tex_n=8))
    for y in (FLOOR - 130, FLOOR - 400):
        o.append(shape([(nx - 44, y), (nx + 44, y), (nx + 40, y + 26), (nx - 40, y + 26)], D.WOOD, seed=12271 + y,
                       w=3, shade=0.25, hi=0.2, hi_col=D.WOOD_HI, smooth=False))
    o.append(shape(ellipse_pts(nx, FLOOR - 470, 44, 44, n=14), D.WOOD2, seed=12275, w=4, shade=0.2, hi=0.25,
                   hi_col=D.WOOD_HI))
    o.append(D.thin([(nx - 12, FLOOR - 300), (nx - 8, FLOOR - 250)], 2, "#8A7058", 12276))   # a carved notch
    # the front door, open to the evening light, with a fanlight
    fx = 980
    o.append(shape([(fx - 140, FLOOR), (fx - 140, 680), (fx + 140, 680), (fx + 140, FLOOR)], "#C9D2C0", seed=12300, w=4,
                   shade=0, hi=0, smooth=False))
    o.append(D.poly([(fx - 140, 1260), (fx + 140, 1230), (fx + 140, FLOOR), (fx - 140, FLOOR)], "#A87A3A"))   # the yard
    o.append(D.poly([(fx - 140, 1260), (fx + 140, 1230), (fx + 140, 1250), (fx - 140, 1280)], "#6E5A34"))
    o.append(shape([(fx + 140, FLOOR), (fx + 70, FLOOR + 30), (fx + 70, 650), (fx + 140, 680)], D.WOOD, seed=12301,
                   w=3.5, shade=0.2, hi=0.1, smooth=False))                       # the door, swung inward
    o.append(shape(ellipse_pts(fx, 680, 150, 90, n=20), "#E8DCC0", seed=12302, w=4, shade=0.1, hi=0))
    o.append(D.rect(fx - 160, 680, fx + 160, 700, D.WOOD2))
    for k in range(5):
        a = np.pi + (k + 1) * np.pi / 6
        o.append(D.thin([(fx, 680), (fx + np.cos(a) * 146, 680 + np.sin(a) * 86)], 3, D.WOOD2, 12310 + k))
    for sx in (-1, 1):
        o.append(shape([(fx + sx * 140, FLOOR), (fx + sx * 140, 600), (fx + sx * 176, 600), (fx + sx * 176, FLOOR)],
                       "#5A4230", seed=12320 + sx, w=4, shade=0.22, hi=0.12, hi_col="#7A5A40", smooth=False))
    o.append(shape([(fx - 190, 600), (fx + 190, 600), (fx + 190, 560), (fx - 190, 560)], "#5A4230", seed=12323, w=4,
                   shade=0.22, hi=0.12, smooth=False))
    # coat hooks between stairs and door: Dad's hat, Mom's shawl is NOT here (she won't take it off)
    o.append(D.rect(760, 820, 830, 836, D.WOOD2))
    for k, x in enumerate((776, 812)):
        o.append(D.thin([(x, 836), (x + 6, 860)], 4, OCHRE, 12330 + k))
    o.append(g(shape([(-40, 0), (-30, -40), (30, -40), (40, 0)], "#3A3028", seed=12335, w=3, shade=0.2, hi=0.1) +
               shape([(-60, 0), (60, 0), (56, 12), (-56, 12)], "#3A3028", seed=12336, w=3, shade=0.2, hi=0.1),
               790, 880, -8))
    # moving crates and a trunk, still roped, by the door
    for k, (x, y, w, h, lab) in enumerate(((870, FLOOR + 160, 200, 150, "HOLLIS"), (900, FLOOR + 20, 150, 110, "FRAGILE"))):
        o.append(shape([(x - w / 2, y), (x - w / 2, y - h), (x + w / 2, y - h), (x + w / 2, y)], "#8C7F66",
                       seed=12340 + k, w=3.5, shade=0.25, hi=0.15, smooth=False, tex="ticks", tex_n=6))
        for j in range(3):
            o.append(D.thin([(x - w / 2, y - h + 10 + j * h / 3), (x + w / 2, y - h + 12 + j * h / 3)], 1.6, "#5A4F3C",
                            12350 + k * 3 + j))
        o.append(P.text(lab, x, y - h / 2 + 10, 30, BRICK, family="Liberation Serif", weight=700, rot=-3, spacing=2))
    o.append(g(shape([(-90, 0), (-90, -90), (-70, -110), (70, -110), (90, -90), (90, 0)], BRICK, seed=12360, w=4,
                     shade=0.2, hi=0.12, tex="ticks", tex_n=6) +
               D.rect(-92, -60, 92, -50, OCHRE) + dot(0, -55, 7, OCHRE), 60, FLOOR + 150, 2))
    # umbrella stand with a cane
    o.append(g(shape([(-30, 0), (-34, -120), (34, -120), (30, 0)], TEAL, seed=12370, w=3, shade=0.25, hi=0.15) +
               D.thin([(-10, -120), (-20, -260), (0, -280), (12, -264)], 5, D.WOOD2, 12371) +
               D.thin([(10, -120), (24, -230)], 4, "#2A2018", 12372), 770, FLOOR + 40, 0, 0.9))
    return "".join(o)


def entry_hall(t, light=1.0):
    o = [entry_hall_static()]
    # evening light through the open front door
    o.append(D.poly([(840, FLOOR), (1120, FLOOR), (1400, 2100), (500, 2100)], DAY, 0.14 * light))
    o.append(D.poly([(840, 680), (1120, 680), (1120, FLOOR), (840, FLOOR)], DAY, 0.08 * light))
    o.append(D.dust_motes(t, 600, 700, 1200, 2000, 26, 121))
    return "".join(o)


# =========================================================================== the FOR SALE sign
@lru_cache(None)
def for_sale_sign():
    """weathered board on a post. Prices crossed out, again and again. Origin = foot of the post."""
    o = [shape([(-16, 0), (-14, -620), (14, -624), (16, 0)], "#3A2E20", seed=12500, w=4, shade=0.25, hi=0.1,
               smooth=False, tex="ticks", tex_n=6)]
    board = [(-300, -600), (300, -616), (306, -250), (-296, -236)]
    o.append(shape(board, "#B3A687", seed=12501, w=6, shade=0.14, hi=0.08, shade_col="#867B60", smooth=False,
                   tex="dots", tex_n=40))
    for k in range(3):    # plank seams and grain
        y = -490 + k * 120
        o.append(D.thin([(-296, y), (302, y - 4)], 2.4, "#6E654E", 12510 + k))
    for k in range(10):
        rng = np.random.default_rng(12520 + k)
        x, y = rng.uniform(-260, 250), rng.uniform(-580, -270)
        o.append(D.thin([(x, y), (x + rng.uniform(30, 70), y + rng.uniform(-3, 3))], 1.3, "#867B60", 12530 + k, op=0.8))
    for x, y in ((-270, -580), (270, -594), (-266, -262), (276, -274)):
        o.append(dot(x, y, 5, "#2A2018"))
        o.append(D.thin([(x, y + 4), (x + 3, y + 40)], 2.4, "#8A5A30", 12540 + x, op=0.7))   # rust runs
    o.append(P.text("FOR SALE", 0, -500, 104, INK, family="Liberation Serif", weight=700, spacing=4, rot=-1))
    o.append(P.text("BY THE COUNTY BANK", 0, -446, 30, "#3A2E20", family="Liberation Serif", weight=700, spacing=3, rot=-1))
    # the prices: each one crossed out
    o.append(P.text("$3,200", -150, -350, 70, INK, family="Liberation Serif", weight=700, rot=-2))
    o.append(P.text("$900", 120, -356, 64, INK, family="Liberation Serif", weight=700, rot=-2))
    o.append(P.text("as is. no questions.", -110, -276, 34, "#3A2E20", rot=-2))
    return "".join(o)


# =========================================================================== lantern
def lantern(t, lit=True, seed=0):
    """kerosene lantern hanging from its bail. Origin = top of the bail (where the hand grips)."""
    sw = 3 * np.sin(t * 5 + seed)
    o = [D.thin([(-40, 70), (-30, 10), (0, 0), (30, 10), (40, 70)], 4, "#2A2018", 12600)]
    o.append(shape([(-30, 50), (30, 50), (36, 74), (-36, 74)], "#5A4230", seed=12601, w=3, shade=0.25, hi=0.2,
                   smooth=False))
    glass = [(-32, 74), (32, 74), (44, 120), (36, 170), (-36, 170), (-44, 120)]
    o.append(shape(glass, "#FBE3A0" if lit else "#C9D2C0", seed=12602, w=3, shade=0.2, hi=0.4, hi_col="#FFF3CF"))
    if lit:
        fl = 1 + 0.1 * np.sin(t * 21 + seed) + 0.06 * np.sin(t * 33)
        o.append(g(shape([(0, -40), (12, -12), (8, 0), (-8, 0), (-12, -12)], OCHRE, seed=12603, w=2, shade=0, hi=0.4,
                         hi_col="#FFE7A8"), sw * 0.3, 150, 0, 1, fl))
    for x in (-34, 0, 34):   # wire guard
        o.append(D.thin([(x * 0.9, 74), (x * 1.2, 120), (x, 170)], 2.6, "#2A2018", 12610 + x))
    o.append(shape([(-46, 170), (46, 170), (52, 214), (-52, 214)], "#5A4230", seed=12620, w=3.5, shade=0.25, hi=0.2,
                   smooth=False))
    o.append(dot(18, 190, 5, OCHRE))
    return "".join(o)


# =========================================================================== toy block
@lru_cache(None)
def block(letter="J", col=OCHRE, txt=BRICK, seed=0):
    """a child's wooden alphabet block, a little chewed. Origin = centre."""
    o = [shape([(-44, -44), (44, -44), (44, 44), (-44, 44)], col, seed=12700 + seed, w=4.5, shade=0.22, hi=0.18,
               smooth=False, tex="dots", tex_n=8)]
    o.append(shape([(-34, -34), (34, -34), (34, 34), (-34, 34)], tone(col)[2], seed=12701 + seed, w=2, shade=0.1, hi=0,
                   smooth=False))
    o.append(P.text(letter, 0, 24, 66, txt, family="Liberation Serif", weight=700))
    o.append(D.thin([(30, -44), (44, -30)], 2, INK, 12702 + seed))   # a chipped corner
    return "".join(o)


# =========================================================================== the desk + diary
@lru_cache(None)
def desk_static(night=False):
    o = [D.rect(X0, -900, X1, 3000, "#3A281B")]
    for k in range(18):   # wide planks with grain, knots and nail heads
        y = -400 + k * 170
        o.append(D.poly([(X0, y), (X1, y + 20), (X1, y + 24), (X0, y + 4)], D.GRAIN))
        for j in range(5):
            rng = np.random.default_rng(12800 + k * 5 + j)
            x = rng.uniform(-300, 1400)
            yy = y + rng.uniform(20, 150)
            o.append(D.thin([(x, yy), (x + rng.uniform(120, 300), yy + rng.uniform(-6, 6))], 1.4, "#24180F",
                            12900 + k * 5 + j, op=0.8))
        o.append(dot(60 + (k % 3) * 300, y + 12, 4, "#14100C"))
        if k % 4 == 2:
            o.append(shape(ellipse_pts(700 - k * 20, y + 90, 22, 10, n=10), "#2A1D14", seed=12990 + k, w=1.6, shade=0,
                           hi=0))
    # ink well, pen, a pressed leaf, a stub of pencil, a toy block (with a J)
    o.append(g(shape(ellipse_pts(0, 0, 70, 28, n=14), "#14110D", seed=13000, w=3.5, shade=0.1, hi=0.2, hi_col="#5A6658") +
               shape([(-44, -10), (-40, -90), (40, -90), (44, -10)], "#2B3A30", seed=13001, w=3.5, shade=0.2, hi=0.3,
                     hi_col="#5A6658") + shape(ellipse_pts(0, -90, 40, 14, n=10), "#14110D", seed=13002, w=3, shade=0,
                                               hi=0), 920, 380))
    o.append(g(ink([(0, 0), (260, -170)], w=10, seed=13003, color="#14110D", taper=(0.5, 0.1)) +
               ink([(220, -144), (300, -200), (320, -190), (250, -136)], w=4, seed=13004, color="#C9BD9C"), 880, 1690))
    o.append(g(shape([(0, 0), (40, -60), (100, -80), (90, -20), (30, 20)], "#8A5A30", seed=13005, w=3, shade=0.2, hi=0.1) +
               D.thin([(10, 10), (90, -70)], 2, "#5A3A14", 13006), 90, 1660, 20))
    o.append(g(block("J"), 980, 1540, 14, 0.9))
    return "".join(o)


def strike(x0, y0, x1, y1, p, seed):
    """a hand-drawn line that draws itself on (p 0..1)"""
    if p <= 0:
        return ""
    xe, ye = x0 + (x1 - x0) * min(1, p), y0 + (y1 - y0) * min(1, p)
    return ink([(x0, y0), ((x0 + xe) / 2, (y0 + ye) / 2 + 3), (xe, ye)], w=6, seed=seed, color=BRICK, taper=(0.1, 0.3))


def diary_nights(t, rate=0.17, start=0.15):
    """left page: nights 1-7, each 'quiet', crossed off one by one; right page: the house under the moon"""
    left = [("Oct. 1931", -280, -290, 46, -2, "#3A281B")]
    for k in range(7):
        left.append((f"Night {k + 1} - quiet.", -250, -200 + k * 72, 50, -1 - (k % 2), INK))
    o = [P.diary_spread(tuple(left), (("Crowe Lane", 250, -290, 52, 2, "#3A281B"),), 0)]
    for k in range(7):
        p = (t - start - k * rate) / 0.14
        y = -214 + k * 72
        o.append(strike(-420, y + 2, -60, y - 8, p, 13100 + k))
    # right page: little ink sketch of the farmhouse under the moon
    sk = [ink([(150, 200), (150, 40), (250, -60), (350, 40), (350, 200)], w=4, seed=13200, color=INK),
          ink([(130, 200), (380, 200)], w=4, seed=13201),
          shape([(190, 90), (220, 90), (220, 130), (190, 130)], "#14110D", seed=13202, w=2.4, shade=0, hi=0, smooth=False),
          shape([(280, 90), (310, 90), (310, 130), (280, 130)], OCHRE, seed=13203, w=2.4, shade=0, hi=0, smooth=False),
          shape(ellipse_pts(400, -160, 38, 38, n=12), PAPER, seed=13204, w=3, shade=0.15, hi=0),
          P.text("7 nights. nothing.", 270, 280, 44, "#3A281B", rot=3)]
    o.append("".join(sk))
    return "".join(o)


def diary_entry(lines, t, rate=0.32, start=0.1, right=(), seed=0):
    """generic diary spread whose lines appear one at a time (like being written)"""
    n = max(0, min(len(lines), int((t - start) / rate) + 1))
    return P.diary_spread(tuple(lines[:n]), tuple(right), seed)


@lru_cache(None)
def diary_closed():
    """June's diary: red cloth cover, brass clasp, her initials. Origin = centre."""
    o = [shape([(-70, -96), (70, -100), (74, 96), (-66, 100)], BRICK, seed=13300, w=4.5, shade=0.2, hi=0.12,
               tex="ticks", tex_n=8, smooth=False)]
    o.append(shape([(-70, -96), (-52, -98), (-48, 98), (-66, 100)], tone(BRICK)[1], seed=13301, w=2.4, shade=0, hi=0,
                   smooth=False))
    o.append(shape([(60, -14), (86, -14), (86, 14), (60, 14)], OCHRE, seed=13302, w=2.6, shade=0.2, hi=0.3,
                   smooth=False))
    o.append(P.text("J.H.", 10, 10, 40, OCHRE, family="Liberation Serif", weight=700))
    o.append(D.thin([(-40, -70), (50, -72)], 2, OCHRE, 13303) + D.thin([(-40, 76), (50, 74)], 2, OCHRE, 13304))
    return "".join(o)


# =========================================================================== June's fist (knocking back)
@lru_cache(None)
def fist():
    """a small closed fist, knuckles to the right. Origin = wrist."""
    o = [shape([(0, -40), (60, -52), (110, -40), (124, 0), (112, 40), (60, 50), (0, 40), (-10, 0)], SKIN, seed=13400,
               w=4.5, shade=0.2, hi=0.1, tex="dots", tex_n=5)]
    for k in range(4):    # curled fingers
        y = -36 + k * 22
        o.append(shape(ellipse_pts(110, y + 6, 22, 13, n=10), SKIN, seed=13401 + k, w=3, shade=0.25, hi=0.12))
    o.append(C.tube((20, -36), (84, -50), 24, 18, SKIN, 13410, wline=3.2))    # thumb across
    o.append(ink([(70, -20), (80, 30)], w=2, seed=13411))
    return "".join(o)


def sleeve_arm(hand_svg, length=700, w0=110, w1=86, seed=13420):
    """June's nightgown sleeve coming in from the left with a hand on the end. Origin = wrist."""
    return (C.tube((-length, 14), (0, 0), w0, w1, PAPER, seed, wline=4.5) +
            ink([(-30, -40), (-24, 42)], w=4, seed=seed + 1) +
            "".join(ink([(-60 - k * 120, -40), (-50 - k * 120, 40)], w=1.6, seed=seed + 2 + k, color=tone(PAPER)[1])
                    for k in range(4)) + hand_svg)


# =========================================================================== the keyhole POV
def keyhole_pov(t, eye_open, look, scale=20.0, cx=540, cy=1010, eye_y=650):
    """looking through the keyhole: the door wood fills the frame, the hole shows what's on the other side"""
    big = P.keyhole_shape(scale)
    d = "M" + " ".join(f"{f1(cx + x)},{f1(cy + y)}" for x, y in big) + "Z"
    o = [D.rect(X0, -900, X1, 3000, "#1A120C")]
    o.append(g(P.the_door(stain=False), cx - 130 * scale, cy + 378 * scale, 0, scale))
    inner = [D.rect(X0, -900, X1, 3000, "#0A0604")]
    rng = np.random.default_rng(int(t * 15))
    for k in range(14):   # a few motes drifting in the dark beyond
        x = cx + np.sin(k * 3.1 + t * 0.4) * 200
        y = cy - 300 + ((k * 97 + t * 30) % 600)
        inner.append(dot(x, y, 2.4, "#2A2A22"))
    if eye_open > 0:
        ex = cx + look * 60
        inner.append(g(_eye_cached(round(min(1, eye_open), 2)), ex, eye_y, 0, 0.95))
        inner.append(P.darkness([(ex, eye_y, 230)], op=(0.7, 0.42)))
        inner.append(P.glow(cx, eye_y, 300, GREEN, 0.14))
    o.append(f'<clipPath id="khp"><path d="{d}"/></clipPath>')
    o.append(f'<g clip-path="url(#khp)">{"".join(inner)}</g>')
    o.append(f'<path d="{d}" fill="none" stroke="none"/>')
    return "".join(o)


@lru_cache(None)
def _eye_cached(open_):
    import cast as K
    return K.carpenter_eye(open_)


# =========================================================================== door opening (cliffhanger)
def opening_door(t, ang, cx=540, by=1450, s=1.0):
    """the door swinging inward on its left hinge onto mould-green light. ang 0..80 degrees"""
    sx = np.cos(np.radians(ang))
    o = []
    # the doorway: green light, and a hint of a room beyond that goes on too far
    w2 = 180 * s
    gap = [(cx - w2, by), (cx - w2, by - 780 * s), (cx + w2, by - 780 * s), (cx + w2, by)]
    o.append(shape(gap, "#14110D", seed=13600, w=0, outline=False, shade=0, hi=0, smooth=False))
    o.append(D.poly(gap, GREEN, 0.55 * min(1, ang / 30)))
    for k in range(5):   # receding door frames inside: a corridor of doorways
        f = 0.8 - k * 0.15
        ww, hh = w2 * f, 780 * s * f
        yy = by - (1 - f) * 120 * s
        o.append(D.thin([(cx - ww, yy), (cx - ww, yy - hh), (cx + ww, yy - hh), (cx + ww, yy)], 3, "#34492F",
                        13610 + k, op=min(1, ang / 40)))
    o.append(D.poly([(cx - w2, by), (cx + w2, by), (cx + w2 * 2.6, by + 650 * s), (cx - w2 * 1.6, by + 650 * s)], GREEN,
                    0.3 * min(1, ang / 30)))
    o.append(g(g(P.the_door(), 180, 0), cx - w2, by, 0, sx * s, s))
    return "".join(o)


# =========================================================================== moonlit farmhouse
def moon_house(t, face=False):
    """the farmhouse (dusk set) turned to night under a full moon"""
    o = [S2.dusk_static()]
    if face:   # the hidden clue: a pale face in the attic window for two frames
        o.append(g(shape(ellipse_pts(0, 0, 18, 22, n=10), "#CFC2A0", seed=13700, w=2.5, shade=0.2, hi=0) +
                   dot(-6, -4, 3, INK) + dot(6, -4, 3, INK) + ink([(-6, 10), (6, 10)], w=2, seed=13701),
                   560 - 4, 1300 + 80 - 655 * 0.95, -1.2))
    for k in range(4):
        x = ((k * 700 + t * 30) % 2600) - 900
        o.append(shape(ellipse_pts(x, 1420 + k * 60, 380, 34, n=14, lump=0.2, seed=k), PAPER, seed=13710 + k, w=0,
                       outline=False, shade=0, hi=0).replace(f'fill="{PAPER}"', f'fill="{PAPER}" fill-opacity="0.12"', 1))
    return "".join(o)
