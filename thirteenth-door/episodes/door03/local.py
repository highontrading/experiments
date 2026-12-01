"""Door 3 ("The Newspapers") - episode-specific sets, props and the storytelling device.

road(t)               the lane into town, fields either side (June on her bicycle)
bicycle(phase)        a girl's bicycle with a basket; wheels turn with phase
street(t)             a 1931 small-town main street with the public library
library(t)            inside the library: shelves, card catalogue, desk, banker's lamp, tall window
box_of_clippings()    Miss Avery's box, labelled CROWE LANE
clipping(kind)        yellowed newsprint clippings with halftone pictures (the device)
photo(...)            the 1882 cabinet photograph of the Whitlocks on our porch
"""
import os
import importlib.util
import numpy as np
from functools import lru_cache
from shapely.geometry import Polygon, Point
from shapely.prepared import prep
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import sets2 as S2
import chars as C
import cast as K

_spec = importlib.util.spec_from_file_location(
    "door02_local", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "door02", "local.py"))
L2 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(L2)

X0, X1 = -900, 1980
SKY = "#C9D2C0"
NEWS, NEWS_SH, NEWS_HI = "#DCCFAE", "#B9AD8E", "#EDE3CC"
NEWS_INK = "#3A3028"
SEP_D, SEP_M, SEP_L, SEP_XL = "#3A3028", "#6B5040", "#8F7A60", "#BFAF8E"
BRICKWALL = "#86301F"
IRON = "#2B2F2A"


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# =========================================================================== the bicycle
@lru_cache(None)
def _wheel(spin):
    o = [shape(ellipse_pts(0, 0, 92, 92, n=24), "#1A1410", seed=27000, w=3, shade=0, hi=0.1, hi_col="#4A3628")]
    o.append(shape(ellipse_pts(0, 0, 80, 80, n=24), SKY, seed=27001, w=2, shade=0, hi=0).replace(
        f'fill="{SKY}"', f'fill="{SKY}" fill-opacity="0"', 1))
    for k in range(12):
        a = np.radians(spin + k * 30)
        o.append(D.thin([(0, 0), (np.cos(a) * 82, np.sin(a) * 82)], 1.4, TIN_D, 27010 + k))
    o.append(dot(0, 0, 9, OCHRE))
    return "".join(o)


TIN_D = "#5A6658"


def bicycle(phase=0.0):
    """a 1920s girl's bicycle facing right: dropped frame, wicker basket. Origin = ground under the rear axle."""
    spin = (np.degrees(phase) % 30) // 7.5 * 7.5
    rear, front = (0, -92), (330, -92)
    crank = (140, -86)
    seat = (90, -250)
    head = (290, -250)
    o = [g(_wheel(spin), *rear), g(_wheel(spin + 13), *front)]
    for k, (a, b) in enumerate(((rear, crank), (crank, (120, -230)), (rear, seat), ((110, -200), head), (crank, head),
                                (head, front), ((296, -270), head))):
        o.append(ink([a, b], w=9, seed=27100 + k, color=BRICK, taper=(0.02, 0.02)))
    o.append(shape([(60, -258), (120, -262), (116, -244), (66, -242)], UMBER, seed=27110, w=3, shade=0.2, hi=0.2))
    o.append(ink([(270, -290), (296, -276), (330, -296), (350, -290)], w=7, seed=27111, color=IRON, taper=(0.1, 0.1)))
    # wicker basket on the handlebars
    o.append(shape([(300, -300), (410, -300), (396, -230), (312, -230)], "#A87A3A", seed=27112, w=3, shade=0.2,
                   hi=0.12))
    for k in range(5):
        o.append(D.thin([(306 + k * 22, -296), (316 + k * 18, -234)], 1.4, "#6B4A2E", 27113 + k))
    # pedals around the crank
    for k, a in enumerate((phase, phase + np.pi)):
        p = (crank[0] + np.cos(a) * 36, crank[1] + np.sin(a) * 36)
        o.append(ink([crank, p], w=5, seed=27120 + k, color=IRON))
        o.append(shape([(p[0] - 16, p[1] - 5), (p[0] + 16, p[1] - 5), (p[0] + 16, p[1] + 5), (p[0] - 16, p[1] + 5)], IRON,
                       seed=27122 + k, w=1.6, shade=0, hi=0, smooth=False))
    o.append(shape(ellipse_pts(*crank, 18, 18, n=10), OCHRE, seed=27125, w=2, shade=0.2, hi=0.3))
    return "".join(o)


def pedal_pos(phase, x, y, s):
    crank = (140, -86)
    return [(x + (crank[0] + np.cos(a) * 36) * s, y + (crank[1] + np.sin(a) * 36) * s) for a in (phase, phase + np.pi)]


# =========================================================================== the lane into town
@lru_cache(None)
def road_static():
    o = [D.rect(X0, -900, X1, 1250, SKY)]
    for k, (x, y, w) in enumerate(((-200, 200, 380), (600, 120, 420), (1300, 260, 300), (300, 420, 260))):
        o.append(shape(ellipse_pts(x, y, w, 40, n=16, lump=0.2, seed=k), PAPER, seed=27200 + k, w=2.4, shade=0.25,
                       hi=0.1, shade_col="#B9AD8E"))
    o.append(D.poly([(X0, 1180), (X1, 1150), (X1, 3000), (X0, 3000)], L2.WHEAT_DK))
    o.append(shape([(X0, 1190), (-300, 1120), (400, 1170), (1100, 1100), (X1, 1160), (X1, 1260), (X0, 1260)],
                   "#4A5A44", seed=27210, w=3, shade=0, hi=0))       # distant tree line
    # the farmhouse far away behind her
    o.append(g(S2.farmhouse_detailed(), 1240, 1200, 0, 0.18))
    # telegraph poles leading toward town
    for k in range(7):
        x = -500 + k * 380
        h = 520 - k * 30
        o.append(D.thin([(x, 1240), (x + 2, 1240 - h)], 6, "#2A2018", 27220 + k))
        o.append(D.thin([(x - 40, 1260 - h), (x + 40, 1258 - h)], 4, "#2A2018", 27230 + k))
    for j in range(2):
        pts = [(-500 + k * 380, 1262 - (520 - k * 30) + j * 14 + 20) for k in range(7)]
        o.append(ink(pts, w=1.6, seed=27240 + j, color="#2A2018", taper=(0.01, 0.01)))
    o.append(L2.wheat_band(1300, 130, 0.5, 27250, -800, 1900))
    # the dirt lane, ruts, stones
    o.append(D.poly([(X0, 1560), (X1, 1520), (X1, 1820), (X0, 1860)], "#8C7F60"))
    for y in (1600, 1760):
        o.append(D.thin([(X0, y), (X1, y - 30)], 3, "#6E654E", 27260 + y))
    rng = np.random.default_rng(272)
    for k in range(40):
        o.append(dot(rng.uniform(-300, 1500), rng.uniform(1560, 1830), rng.uniform(2, 5), "#6E654E"))
    o.append(D.poly([(X0, 1860), (X1, 1820), (X1, 3000), (X0, 3000)], L2.WHEAT_DK))
    return "".join(o)


