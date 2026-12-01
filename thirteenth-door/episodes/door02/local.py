"""Door 2 ("The Blueprints") - episode-specific sets, props and the storytelling device.

nursery(t)            the 1890s child's bedroom behind door one (dust, cobwebs, open wardrobe, footprints)
rocking_horse(a)      dapple rocking horse (rotates on its rockers by angle a)
tin_soldier()         painted tin soldier, chipped
wardrobe(open_)       tall wardrobe, doors open, black inside
bp_*                  Dad's blueprints: mould-green paper, bone lines, drawn on stroke by stroke
side_wall(t)          the farmhouse's east wall from the wheat field, by day
hall_two(t)           the upstairs hall with door one nailed shut and a second door beside it
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1, arclen, catmull
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import sets2 as S2
import cast as K

X0, X1 = -900, 1980
DARK = "#0A0604"
TIN = "#8C8167"
TIN_HI = "#B5A886"
IRON = "#2B2F2A"
BP, BP_DK, BP_HI = TEAL, "#34492F", "#71906A"
GREEN_LIGHT = "#71906A"
CLAP, CLAP_SH, CLAP_LN = "#B3A687", "#867B60", "#6E654E"
SKY = "#C9D2C0"
WHEAT, WHEAT_DK, WHEAT_HI = "#A87A3A", "#7A5A32", "#C99A56"
PALE = "#D8CCB0"


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# =========================================================================== the nursery
@lru_cache(None)
def sampler():
    """a child's cross-stitch sampler, ABC and initials: 'C.W. 1882' (the hidden clue). Origin = centre."""
    o = [shape([(-110, -90), (110, -90), (110, 90), (-110, 90)], D.WOOD2, seed=20100, w=3.5, shade=0.25, hi=0.15,
               hi_col=D.WOOD_HI, smooth=False),
         shape([(-94, -74), (94, -74), (94, 74), (-94, 74)], "#C9BD9C", seed=20101, w=2, shade=0.12, hi=0,
               smooth=False)]
    o.append(P.text("A B C D E F G", 0, -36, 22, BRICK, family="Liberation Serif", weight=700, spacing=1))
    o.append(P.text("H I J K L M N", 0, -10, 22, TEAL, family="Liberation Serif", weight=700, spacing=1))
    o.append(P.text("C.W.  1882", 0, 30, 26, BRICK, family="Liberation Serif", weight=700, spacing=2))
    for k in range(13):
        o.append(dot(-84 + k * 14, -60, 2.6, TEAL) + dot(-84 + k * 14, 60, 2.6, TEAL))
    o.append(D.thin([(0, -90), (-50, -130), (50, -130), (0, -90)], 1.4, INK, 20102))
    o.append(D.cobweb(110, -90, 60, "tr", 20103, op=0.5))
    return "".join(o)


@lru_cache(None)
def frieze(y, x0=X0, x1=X1):
    """a nursery stencil border under the cornice: diamonds and dots on a faded band"""
    o = [D.rect(x0, y, x1, y + 56, "#C9BD9C"), D.thin([(x0, y), (x1, y)], 2.2, D.GRAIN, 20110),
         D.thin([(x0, y + 56), (x1, y + 56)], 2.2, D.GRAIN, 20111)]
    for k in range(int((x1 - x0) / 80)):
        x = x0 + 40 + k * 80
        o.append(D.poly([(x, y + 10), (x + 16, y + 28), (x, y + 46), (x - 16, y + 28)], OCHRE if k % 2 else BRICK, 0.75))
        o.append(dot(x + 40, y + 28, 5, TEAL))
    return "".join(o)


@lru_cache(None)
def rocking_horse_body():
    """dapple-grey rocking horse facing right. Origin = middle of the rockers' contact with the floor."""
    o = []
    # rockers: a curved runner
    xs = np.linspace(-230, 230, 30)
    top = [(x, -26 - 0 + 46 * (x / 230) ** 2 - 46) for x in xs]
    bot = [(x, 46 * (x / 230) ** 2 - 46 + 4) for x in xs[::-1]]
    top = [(x, y + 40) for x, y in top]
    bot = [(x, y + 40) for x, y in bot]
    # back pair of legs (darker, behind)
    for k, (a, b) in enumerate((((-80, -210), (-120, -40)), ((90, -210), (130, -40)))):
        o.append(D.thin([a, b], 1, INK, 20200 + k))
        o.append(shape([(a[0] - 12, a[1]), (a[0] + 12, a[1]), (b[0] + 10, b[1]), (b[0] - 10, b[1])], "#8C7F66",
                       seed=20202 + k, w=3, shade=0.25, hi=0.05, smooth=False))
    o.append(shape(top + bot, BRICK, seed=20210, w=4, shade=0.2, hi=0.12))
    o.append(D.thin([(x, y + 10) for x, y in top[3:-3]], 1.6, OCHRE, 20211))
    o.append(shape([(-130, -24), (130, -24), (130, -8), (-130, -8)], D.WOOD2, seed=20212, w=3, shade=0.2, hi=0.1,
                   smooth=False))          # the bar between the rockers
    # tail
    for k in range(6):
        o.append(ink([(-150, -230), (-200 - k * 6, -190 + k * 8), (-206 - k * 4, -120 + k * 10)], w=7 - k * 0.6,
                     seed=20220 + k, color=UMBER if k % 2 else "#2E2018", taper=(0.1, 0.9)))
    # front legs
    for k, (a, b) in enumerate((((-60, -200), (-100, -36)), ((110, -200), (150, -36)))):
        o.append(shape([(a[0] - 14, a[1]), (a[0] + 14, a[1]), (b[0] + 12, b[1]), (b[0] - 12, b[1])], "#C9BD9C",
                       seed=20230 + k, w=3.5, shade=0.25, hi=0.1, smooth=False))
        o.append(shape([(b[0] - 14, b[1] - 18), (b[0] + 14, b[1] - 18), (b[0] + 14, b[1] + 2), (b[0] - 14, b[1] + 2)],
                       INK, seed=20234 + k, w=2, shade=0, hi=0.2, hi_col="#4A3628", smooth=False))   # hooves
    # body
    body = ellipse_pts(0, -230, 170, 62, n=18, lump=0.03, seed=3)
    o.append(shape(body, "#C9BD9C", seed=20240, w=5, shade=0.18, hi=0.08, tex="dots", tex_n=12))
    rng = np.random.default_rng(2024)
    for k in range(16):    # dapples
        x, y = rng.uniform(-140, 130), rng.uniform(-270, -190)
        o.append(shape(ellipse_pts(x, y, rng.uniform(8, 16), rng.uniform(6, 11), n=8), "#8C7F66", seed=20250 + k,
                       w=0, outline=False, shade=0, hi=0))
    # neck + head
    neck = [(90, -260), (150, -380), (190, -440), (250, -430), (300, -360), (290, -330), (230, -350), (200, -300),
            (170, -210)]
    o.append(shape(neck, "#C9BD9C", seed=20260, w=5, shade=0.16, hi=0.08))
    o.append(shape(ellipse_pts(196, -452, 14, 22, n=8, rot=-0.3), "#C9BD9C", seed=20261, w=3, shade=0.2, hi=0))  # ear
    for k in range(9):     # mane
        y = -410 + k * 22
        x = 176 - k * 13
        o.append(ink([(x + 10, y), (x - 18, y + 6), (x - 30, y + 24)], w=8, seed=20270 + k,
                     color=UMBER if k % 2 else "#2E2018", taper=(0.1, 0.9)))
    o.append(dot(244, -400, 7, INK) + dot(242, -402, 2, PAPER))           # glass eye
    o.append(dot(292, -350, 4, INK))                                      # nostril
    o.append(D.thin([(220, -420), (300, -356)], 4, BRICK, 20280))         # bridle
    o.append(D.thin([(224, -350), (210, -400)], 4, BRICK, 20281))
    o.append(D.thin([(290, -340), (170, -280), (120, -250)], 2.2, BRICK, 20282))   # reins
    o.append(shape(ellipse_pts(286, -344, 9, 9, n=8), OCHRE, seed=20283, w=2, shade=0.2, hi=0.3))
    # saddle with brass tacks, stirrup
    o.append(shape([(-60, -292), (60, -294), (70, -250), (40, -214), (-40, -214), (-70, -252)], BRICK, seed=20290, w=4,
                   shade=0.2, hi=0.12))
    for k in range(7):
        o.append(dot(-56 + k * 19, -282 + abs(k - 3) * 3, 3, OCHRE))
    o.append(D.thin([(0, -214), (4, -150)], 2.4, D.GRAIN, 20291))
    o.append(shape([(-12, -150), (20, -150), (16, -134), (-8, -134)], OCHRE, seed=20292, w=2.4, shade=0.2, hi=0.2,
                   smooth=False))
    # chipped paint
    for k, (x, y) in enumerate(((-90, -240), (40, -190), (250, -380), (-120, -60))):
        o.append(shape(ellipse_pts(x, y, 10, 6, n=7, lump=0.3, seed=k), D.WOOD_HI, seed=20295 + k, w=1.4, shade=0,
                       hi=0))
    o.append(D.cobweb(-130, -16, 70, "bl", 20299, op=0.5))
    return "".join(o)


