"""KATHPUTLI - deep sets, part 2 (ENGINE): the places Shows 2-13 add, on the same geography and palette as ksets2.
potter's yard, the school cupboard, the police post, the haveli (outside and the study), the endless hall inside the
booth, the climb above the sky, the workshop up there, the 1912 fire, the village at night with its lamps."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, WOOD, tone
import detail as D
import props as P
import ksets as KS
import kcast as KC
import deep as DP
import ksets2 as K

PL = DP.plane
light, flick = K.light, K.flick
WHITEWASH, WASH_SH, BLUE_BAND = "#D9D2C0", "#A89F8C", "#6E8CA8"
KHAKI = "#9C8A5A"


def _fill(col):
    return D.rect(-1400, -900, 2500, 3200, col)


def _plank_wall(col, seed, x0=-1400, x1=2500, y0=-900, y1=2400, w=170):
    o = []
    for k in range(int((x1 - x0) / w) + 1):
        x = x0 + k * w
        o.append(shape([(x, y0), (x + w - 8, y0), (x + w - 8, y1), (x, y1)], col, seed=seed + k, w=4, shade=0.15, hi=0.08,
                       tex="ticks", tex_n=8, smooth=False))
    return "".join(o)


# ------------------------------------------------------------------ the potter's yard (east lane, morning)
@lru_cache(None)
def _potter_static(k):
    act = [DP.ground(k, 1130)]
    act.append(DP.village_row(k, 61, 1250, 0.7, -900, 2000, 1.0))
    act.append(g(KS.mud_house(700, 420, 9, True, False), 380, 1420, 0, 1.0))
    # a lean-to of thatch with drying pots on a shelf
    act.append(shape([(-420, 1100), (180, 1080), (200, 1140), (-440, 1170)], DP.THATCH, seed=6600, w=4, shade=0.2,
                     hi=0.1, tex="ticks", tex_n=20, smooth=False))
    for x in (-400, -100, 160):
        act.append(ink([(x, 1120), (x + 4, 1520)], w=14, seed=6601 + x, color=DP.WOODD))
    act.append(shape([(-420, 1300), (180, 1290), (180, 1314), (-420, 1324)], DP.WOODD, seed=6605, w=3, shade=0.2, hi=0.15,
                     smooth=False))
    for j in range(7):
        act.append(g(DP.pots(6610 + j, 1), -380 + j * 82, 1300, 0, 0.9))
    # rows of unfired pots drying on the sand
    for r in range(3):
        for j in range(7 - r):
            x, y = -300 + j * 170 + r * 60, 1720 + r * 170
            act.append(g(DP.pots(6650 + r * 10 + j, 1), x, y, 0, 1.3 + r * 0.25))
    # kiln mound with smoke hole
    act.append(shape([(1050, 1660), (1150, 1420), (1350, 1380), (1520, 1460), (1600, 1660)], DP.MUD_SH, seed=6690, w=5,
                     shade=0.2, hi=0.1, tex="dots", tex_n=30))
    act.append(shape(ellipse_pts(1330, 1400, 50, 16, n=10), INK, seed=6691, w=2, shade=0, hi=0))
    act.append(g(DP.charpai(6692), 1250, 2050, 0, 1.4) + g(DP.stones(6693, 5, k), 0, 2450, 0, 1.6))
    return "".join(act)


def wheel(t, x, y, s=1.0, spin=0.0, pot=True):
    """the potter's wheel on the ground, still turning"""
    o = [shape(ellipse_pts(x, y, 200 * s, 52 * s, n=24), "#5A4030", seed=6700, w=4, shade=0.2, hi=0.15)]
    o.append(shape(ellipse_pts(x, y - 14 * s, 186 * s, 44 * s, n=24), "#7A5A40", seed=6701, w=3, shade=0.15, hi=0.2))
    for k in range(6):
        a = spin * 4 + k * np.pi / 3
        o.append(ink([(x + np.cos(a) * 60 * s, y - 14 * s + np.sin(a) * 14 * s),
                      (x + np.cos(a) * 170 * s, y - 14 * s + np.sin(a) * 40 * s)], w=3 * s, seed=6702 + k, color="#4A3020"))
    if pot:    # a half-thrown pot, its rim slumped
        o.append(shape([(x - 70 * s, y - 30 * s), (x + 70 * s, y - 30 * s), (x + 90 * s, y - 110 * s), (x + 40 * s, y - 170 * s),
                        (x + 52 * s, y - 196 * s), (x - 30 * s, y - 180 * s), (x - 40 * s, y - 160 * s),
                        (x - 90 * s, y - 110 * s)], "#A8724A", seed=6710, w=4, shade=0.25, hi=0.15))
        o.append(ink([(x - 60 * s, y - 120 * s), (x + 60 * s, y - 116 * s)], w=2, seed=6711, color="#7A4A2A"))
    return "".join(o)