def road(t, scroll=0.0):
    """scroll: how far the fence posts have slid past (gives the ride its speed)"""
    o = [road_static()]
    for k in range(10):
        x = ((k * 320 - scroll) % 3200) - 900
        o.append(shape([(x - 12, 1880), (x - 10, 1640), (x + 10, 1630), (x + 12, 1880)], "#2A2018", seed=27300 + k, w=3,
                       shade=0.2, hi=0.1, smooth=False))
    for k in range(3):
        a = t * 0.5 + k * 2
        o.append(g(P.crow(t, k), 400 + np.cos(a) * 500, 500 + np.sin(a) * 60, 0, 0.6, 0.6))
    return "".join(o)


# =========================================================================== main street, 1931
@lru_cache(None)
def _brick_wall(x0, y0, x1, y1, seed=0):
    o = [D.rect(x0, y0, x1, y1, BRICKWALL)]
    for j, y in enumerate(np.arange(y0, y1, 30)):
        o.append(D.thin([(x0, y), (x1, y)], 1.6, "#561A13", seed + j, op=0.8))
        off = 40 if j % 2 else 0
        for x in np.arange(x0 + off, x1, 80):
            o.append(D.thin([(x, y), (x, y + 30)], 1.4, "#561A13", int(seed + j * 50 + x), op=0.7))
    rng = np.random.default_rng(seed)
    for k in range(30):
        x, y = rng.uniform(x0, x1 - 80), rng.uniform(y0, y1 - 30)
        o.append(D.rect(x, y, x + 76, y + 26, "#A8473A", 0.35))
    return "".join(o)