def rocking_horse(angle=0.0):
    """rotate about the rocker curve: the contact point rolls along the floor"""
    r = 600.0
    a = np.radians(angle)
    return g(g(rocking_horse_body(), 0, 0, angle), -r * a, 0)


@lru_cache(None)
def tin_soldier(seed=0):
    """painted tin soldier at attention, about 300 units tall. Origin = base centre."""
    o = [shape(ellipse_pts(0, -8, 70, 18, n=14), TIN, seed=20300 + seed, w=3.5, shade=0.25, hi=0.2, hi_col=TIN_HI)]
    for k, sx in enumerate((-1, 1)):    # legs: dark trousers with a red stripe
        o.append(shape([(sx * 6, -150), (sx * 30, -150), (sx * 28, -20), (sx * 6, -20)], IRON, seed=20302 + seed + k,
                       w=3, shade=0.2, hi=0.1, hi_col="#5A6658", smooth=False))
        o.append(D.thin([(sx * 20, -146), (sx * 19, -26)], 3, BRICK, 20304 + seed + k))
        o.append(shape([(sx * 4, -26), (sx * 36, -26), (sx * 38, -10), (sx * 2, -10)], INK, seed=20306 + seed + k, w=2,
                       shade=0, hi=0.2, hi_col="#4A3628", smooth=False))
    coat = [(-40, -270), (40, -270), (46, -150), (30, -130), (-30, -130), (-46, -150)]
    o.append(shape(coat, BRICK, seed=20310 + seed, w=4, shade=0.18, hi=0.12))
    o.append(D.thin([(-36, -262), (34, -150)], 6, PAPER, 20311 + seed))     # cross belts
    o.append(D.thin([(36, -262), (-34, -150)], 6, PAPER, 20312 + seed))
    for k in range(4):
        o.append(dot(0, -250 + k * 28, 4, OCHRE))
    for k, sx in enumerate((-1, 1)):    # arms at the sides
        o.append(shape([(sx * 40, -266), (sx * 60, -256), (sx * 56, -170), (sx * 40, -170)], BRICK, seed=20314 + seed + k,
                       w=3, shade=0.2, hi=0.1, smooth=False))
        o.append(shape(ellipse_pts(sx * 50, -160, 11, 11, n=8), SKIN, seed=20316 + seed + k, w=2.4, shade=0.2, hi=0.1))
    o.append(D.thin([(58, -160), (62, -380)], 6, D.WOOD_DK, 20318 + seed))   # rifle
    o.append(D.thin([(62, -380), (63, -410)], 3, TIN, 20319 + seed))
    # head with a painted moustache, shako hat with a plume
    o.append(shape(ellipse_pts(0, -296, 28, 30, n=10), SKIN, seed=20320 + seed, w=3, shade=0.2, hi=0.1))
    o.append(dot(-10, -300, 3.4, INK) + dot(10, -300, 3.4, INK))
    o.append(D.thin([(-14, -284), (0, -288), (14, -284)], 3.4, INK, 20321 + seed))
    o.append(dot(-16, -290, 4, "#C9876A") + dot(16, -290, 4, "#C9876A"))
    o.append(shape([(-30, -322), (30, -322), (26, -400), (-26, -400)], INK, seed=20322 + seed, w=3, shade=0.1, hi=0.2,
                   hi_col="#4A3628", smooth=False))
    o.append(shape([(-34, -324), (34, -324), (34, -314), (-34, -314)], INK, seed=20323 + seed, w=2, shade=0, hi=0,
                   smooth=False))
    o.append(shape(ellipse_pts(0, -364, 12, 14, n=8), OCHRE, seed=20324 + seed, w=2, shade=0.2, hi=0.3))
    o.append(shape(ellipse_pts(0, -418, 10, 22, n=8), BRICK, seed=20325 + seed, w=2, shade=0.2, hi=0.2))
    rng = np.random.default_rng(203 + seed)
    for k in range(10):    # paint chipped to bare tin
        o.append(dot(rng.uniform(-36, 36), rng.uniform(-260, -140), rng.uniform(2, 4), TIN_HI))
    return "".join(o)


@lru_cache(None)
def wardrobe_body():
    """tall carved wardrobe, front view; the doors are drawn by wardrobe(). Origin = floor centre."""
    o = []
    for sx in (-1, 1):   # bun feet
        o.append(shape(ellipse_pts(sx * 150, -16, 26, 18, n=10), D.WOOD_DK, seed=20400 + sx, w=3, shade=0.2, hi=0.1))
    o.append(shape([(-200, -30), (200, -30), (200, -880), (-200, -880)], D.WOOD2, seed=20402, w=5, shade=0.14, hi=0.06,
                   hi_col=D.WOOD_HI, smooth=False, tex="ticks", tex_n=12))
    o.append(shape([(-230, -880), (230, -880), (240, -920), (180, -960), (0, -990), (-180, -960), (-240, -920)], D.WOOD,
                   seed=20403, w=5, shade=0.2, hi=0.15, hi_col=D.WOOD_HI))      # carved crown
    for k in range(9):
        o.append(dot(-160 + k * 40, -905, 4, D.WOOD_HI))
    o.append(shape([(-210, -30), (210, -30), (210, -110), (-210, -110)], D.WOOD, seed=20404, w=4, shade=0.2, hi=0.12,
                   smooth=False))        # the drawer
    o.append(dot(-80, -70, 7, OCHRE) + dot(80, -70, 7, OCHRE))
    # the black interior, a hanging rail, two empty hangers and a small white dress far in the back
    o.append(shape([(-176, -130), (176, -130), (176, -856), (-176, -856)], DARK, seed=20405, w=4, shade=0, hi=0,
                   smooth=False))
    o.append(D.thin([(-176, -800), (176, -800)], 5, D.WOOD_DK, 20406))
    for k, x in enumerate((-90, 60)):
        o.append(D.thin([(x, -800), (x, -780), (x - 40, -760), (x + 40, -760), (x, -780)], 2.6, "#2A1D14", 20407 + k))
    dress = [(-12, -790), (12, -790), (30, -776), (56, -746), (46, -732), (26, -748), (30, -700), (64, -590),
             (36, -580), (0, -590), (-36, -580), (-64, -590), (-30, -700), (-26, -748), (-46, -732), (-56, -746),
             (-30, -776)]
    o.append(D.poly([(x - 10, y) for x, y in dress], PAPER, 0.2))
    o.append(D.thin([(-24, -660), (4, -666)], 2, PAPER, 20409, op=0.3))
    o.append(D.cobweb(-176, -856, 110, "tl", 20410, op=0.45))
    o.append(D.cobweb(176, -856, 90, "tr", 20411, op=0.4))
    return "".join(o)