def potter_yard(t, kind="dawn", spin=True, villagers=True):
    k = "dawn" if kind != "night" else "night"
    o = [K._back(kind, 1100, (1400, 1000) if k == "dawn" else (1400, 300), seeds=(23, 29)),
         K.smoke_plane(t, k, ((1330, 1360, 0.9), (-300, 1060, 0.7)))]
    act = [_potter_static(k)]
    if villagers and k == "dawn":
        act.append(g(DP.villager(66, k, "pot", t * 3), 1700 - 12 * t, 1300, 0, -0.6, 0.6))
    act.append(wheel(t, 620, 2000, 1.2, spin=t * 0.6 if spin else 0.0))
    o.append(PL("".join(act), 1.0))
    o.append(PL(DP.fg_grass(k, 2700, 67, -400, 1500), 1.4, 7, 0))
    return "".join(o)


# ------------------------------------------------------------------ the village school (the cupboard)
@lru_cache(None)
def _school_static(open_=1.0):
    o = [_fill(WHITEWASH)]
    o.append(D.rect(-1400, 1100, 2500, 1700, BLUE_BAND))
    o.append(D.stipple([(-1400, -900), (2500, -900), (2500, 1700), (-1400, 1700)], 400, 6800, WASH_SH, 2.6, 0.5))
    # the window with bars: morning comes in here
    o.append(shape([(-700, 200), (-260, 200), (-260, 900), (-700, 900)], "#F4E6C0", seed=6810, w=8, shade=0, hi=0,
                   smooth=False))
    for k in range(5):
        o.append(ink([(-660 + k * 90, 200), (-660 + k * 90, 900)], w=12, seed=6811 + k, color="#2A2A2A"))
    o.append(shape([(-720, 900), (-240, 900), (-230, 940), (-730, 940)], DP.WOODD, seed=6820, w=4, shade=0.2, hi=0.2,
                   smooth=False))
    # blackboard with the day's lesson still on it
    o.append(shape([(-120, 300), (700, 300), (700, 820), (-120, 820)], "#22302A", seed=6830, w=10, shade=0.05, hi=0.05,
                   smooth=False))
    o.append(P.text("1952", -60, 420, 64, PAPER, family="Caveat", weight=600, anchor="start"))
    o.append(P.text("7 x 8 = 56", -60, 520, 56, PAPER, family="Caveat", weight=600, anchor="start"))
    o.append(P.text("RAJASTHAN", -60, 620, 56, PAPER, family="Caveat", weight=600, anchor="start"))
    o.append(KS.chalk_booth(560, 760, 0.5))
    # the cupboard: tall, steel-banded, its doors open, bundles of newspaper inside
    cx = 1300
    o.append(shape([(cx - 300, 1820), (cx + 300, 1820), (cx + 300, 0), (cx - 300, 0)], "#5A3A22", seed=6840, w=6,
                   shade=0.2, hi=0.1, tex="ticks", tex_n=20, smooth=False))
    o.append(shape([(cx - 270, 1790), (cx + 270, 1790), (cx + 270, 30), (cx - 270, 30)], "#1E140E", seed=6841, w=4,
                   shade=0, hi=0, smooth=False))
    for r in range(4):
        y = 420 + r * 400
        o.append(shape([(cx - 270, y), (cx + 270, y), (cx + 270, y + 22), (cx - 270, y + 22)], "#6A4A2E", seed=6842 + r,
                       w=3, shade=0.2, hi=0.2, smooth=False))
        for j in range(5 - (r % 2)):
            bx = cx - 230 + j * 100
            h = 120 + 30 * ((j + r) % 3)
            o.append(shape([(bx, y), (bx + 88, y), (bx + 88, y - h), (bx, y - h)], "#C8B890" if j % 2 else "#D8C8A0",
                           seed=6850 + r * 10 + j, w=3, shade=0.15, hi=0.05, tex="ticks", tex_n=6, smooth=False))
            o.append(ink([(bx + 44, y), (bx + 44, y - h)], w=2, seed=6890 + r * 10 + j, color=BRICK))
    if open_ > 0:     # the doors swung open toward camera
        for sx in (-1, 1):
            x0 = cx + sx * 300
            x1 = x0 + sx * 250 * open_
            o.append(shape([(x0, 0), (x1, -40), (x1, 1860), (x0, 1820)], "#6A4A2E", seed=6900 + sx, w=5, shade=0.2,
                           hi=0.1, tex="ticks", tex_n=10, smooth=False))
    # floor of beaten earth, rows of slates and mats
    o.append(D.rect(-1400, 1700, 2500, 3200, "#8C7458"))
    o.append(D.stipple([(-1400, 1700), (2500, 1700), (2500, 3200), (-1400, 3200)], 260, 6910, "#6E5A44", 2.4, 0.5))
    for r in range(2):
        o.append(shape([(-800 + r * 60, 1980 + r * 260), (500 + r * 60, 1980 + r * 260), (520 + r * 60, 2060 + r * 260),
                        (-820 + r * 60, 2060 + r * 260)], "#B8823A", seed=6920 + r, w=3, shade=0.2, hi=0.1,
                       tex="ticks", tex_n=30, smooth=False))
        for j in range(4):
            o.append(g(KS.slate([], 0, None), -640 + j * 300 + r * 60, 1960 + r * 260, 0, 0.18))
    return "".join(o)