@lru_cache(None)
def street_static():
    o = [D.rect(X0, -900, X1, 1500, SKY)]
    for k, (x, y, w) in enumerate(((-100, 100, 400), (800, 40, 380))):
        o.append(shape(ellipse_pts(x, y, w, 40, n=16, lump=0.2, seed=k), PAPER, seed=27400 + k, w=2.4, shade=0.25,
                       hi=0.1, shade_col="#B9AD8E"))
    # left: the general store (clapboard, striped awning, window full of goods)
    o.append(shape([(-700, 1500), (-700, 420), (170, 420), (170, 1500)], "#B3A687", seed=27410, w=5, shade=0.08,
                   hi=0.04, shade_col="#867B60", smooth=False))
    for k in range(30):
        y = 440 + k * 36
        o.append(D.thin([(-700, y), (170, y)], 1.8, "#6E654E", 27411 + k))
    o.append(shape([(-680, 360), (180, 360), (180, 440), (-680, 440)], "#5A4230", seed=27450, w=4, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(P.text("GENERAL STORE", -250, 420, 54, PAPER, family="Liberation Serif", weight=700, spacing=4))
    o.append(shape([(-560, 860), (100, 860), (100, 1240), (-560, 1240)], "#2A2A22", seed=27451, w=4, shade=0, hi=0,
                   smooth=False))
    for k, (x, c) in enumerate(((-500, OCHRE), (-420, BRICK), (-340, TEAL), (-240, OCHRE), (-140, "#C9BD9C"),
                                (-40, BRICK))):
        o.append(shape([(x, 1240), (x + 60, 1240), (x + 56, 1160), (x + 4, 1160)], c, seed=27460 + k, w=2.4, shade=0.2,
                       hi=0.2))
    o.append(P.text("COFFEE 29¢", -230, 1000, 40, PAPER, family="Caveat", weight=600))
    for k in range(9):    # striped awning
        x = -600 + k * 80
        o.append(shape([(x, 760), (x + 80, 760), (x + 92, 860), (x + 12, 860)], BRICK if k % 2 else PAPER,
                       seed=27470 + k, w=2.4, shade=0.15, hi=0.1, smooth=False))
    # right: the public library (brick, stone steps, two columns, arched door, tall windows)
    o.append(_brick_wall(300, 300, 1500, 1500, 27500))
    o.append(shape([(280, 260), (1520, 260), (1520, 330), (280, 330)], "#C9BD9C", seed=27501, w=4, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(shape([(260, 230), (900, 90), (1540, 230)], "#C9BD9C", seed=27502, w=4, shade=0.15, hi=0.1, smooth=False))
    o.append(P.text("PUBLIC  LIBRARY", 900, 312, 50, D.WOOD, family="Liberation Serif", weight=700, spacing=6))
    o.append(P.text("MDCCCXCVI", 900, 200, 30, D.WOOD, family="Liberation Serif", weight=700, spacing=6))
    for k, x in enumerate((460, 1340)):    # tall windows
        o.append(shape([(x - 90, 1180), (x - 90, 560), (x, 480), (x + 90, 560), (x + 90, 1180)], "#2A2A22", seed=27510 + k,
                       w=4, shade=0, hi=0.15, hi_col="#5A6658"))
        o.append(D.thin([(x, 490), (x, 1180)], 4, "#C9BD9C", 27512 + k) + D.thin([(x - 90, 820), (x + 90, 820)], 4, "#C9BD9C",
                                                                                  27514 + k))
        o.append(shape([(x - 110, 1180), (x + 110, 1180), (x + 110, 1210), (x - 110, 1210)], "#C9BD9C", seed=27516 + k,
                       w=3, shade=0.2, hi=0.1, smooth=False))
    o.append(shape([(760, 1400), (760, 760), (900, 660), (1040, 760), (1040, 1400)], D.WOOD, seed=27520, w=5, shade=0.15,
                   hi=0.1, hi_col=D.WOOD_HI))     # the door
    o.append(D.thin([(900, 680), (900, 1400)], 3, D.GRAIN, 27521))
    o.append(dot(870, 1080, 7, OCHRE) + dot(930, 1080, 7, OCHRE))
    for k, x in enumerate((680, 1120)):    # columns
        o.append(shape([(x - 34, 1400), (x - 30, 560), (x + 30, 560), (x + 34, 1400)], "#DCCFAE", seed=27530 + k, w=4,
                       shade=0.25, hi=0.12, tex="ticks", tex_n=5))
        o.append(shape([(x - 50, 560), (x + 50, 560), (x + 44, 520), (x - 44, 520)], "#C9BD9C", seed=27532 + k, w=3,
                       shade=0.2, hi=0.1, smooth=False))
    for k in range(4):    # steps
        o.append(shape([(560 - k * 30, 1400 + k * 30), (1240 + k * 30, 1400 + k * 30), (1240 + k * 30, 1430 + k * 30),
                        (560 - k * 30, 1430 + k * 30)], "#B5A783", seed=27540 + k, w=2.6, shade=0.2, hi=0.1, smooth=False))
    o.append(D.cobweb(1500, 330, 90, "tr", 27550, op=0.4))
    # telephone pole with wires, a lamppost, a bench
    o.append(D.thin([(220, 1560), (224, -100)], 12, "#2A2018", 27560))
    o.append(D.thin([(150, 40), (300, 36)], 6, "#2A2018", 27561))
    for j in range(3):
        o.append(ink([(X0, 120 + j * 20), (224, 50 + j * 4), (X1, 160 + j * 24)], w=1.6, seed=27562 + j, color="#2A2018",
                     taper=(0.01, 0.01)))
    o.append(D.thin([(1640, 1560), (1640, 900)], 9, IRON, 27570) + shape(ellipse_pts(1640, 880, 30, 40, n=10), "#C9BD9C",
                                                                        seed=27571, w=3, shade=0.2, hi=0.2))
    # sidewalk and the paved street
    o.append(D.poly([(X0, 1500), (X1, 1500), (X1, 1580), (X0, 1580)], "#B5A783"))
    for k in range(30):
        o.append(D.thin([(X0 + k * 110, 1500), (X0 + k * 110 - 20, 1580)], 1.6, "#8C7F60", 27580 + k))
    o.append(D.poly([(X0, 1580), (X1, 1580), (X1, 1600), (X0, 1600)], "#6E654E"))
    o.append(D.poly([(X0, 1600), (X1, 1600), (X1, 3000), (X0, 3000)], "#5A4F3C"))
    for k in range(6):
        o.append(D.thin([(-600 + k * 500, 1800), (-460 + k * 500, 1800)], 6, "#8C7F60", 27600 + k, op=0.6))
    o.append(D.age_wall(-700, 420, 170, 1500, 27610))
    return "".join(o)


@lru_cache(None)
def parked_car():
    """a black 1929 sedan parked at the kerb, facing left. Origin = ground centre."""
    return _car()


@lru_cache(None)
def _car():
    o = []
    body = [(-300, -40), (-300, -120), (-220, -140), (-150, -250), (110, -250), (170, -150), (300, -130), (310, -40)]
    o.append(shape(body, "#1A1410", seed=27700, w=5, shade=0.18, hi=0.1, hi_col="#4A3628"))
    for k, (x0, x1) in enumerate(((-140, -20), (0, 100))):
        o.append(shape([(x0, -236), (x1, -236), (x1 + (30 if k else 0), -156), (x0 - (20 if not k else 0), -156)],
                       "#9FB0A0", seed=27701 + k, w=3, shade=0.2, hi=0.3, hi_col="#C9D2C0", smooth=False))
    for x in (-190, 190):
        o.append(shape(ellipse_pts(x, -36, 56, 56, n=14), "#14100C", seed=27710 + x, w=4, shade=0.1, hi=0.1))
        o.append(shape(ellipse_pts(x, -36, 24, 24, n=10), "#8C8167", seed=27720 + x, w=2.4, shade=0.2, hi=0.2))
    o.append(shape(ellipse_pts(300, -120, 16, 16, n=8), OCHRE, seed=27730, w=2.4, shade=0.2, hi=0.4, hi_col="#FFE7A8"))
    return g("".join(o), 0, 0, 0, -1, 1)


def street(t):
    o = [street_static(), g(parked_car(), -380, 1720, 0, 0.9)]
    for k in range(2):
        a = t * 0.6 + k * 3
        o.append(g(P.crow(t, k + 3), 900 + np.cos(a) * 400, 0 + np.sin(a) * 40, 0, 0.6, 0.6))
    return "".join(o)


# =========================================================================== inside the library
SPINES = (BRICK, TEAL, OCHRE, "#5A4230", "#C9BD9C", "#34492F", "#561A13", "#8C7F66")


@lru_cache(None)
def bookcase(w=600, h=1100, seed=0):
    """floor-to-ceiling shelves of old books. Origin = floor, left edge."""
    rng = np.random.default_rng(seed)
    o = [shape([(0, 0), (0, -h), (w, -h), (w, 0)], D.WOOD2, seed=27800 + seed, w=5, shade=0.1, hi=0.06, hi_col=D.WOOD_HI,
               smooth=False)]
    n = 6
    sh = (h - 60) / n
    for j in range(n):
        y = -40 - j * sh
        o.append(D.rect(20, y - sh + 20, w - 20, y, "#1E140E"))
        x = 26
        while x < w - 50:
            bw = rng.uniform(18, 40)
            bh = rng.uniform(0.62, 0.9) * (sh - 20)
            lean = rng.uniform() < 0.07
            c = SPINES[rng.integers(0, len(SPINES))]
            pts = [(x, y), (x + bw, y), (x + bw, y - bh), (x, y - bh)]
            if lean:
                pts = [(x, y), (x + bw, y), (x + bw + 24, y - bh + 4), (x + 22, y - bh - 2)]
            o.append(shape(pts, c, seed=int(27900 + seed * 300 + j * 40 + x), w=2, shade=0.2, hi=0.12, smooth=False))
            if bw > 26:
                o.append(D.thin([(x + 4, y - bh * 0.7), (x + bw - 4, y - bh * 0.7)], 2, OCHRE, int(28000 + x + j), op=0.8))
            x += bw + (rng.uniform(20, 40) if lean else rng.uniform(0, 3))
        o.append(shape([(10, y), (w - 10, y), (w - 10, y + 20), (10, y + 20)], D.WOOD, seed=27850 + j + seed, w=3,
                       shade=0.2, hi=0.2, hi_col=D.WOOD_HI, smooth=False))
    o.append(D.cobweb(0, -h, 120, "tl", 27860 + seed, op=0.45))
    return "".join(o)


@lru_cache(None)
def card_catalogue():
    o = [shape([(-160, 0), (-160, -420), (160, -420), (160, 0)], D.WOOD2, seed=28100, w=4, shade=0.15, hi=0.1,
               hi_col=D.WOOD_HI, smooth=False)]
    for j in range(5):
        for i in range(4):
            x, y = -140 + i * 72, -400 + j * 76
            o.append(shape([(x, y), (x + 62, y), (x + 62, y + 64), (x, y + 64)], D.WOOD, seed=28110 + i + j * 4, w=2,
                           shade=0.2, hi=0.15, hi_col=D.WOOD_HI, smooth=False))
            o.append(D.rect(x + 18, y + 14, x + 44, y + 28, PAPER) + dot(x + 31, y + 44, 4, OCHRE))
    return "".join(o)


@lru_cache(None)
def bankers_lamp(lit=True):
    o = [shape([(-60, 0), (60, 0), (40, -24), (-40, -24)], OCHRE, seed=28200, w=3, shade=0.25, hi=0.25),
         D.thin([(0, -24), (0, -110)], 6, OCHRE, 28201),
         shape([(-90, -110), (90, -110), (70, -160), (-70, -160)], TEAL, seed=28202, w=3.5, shade=0.2, hi=0.3,
               hi_col="#9CC4B5")]
    if lit:
        o.append(D.poly([(-84, -110), (84, -110), (70, -102), (-70, -102)], "#FFE7A8"))
    return "".join(o)


@lru_cache(None)
def desk():
    """the librarian's oak desk with a bell, stamp, ledger. Origin = floor centre, front face."""
    o = [shape([(-420, 0), (-420, -330), (420, -330), (420, 0)], D.WOOD2, seed=28300, w=5, shade=0.12, hi=0.08,
               hi_col=D.WOOD_HI, smooth=False, tex="ticks", tex_n=10)]
    for k, x in enumerate((-300, 0, 300)):
        o.append(shape([(x - 110, -280), (x + 110, -280), (x + 110, -60), (x - 110, -60)], D.WOOD, seed=28301 + k, w=3,
                       shade=0.2, hi=0.12, hi_col=D.WOOD_HI, smooth=False))
    o.append(shape([(-450, -330), (450, -330), (440, -370), (-440, -370)], D.WOOD, seed=28310, w=4, shade=0.2, hi=0.2,
                   hi_col=D.WOOD_HI, smooth=False))
    o.append(g(bankers_lamp(), 280, -370, 0, 0.9))
    o.append(shape(ellipse_pts(-300, -384, 30, 14, n=10), OCHRE, seed=28320, w=2.4, shade=0.2, hi=0.3))   # bell
    o.append(dot(-300, -400, 6, OCHRE))
    o.append(shape([(-160, -370), (40, -374), (30, -390), (-150, -386)], BRICK, seed=28330, w=2.4, shade=0.2, hi=0.1,
                   smooth=False))    # ledger
    o.append(P.text("SILENCE", 0, -170, 36, PAPER, family="Liberation Serif", weight=700, spacing=6))
    return "".join(o)


@lru_cache(None)
def library_static():
    o = [D.cornice(200), D.wallpaper(X0, 200, X1, 1100, seed=33), D.wainscot(1100, 300, seed=4)]
    o.append(D.floor(1400, 2100, 540, seed=23))
    o.append(g(bookcase(560, 1180, 1), -560, 1400))
    o.append(g(bookcase(560, 1180, 2), 1100, 1400))
    # the tall window: grey daylight
    o.append(g(D.curtained_window(320, 640, night=False, seed=7), 520, 1000, 0, 1.0))
    o.append(g(card_catalogue(), 160, 1440, 0, 0.9))
    o.append(g(D.clock_case(), 920, 1430, 0, 0.6))
    o.append(g(D.frame_cluster(), 900, 470, 0, 0.45))
    return "".join(o)


def library(t, beams=True):
    o = [library_static(), g(D.pendulum(t, swing=True), 920, 1430, 0, 0.6)]
    if beams:
        for x, w in ((380, 110), (540, 110)):
            o.append(D.poly([(x, 380), (x + w, 380), (x + w + 520, 2100), (x + 520, 2100)], "#F7EFDC", 0.13))
        o.append(D.dust_motes(t, 300, 400, 1100, 2000, 40, 3))
    return "".join(o)


# =========================================================================== the box and the clippings (device)
@lru_cache(None)
def box_of_clippings(open_=True):
    """a battered archive box. Origin = bottom centre (front face)."""
    o = []
    if open_:
        o.append(shape([(-230, -230), (230, -230), (270, -300), (-190, -300)], "#5A4F3C", seed=28400, w=3, shade=0,
                       hi=0, smooth=False))
        for k in range(6):   # edges of clippings standing in the box
            x = -170 + k * 62
            o.append(shape([(x, -230), (x + 70, -232), (x + 80, -300 - (k % 3) * 18), (x + 6, -296 - (k % 2) * 22)],
                           (NEWS, NEWS_SH, "#C9BD9C")[k % 3], seed=28410 + k, w=2, shade=0.2, hi=0.1, smooth=False))
    o.append(shape([(-240, 0), (-240, -240), (240, -240), (240, 0)], "#8C7F66", seed=28420, w=4.5, shade=0.15, hi=0.08,
                   tex="ticks", tex_n=8, smooth=False))
    o.append(shape([(240, 0), (240, -240), (290, -300), (290, -50)], "#6E654E", seed=28421, w=4, shade=0.1, hi=0,
                   smooth=False))
    o.append(shape([(-120, -170), (120, -170), (120, -90), (-120, -90)], NEWS_HI, seed=28422, w=2.4, shade=0.15, hi=0,
                   smooth=False))
    o.append(P.text("CROWE LANE", 0, -138, 34, INK, family="Caveat", weight=600))
    o.append(P.text("1871 -", 0, -104, 26, BRICK, family="Caveat", weight=600))
    o.append(D.thin([(-240, -60), (240, -64)], 2, "#5A4F3C", 28423, op=0.6))
    o.append(D.stipple([(-240, 0), (-240, -240), (240, -240), (240, 0)], 60, 28424, PAPER, 2.2, 0.35))
    return "".join(o)


def _rough_rect(w, h, seed, tear=8):
    """a torn paper outline (local coords, centred)"""
    rng = np.random.default_rng(seed)
    pts = []
    for (ax, ay), (bx, by) in (((-w / 2, -h / 2), (w / 2, -h / 2)), ((w / 2, -h / 2), (w / 2, h / 2)),
                               ((w / 2, h / 2), (-w / 2, h / 2)), ((-w / 2, h / 2), (-w / 2, -h / 2))):
        n = int(max(abs(bx - ax), abs(by - ay)) / 22)
        for k in range(n):
            u = k / n
            horiz = ay == by
            pts.append((ax + (bx - ax) * u + (0 if horiz else rng.uniform(-tear, tear)),
                        ay + (by - ay) * u + (rng.uniform(-tear, tear) if horiz else 0)))
    return pts


def halftone(region, polys, bg=0.15, step=10, col=NEWS_INK, seed=0):
    """newspaper halftone: dots sized by darkness. polys = [(shapely polygon, darkness 0..1)], later wins."""
    x0, y0, x1, y1 = region
    preps = [(prep(pp), d) for pp, d in polys]
    o = []
    rng = np.random.default_rng(seed)
    for j, y in enumerate(np.arange(y0 + step / 2, y1, step)):
        for x in np.arange(x0 + step / 2 + (step / 2 if j % 2 else 0), x1, step):
            d = bg + rng.uniform(-0.04, 0.04)
            pt = Point(x, y)
            for pp, dd in preps:
                if pp.contains(pt):
                    d = dd
            r = step * 0.55 * np.sqrt(max(0, min(1, d)))
            if r > 0.6:
                o.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r)}"/>')
    return f'<g fill="{col}">' + "".join(o) + "</g>"


def _type_lines(x0, y0, x1, y1, seed, gap=15, short_every=7):
    """columns of tiny body type, drawn as broken grey lines"""
    rng = np.random.default_rng(seed)
    o = []
    for k, y in enumerate(np.arange(y0, y1, gap)):
        xe = x1 if (k + 1) % short_every else x0 + (x1 - x0) * rng.uniform(0.3, 0.7)
        x = x0
        while x < xe - 10:
            wl = min(rng.uniform(14, 60), xe - x)
            o.append(D.rect(x, y, x + wl, y + 4.2, NEWS_INK, 0.55))
            x += wl + 7
    return "".join(o)


def _pic_farmhouse(x0, y0, x1, y1):
    from shapely.geometry import box
    w, h = x1 - x0, y1 - y0
    sx = lambda u: x0 + u * w
    sy = lambda v: y0 + v * h
    return [(box(x0, sy(0.72), x1, y1), 0.55),
            (Polygon([(sx(0.25), sy(0.75)), (sx(0.25), sy(0.42)), (sx(0.5), sy(0.18)), (sx(0.75), sy(0.42)),
                      (sx(0.75), sy(0.75))]), 0.32),
            (Polygon([(sx(0.2), sy(0.44)), (sx(0.5), sy(0.14)), (sx(0.8), sy(0.44)), (sx(0.75), sy(0.46)),
                      (sx(0.5), sy(0.22)), (sx(0.25), sy(0.46))]), 0.9),
            (box(sx(0.33), sy(0.5), sx(0.42), sy(0.6)), 0.85), (box(sx(0.58), sy(0.5), sx(0.67), sy(0.6)), 0.85),
            (box(sx(0.46), sy(0.62), sx(0.54), sy(0.75)), 0.95),
            (Polygon([(sx(0.85), sy(0.75)), (sx(0.87), sy(0.3)), (sx(0.9), sy(0.75))]), 0.9)]


def _pic_walkers(x0, y0, x1, y1):
    from shapely.geometry import box
    w, h = x1 - x0, y1 - y0
    sx = lambda u: x0 + u * w
    sy = lambda v: y0 + v * h
    road = Polygon([(sx(0.42), sy(0.55)), (sx(0.58), sy(0.55)), (sx(1.0), y1), (sx(0.0), y1)])
    man = Polygon(ellipse_pts(sx(0.44), sy(0.62), w * 0.03, h * 0.05, n=10)).union(
        Polygon([(sx(0.41), sy(0.66)), (sx(0.47), sy(0.66)), (sx(0.48), sy(0.88)), (sx(0.40), sy(0.88))]))
    girl = Polygon(ellipse_pts(sx(0.55), sy(0.7), w * 0.022, h * 0.035, n=10)).union(
        Polygon([(sx(0.53), sy(0.73)), (sx(0.57), sy(0.73)), (sx(0.585), sy(0.88)), (sx(0.515), sy(0.88))]))
    sun = Polygon(ellipse_pts(sx(0.5), sy(0.5), w * 0.12, w * 0.12, n=16))
    return [(box(x0, sy(0.5), x1, y1), 0.45), (sun, 0.02), (box(x0, sy(0.5), x1, sy(0.56)), 0.7), (road, 0.25),
            (man, 0.95), (girl, 0.95)]


def _pic_portrait(x0, y0, x1, y1, blank=True):
    w, h = x1 - x0, y1 - y0
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    oval = Polygon(ellipse_pts(cx, cy, w * 0.42, h * 0.46, n=20))
    head = Polygon(ellipse_pts(cx, cy - h * 0.14, w * 0.16, h * 0.18, n=14))
    body = Polygon([(cx - w * 0.3, y1), (cx - w * 0.22, cy + h * 0.1), (cx + w * 0.22, cy + h * 0.1), (cx + w * 0.3, y1)])
    hair = Polygon(ellipse_pts(cx, cy - h * 0.24, w * 0.2, h * 0.1, n=12))
    out = [(oval, 0.35), (body, 0.85), (hair, 0.9), (head, 0.0 if blank else 0.25)]
    return out


def _pic_widow(x0, y0, x1, y1):
    w, h = x1 - x0, y1 - y0
    sx = lambda u: x0 + u * w
    sy = lambda v: y0 + v * h
    mom = Polygon(ellipse_pts(sx(0.4), sy(0.32), w * 0.09, h * 0.1, n=12)).union(
        Polygon([(sx(0.28), y1), (sx(0.32), sy(0.42)), (sx(0.48), sy(0.42)), (sx(0.52), y1)]))
    son = Polygon(ellipse_pts(sx(0.66), sy(0.55), w * 0.07, h * 0.08, n=12)).union(
        Polygon([(sx(0.58), y1), (sx(0.6), sy(0.63)), (sx(0.72), sy(0.63)), (sx(0.74), y1)]))
    faces = [(Polygon(ellipse_pts(sx(0.4), sy(0.33), w * 0.06, h * 0.06, n=10)), 0.22),
             (Polygon(ellipse_pts(sx(0.66), sy(0.56), w * 0.045, h * 0.05, n=10)), 0.22)]
    return [(mom, 0.92), (son, 0.88)] + faces


CLIPS = {
    "1882a": dict(date="CROWE COUNTY HERALD  -  OCTOBER 3, 1882", head=("NEW FAMILY TAKES", "THE CROWE FARM"),
                  sub="Whitlocks of Ohio buy house at end of lane", pic="farm", caption="The farmhouse, Crowe Lane.",
                  w=620, h=760),
    "1882b": dict(date="OCTOBER 16, 1882", head=("HAMMERING HEARD", "NIGHTLY AT FARM"),
                  sub="Neighbors report knocking in the walls for thirteen nights", pic=None, w=560, h=600, tally=True),
    "1882c": dict(date="OCTOBER 17, 1882", head=("MRS. WHITLOCK", "MISSING"), sub="No trace found. Search called off.",
                  pic="blank", caption="Mrs. A. Whitlock (no likeness)", w=520, h=700),
    "1882d": dict(date="OCTOBER 18, 1882", head=("FOUND AT DAWN", "ON THE ROAD"),
                  sub="Father and daughter walking toward town. Neither will speak.", pic="walkers", caption=None,
                  w=600, h=760),
    "1904": dict(date="THE HERALD  -  MARCH 9, 1904", head=("ANOTHER FAMILY", "FLEES CROWE LANE"),
                 sub="Thirteen nights of hammering", pic="farm", caption="Mrs. Ruth Hale, 31, has not been seen.",
                 w=640, h=820, clue=True),
    "1919": dict(date="THE HERALD  -  JUNE 2, 1919", head=("WIDOW AND SON", "LEAVE FARM"),
                 sub="\"Thirteen nights,\" says boy. Will not say of what.", pic="widow", caption="Mrs. Ida Brandt and son.",
                 w=600, h=780),
}


@lru_cache(None)
def clipping(kind):
    """one yellowed newspaper clipping: torn edges, masthead date, headline, halftone picture, body type"""
    c = CLIPS[kind]
    w, h = c["w"], c["h"]
    seed = 28500 + sum(map(ord, kind))
    pts = _rough_rect(w, h, seed)
    o = [shape(pts, NEWS, seed=seed, w=2.4, shade=0.05, hi=0.03, hi_col=NEWS_HI, shade_col=NEWS_SH, smooth=False)]
    rng = np.random.default_rng(seed)
    for k in range(2):   # foxing, a water stain
        cx, cy = rng.uniform(-w * 0.3, w * 0.3), rng.uniform(-h * 0.3, h * 0.3)
        o.append(D.poly(ellipse_pts(cx, cy, 50, 40, n=14, lump=0.2, seed=k), NEWS_SH, 0.4))
    y = -h / 2 + 34
    o.append(P.text(esc(c["date"]), 0, y, 16, NEWS_INK, family="Liberation Serif", weight=700, spacing=2))
    o.append(D.thin([(-w / 2 + 24, y + 10), (w / 2 - 24, y + 10)], 2, NEWS_INK, seed + 1))
    y += 66
    for line in c["head"]:
        o.append(P.text(esc(line), 0, y, 50, INK, family="Liberation Serif", weight=700))
        y += 54
    o.append(P.text(esc(c["sub"]), 0, y, 19, NEWS_INK, family="Liberation Serif", weight=700))
    y += 16
    o.append(D.thin([(-w / 2 + 40, y), (w / 2 - 40, y)], 1.4, NEWS_INK, seed + 2))
    y += 14
    if c.get("pic"):
        pw, ph = w - 80, (h - (y + h / 2)) * 0.55
        reg = (-pw / 2, y, pw / 2, y + ph)
        polys = {"farm": _pic_farmhouse, "walkers": _pic_walkers, "blank": _pic_portrait, "widow": _pic_widow}[c["pic"]](*reg)
        o.append(D.rect(*reg[:2], reg[2], reg[3], "#C9BD9C"))
        o.append(halftone(reg, polys, 0.18, 9, seed=seed))
        o.append(D.thin([(reg[0], reg[1]), (reg[2], reg[1])], 1.6, NEWS_INK, seed + 3) +
                 D.thin([(reg[0], reg[3]), (reg[2], reg[3])], 1.6, NEWS_INK, seed + 4))
        y += ph + 24
        if c.get("caption"):
            o.append(P.text(esc(c["caption"]), 0, y, 17, NEWS_INK, family="Liberation Serif", weight=700))
            y += 20
    mid = 6
    o.append(_type_lines(-w / 2 + 30, y + 6, -mid, h / 2 - 30, seed + 5))
    o.append(_type_lines(mid, y + 6, w / 2 - 30, h / 2 - 30, seed + 6))
    o.append(D.thin([(0, y + 4), (0, h / 2 - 30)], 1.2, NEWS_INK, seed + 7, op=0.6))
    if c.get("tally"):   # thirteen tally marks in a margin, in a reader's pencil
        for k in range(13):
            gx = -w / 2 + 50 + (k % 5) * 18 + (k // 5) * 120
            if k % 5 == 4:
                o.append(D.thin([(gx - 76, -h / 2 + 160 + 40), (gx + 4, -h / 2 + 160 + 6)], 3, BRICK, seed + 20 + k))
            else:
                o.append(D.thin([(gx, -h / 2 + 160 + 44), (gx + 2, -h / 2 + 160)], 3, BRICK, seed + 20 + k))
    if c.get("clue"):   # the hidden clue: the 1904 family's surviving daughter
        cy = h / 2 - 70
        o.append(D.rect(-w / 2 + 30, cy - 18, w / 2 - 30, cy + 8, NEWS))
        o.append(P.text("...the Hales leave one surviving daughter, EDITH, 9, now in the", -w / 2 + 34, cy, 15, NEWS_INK,
                        family="Liberation Serif", weight=700, anchor="start"))
        o.append(P.text("care of the county home at Millbrook.", -w / 2 + 34, cy + 20, 15, NEWS_INK,
                        family="Liberation Serif", weight=700, anchor="start"))
    return "".join(o)


@lru_cache(None)
def table_top():
    """the library reading table: oak, green baize inset, brass edging"""
    o = [D.rect(X0, -900, X1, 3200, D.WOOD2)]
    for k in range(-6, 24):
        y = k * 140
        o.append(D.thin([(X0, y), (X1, y + 4)], 2, D.WOOD_DK, 28700 + k))
        rng = np.random.default_rng(287 + k)
        for j in range(4):
            x = rng.uniform(-300, 1400)
            o.append(D.thin([(x, y + rng.uniform(30, 110)), (x + rng.uniform(160, 400), y + rng.uniform(30, 110))], 1.2,
                            D.GRAIN, 28800 + k * 7 + j, op=0.5))
    o.append(D.rect(-40, 200, 1120, 1760, "#34492F"))
    o.append(D.stipple([(-40, 200), (1120, 200), (1120, 1760), (-40, 1760)], 300, 28900, TEAL, 2.0, 0.5))
    o.append(D.thin([(-40, 200), (1120, 200)], 5, OCHRE, 28901) + D.thin([(-40, 1760), (1120, 1760)], 5, OCHRE, 28902))
    return "".join(o)


def device_bg(t):
    o = [table_top(), g(bankers_lamp(), 980, 120, 0, 1.2), g(P.candle(t, 3, lit=False), 80, 1900, 0, 0.0)]
    o.append(D.poly([(700, -200), (1200, -200), (1500, 900), (400, 900)], "#FFE7A8", 0.06))
    o.append(g(L2.pencil(150), 120, 1820, -12, 1.0))
    o.append(D.dust_motes(t, 0, 0, 1080, 1920, 22, 8))
    return "".join(o)


# =========================================================================== the photograph (1882)
def sepia_filter(fid="sep"):
    # luminance -> warm sepia; keeps the drawing but drains every colour
    return (f'<filter id="{fid}"><feColorMatrix type="matrix" values="0.32 0.52 0.12 0 0.04  0.26 0.44 0.10 0 0.02  '
            f'0.18 0.32 0.08 0 0  0 0 0 1 0"/></filter>')


@lru_cache(None)
def _porch_scene():
    """the Hollis porch in 1882 (the same house), wide, as a photographer saw it. Local box (-300,-380)-(300,380)."""
    o = [D.rect(-320, -400, 320, 400, "#B3A687")]
    for k in range(24):
        o.append(D.thin([(-320, -380 + k * 34), (320, -384 + k * 34)], 2, "#6E654E", 29000 + k))
    for x in (-260, 260):   # porch posts
        o.append(shape([(x - 14, 400), (x - 12, -400), (x + 12, -400), (x + 14, 400)], "#8C8167", seed=29030 + x, w=3,
                       shade=0.25, hi=0.1, smooth=False))
    o.append(shape([(-150, 190), (-150, -230), (150, -230), (150, 190)], "#16130F", seed=29040, w=4, shade=0, hi=0,
                   smooth=False))   # the front door, open dark
    o.append(D.rect(-320, 190, 320, 400, "#6E654E"))
    for k in range(5):
        o.append(D.thin([(-320, 200 + k * 40), (320, 202 + k * 40)], 2, "#3A3028", 29050 + k))
    return "".join(o)


def photo_people(girl_rig=None, girl_expr="calm", t=0.0):
    """father, mother (face scratched away), the girl in her nightgown with two braids (photo-local coords)"""
    o = []
    dad = C.person(K.dad_rig(), {"arm_f": -10, "arm_b": 10, "fore_f": 20}, "stern")
    beard = shape([(-40, -70), (90, -70), (80, 40), (20, 80), (-30, 30)], UMBER, seed=29100, w=3, shade=0.2, hi=0.1,
                  tex="ticks", tex_n=8)
    hat = shape([(-110, -230), (110, -240), (100, -270), (60, -280), (50, -360), (-60, -360), (-70, -280),
                 (-120, -262)], INK, seed=29101, w=3, shade=0.1, hi=0.2, hi_col="#4A3628")
    o.append(g(dad + g(beard + hat, 0, -290 * 0.98 - 0), -150, 160, 0, 0.62))
    mom = C.person(K.mom_rig(), {"arm_f": -40, "fore_f": -70, "arm_b": -30, "fore_b": -60}, "stern")
    o.append(g(mom, 150, 190, 0, 0.6))
    girl = C.person(girl_rig or K.june_rig(), {"arm_f": -16, "arm_b": 12, "fore_f": -10}, girl_expr)
    o.append(g(girl, 10, 250, 0, 0.62))
    return "".join(o)


def photo(girl_rig=None, girl_expr="calm", ribbon=True, scratch=True, fid="sep1", backlit=False):
    """the cabinet card: dark mount, gilt edge, sepia print, the girl's ribbon hand-tinted red. Origin = centre."""
    o = [shape([(-360, -470), (360, -470), (360, 520), (-360, 520)], "#2E2A22", seed=29200, w=4, shade=0.08, hi=0.05,
               hi_col="#4A3628", smooth=False)]
    o.append(D.thin([(-340, -450), (340, -450)], 2.4, OCHRE, 29201) + D.thin([(340, -450), (340, 400)], 2.4, OCHRE, 29202) +
             D.thin([(340, 400), (-340, 400)], 2.4, OCHRE, 29203) + D.thin([(-340, 400), (-340, -450)], 2.4, OCHRE, 29204))
    o.append(P.text("J. MERRITT  -  PHOTOGRAPHER  -  CROWE COUNTY", 0, 460, 20, OCHRE, family="Liberation Serif",
                    weight=700, spacing=2))
    inner = _porch_scene() + photo_people(girl_rig, girl_expr)
    clip = '<clipPath id="pc' + fid + '"><rect x="-320" y="-430" width="640" height="810"/></clipPath>'
    o.append(clip + sepia_filter(fid) +
             f'<g clip-path="url(#pc{fid})"><g filter="url(#{fid})">' + g(inner, 0, -30) + "</g></g>")
    if scratch:   # the mother's face, scratched away
        rng = np.random.default_rng(292)
        for k in range(16):
            x, y = 150 + rng.uniform(-40, 40), -10 + rng.uniform(-40, 40)
            o.append(D.thin([(x - 30, y - 10), (x + 30, y + 10)], 3, "#EDE3CC", 29210 + k, op=0.85))
    for k in range(7):   # the father moved during the exposure: his face is a smear
        y = -150 + k * 9
        o.append(ink([(-190, y), (-140, y - 3), (-96, y + 2)], w=14, seed=29230 + k, color=SEP_L if k % 2 else SEP_M,
                     taper=(0.3, 0.3), opacity=0.85))
    if ribbon:
        o.append(_ribbon())
    if backlit:   # held up to the window: light comes through the paper
        o.append(D.rect(-320, -430, 320, 380, "#F7EFDC", 0.16))
    o.append(D.poly([(-320, -430), (320, -430), (320, -330), (-320, -360)], "#F7EFDC", 0.08))   # silvering
    o.append(D.stipple([(-320, -430), (320, -430), (320, 380), (-320, 380)], 140, 29220, "#EDE3CC", 1.4, 0.4))
    o.append(D.thin([(-320, 300), (-200, 380)], 2, "#EDE3CC", 29221, op=0.6))   # a crease across a corner
    return "".join(o)


def _ribbon():
    """June-rig front braid ribbon position in photo coords (girl at (10,250) s0.62, photo offset -30)"""
    s = 0.62
    # ribbon in head-local coords ~ (100, 80); head origin ~ hip - 0.98*190 ... approximate with measured offset
    x, y = 10 + 100 * s, 250 - 30 + (-190 * 0.98 + 80) * s
    return g(shape([(-20, -6), (14, -10), (26, 16), (0, 10), (-22, 20)], BRICK, seed=29300, w=2.4, shade=0.2, hi=0.2),
             x, y, 0, 1.3)


def _to_world(px, py, x, y, rot, s):
    a = np.radians(rot)
    return (x + s * (px * np.cos(a) - py * np.sin(a)), y + s * (px * np.sin(a) + py * np.cos(a)))


# landmarks on the shared Whitlock photograph (sets_shared.photo_1882, card-local units)
PHOTO_PTS = {"father": (-160, -115), "mother": (190, -97), "clara": (0, -18), "ribbon": (41, 79), "braids": (0, 60)}


def photo_pt(name, x, y, rot, s):
    return _to_world(*PHOTO_PTS[name], x, y, rot, s)


def ribbon_world(x, y, rot, s):
    return photo_pt("ribbon", x, y, rot, s)


def girl_face_world(x, y, rot, s):
    return photo_pt("clara", x, y, rot, s)


@lru_cache(None)
def photo_back():
    """the back of the cabinet card, with an old pencilled note"""
    return (shape([(-360, -470), (360, -470), (360, 520), (-360, 520)], "#C9BD9C", seed=29500, w=4, shade=0.08,
                  hi=0.05, smooth=False) +
            P.text("The Whitlocks", 0, -60, 70, SEP_M, family="Caveat", weight=600) +
            P.text("Crowe Lane, Oct. 1882", 0, 30, 54, SEP_M, family="Caveat", weight=600) +
            P.text("our Clara, 10", 0, 120, 54, SEP_M, family="Caveat", weight=600) +
            D.stipple([(-360, -470), (360, -470), (360, 520), (-360, 520)], 80, 29501, SEP_L, 2, 0.4))


@lru_cache(None)
def window_light():
    """close on the library window, bright grey daylight (backdrop for the photo held to the glass)"""
    return g(window_frame(), 540, 960, 0, 1.4)


@lru_cache(None)
def _table_edge():
    o = [shape([(-640, -60), (640, -60), (680, 10), (-680, 10)], "#34492F", seed=29600, w=3, shade=0.1, hi=0.1,
               hi_col=TEAL, smooth=False),
         shape([(-700, 10), (700, 10), (700, 110), (-700, 110)], D.WOOD2, seed=29601, w=5, shade=0.2, hi=0.15,
               hi_col=D.WOOD_HI, smooth=False),
         D.thin([(-700, 12), (700, 12)], 4, OCHRE, 29602)]
    return "".join(o)


@lru_cache(None)
def _table_clips():
    o = []
    for k, (x, r, c) in enumerate(((-420, -6, NEWS), (-180, 4, "#C9BD9C"), (120, -3, NEWS), (380, 7, NEWS_SH))):
        o.append(shape([(x - 110, 0), (x + 110, -4), (x + 96, -50), (x - 100, -46)], c, seed=29610 + k, w=2,
                       shade=0.1, hi=0.05, smooth=False))
        for j in range(3):
            o.append(D.thin([(x - 80, -36 + j * 10), (x + 70, -38 + j * 10)], 2, NEWS_INK, 29620 + k * 3 + j, op=0.5))
    return "".join(o)


def table_front(x, y, clips=True):
    return g((_table_clips() if clips else "") + _table_edge(), x, y)


@lru_cache(None)
def window_frame():
    """the library's tall window, close: muntins, a cracked pane, daylight. Origin = centre."""
    o = [D.rect(-500, -900, 500, 900, "#F7EFDC"),
         D.poly([(-500, 200), (500, 120), (500, 900), (-500, 900)], "#C9D2C0", 0.6)]
    o.append(g(L2.wheat_band(560, 60, 0.5, 29400, -500, 500), 0, 0))
    for x in (-500, 0, 500):
        o.append(shape([(x - 22, -900), (x + 22, -900), (x + 22, 900), (x - 22, 900)], D.WOOD2, seed=29410 + x, w=4,
                       shade=0.2, hi=0.1, smooth=False))
    for y in (-300, 300):
        o.append(shape([(-500, y - 20), (500, y - 20), (500, y + 20), (-500, y + 20)], D.WOOD2, seed=29420 + y, w=4,
                       shade=0.2, hi=0.1, smooth=False))
    o.append(D.crack(220, -200, 200, 29430))
    return "".join(o)