@lru_cache(None)
def wardrobe_door(side):
    """one open door, swung toward us, seen at an angle. side -1 = left door hinged at x=-176."""
    sx = side
    pts = [(sx * 176, -130), (sx * 176, -856), (sx * 330, -900), (sx * 330, -100)]
    o = [shape(pts, D.WOOD, seed=20420 + (sx > 0), w=4.5, shade=0.12, hi=0.08, hi_col=D.WOOD_HI, smooth=False)]
    o.append(shape([(sx * 200, -190), (sx * 200, -800), (sx * 306, -834), (sx * 306, -164)], "#33241A",
                   seed=20422 + (sx > 0), w=3, shade=0.2, hi=0.1, smooth=False))     # inset panel
    o.append(shape(ellipse_pts(sx * 318, -500, 8, 14, n=8), OCHRE, seed=20424 + (sx > 0), w=2, shade=0.2, hi=0.3))
    return "".join(o)


def wardrobe(swing=0.0):
    """swing: a tiny drift of the right door (it is never quite still)"""
    o = [g(wardrobe_door(-1), 0, 0), wardrobe_body()]
    o.append(g(g(wardrobe_door(1), -176, 0), 176, 0, 0, 1 + 0.04 * swing, 1))
    return "".join(o)


@lru_cache(None)
def foot_print(right=True):
    """a small bare child's footprint pressed into dust (dark boards showing through). length ~44."""
    sx = 1 if right else -1
    o = [D.poly([(sx * x, y) for x, y in ellipse_pts(0, 0, 9, 20, n=12, lump=0.05, seed=1)], "#14100C", 0.8)]
    o.append(D.poly([(sx * x, y) for x, y in ellipse_pts(sx * 1, -14, 10, 9, n=10)], "#14100C", 0.8))
    for k, (x, y, r) in enumerate(((-6, -30, 4.6), (1, -32, 3.6), (6, -30, 3.2), (10, -26, 2.8), (12, -21, 2.4))):
        o.append(f'<circle cx="{f1(sx * x)}" cy="{f1(y)}" r="{f1(r)}" fill="#14100C" fill-opacity="0.8"/>')
    return "".join(o)


def footprints(pts, s0=1.0, s1=0.5, n=None):
    """a trail of alternating prints along a path from near (s0 scale) to far (s1 scale), pointing along it"""
    C = catmull(pts, step=4)
    L = arclen(C)
    n = n or int(L[-1] / 70)
    o = []
    for k in range(n):
        u = (k + 0.5) / n
        i = int(np.searchsorted(L, u * L[-1]))
        i = min(max(i, 1), len(C) - 2)
        d = C[i + 1] - C[i - 1]
        ang = np.degrees(np.arctan2(d[1], d[0])) + 90
        nrm = np.array([-d[1], d[0]]) / (np.linalg.norm(d) + 1e-9)
        s = s0 + (s1 - s0) * u
        side = 1 if k % 2 else -1
        p = C[i] + nrm * side * 16 * s
        o.append(g(foot_print(side > 0), p[0], p[1], ang, s, s * 0.62))
    return "".join(o)


@lru_cache(None)
def dust_floor(y0, y1, seed=0):
    """a grey skin of dust over the boards"""
    return (D.poly([(X0, y0), (X1, y0), (X1, y1), (X0, y1)], PAPER, 0.2) +
            D.stipple([(X0, y0), (X1, y0), (X1, y1), (X0, y1)], 420, seed, PAPER, 2.6, 0.45))


@lru_cache(None)
def small_bed():
    """the little made bed: carved frame, faded patchwork, lace pillow, dust. Origin = floor centre. head left."""
    o = [S2.bed_detailed(5), g(P.pillow(7), -210, -230, 0, 0.9)]
    o.append(S2.quilt_detailed(5, (TEAL, "#C9BD9C", BRICK, OCHRE)))
    # neat turned-down sheet
    o.append(shape([(-300, -226), (-170, -238), (-160, -206), (-296, -196)], PAPER, seed=20500, w=3, shade=0.2, hi=0.1))
    o.append(D.stipple([(-310, -240), (320, -240), (320, -120), (-310, -120)], 90, 20501, PAPER, 2.2, 0.4))
    o.append(D.cobweb(-340, -440, 120, "tl", 20502, op=0.5))
    o.append(D.cobweb(340, -270, 80, "tr", 20503, op=0.5))
    return "".join(o)


@lru_cache(None)
def nursery_static():
    o = [D.cornice(260), D.wallpaper(X0, 260, X1, 1080, seed=15), frieze(262)]
    o.append(D.peel(140, 330, 1.1, 41))
    o.append(D.peel(1010, 600, 0.9, 42, flip=True))
    o.append(D.cobweb(-80, 260, 260, "tl", 43))
    o.append(D.cobweb(1180, 260, 240, "tr", 44))
    o.append(D.wainscot(1080, 320, seed=6))
    o.append(D.floor(1400, 2100, 520, seed=13))
    o.append(dust_floor(1400, 2700, 45))
    # a high little window with moth-eaten drapes
    o.append(g(D.curtained_window(240, 360, night=True, seed=3), 520, 860, 0, 0.9))
    # the sampler (hidden clue) and a shelf of toys
    o.append(g(sampler(), 160, 640, -3, 0.9))
    o.append(shape([(760, 560), (1140, 560), (1140, 584), (760, 584)], D.WOOD2, seed=20600, w=3, shade=0.25, hi=0.2,
                   smooth=False))
    for k, x in enumerate((800, 850, 900)):
        o.append(g(tin_soldier(k + 1), x, 560, 0, 0.28))
    o.append(g(tin_soldier(4), 960, 554, 88, 0.28))            # one has fallen over
    o.append(S2.rag_doll(1080, 560))
    o.append(D.cobweb(760, 584, 90, "bl", 20601, op=0.5))
    # left: the little bed; right: the wardrobe body is drawn live (its door moves)
    o.append(g(small_bed(), 230, 1600, 0, 0.78))
    return "".join(o)


def nursery(t, horse=True, swing=True, prints=True):
    o = [nursery_static()]
    if prints:   # bare footprints from the doorway (bottom right) to the wardrobe
        o.append(footprints([(640, 2150), (700, 1900), (790, 1720), (860, 1600)], 2.4, 1.3, n=8))
    o.append(g(wardrobe(np.sin(t * 0.9) if swing else 0), 880, 1580, 0, 0.66))
    if horse:
        o.append(g(rocking_horse(4.0 * np.sin(t * 1.6)), 400, 1720, 0, 0.82))
    o.append(g(tin_soldier(0), 250, 1860, 0, 0.32))
    o.append(D.dust_motes(t, -100, 300, 1200, 1900, 46, 21, col=PAPER))
    for k in range(3):   # strands of web swaying in a draught that shouldn't exist
        x = 300 + k * 260
        a = 6 * np.sin(t * 1.3 + k)
        o.append(g(D.thin([(0, 0), (4, 90 + k * 30), (-2, 160 + k * 40)], 1.2, PAPER, 20700 + k, op=0.55), x, 300, a))
    return "".join(o)


def jambs(op=1.0):
    """the dark door jambs of door one, framing the nursery from the hall (foreground element)"""
    return (shape([(-300, -200), (60, -200), (40, 2400), (-300, 2400)], "#1A120C", seed=20800, w=6, shade=0.1, hi=0.06,
                  hi_col=D.WOOD_DK, smooth=False) +
            shape([(1020, -200), (1400, -200), (1400, 2400), (1040, 2400)], "#1A120C", seed=20801, w=6, shade=0.1,
                  hi=0.06, hi_col=D.WOOD_DK, smooth=False))