def school(t, open_=1.0):
    o = [PL(_school_static(round(open_, 2)), 1.0)]
    o.append(PL("".join(ink([(-1400, -900), (2500, -900)], w=1, seed=1) for _ in range(1)), 1.3, 6, 0))
    light(-480, 560, 1300, 0.9)      # the window
    light(1300, 600, 500, 0.35)
    return "".join(o)


# ------------------------------------------------------------------ the police post (chowki) and its cell
@lru_cache(None)
def _chowki_back():
    o = [_fill(WHITEWASH)]
    o.append(D.rect(-1400, 1200, 2500, 1700, "#8A7A5A"))
    o.append(D.stipple([(-1400, -900), (2500, -900), (2500, 1700), (-1400, 1700)], 400, 7000, WASH_SH, 2.6, 0.6))
    o.append(P.text("POLICE CHOWKI  DHOOLGARH", 150, 120, 52, BRICK, family="Liberation Serif", weight=700, spacing=4))
    o.append(D.rect(560, 300, 1800, 1700, "#14100E"))
    o.append(shape([(600, 1700), (1700, 1700), (1700, 1600), (600, 1600)], "#2A221C", seed=7010, w=0, outline=False,
                   shade=0, hi=0, smooth=False))
    o.append(D.rect(-1400, 1700, 2500, 3200, "#7A6A50"))
    return "".join(o)