# =========================================================================== props
@lru_cache(None)
def tape_measure(ext=0.0):
    """a brass-cased measuring tape; ext = length of tape pulled out (units). Origin = case centre."""
    o = []
    if ext > 0:
        o.append(shape([(30, 20), (30 + ext, 22), (30 + ext, 46), (30, 44)], "#F3CF7E", seed=20900, w=2.4, shade=0.15,
                       hi=0.1, smooth=False))
        for k in range(int(ext / 12)):
            x = 40 + k * 12
            h = 14 if k % 4 == 0 else 7
            o.append(D.thin([(x, 22), (x, 22 + h)], 1.4, INK, 20901 + k % 50))
            if k % 4 == 0 and k:
                o.append(P.text(str(k // 4), x + 2, 44, 12, BRICK, family="Liberation Serif", weight=700))
        o.append(shape([(28 + ext, 16), (40 + ext, 16), (40 + ext, 50), (28 + ext, 50)], TIN, seed=20902, w=2,
                       shade=0.2, hi=0.2, smooth=False))
    o.append(shape(ellipse_pts(0, 0, 60, 60, n=16), OCHRE, seed=20903, w=4, shade=0.2, hi=0.25, hi_col="#EDB65C"))
    o.append(shape(ellipse_pts(0, 0, 22, 22, n=10), "#946222", seed=20904, w=2.4, shade=0.2, hi=0.2))
    o.append(D.thin([(-6, -6), (8, 8)], 2.4, INK, 20905))
    return "".join(o)


@lru_cache(None)
def pencil(L=170):
    """a carpenter's pencil. Origin = the lead tip, pointing left."""
    return (shape([(0, 0), (30, -8), (30, 8)], "#F3CF7E", seed=20910, w=2, shade=0.2, hi=0, smooth=False) +
            shape([(0, 0), (9, -2.4), (9, 2.4)], INK, seed=20911, w=1, shade=0, hi=0, smooth=False) +
            shape([(30, -9), (L, -9), (L, 9), (30, 9)], BRICK, seed=20912, w=2.6, shade=0.2, hi=0.2, smooth=False) +
            D.thin([(34, 0), (L - 4, 0)], 1.4, tone(BRICK)[2], 20913))


@lru_cache(None)
def hammer():
    """claw hammer. Origin = the end of the handle, head up."""
    return (shape([(-8, 0), (8, 0), (10, -210), (-10, -210)], D.WOOD_HI, seed=20920, w=3, shade=0.25, hi=0.15,
                  smooth=False) +
            shape([(-24, -200), (34, -200), (34, -246), (-20, -246), (-56, -270), (-50, -240)], IRON, seed=20921, w=3.5,
                  shade=0.2, hi=0.25, hi_col="#5A6658") +
            D.thin([(-4, -40), (4, -40)], 2, D.GRAIN, 20922) + D.thin([(-4, -70), (4, -70)], 2, D.GRAIN, 20923))


@lru_cache(None)
def plank(L=420, seed=0):
    """a rough board nailed across a door. Origin = centre."""
    o = [shape([(-L / 2, -26), (L / 2, -30), (L / 2 + 4, 26), (-L / 2 - 2, 28)], D.WOOD_HI, seed=20930 + seed, w=4,
               shade=0.25, hi=0.12, hi_col="#8A7058", smooth=False)]
    for k in range(3):
        o.append(D.thin([(-L / 2 + 20, -12 + k * 12), (L / 2 - 20, -14 + k * 12 + (k - 1) * 3)], 1.4, D.GRAIN,
                        20935 + seed + k, op=0.6))
    for sx in (-1, 1):
        o.append(dot(sx * (L / 2 - 22), -8, 5, IRON) + dot(sx * (L / 2 - 22), 10, 5, IRON))
    return "".join(o)


def nailed_planks(n=3):
    """boards across door one (door-local coords, origin = bottom centre of the door)"""
    spots = ((0, -620, -14), (0, -380, 12), (0, -150, -8))
    return "".join(g(plank(440, k), x, y, a) for k, (x, y, a) in enumerate(spots[:n]))


@lru_cache(None)
def j_block():
    return (shape([(-40, -40), (40, -40), (40, 40), (-40, 40)], OCHRE, seed=7710, w=4, shade=0.2, hi=0.2, smooth=False) +
            P.text("J", 0, 22, 64, BRICK, family="Liberation Serif", weight=700))


# =========================================================================== the blueprints (storytelling device)
def partial(pts, p):
    """the first fraction p of a polyline, by arc length"""
    P_ = np.asarray(pts, float)
    if p >= 1:
        return [tuple(x) for x in P_]
    seg = np.linalg.norm(np.diff(P_, axis=0), axis=1)
    L = np.concatenate([[0], np.cumsum(seg)])
    target = p * L[-1]
    out = [tuple(P_[0])]
    for k in range(1, len(P_)):
        if L[k] <= target:
            out.append(tuple(P_[k]))
        else:
            u = (target - L[k - 1]) / max(seg[k - 1], 1e-9)
            out.append(tuple(P_[k - 1] + (P_[k] - P_[k - 1]) * u))
            break
    return out


def bp_line(pts, w=3.2, seed=0, p=1.0, color=PAPER):
    q = partial(pts, p)
    if len(q) < 2 or np.linalg.norm(np.subtract(q[-1], q[0])) < 2 and len(q) == 2:
        return ""
    return ink(q, w=w, seed=seed, color=color, taper=(0.04, 0.04), wobble=0.5, swell=0.15, smooth=False)


def dashed(a, b, dash=18, gap=12, w=2.6, seed=0, color=PAPER, p=1.0):
    a, b = np.array(a, float), np.array(b, float)
    L = np.linalg.norm(b - a) * p
    u = (b - a) / (np.linalg.norm(b - a) + 1e-9)
    o = []
    s = 0.0
    k = 0
    while s < L:
        e = min(L, s + dash)
        o.append(ink([tuple(a + u * s), tuple(a + u * e)], w=w, seed=seed + k, color=color, taper=(0.1, 0.1),
                     wobble=0.2, smooth=False))
        s += dash + gap
        k += 1
    return "".join(o)


@lru_cache(None)
def bp_sheet(w=880, h=1220, title="UPSTAIRS  PLAN", sheet="1", seed=0):
    """mould-green blueprint paper: faint grid, fold creases, a dog-eared corner, stains, pins, a title block"""
    x0, y0, x1, y1 = -w / 2, -h / 2, w / 2, h / 2
    o = [shape([(x0, y0), (x1 - 40, y0), (x1, y0 + 40), (x1, y1), (x0, y1)], BP, seed=21000 + seed, w=3, shade=0.03,
               hi=0.02, shade_col=BP_DK, hi_col=BP_HI, smooth=False)]
    o.append(shape([(x1 - 40, y0), (x1 - 40, y0 + 40), (x1, y0 + 40)], BP_HI, seed=21001, w=2, shade=0, hi=0,
                   smooth=False))                                   # dog-ear
    for x in np.arange(x0 + 40, x1, 40):
        o.append(D.thin([(x, y0 + 6), (x, y1 - 6)], 1.0, BP_HI, int(21010 + x), op=0.35))
    for y in np.arange(y0 + 40, y1, 40):
        o.append(D.thin([(x0 + 6, y), (x1 - 6, y)], 1.0, BP_HI, int(21300 + y), op=0.35))
    o.append(D.poly([(x0, 0), (x1, -6), (x1, 8), (x0, 14)], BP_DK, 0.35))          # fold crease
    o.append(D.thin([(x0, 2), (x1, -4)], 1.6, BP_HI, 21600, op=0.8))
    o.append(D.poly([(-6, y0), (8, y0), (14, y1), (0, y1)], BP_DK, 0.25))
    rng = np.random.default_rng(216 + seed)
    for k in range(3):                                                             # coffee / damp stains
        cx, cy, r = rng.uniform(x0 + 120, x1 - 120), rng.uniform(y0 + 120, y1 - 300), rng.uniform(40, 80)
        pts = ellipse_pts(cx, cy, r, r * 0.9, n=16, lump=0.12, seed=k + seed)
        o.append(D.poly(pts, BP_DK, 0.22) + D.thin(pts + [pts[0]], 1.4, BP_DK, 21610 + k, op=0.6))
    o.append(D.stipple([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 160, 21620 + seed, PAPER, 1.6, 0.25))
    # border and title block (bone ink)
    corners = [(x0 + 24, y0 + 24), (x1 - 24, y0 + 24), (x1 - 24, y1 - 24), (x0 + 24, y1 - 24), (x0 + 24, y0 + 24)]
    for k in range(4):
        o.append(D.thin([corners[k], corners[k + 1]], 2.6, PAPER, 21630 + k * 7))
    tb = (x1 - 380, y1 - 200, x1 - 24, y1 - 24)
    o.append(D.thin([(tb[0], tb[1]), (tb[2], tb[1])], 2.2, PAPER, 21631) +
             D.thin([(tb[0], tb[1]), (tb[0], tb[3])], 2.2, PAPER, 21632) +
             D.thin([(tb[0], tb[1] + 60), (tb[2], tb[1] + 60)], 1.6, PAPER, 21633) +
             D.thin([(tb[0], tb[1] + 118), (tb[2], tb[1] + 118)], 1.6, PAPER, 21634))
    cx = (tb[0] + tb[2]) / 2
    o.append(P.text("HOLLIS FARMHOUSE", cx, tb[1] + 30, 24, PAPER, family="Liberation Serif", weight=700, spacing=3))
    o.append(P.text("CROWE LANE", cx, tb[1] + 52, 16, PAPER, family="Liberation Serif", weight=700, spacing=5))
    o.append(P.text(esc(title), cx, tb[1] + 96, 26, PAPER, family="Liberation Serif", weight=700, spacing=2))
    o.append(P.text("surveyed W. Hollis, Nov. 1931", cx - 30, tb[1] + 148, 24, PAPER, family="Caveat", weight=600))
    o.append(P.text(f"SHEET {sheet}", tb[2] - 50, tb[1] + 168, 14, PAPER, family="Liberation Serif", weight=700))
    o.append(P.text("house built 1871, S. Crowe", tb[0] + 110, tb[1] + 168, 13, BP_HI, family="Liberation Serif",
                    weight=700))
    # brass drawing pins
    for k, (x, y) in enumerate(((x0 + 30, y0 + 30), (x1 - 30, y1 - 30), (x0 + 30, y1 - 30))):
        o.append(shape(ellipse_pts(x, y, 12, 12, n=9), OCHRE, seed=21640 + k, w=2, shade=0.25, hi=0.35,
                       hi_col="#EDB65C"))
    return "".join(o)


# upstairs plan strokes: (points, width). The plan sits left of centre; the field is to its right (east).
PX0, PX1, PY0, PY1 = -380, 140, -440, 260     # outer walls
HALL_Y0, HALL_Y1 = -40, 90                    # the upstairs hall runs east-west, ending at the east wall


def _plan_strokes():
    S = []
    # outer walls (double line)
    for d in (0, 16):
        S.append(([(PX0 - d, PY0 - d), (PX1 + d, PY0 - d), (PX1 + d, PY1 + d), (PX0 - d, PY1 + d), (PX0 - d, PY0 - d)], 3.4))
    # interior walls
    S.append(([(PX0, HALL_Y0), (PX1 - 0, HALL_Y0)], 3.0))
    S.append(([(PX0 + 180, HALL_Y1), (PX1, HALL_Y1)], 3.0))
    S.append(([(-120, PY0), (-120, HALL_Y0)], 3.0))
    S.append(([(-30, HALL_Y1), (-30, PY1)], 3.0))
    S.append(([(PX0 + 180, HALL_Y1), (PX0 + 180, PY1)], 3.0))
    # stair treads
    for k in range(7):
        S.append(([(PX0 + 14, HALL_Y1 + 20 + k * 22), (PX0 + 166, HALL_Y1 + 20 + k * 22)], 1.6))
    # windows (breaks drawn as triple lines)
    for (x, y) in ((-270, PY0), (20, PY0), (-260, PY1), (60, PY1)):
        S.append(([(x - 40, y - 8), (x + 40, y - 8)], 1.6))
        S.append(([(x - 40, y + 8), (x + 40, y + 8)], 1.6))
    # room doors: swing arcs
    for (x, y, sgn) in ((-200, HALL_Y0, -1), (40, HALL_Y0, -1), (-90, HALL_Y1, 1), (60, HALL_Y1, 1)):
        a = np.linspace(0, np.pi / 2, 10)
        S.append(([(x + np.cos(t) * 60, y + sgn * np.sin(t) * 60) for t in a], 1.4))
        S.append(([(x, y), (x, y + sgn * 60)], 2.0))
    # dimension line across the top
    S.append(([(PX0 - 16, PY0 - 70), (PX1 + 16, PY0 - 70)], 1.6))
    S.append(([(PX0 - 16, PY0 - 84), (PX0 - 16, PY0 - 40)], 1.6))
    S.append(([(PX1 + 16, PY0 - 84), (PX1 + 16, PY0 - 40)], 1.6))
    return S


PLAN = _plan_strokes()
PLAN_LABELS = ((-250, -260, "MA &amp; PA"), (10, -260, "JUNE &amp; PIP"), (-210, 36, "HALL"),
               (PX0 + 90, 200, "STAIR"), (-110, 190, "SEWING"), (60, 190, "BATH"))


def bp_plan(p=1.0, labels=1.0, door=1.0):
    """the upstairs plan drawing itself: p = fraction of strokes drawn, labels/door = 0..1 reveal"""
    o = []
    n = len(PLAN)
    done = p * n
    for k, (pts, w) in enumerate(PLAN):
        if done <= k:
            break
        o.append(bp_line(pts, w, 21700 + k, min(1, done - k)))
    if labels > 0:
        m = int(np.ceil(labels * len(PLAN_LABELS)))
        for (x, y, txt) in PLAN_LABELS[:m]:
            o.append(P.text(txt, x, y, 30, PAPER, family="Caveat", weight=600))
        if labels > 0.5:
            o.append(P.text("32' - 0\"", (PX0 + PX1) / 2, PY0 - 80, 28, PAPER, family="Caveat", weight=600))
    if door > 0:   # door one, on the east wall at the end of the hall
        a = np.linspace(0, np.pi / 2 * min(1, door), 10)
        o.append(bp_line([(PX1, HALL_Y0 + 20 + np.sin(t) * 0) for t in a[:1]] + [(PX1 - np.sin(t) * 70, HALL_Y0 + 20 + np.cos(t) * 70)
                                                                                  for t in a], 1.8, 21800))
        o.append(P.text("door 1", PX1 - 70, HALL_Y0 + 128, 28, PAPER, family="Caveat", weight=600))
    return "".join(o)


def bp_field(p=1.0):
    """the field to the east of the house: wheat ticks and a handwritten label"""
    o = []
    rng = np.random.default_rng(219)
    n = int(60 * p)
    for k in range(n):
        x, y = rng.uniform(PX1 + 70, 400), rng.uniform(PY0, PY1)
        o.append(D.thin([(x, y), (x + 4, y - 18)], 1.8, PAPER, 21900 + k, op=0.8))
        o.append(D.thin([(x + 4, y - 18), (x + 9, y - 24)], 1.4, PAPER, 22000 + k, op=0.8))
    if p > 0.6:
        o.append(P.text("FIELD", 300, 0, 40, PAPER, family="Caveat", weight=600))
    return "".join(o)


def bp_ghost_room(p=1.0, q=0.0):
    """the bedroom that cannot exist: a dashed box outside the east wall, then a dried-blood question mark"""
    x0, y0, x1, y1 = PX1 + 16, HALL_Y0 - 170, PX1 + 270, HALL_Y1 + 140
    o = []
    edges = [((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1))]
    for k, (a, b) in enumerate(edges):
        u = min(1, max(0, p * 3 - k))
        if u > 0:
            o.append(dashed(a, b, 20, 12, 3.2, 22100 + k * 30, BRICK, u))
    if q > 0:
        o.append(g(P.text("?", 0, 40, 150, BRICK, family="Liberation Serif", weight=700), (x0 + x1) / 2, (y0 + y1) / 2,
                   0, 0.6 + 0.4 * q))
    return "".join(o)


# --- the elevation: the room hanging in the air above the wheat
EG = 360          # ground line y
E_F1, E_F2, E_RF = 130, -120, -360     # first floor, second floor, eaves
E_X0, E_X1 = -380, -20                # the house section; the east wall is E_X1


def _elev_strokes():
    S = [([(-420, EG), (420, EG)], 3.4)]                          # ground
    S.append(([(E_X0, EG), (E_X0, E_RF), (E_X1, E_RF), (E_X1, EG)], 3.4))
    S.append(([(E_X0 - 30, E_RF), ((E_X0 + E_X1) / 2, E_RF - 150), (E_X1 + 30, E_RF)], 3.4))   # gable
    S.append(([(E_X0, E_F1), (E_X1, E_F1)], 2.6))
    S.append(([(E_X0, E_F2), (E_X1, E_F2)], 2.6))
    # door one: in the upstairs hall, on the east wall
    S.append(([(E_X1 - 6, E_F2), (E_X1 - 6, E_F2 - 190), (E_X1 - 90, E_F2 - 190), (E_X1 - 90, E_F2)], 2.0))
    # windows
    for (x, y) in ((-300, E_F1 + 115), (-150, E_F1 + 115), (-300, E_F2 + 125)):
        S.append(([(x - 40, y - 60), (x + 40, y - 60), (x + 40, y + 60), (x - 40, y + 60), (x - 40, y - 58)], 1.8))
    return S


ELEV = _elev_strokes()


def bp_elevation(p=1.0, room=0.0, dim=0.0, labels=1.0):
    o = []
    n = len(ELEV)
    done = p * n
    for k, (pts, w) in enumerate(ELEV):
        if done <= k:
            break
        o.append(bp_line(pts, w, 22300 + k, min(1, done - k)))
    if p > 0.3:   # wheat along the ground
        rng = np.random.default_rng(223)
        for k in range(int(70 * min(1, (p - 0.3) / 0.7))):
            x = -410 + k * 12 + rng.uniform(-3, 3)
            h = rng.uniform(26, 48)
            o.append(D.thin([(x, EG), (x + 3, EG - h)], 1.6, PAPER, 22400 + k, op=0.85))
            o.append(shape(ellipse_pts(x + 3, EG - h - 6, 3, 8, n=6), PAPER, seed=22500 + k, w=0, outline=False,
                           shade=0, hi=0))
    if labels > 0:
        o.append(P.text("EAST ELEVATION", 200, -540, 34, PAPER, family="Liberation Serif", weight=700, spacing=4))
        o.append(P.text("upstairs hall", (E_X0 + E_X1) / 2, E_F2 - 70, 28, PAPER, family="Caveat", weight=600))
        o.append(P.text("kitchen", (E_X0 + E_X1) / 2 + 60, E_F1 + 220, 28, PAPER, family="Caveat", weight=600))
        o.append(P.text("wheat", 260, EG + 50, 30, PAPER, family="Caveat", weight=600))
    if room > 0:    # the nursery, bolted to the outside of the east wall, with nothing under it
        rx0, rx1 = E_X1, E_X1 + 300
        u = min(1, room * 1.4)
        edges = [((rx0, E_F2 - 230), (rx1, E_F2 - 230)), ((rx1, E_F2 - 230), (rx1, E_F2)), ((rx1, E_F2), (rx0, E_F2))]
        for k, (a, b) in enumerate(edges):
            v = min(1, max(0, u * 3 - k))
            if v > 0:
                o.append(dashed(a, b, 20, 12, 3.4, 22600 + k * 30, BRICK, v))
        if room > 0.7:
            o.append(P.text("the bedroom", rx0 + 150, E_F2 - 100, 34, BRICK, family="Caveat", weight=600))
            o.append(P.text("??", rx0 + 150, E_F2 - 40, 44, BRICK, family="Caveat", weight=600))
    if dim > 0:     # twelve feet of open air down to the wheat
        x = E_X1 + 150
        y_top, y_bot = E_F2 + 6, EG - 50
        o.append(bp_line([(x, y_top), (x, y_top + (y_bot - y_top) * min(1, dim * 1.3))], 2.4, 22700))
        o.append(bp_line([(x - 20, y_top), (x + 20, y_top)], 2.4, 22701))
        if dim > 0.75:
            o.append(bp_line([(x - 20, y_bot), (x + 20, y_bot)], 2.4, 22702))
            o.append(shape([(x, y_top + 2), (x - 10, y_top + 26), (x + 10, y_top + 26)], PAPER, seed=22703, w=0,
                           outline=False, shade=0, hi=0, smooth=False))
            o.append(shape([(x, y_bot - 2), (x - 10, y_bot - 26), (x + 10, y_bot - 26)], PAPER, seed=22704, w=0,
                           outline=False, shade=0, hi=0, smooth=False))
            o.append(g(P.text("12' - 0\"", 0, 0, 46, PAPER, family="Caveat", weight=600), x + 80, (y_top + y_bot) / 2 + 14,
                       0, min(1, (dim - 0.75) * 6)))
    return "".join(o)


@lru_cache(None)
def table_top():
    """the kitchen table under the blueprints: worn planks, knife scars, a cup ring, crumbs"""
    o = [D.rect(X0, -900, X1, 3000, D.WOOD)]
    for k in range(-6, 22):
        y = k * 150
        col = (D.WOOD, D.WOOD2, "#33251A")[k % 3]
        o.append(D.rect(X0, y, X1, y + 150, col))
        o.append(D.thin([(X0, y), (X1, y + 4)], 3, D.WOOD_DK, 23000 + k))
        rng = np.random.default_rng(230 + k)
        for j in range(5):
            x = rng.uniform(-300, 1400)
            o.append(D.thin([(x, y + rng.uniform(30, 120)), (x + rng.uniform(160, 420), y + rng.uniform(30, 120))], 1.3,
                            D.GRAIN, 23100 + k * 7 + j, op=0.6))
        o.append(dot(rng.uniform(0, 1080), y + 20, 4, "#14100C"))
    for k in range(6):   # knife scars
        x, y = 100 + k * 170, 1700 + (k % 3) * 60
        o.append(D.thin([(x, y), (x + 50, y - 12)], 1.6, D.WOOD_HI, 23200 + k))
    return "".join(o)


@lru_cache(None)
def mug():
    """enamel coffee mug, chipped. Origin = base centre."""
    return (shape([(-60, 0), (-64, -150), (64, -150), (60, 0)], PAPER, seed=23300, w=4, shade=0.18, hi=0.1) +
            shape(ellipse_pts(0, -150, 64, 16, n=14), "#4A3628", seed=23301, w=3, shade=0.1, hi=0) +
            g(ink(ellipse_pts(0, 0, 30, 44, n=14)[3:12], w=12, seed=23302, color=PAPER), 74, -80) +
            D.thin([(-64, -140), (64, -140)], 5, TEAL, 23303) +
            shape(ellipse_pts(-30, -60, 12, 8, n=7, lump=0.3, seed=1), IRON, seed=23304, w=1.4, shade=0, hi=0))


def device_bg(t, cup=True):
    """the table the blueprint lies on: wood, a mug, the tape measure and a pencil, lamp light"""
    o = [table_top()]
    if cup:
        o.append(g(mug(), 940, 260, 0, 0.9))
        o.append(D.poly(ellipse_pts(160, 1720, 70, 22, n=14), "#14100C", 0.25))
        for k in range(3):   # steam
            y = 120 - ((t * 60 + k * 50) % 150)
            o.append(D.thin([(940 + 10 * np.sin(t * 2 + k), y + 40), (950 + 12 * np.sin(t * 2.5 + k), y)], 2, PAPER,
                            23400 + k, op=0.35))
    return "".join(o)


# =========================================================================== outside: the east wall by day
@lru_cache(None)
def side_wall_static():
    o = [D.rect(X0, -900, X1, 2200, SKY)]
    for k, (x, y, w) in enumerate(((-100, 120, 420), (700, 60, 360), (1300, 220, 300), (200, 300, 260))):
        o.append(shape(ellipse_pts(x, y, w, 46, n=16, lump=0.2, seed=k), PAPER, seed=24000 + k, w=2.4, shade=0.25,
                       hi=0.1, shade_col="#B9AD8E"))
    # distant field + windbreak line
    o.append(D.poly([(X0, 1380), (X1, 1360), (X1, 2200), (X0, 2200)], WHEAT_DK))
    for k in range(60):
        x = X0 + k * 50
        o.append(D.thin([(x, 1372), (x + 6, 1330 - (k * 37 % 30))], 4, "#4A3F28", 24050 + k))
    # the east gable wall of the farmhouse, rising out of the wheat
    wx0, wx1, top = 120, 1280, 380
    o.append(shape([(wx0, 1700), (wx0, top), (700, top - 330), (wx1, top), (wx1, 1700)], CLAP, seed=24100, w=6,
                   shade=0.08, hi=0.04, shade_col=CLAP_SH, smooth=False))
    for k in range(40):   # clapboards
        y = 1690 - k * 34
        if y < top - 300:
            break
        if y > top:
            xa, xb = wx0, wx1
        else:
            f = (top - y) / 330
            xa, xb = wx0 + (700 - wx0) * f, wx1 - (wx1 - 700) * f
        o.append(D.thin([(xa, y), (xb, y - 4)], 2.2, CLAP_LN, 24110 + k))
        o.append(D.poly([(xa, y), (xb, y - 4), (xb, y + 4), (xa, y + 8)], CLAP_SH, 0.55))
    # roof edge and a little attic vent: the only opening in the wall
    o.append(ink([(wx0 - 60, top + 40), (700, top - 360), (wx1 + 60, top + 40)], w=30, seed=24200, color="#2A2018",
                 taper=(0.02, 0.02)))
    o.append(shape(ellipse_pts(700, 180, 40, 50, n=12), "#16130F", seed=24201, w=4, shade=0, hi=0))
    for k in range(4):
        o.append(D.thin([(664, 156 + k * 16), (736, 156 + k * 16)], 3, CLAP_LN, 24202 + k))
    # weathering: nail rust streaks, a stain, a split board
    for k in range(8):
        x, y = 200 + k * 130, 600 + (k * 91 % 500)
        o.append(dot(x, y, 3, "#3A2A1A") + D.thin([(x, y + 4), (x + 1, y + 40)], 1.6, "#6B5030", 24210 + k, op=0.5))
    o.append(D.crack(900, 760, 160, 24220))
    o.append(D.poly(ellipse_pts(420, 1500, 140, 190, n=14, lump=0.2, seed=4), "#6B5030", 0.14))
    # a downstairs window far below (the kitchen), with its shutters
    o.append(shape([(860, 1290), (1000, 1290), (1000, 1520), (860, 1520)], "#16130F", seed=24230, w=4, shade=0, hi=0,
                   smooth=False))
    o.append(D.thin([(930, 1290), (930, 1520)], 4, "#2A2018", 24231) + D.thin([(860, 1405), (1000, 1405)], 4, "#2A2018", 24232))
    for sx, x in ((-1, 860), (1, 1000)):
        o.append(shape([(x, 1286), (x + sx * 56, 1286), (x + sx * 56, 1524), (x, 1524)], "#3D4A3A", seed=24233 + sx, w=3,
                       shade=0.2, hi=0.1, smooth=False))
    return "".join(o)


@lru_cache(None)
def wheat_band(y, n=140, s=1.0, seed=0, x0=-500, x1=1600):
    """a row of wheat stalks with heavy heads"""
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        x = x0 + (x1 - x0) * k / n + rng.uniform(-6, 6)
        h = rng.uniform(220, 330) * s
        lean = rng.uniform(-30, 30) * s
        top = (x + lean, y - h)
        col = (WHEAT, WHEAT_DK, OCHRE)[k % 3]
        o.append(ink([(x, y), (x + lean * 0.4, y - h * 0.6), top], w=3.4 * s + 0.6, seed=seed + k, color=col,
                     taper=(0.0, 0.6)))
        o.append(shape(ellipse_pts(top[0], top[1] - 18 * s, 7 * s, 22 * s, n=8, rot=np.radians(lean * 0.4)),
                       (WHEAT_HI, OCHRE)[k % 2], seed=seed + 500 + k, w=1.6 * s, shade=0.25, hi=0.1))
        if k % 4 == 0:
            o.append(ink([(x + lean * 0.3, y - h * 0.5), (x + lean * 0.3 + 26 * s, y - h * 0.62)], w=2 * s,
                         seed=seed + 900 + k, color=WHEAT_DK, taper=(0.1, 0.8)))
    return "".join(o)


def side_wall(t):
    o = [side_wall_static(), wheat_band(1720, 120, 0.7, 24300)]
    for k in range(4):   # crows wheeling over the roof
        a = t * 0.45 + k * 1.6
        x = 700 + np.cos(a) * (360 + 60 * k)
        y = -60 + np.sin(a) * 70 + 30 * k
        o.append(g(P.crow(t, k), x, y, 0, 0.8 if np.cos(a + np.pi / 2) > 0 else -0.8, 0.8))
    return "".join(o)


def wheat_fg(t, y=2000, seed=24400):
    """foreground wheat, swaying in the wind"""
    return g(wheat_band(y, 70, 1.3, seed, -400, 1500), 8 * np.sin(t * 1.4), 0, 0.6 * np.sin(t * 1.1))


# =========================================================================== the hall with two doors
DOOR2_X = 1380


@lru_cache(None)
def hall_two_static(nailed=True):
    o = [S2.hall_static(False, True)]
    o.append(g(P.the_door(), 540, 1450))
    if nailed:
        o.append(g(nailed_planks(), 540, 1450))
        o.append(g(D.peel(-180, -720, 0.6, 51), 540, 1450))
    # the second door, exactly like the first, where there was bare wall yesterday
    o.append(g(P.door_frame(), DOOR2_X, 1450))
    for x in (DOOR2_X - 188, DOOR2_X + 188):
        for y in range(680, 1100, 110):
            o.append(g(D.damask_tile(6000), x, y, 0, 0.22))
    o.append(g(P.the_door(stain=False), DOOR2_X, 1450))
    o.append(g(D.sconce(lit=False), 1720, 760, 0, 1.0))
    return "".join(o)


def hall_two(t):
    o = [hall_two_static()]
    o.append(g(D.pendulum(t, swing=False), 935, 1520, 0, 0.82))
    for k, (x, w) in enumerate(((-120, 150), (110, 120), (900, 130))):
        o.append(D.poly([(x, 380), (x + w, 380), (x + w + 640, 2100), (x + 640, 2100)], "#F7EFDC", 0.16))
    o.append(D.dust_motes(t, -100, 400, 1800, 1900, 50, 5))
    return "".join(o)


# =========================================================================== helpers for the shots
def wardrobe_fingers(a=1.0):
    """small pale fingers curling round the inside edge of the wardrobe, and two glints far back (wardrobe coords)"""
    o = []
    for k in range(4):
        y = -540 + k * 34
        L_ = (40, 50, 46, 34)[k] * a
        o.append(C_tube((-150, y), (-176 - L_ * 0.6, y + 8), 24, 20, 25600 + k))
        o.append(C_tube((-176 - L_ * 0.6, y + 8), (-186 - L_ * 0.6, y + 26), 18, 15, 25620 + k))
    o.append(C_tube((-110, -470), (-160, -420), 26, 20, 25610))
    if a > 0.5:
        o.append(dot(-60, -600, 6, PAPER) + dot(-14, -600, 6, PAPER))
    return "".join(o)


def C_tube(a, b, w0, w1, seed):
    from chars import tube
    return tube(a, b, w0, w1, PALE, seed, wline=3)


def tape_strip(a, b):
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    L_ = np.linalg.norm(d)
    n = np.array([-d[1], d[0]]) / (L_ + 1e-9)
    pts = [tuple(a + n * 6), tuple(b + n * 6), tuple(b - n * 6), tuple(a - n * 6)]
    o = [shape(pts, "#F3CF7E", seed=25700, w=1.8, shade=0.1, hi=0, smooth=False)]
    for k in range(int(L_ / 16)):
        p = a + d * (k * 16 / L_)
        o.append(D.thin([tuple(p + n * 6), tuple(p + n * (1 if k % 4 else -2))], 1.2, INK, 25710 + k % 60))
    return "".join(o)


def _tip(strokes, p):
    n = len(strokes)
    done = p * n
    k = min(n - 1, int(done))
    q = partial(strokes[k][0], min(1, done - k) if done < n else 1)
    return q[-1]


def plan_tip(p):
    return _tip(PLAN, max(p, 1e-3))


def elev_tip(p):
    return _tip(ELEV, max(p, 1e-3))


def ghost_tip(p):
    x0, y0, x1, y1 = PX1 + 16, HALL_Y0 - 170, PX1 + 270, HALL_Y1 + 140
    path = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    return partial(path, max(p, 1e-3))[-1]


def bp_wall(glow=1.0):
    """the east wall, gone over again and again in pencil"""
    return (ink([(PX1 + 8, PY0 - 10), (PX1 + 8, PY1 + 10)], w=9, seed=25800, color=PAPER, taper=(0.02, 0.02),
                opacity=0.4 + 0.5 * glow) +
            P.text("our wall", PX1 - 60, PY1 + 70, 34, PAPER, family="Caveat", weight=600))


def dad_arm(hand_svg, hx, hy):
    """Dad's pinstriped sleeve reaching in from the bottom of frame to a hand whose fingertip is at (hx, hy)"""
    from chars import tube
    wx, wy = hx - 168 * 1.3, hy
    return (tube((wx - 420, wy + 900), (wx + 10, wy + 10), 120, 92, PAPER, 25900, wline=5) +
            D.thin([(wx - 150, wy + 330), (wx - 40, wy + 120)], 1.8, "#8C7F66", 25901) +
            D.thin([(wx - 230, wy + 420), (wx - 100, wy + 170)], 1.8, "#8C7F66", 25902) +
            ink([(wx - 60, wy - 30), (wx - 20, wy + 70)], w=4, seed=25903) + hand_svg)


@lru_cache(None)
def _table_static(w=1000):
    o = [shape([(-w / 2 - 30, -40), (w / 2 + 30, -40), (w / 2 + 50, 10), (-w / 2 - 50, 10)], D.WOOD2, seed=26000, w=4.5,
               shade=0.2, hi=0.15, hi_col=D.WOOD_HI, smooth=False),
         shape([(-w / 2 - 40, 10), (w / 2 + 40, 10), (w / 2 + 40, 90), (-w / 2 - 40, 90)], D.WOOD, seed=26001, w=4,
               shade=0.2, hi=0.1, smooth=False)]
    for x in (-w / 2, w / 2 - 50):
        o.append(shape([(x, 90), (x + 50, 90), (x + 44, 500), (x + 6, 500)], D.WOOD, seed=26002 + int(x), w=4,
                       shade=0.25, hi=0.1, smooth=False))
    for k in range(5):
        o.append(D.thin([(-w / 2 + k * 220, 30), (-w / 2 + k * 220 + 150, 34)], 1.4, D.GRAIN, 26010 + k, op=0.6))
    return "".join(o)


@lru_cache(None)
def _breakfast():
    o = []
    for k, x in enumerate((-330, 0, 300)):
        o.append(shape(ellipse_pts(x, -46, 80, 16, n=14), PAPER, seed=26100 + k, w=3, shade=0.2, hi=0.1))
        o.append(shape(ellipse_pts(x, -50, 40, 8, n=10), tone(PAPER)[1], seed=26110 + k, w=1.4, shade=0, hi=0))
    o.append(g(mug(), 170, -40, 0, 0.45))
    o.append(shape([(-120, -46), (-40, -46), (-46, -96), (-114, -96)], OCHRE, seed=26120, w=3, shade=0.2, hi=0.2))  # bread
    o.append(g(mug(), -200, -40, 0, 0.4))
    return "".join(o)


def table_front(x, y, t, sheet=0.0):
    """the kitchen table seen from the front (drawn in front of seated people). sheet: blueprint spread 0..1"""
    o = [_breakfast() if sheet < 0.5 else ""]
    if sheet > 0:
        w = 520 * sheet
        o.append(shape([(-w, -44), (w, -44), (w * 0.86, -110), (-w * 0.86, -110)], BP, seed=26200, w=2.4, shade=0.1,
                       hi=0.1, hi_col=BP_HI, smooth=False))
        for k in range(int(6 * sheet)):
            o.append(D.thin([(-w * 0.7 + k * 60, -96), (-w * 0.6 + k * 70, -56)], 1.4, PAPER, 26210 + k, op=0.8))
        o.append(D.thin([(-w * 0.5, -70), (w * 0.5, -72)], 1.4, PAPER, 26220, op=0.8))
    o.append(_table_static())
    return g("".join(o), x, y)


# ---------------------------------------------------------------- fallback kitchen (until sets_shared.kitchen exists)
@lru_cache(None)
def _kitchen_static():
    o = [D.cornice(260), D.wallpaper(X0, 260, X1, 1000, seed=21, stains=True), D.wainscot(1000, 380, seed=9)]
    o.append(D.floor(1380, 2100, 540, seed=17))
    o.append(g(D.curtained_window(300, 420, night=False, seed=5), 560, 900, 0, 1.0))
    o.append(shape([(1180, 1500), (1180, 1000), (1460, 1000), (1460, 1500)], IRON, seed=26300, w=5, shade=0.2, hi=0.12,
                   hi_col="#5A6658", smooth=False))      # the iron stove
    o.append(shape([(1300, 1000), (1340, 1000), (1340, 300), (1300, 300)], IRON, seed=26301, w=4, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(shape([(-120, 600), (240, 600), (240, 624), (-120, 624)], D.WOOD2, seed=26302, w=3, shade=0.25, hi=0.2,
                   smooth=False))       # shelf of jars
    for k, (x, c) in enumerate(((-80, OCHRE), (0, TEAL), (80, BRICK), (170, "#C9BD9C"))):
        o.append(shape([(x - 26, 600), (x + 26, 600), (x + 22, 520), (x - 22, 520)], c, seed=26310 + k, w=2.6, shade=0.2,
                       hi=0.25))
    o.append(D.cobweb(X1 - 800, 260, 140, "tr", 26320))
    return "".join(o)


def kitchen_fallback(t):
    return _kitchen_static() + "".join(
        D.poly([(x, 700), (x + w, 700), (x + w + 500, 2100), (x + 500, 2100)], "#F7EFDC", 0.14)
        for x, w in ((420, 120), (580, 110))) + D.dust_motes(t, 300, 700, 1100, 1900, 30, 9)