@lru_cache(None)
def _chowki_front(door=0.0):
    o = []
    bars = ""
    for k in range(12):
        x = 600 + k * 100
        bars += ink([(x, 300), (x, 1700)], w=14, seed=7020 + k, color="#3A3A40")
    bars += ink([(560, 340), (1800, 340)], w=20, seed=7040, color="#3A3A40") + \
        ink([(560, 1000), (1800, 1000)], w=16, seed=7041, color="#3A3A40")
    shift = -900 * door
    o.append(g(bars, shift, 0))
    o.append(shape(ellipse_pts(640 + shift, 1050, 30, 46, n=10), "#5A5A60", seed=7042, w=4, shade=0.2, hi=0.3))  # lock
    o.append(shape([(-700, 1500), (300, 1500), (300, 1560), (-700, 1560)], DP.WOODD, seed=7050, w=4, shade=0.2, hi=0.2,
                   smooth=False))
    for x in (-660, 260):
        o.append(ink([(x, 1560), (x, 1900)], w=20, seed=7051 + x, color=DP.WOODD))
    o.append(shape([(-500, 1500), (-160, 1500), (-150, 1460), (-490, 1460)], "#3A4A6A", seed=7060, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(shape([(-300, 520), (-120, 520), (-110, 470), (-310, 470)], KHAKI, seed=7070, w=3, shade=0.2, hi=0.2))
    o.append(dot(-210, 540, 6, INK))
    return "".join(o)


def chowki(t, door=0.0, puppet=False, lantern=True, inside="", dawn=False):
    """the police post. inside: svg drawn in the cell, behind the bars"""
    o = [_chowki_back()]
    if puppet:
        o.append(g(KC.puppet("sutradhar", 0, 0, 0.62, sway=0, droop=1.0, slack=1.0, seed=4, show_strings=False),
                   1150, 1500, 70, 1.0))
    o.append(inside)
    o.append(_chowki_front(round(door, 2)))
    if lantern:
        o.append(KS.diya(t, 100, 1460, 1.5, seed=9))
        light(130, 1400, 700 * flick(t), 1.2)
    light(1150, 200, 500, 0.25 if not dawn else 0.8)
    if dawn:
        light(-900, 400, 1400, 0.9)
    return PL("".join(o), 1.0)


# ------------------------------------------------------------------ the haveli on the hill
def haveli_ext(t, kind="dusk"):
    k = "dawn"
    o = [PL(DP.sky(k, 1500, light=(-400, 1300)), 0),
         PL(DP.far_hills(k, 1500), 0.1, 2.5, 0.4),
         PL(DP.village_row(k, 71, 1560, 0.28, -1400, 2400, 1.2), 0.2, 2.0, 0.35)]
    act = [shape([(-1400, 3200), (-1400, 1400), (-200, 1150), (700, 1050), (1500, 1100), (2500, 1300), (2500, 3200)],
                 "#A08460", seed=7100, w=5, shade=0.15, hi=0.05, tex="dots", tex_n=60)]
    act.append(g(DP.haveli(900, 620, 73, k), 560, 1160, 0, 1.25))
    # broken jharokha, a fallen beam, a dead khejri, the path of steps down toward the village
    act.append(g(DP.khejri(1.2, 75, k), -200, 1300, 0, 1.1))
    for j in range(10):
        y = 1300 + j * 170
        x = 520 + 60 * np.sin(j * 0.8)
        act.append(shape([(x - 140, y), (x + 140, y), (x + 150, y + 30), (x - 150, y + 30)], "#B89A70", seed=7110 + j, w=3,
                         shade=0.2, hi=0.1, smooth=False))
    rng = np.random.default_rng(7)
    for j in range(16):
        x, y = rng.uniform(-900, 2000), rng.uniform(1300, 3000)
        act.append(g(DP.scrub(7130 + j, 1.0, k) if j % 2 else DP.stones(7150 + j, 5, k), x, y, 0, 0.6 + (y - 1200) / 1500))
    o.append(PL("".join(act), 1.0))
    o.append(PL(DP.fg_grass(k, 2900, 77, -500, 1600), 1.4, 7, 0))
    return "".join(o)


@lru_cache(None)
def _study_static():
    o = [_fill("#6A5440")]
    o.append(D.stipple([(-1400, -900), (2500, -900), (2500, 1800), (-1400, 1800)], 500, 7200, "#4A3A2C", 2.6, 0.6))
    # tall shuttered window, one shutter hanging: dust light falls through it
    o.append(shape([(-800, -200), (-300, -200), (-300, 1000), (-800, 1000)], "#F0DCB0", seed=7210, w=8, shade=0, hi=0,
                   smooth=False))
    o.append(shape([(-300, -200), (-80, -120), (-80, 1080), (-300, 1000)], "#4A3020", seed=7211, w=5, shade=0.2, hi=0.1,
                   tex="ticks", tex_n=10, smooth=False))
    # portrait of the zamindar, his face scratched out
    o.append(shape([(100, 0), (560, 0), (560, 560), (100, 560)], OCHRE, seed=7220, w=6, shade=0.25, hi=0.3, smooth=False))
    o.append(D.rect(130, 30, 530, 530, "#3A2E26"))
    o.append(shape(ellipse_pts(330, 220, 90, 110, n=14), "#6A5A4A", seed=7221, w=3, shade=0.2, hi=0.1))
    o.append(shape([(200, 530), (460, 530), (430, 360), (230, 360)], "#2A221C", seed=7222, w=3, shade=0.1, hi=0.05))
    for j in range(7):
        o.append(ink([(260 + j * 14, 140), (290 + j * 14, 300)], w=3, seed=7223 + j, color="#1A1410"))
    # bookshelf, cobwebs, a sword on the wall
    o.append(shape([(900, -200), (1700, -200), (1700, 1700), (900, 1700)], "#3A2618", seed=7240, w=5, shade=0.2, hi=0.1,
                   smooth=False))
    rng = np.random.default_rng(72)
    for r in range(5):
        y = 120 + r * 320
        o.append(D.rect(900, y, 1700, y + 20, "#5A3A22"))
        x = 920
        while x < 1660:
            w = rng.uniform(26, 60)
            h = rng.uniform(150, 250)
            o.append(shape([(x, y), (x + w, y), (x + w, y - h), (x, y - h)],
                           ("#6A2A1E", "#2A3A4A", "#5A4A20", "#3A2A1A")[int(rng.integers(4))], seed=7250 + int(x) + r, w=2.4,
                           shade=0.2, hi=0.1, smooth=False))
            x += w + 4
    for cx_, cy_ in ((-1000, -700), (2300, -600)):
        for j in range(6):
            a = j * np.pi / 10
            o.append(ink([(cx_, cy_), (cx_ + np.cos(a) * 400, cy_ + np.sin(a) * 400)], w=1.2, seed=7300 + j, color="#C8C0B0",
                         opacity=0.5))
    o.append(D.rect(-1400, 1800, 2500, 3200, "#4A3828"))
    o.append(D.stipple([(-1400, 1800), (2500, 1800), (2500, 3200), (-1400, 3200)], 200, 7310, "#2A2018", 2.4, 0.6))
    # the desk with the gramophone
    o.append(shape([(-200, 1700), (900, 1700), (900, 1780), (-200, 1780)], "#4A2A18", seed=7320, w=5, shade=0.2, hi=0.2,
                   smooth=False))
    for x in (-160, 860):
        o.append(ink([(x, 1780), (x, 2300)], w=26, seed=7321 + x, color="#3A2010"))
    return "".join(o)


def study(t, gramophone=True, record=True):
    o = [PL(_study_static(), 1.0)]
    act = []
    if gramophone:
        act.append(g(K.gramophone_svg(0.0), 350, 1700, 0, 1.1))
    if record:
        act.append(g(shape(ellipse_pts(0, 0, 120, 120, n=24), "#141010", seed=7330, w=3, shade=0, hi=0.1) +
                     shape(ellipse_pts(0, 0, 36, 36, n=14), BRICK, seed=7331, w=2, shade=0, hi=0.2) +
                     P.text("12.III.1912", 0, 8, 16, PAPER, family="Liberation Serif", weight=700),
                     700, 1640, -10, 0.9, 0.3))
    o.append(PL("".join(act), 1.0))
    # dust in the shaft
    light(-550, 300, 1500, 1.0)
    return "".join(o)


# ------------------------------------------------------------------ inside the booth: the hall that goes on and on
HALL_KINDS = ("ganga", "potter", "headwife", "vikram", "dadi", "king", "woman", "man", "dancer")


@lru_cache(None)
def _hall_back():
    o = [_fill("#1A120E")]
    # planks converging to a far vanishing point: the hall is much deeper than the booth
    vx, vy = 540, 1000
    for k in range(-14, 15):
        x = 540 + k * 260
        o.append(ink([(x, -900), (vx + k * 14, vy - 120)], w=4, seed=7400 + k, color="#3A2A20"))
        o.append(ink([(x, 3200), (vx + k * 14, vy + 120)], w=4, seed=7440 + k, color="#2A1E16"))
    for r in range(1, 9):
        a = 1 - r / 10
        o.append(ink([(vx - 1800 * a, vy - 900 * a), (vx + 1800 * a, vy - 900 * a)], w=6 * a + 1, seed=7480 + r,
                     color="#3A2A20"))
    return "".join(o)


def hall(t, eyes=0.0, rows=4, munna_lift=0.0, bench=True, lamp=(540, 1700)):
    """endless hall of hanging puppets. eyes 0..1 turns every face to look at camera"""
    o = [PL(_hall_back(), 0.05, 3, 0.2)]
    for r in range(rows, 0, -1):
        f = 0.2 + 0.8 * (1 - r / rows) if r > 1 else 1.0
        s = 0.25 + 0.5 * (1 - (r - 1) / rows)
        y = 1000 - 300 * s
        o2 = []
        n = int(6 + r * 2)
        for k in range(n):
            x = 540 + (k - (n - 1) / 2) * 260 * s * 2.2
            kind = HALL_KINDS[(k + r * 3) % len(HALL_KINDS)]
            tilt = 18 * eyes * np.sign(540 - x) * min(1, abs(540 - x) / 500)
            o2.append(KC.puppet(kind, x, y, s, sway=KC.puppet_sway(t, k + r, 2) * (1 - eyes), droop=0.2 * (1 - eyes),
                                seed=k + r * 5, string_top=-900, tilt=tilt))
        o.append(PL("".join(o2), f, 1.5 * (rows - r), 0.12 * (r - 1), anim=True))
    if bench:
        o.append(PL(shape([(380, 1500), (700, 1500), (700, 1530), (380, 1530)], DP.WOODD, seed=7500, w=3, shade=0.2,
                          hi=0.2, smooth=False) +
                    g(KC.puppet("chhoti_brow", 0, 0, 0.32, sway=0, seed=9, string_top=-2000), 540, 1380, 0, 1.0), 0.55, 1.2,
                    0.1, anim=True))
    if lamp:
        light(lamp[0], lamp[1], 700 * flick(t), 1.3)
    light(540, 1000, 900, 0.3)
    return "".join(o)


# ------------------------------------------------------------------ the climb: strings above the sky
def sky_climb(t, prog=0.0, past=True):
    """prog 0..1: how far up. the village drops away below, stars stream down, past shows flicker by"""
    o = [PL(DP.sky("night", 4200), 0)]
    by = 1500 + 4200 * (prog - 0.12)       # the booth's roof slides past first...
    ty = 1700 + 3600 * (prog - 0.3)        # ...then the banyan canopy
    o.append(PL(g(KS.booth_static(1.0, "well"), 860, by, 0, 0.9) + g(DP.banyan("night"), 700, ty + 900, 0, 1.4),
                0.7, 1.0, 0.15, anim=True))
    rng = np.random.default_rng(5)
    st = []
    for k in range(70):
        x = rng.uniform(-900, 2000)
        y = (rng.uniform(-900, 3000) + t * 220) % 3900 - 900
        st.append(dot(x, y, rng.uniform(2, 5), "#F4ECD8"))
    o.append(PL("".join(st), 0.6, 0, 0, anim=True))
    if past:   # past shows flickering past: real stills from Shows 1-10 in torn paper frames
        o.append(PL(past_cards(t if past is True else past), 0.8, 0.8, 0.1, anim=True))
    strings = "".join(ink([(x, -900), (x + 6, 3200)], w=3, seed=7650 + j, color=tone(PAPER)[1], taper=(0, 0), wobble=0.2)
                      for j, x in enumerate((300, 455, 625, 780)))
    o.append(PL(strings, 1.0))
    o.append(PL("".join(ink([(x, -900), (x + 10, 3200)], w=5, seed=7670 + j, color="#E8DCC0", taper=(0, 0))
                        for j, x in enumerate((-180, 1260))), 1.5, 8, 0))
    light(540, 200, 1300, 0.6)
    return "".join(o)


@lru_cache(None)
def _past_img(n):
    import base64, os
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "past", f"show{n:02d}.jpg")
    return base64.b64encode(open(f, "rb").read()).decode()


@lru_cache(None)
def _past_card(n):
    """one torn paper frame (520x680) holding a real still from show n, labelled underneath"""
    k = n - 1
    o = shape([(-270, -350), (270, -350), (270, 390), (-270, 390)], "#D8C49A", seed=7600 + k, w=6, shade=0, hi=0,
              smooth=False)
    o += (f'<image x="-240" y="-320" width="480" height="628" preserveAspectRatio="xMidYMid slice" '
          f'href="data:image/jpeg;base64,{_past_img(n)}"/>')
    o += ink([(-240, -320), (240, -320), (240, 308), (-240, 308), (-240, -320)], w=5, seed=7620 + k, color="#3A2A1E",
             taper=(0, 0))
    o += P.text(f"SHOW {n}", 0, 362, 46, "#3A2A1E", family="Caveat", weight=700)
    return o


def past_cards(t):
    """Shows 1..10 stream down past the climber, alternating sides (t: seconds since the stream began)"""
    sc = []
    for k in range(10):
        y = -600 + t * 1750 - k * 640
        if not -1200 < y < 3400:
            continue
        x = (40, 1040)[k % 2] + 30 * np.sin(k * 1.7)
        vis = 0.86 + 0.14 * np.sin(t * 17 + k * 2.3)      # projector flicker, never fading out
        sc.append(f'<g opacity="{vis:.2f}">' + g(_past_card(k + 1), x, y, (k % 2 * 2 - 1) * (4 + k % 3 * 2), 0.78) + '</g>')
    return "".join(sc)


# ------------------------------------------------------------------ the workshop above the sky
@lru_cache(None)
def _workshop_static(hung=("munna", "dadi", "ganga", "potter", "vikram", "headwife")):
    o = [_plank_wall("#4A3426", 7700)]
    # round window: clouds BELOW, the moon level with the room
    o.append(shape(ellipse_pts(-300, 300, 300, 300, n=32), "#2A3A6A", seed=7750, w=12, shade=0, hi=0))
    o.append(shape(ellipse_pts(-220, 220, 70, 70, n=20), "#F4ECD0", seed=7751, w=3, shade=0, hi=0.1))
    for j in range(4):
        o.append(shape(ellipse_pts(-380 + j * 100, 470 - j * 6, 110, 34, n=12), "#8A96B8", seed=7752 + j, w=0,
                       outline=False, shade=0, hi=0))
    o.append(ink([(-600, 300), (0, 300)], w=10, seed=7760, color="#3A2A1E") +
             ink([(-300, 0), (-300, 600)], w=10, seed=7761, color="#3A2A1E"))
    # hanging puppets along the walls: everyone taken
    for k, kind in enumerate(hung):
        x = 420 + k * 260
        o.append(KC.puppet(kind, x, 620, 0.5, sway=(k % 3 - 1) * 4, droop=0.25, seed=k + 20, string_top=-900))
    # shelf of carving tools and heads not yet painted
    o.append(D.rect(-1400, 1180, 2500, 1210, "#6A4A2E"))
    for k in range(8):
        o.append(g(KC.puppet_head("chhoti", 6200 + k), -1200 + k * 300, 1150, 0, 0.32))
    o.append(D.rect(-1400, 1800, 2500, 3200, "#5A4030"))
    rng = np.random.default_rng(77)
    for k in range(80):        # wood shavings on the floor
        x, y = rng.uniform(-1200, 2300), rng.uniform(1820, 3000)
        o.append(ink([(x, y), (x + 30, y - 10), (x + 40, y + 6)], w=4, seed=7800 + k, color="#D8B888"))
    # the workbench
    o.append(shape([(-100, 1700), (1300, 1700), (1300, 1780), (-100, 1780)], "#6A4A2E", seed=7850, w=5, shade=0.2, hi=0.2,
                   smooth=False, tex="ticks", tex_n=20))
    for x in (-60, 1260):
        o.append(ink([(x, 1780), (x, 2400)], w=34, seed=7851 + x, color="#4A3020"))
    for k in range(5):
        o.append(ink([(100 + k * 70, 1690), (130 + k * 70, 1600)], w=8, seed=7860 + k, color="#3A3A3A"))
    o.append(shape(ellipse_pts(1000, 1680, 50, 18, n=10), BRICK, seed=7870, w=2, shade=0.2, hi=0.2))
    o.append(shape(ellipse_pts(1100, 1680, 40, 14, n=10), OCHRE, seed=7871, w=2, shade=0.2, hi=0.2))
    return "".join(o)


def workshop(t, hung=None, lamp=True, carving=None):
    o = [PL(_workshop_static(*(() if hung is None else (tuple(hung),))), 1.0)]
    act = []
    if lamp:
        act.append(KS.diya(t, 820, 1690, 1.2, seed=8))
        light(850, 1640, 800 * flick(t), 1.3)
    if carving:
        act.append(g(KC.puppet_head(carving, 6300), 600, 1660, -70, 0.42))
    o.append(PL("".join(act), 1.0))
    light(-300, 300, 700, 0.5)
    return "".join(o)


# ------------------------------------------------------------------ 1912: the booth burns on the same clearing
def fire_night(t, burn=1.0, crowd=True, girl=True, man=None):
    o = [K._back("night", K.HZ, (1500, 260), near_row=True)]
    act = [K._clearing_static("night", False)]
    bx, by, bs = K.BX, K.BOOTH_Y, K.BOOTH_S * 1.0
    act.append(g(KS.booth_static(0.0, "well"), bx, by, 0, bs))
    act.append(KS.op(D.rect(bx - 320 * bs, by - 760 * bs, bx + 320 * bs, by, "#1A0E08"), "#1A0E08", round(0.6 * burn, 2)))
    if man is not None:
        act.append(man)
    rng = np.random.default_rng(3)
    for k in range(int(16 * burn) + 1):
        fx = bx + rng.uniform(-260, 260) * bs
        fy = by - rng.uniform(0, 760) * bs
        act.append(KS.flame(t + k * 0.37, fx, fy, rng.uniform(3.0, 6.0) * bs * burn, 40 + k))
    o.append(PL(DP.smoke(t, bx, by - 900, 2.4, 9, "#3A2A2A", 0.5), 0.9, 2, 0, anim=True))
    o.append(PL("".join(act), 1.0))
    if crowd:      # twelve standing silhouettes watching
        c = []
        for k in range(12):
            x = -100 + k * 120 + 20 * np.sin(k * 2.3)
            y = 2050 + 40 * np.sin(k * 1.7)
            c.append(g(KC.villager_back(k, 1900 + k * 13), x, y, 0, 0.95, 1.25))
        o.append(PL("".join(c), 1.02, 0, 0))      # backlit by the fire: a dark row of watchers
    light(bx, by - 400 * bs, 1100 * flick(t) * (0.4 + 0.6 * burn), 1.8)
    return "".join(o)


# ------------------------------------------------------------------ the village at night, lamps coming on
def village_lamps(t, on=1.0):
    o = [K._back("night", K.HZ, (1500, 260))]
    act = [K._clearing_static("night", False)]
    rng = np.random.default_rng(13)
    pts = [(rng.uniform(-600, 2200), rng.uniform(K.HZ + 40, K.HZ + 360)) for _ in range(14)]
    for k, (x, y) in enumerate(pts):
        if on * 14 > k:
            act.append(KS.diya(t, x, y, 0.8, seed=k))
            light(x, y - 20, 260 * flick(t, k), 0.9)
    o.append(PL("".join(act), 1.0))
    return "".join(o)


# ------------------------------------------------------------------ behind the booth (looking back toward the village)
@lru_cache(None)
def _booth_back_static(flap=0.0):
    bx, by, s = 540, 1900, 1.2
    o = [shape([(bx - 330 * s, by), (bx + 330 * s, by), (bx + 320 * s, by - 760 * s), (bx - 320 * s, by - 760 * s)],
               "#5A3A22", seed=7900, w=6, shade=0.2, hi=0.08, tex="ticks", tex_n=24, smooth=False)]
    for k in range(7):
        x = bx - 300 * s + k * 100 * s
        o.append(ink([(x, by), (x + 4, by - 760 * s)], w=3, seed=7901 + k, color="#3A2416"))
    # the back flap (cloth), lifting
    fw = 140 * s
    o.append(shape([(bx - fw, by), (bx + fw, by), (bx + fw, by - 420 * s), (bx - fw, by - 420 * s)], "#140C08", seed=7910,
                   w=3, shade=0, hi=0, smooth=False))
    o.append(shape([(bx - fw, by - 420 * s), (bx + fw, by - 420 * s), (bx + fw + 60 * flap, by - 60 * s - 300 * flap),
                    (bx - fw - 20 * flap, by - 40 * s - 300 * flap)], BRICK, seed=7911, w=4, shade=0.25, hi=0.1,
                   tex="dots", tex_n=10))
    o.append(shape([(bx - 360 * s, by - 760 * s), (bx + 360 * s, by - 760 * s), (bx + 300 * s, by - 860 * s),
                    (bx - 300 * s, by - 860 * s)], "#7A2018", seed=7920, w=5, shade=0.2, hi=0.1, smooth=False))
    # sand worn smooth in a ring; no footprints at all
    o.append(KS.op(shape(ellipse_pts(bx, by + 30, 520, 90, n=24), KS.SAND_HI, seed=7930, w=0, outline=False, shade=0,
                         hi=0), "#283150", 0.5))
    return "".join(o)


def booth_back(t, flap=0.0, strings=1.0, glow=True):
    o = [K._back("night", 1250, (1500, 260), near_row=True, seeds=(7, 9))]
    act = [DP.ground("night", 1270), g(DP.banyan("night"), 900, 1660, 0, 1.0), _booth_back_static(round(flap, 2))]
    o.append(PL("".join(act), 1.0))
    if strings > 0:   # strings from the booth's roof straight up, out of the top of the frame
        st = ""
        for k in range(9):
            x0 = 540 + (k - 4) * 60
            sw = 6 * np.sin(t * 1.3 + k)
            st += ink([(x0, 1900 - 1030), (x0 + sw, 600), (x0 + sw * 2, -900)], w=2.2, seed=7950 + k,
                      color=tone(PAPER)[1], taper=(0, 0), wobble=0.2, opacity=round(0.85 * strings, 2))
        o.append(PL(st, 1.0))
    if glow:
        light(540, 1000, 600 * flick(t), 0.9)     # the show's light spilling over the top
    light(1500, 260, 1600, 0.35)
    return "".join(o)
