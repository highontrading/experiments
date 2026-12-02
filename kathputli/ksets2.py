"""KATHPUTLI - deep sets (ENGINE). Every location of the series, built as depth planes (see deep.py) on one
fixed geography so shots cut together without breaks:

    the clearing:  banyan trunk at (BX, HZ+420), the booth at (BX, HZ+520) scale 0.72, crowd sits in front
    Dadi's house:  its door faces the clearing; the lane runs left of the house toward the hill and the haveli
    the well:      on the open sand east of the clearing
Sets return BG(...) strings and register their lights with shotkit.light (via looks.LIGHTS).
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, WOOD, tone
import detail as D
import props as P
import ksets as KS
import kcast as KC
import deep as DP
import looks

PL = DP.plane
HZ = 1150
BX = 860                      # the banyan / booth x on the clearing
BOOTH_Y, BOOTH_S = HZ + 520, 0.72
X0, X1 = -1400, 2480


def light(x, y, r, gain=1.0):
    looks.LIGHTS.append((x, y, r, gain))


def flick(t, seed=0):
    return 1 + 0.04 * np.sin(t * 23 + seed) + 0.03 * np.sin(t * 41 + seed * 2)


# ------------------------------------------------------------------ shared background stacks
@lru_cache(None)
def _back(kind, hz=HZ, sun=None, x0=-900, x1=2400, seeds=(3, 5), near_row=True):
    k = "dawn" if kind in ("dawn", "day", "dusk") else "night"
    o = [PL(DP.sky(k, hz, light=sun), 0),
         PL(DP.far_hills(k, hz), 0.1, 2.0, 0.35 if k == "dawn" else 0.3),
         PL(DP.ground(k, hz + 20), 0.15, 1.5, 0.25),
         PL(DP.village_row(k, seeds[0], hz + 30, 0.3, x0, x1, 1.3), 0.22, 1.3, 0.22 if k == "dawn" else 0.25)]
    if near_row:
        o.append(PL(DP.village_row(k, seeds[1], hz + 110, 0.5, x0 - 100, x1 + 100), 0.4, 0.8, 0.08 if k == "dawn" else 0.12))
    return "".join(o)


def smoke_plane(t, kind, pts):
    col = "#E8D6B8" if kind != "night" else "#55607E"
    return PL("".join(DP.smoke(t + k * 2.3, x, y, s, k + 1, col, 0.38) for k, (x, y, s) in enumerate(pts)), 0.4, 1.0,
              0.05, anim=True)


# ------------------------------------------------------------------ the clearing: banyan + booth (day and night)
@lru_cache(None)
def _clearing_static(kind, booth_state):
    k = "dawn" if kind != "night" else "night"
    act = [DP.ground(k, HZ + 60)]
    act.append(DP.lane(k, HZ + 580, 3000, BX - 160, BX + 160, 60, 1320, 71))
    act.append(DP.village_row(k, 13, HZ + 300, 0.85, -900, 330, 1.2))
    act.append(DP.village_row(k, 17, HZ + 330, 0.85, 1350, 2400, 1.2))
    act.append(g(DP.washing_line(-470, -120, -330, 77), -60, HZ + 330, 0, 1.0))
    if k == "dawn":
        act.append(D.cast_shadow(g(DP.banyan("dawn"), 0, 0, 0, 0.8), BX, HZ + 420, 1.0, -0.35, 1.6, 0.35, "tsh"))
        if booth_state:
            act.append(D.cast_shadow(g(KS.booth_static(0.0, "well"), 0, 0, 0, BOOTH_S), BX, BOOTH_Y, 1.0, -0.4, 1.4, 0.4,
                                     "bsh"))
    act.append(g(DP.banyan(k), BX, HZ + 420, 0, 0.8))
    rng = np.random.default_rng(5)
    for j in range(26):
        x, y = rng.uniform(-500, 2100), rng.uniform(HZ + 450, 2900)
        if abs(x - BX) < 300 and y < BOOTH_Y + 200:
            continue
        sc = 0.5 + (y - HZ) / 1500
        act.append(g(DP.scrub(700 + j, 1.0, k) if j % 2 else DP.stones(800 + j, 5, k), x, y, 0, sc))
    act.append(g(DP.pots(95, 3), 1500, 2300, 0, 1.4) + g(DP.charpai(96), 120, 2350, 0, 1.4))
    return "".join(act)


def clearing(t, kind="dawn", booth="closed", curtain=1.0, show=None, villagers=True, bells=True, ring_amp=16,
             footprints=True, lamps=None, torches=None, fg_grass=True):
    """the banyan clearing. booth: None | "closed" | "show" (lit, curtain open)"""
    k = "dawn" if kind != "night" else "night"
    sun = (1180, 1080) if k == "dawn" else (1500, 260)
    o = [_back(kind, HZ, sun), smoke_plane(t, k, ((-150, HZ - 40, 0.8), (1700, HZ - 10, 0.7)))]
    act = [_clearing_static(k, booth is not None)]
    if villagers and k == "dawn":
        for j, (vx, vy, vs, carry) in enumerate(((120, HZ + 380, 0.55, "pot"), (200, HZ + 400, 0.55, None),
                                                 (1500, HZ + 420, 0.6, "pot"), (-120, HZ + 470, 0.65, None),
                                                 (1700, HZ + 470, 0.62, None))):
            act.append(g(DP.villager(300 + j * 7, "dawn", carry, j * 1.3 + t * 3), vx + 12 * t * (1 if j % 2 else -1),
                         vy, 0, vs if j % 2 else -vs, vs))
        act.append(g(DP.goat(93, PAPER), 1460, HZ + 620, 0, 0.9) + g(DP.goat(94, DP.WOODD_HI), 1580, HZ + 660, 0, -0.85, 0.85))
    if booth:
        lit = booth == "show"
        inner = KS.booth(t, curtain if lit else 0.0, "well", 0.0, bells, lit)
        if show:
            inner += show(t)
        act.append(g(inner, BX, BOOTH_Y, 0, BOOTH_S))
        if footprints and k == "dawn":
            act.append(KS.op(shape(ellipse_pts(BX, BOOTH_Y + 20, 330, 70, n=20), KS.SAND_HI, seed=1800, w=0, outline=False,
                                   shade=0, hi=0), KS.SAND_HI, 0.45))
            for j, (x0, y0) in enumerate(((-200 + 200, 2400), (240 + 200, 2500), (520 + 200, 2600), (60 + 200, 2200))):
                act.append(KS.footprints(x0, y0, BX - 340 + j * 40, 1800 + j * 30, 8, seed=j))
        if lit:
            light(BX, BOOTH_Y - 282 * BOOTH_S, 520 * flick(t), 1.5)
    for (tx, ty) in (torches or []):
        act.append(torch(t, tx, ty, 1.0, int(tx)))
        light(tx + 4, ty - 310, 300 * flick(t, tx), 0.8)
    o.append(PL("".join(act), 1.0))
    if fg_grass:
        o.append(PL(DP.fg_grass(k, 2880, 31, -500, 2200), 1.4, 7, 0))
    return "".join(o)


def torch(t, x, y, s=1.0, seed=0):
    o = ink([(x, y), (x + 4 * s, y - 300 * s)], w=12 * s, seed=8000 + seed, color=DP.WOODD)
    o += shape(ellipse_pts(x + 4 * s, y - 304 * s, 18 * s, 12 * s, n=8), BRICK, seed=8010 + seed, w=2 * s, shade=0.2, hi=0)
    return o + KS.flame(t, x + 4 * s, y - 310 * s, 2.2 * s, seed)


def crowd(t, clap_t=None, rows=3, x0=BX - 700, y0=BOOTH_Y + 200, s0=0.62, skip=()):
    """villagers sitting in front of the booth, seen from behind (draw them in the cel layer for rim light)"""
    o = []
    for row in range(rows):
        for k in range(9 - row):
            if (row, k) in skip:
                continue
            x = x0 + k * 175 * (1 + row * 0.12) + row * 70 + 13 * np.sin(k * 3.7)
            y = y0 + row * 150
            s = s0 + row * 0.16
            o.append(g(KC.villager_back(k + row * 3, 1900 + k * 13 + row * 101), x, y, 0, s))
            if clap_t is not None and (k + row) % 4 == 0:
                o.append(g(KC.clap(clap_t, k + row), x + 30, y - 330 * s, 0, s))
    return "".join(o)


# ------------------------------------------------------------------ close on the stage window (night show)
def stage_front(t, curtain=1.0, backdrop="well", lamps=True, puppets=None, s=1.9, cx=540, cy=1500, empty=False):
    o = [_back("night", HZ, (1500, 260), near_row=False)]
    o.append(PL(g(DP.banyan("night"), cx + 80, cy + 900, 0, 1.6), 0.55, 5.0, 0.15))
    inner = KS.booth(t, curtain, backdrop, 0.0, True, lamps)
    if puppets:
        inner += puppets(t)
        inner += KS._curtains_only(round(curtain, 2))
        if lamps:
            for k in range(5):
                inner += KS.diya(t, -180 + k * 90, -282, 0.7, seed=k)
    o.append(PL(g(inner, cx, cy, 0, s), 1.0))
    if lamps:
        light(cx, cy - 282 * s, 380 * s * flick(t), 1.5)
    return "".join(o)


# ------------------------------------------------------------------ the well (east of the clearing)
STONE, STONE_SH, STONE_HI = "#9C8A72", "#6E604E", "#BBA98E"


@lru_cache(None)
def well_struct(pots=True):
    o = []
    cx, cy = 540, 1640
    # raised stone platform (chabutra) the well stands on
    o.append(shape([(cx - 520, cy + 200), (cx + 520, cy + 200), (cx + 600, cy + 330), (cx - 600, cy + 330)], STONE_HI,
                   seed=1890, w=5, shade=0.2, hi=0.1, smooth=False, tex="dots", tex_n=40))
    o.append(shape([(cx - 600, cy + 330), (cx + 600, cy + 330), (cx + 600, cy + 380), (cx - 600, cy + 380)], STONE_SH,
                   seed=1891, w=4, shade=0.1, hi=0, smooth=False))
    for k in range(13):
        x = cx - 560 + k * 94
        o.append(ink([(x, cy + 332), (x + 3, cy + 378)], w=2, seed=1892 + k, color="#4E4236"))
    o.append(shape([(cx - 330, cy), (cx + 330, cy), (cx + 320, cy + 260), (cx - 320, cy + 260)], STONE, seed=1900, w=5,
                   shade=0.2, hi=0.08, tex="dots", tex_n=30, smooth=False))
    for r in range(3):
        y = cy + 70 + r * 70
        o.append(ink([(cx - 322, y), (cx + 322, y + 2)], w=2.6, seed=1910 + r, color=STONE_SH))
        for k in range(6):
            x = cx - 300 + k * 110 + (55 if r % 2 else 0)
            o.append(ink([(x, y - 68), (x + 2, y)], w=2.4, seed=1920 + r * 10 + k, color=STONE_SH))
    # moss / water stain streaks down the wall
    for k, x in enumerate((cx - 220, cx - 40, cx + 150, cx + 260)):
        o.append(KS.op(ink([(x, cy + 10), (x + 4, cy + 90 + 40 * (k % 2))], w=10, seed=1940 + k, color="#5E6A46"),
                       "#5E6A46", 0.45))
    o.append(shape(ellipse_pts(cx, cy, 340, 70, n=24), STONE_HI, seed=1950, w=5, shade=0.12, hi=0.1))
    o.append(shape(ellipse_pts(cx, cy + 4, 280, 50, n=24), INK, seed=1951, w=3, shade=0, hi=0))
    for sx in (-1, 1):
        o.append(shape([(cx + sx * 300 - 16, cy + 10), (cx + sx * 300 + 16, cy + 10), (cx + sx * 296 + 12, cy - 520),
                        (cx + sx * 296 - 12, cy - 520)], DP.WOODD, seed=1960 + sx, w=4, shade=0.2, hi=0.12, tex="ticks",
                       tex_n=6, smooth=False))
    o.append(shape([(cx - 330, cy - 500), (cx + 330, cy - 510), (cx + 330, cy - 540), (cx - 330, cy - 532)], DP.WOODD,
                   seed=1965, w=4, shade=0.2, hi=0.15, smooth=False))
    o.append(shape(ellipse_pts(cx, cy - 480, 34, 34, n=14), DP.WOODD_HI, seed=1966, w=3.5, shade=0.2, hi=0.2))
    o.append(dot(cx, cy - 480, 7, INK))
    # marigold string and a red thread tied on the post (the village prays here)
    o.append(ink([(cx - 300, cy - 300), (cx - 300 + 6, cy - 280)], w=6, seed=1967, color=BRICK))
    for k in range(7):
        o.append(dot(cx - 300 + 14 * np.sin(k), cy - 470 + k * 26, 9, OCHRE if k % 2 else "#E08A2C"))
    # trough, stones, rope coil, a leather bucket
    o.append(shape([(cx + 380, cy + 200), (cx + 640, cy + 200), (cx + 620, cy + 260), (cx + 400, cy + 260)], STONE_SH,
                   seed=1970, w=4, shade=0.2, hi=0.1, smooth=False))
    o.append(shape(ellipse_pts(cx + 510, cy + 206, 120, 12, n=14), "#4D5C82", seed=1971, w=2, shade=0, hi=0.3))
    for k in range(3):
        o.append(shape(ellipse_pts(cx + 250, cy + 190 - k * 8, 70 - k * 8, 18 - k * 2, n=16), DP.SAND_HI, seed=1972 + k,
                       w=2.4, shade=0.15, hi=0.1, outline=True))
    o.append(shape([(cx - 470, cy + 200), (cx - 390, cy + 200), (cx - 380, cy + 120), (cx - 480, cy + 120)], "#6A4A2E",
                   seed=1974, w=3, shade=0.25, hi=0.15))
    o.append(g(DP.stones(1975, 6), cx - 450, cy + 420, 0, 1.4) + g(DP.scrub(1976), cx + 640, cy + 120, 0, 1.2))
    if pots:
        for k, (x, s) in enumerate(((cx - 170, 1.0), (cx - 60, 0.86))):
            o.append(g(KS.brass_pot(k), x, cy - 30, 0, s))
    return "".join(o)


def well(t, kind="dawn", pots=True, ripple=1.0, villagers=True):
    o = [_back(kind, 1100, (1400, 1000) if kind != "night" else (1400, 300), seeds=(23, 29)),
         smoke_plane(t, kind, ((-300, 1060, 0.7), (1500, 1080, 0.6)))]
    k = "dawn" if kind != "night" else "night"
    act = [_well_static(k)]
    if villagers and k == "dawn":
        for j, (vx, vy, vs) in enumerate(((1300, 1290, 0.55), (-80, 1300, 0.6), (900, 1330, 0.6))):
            act.append(g(DP.villager(400 + j, k, "pot" if j != 2 else None, t * 3 + j), vx - 10 * t * (1 if j else -1),
                         vy, 0, -vs, vs))
    act.append(well_struct(pots))
    cx, cy = 540, 1640
    act.append(g(ink([(0, 0), (0, 470)], w=2, seed=2020, color=tone(PAPER)[1]), cx, cy - 480, 2 * np.sin(t * 1.3)))
    for j in range(3):
        r = ((t * 60 * ripple + j * 70) % 210)
        a = max(0, 1 - r / 210)
        if r > 8:
            act.append(KS.op(ink([(cx - r, cy + 6), (cx, cy + 6 + r * 0.16), (cx + r, cy + 6)], w=2.4, seed=2030 + j,
                                 color=KS.NIGHT_HI), KS.NIGHT_HI, round(a, 2)))
    o.append(PL("".join(act), 1.0))
    o.append(PL(DP.fg_grass(k, 2600, 41, -400, 1500), 1.4, 7, 0))
    return "".join(o)


@lru_cache(None)
def _well_static(k):
    act = [DP.ground(k, 1130)]
    act.append(DP.village_row(k, 37, 1250, 0.7, -900, 2000, 1.0))
    act.append(g(KS.mud_house(520, 340, 3, True, False), -420, 1300, 0, 1.0))
    act.append(g(DP.haveli(420, 260, 31, k), 1420, 1280, 0, 0.95))
    act.append(g(DP.khejri(1.0, 33, k), 1120, 1330, 0, 0.9))
    act.append(g(DP.khejri(1.0, 34, k), -60, 1350, 0, -0.8, 0.8))
    act.append(g(DP.washing_line(-200, 160, -300, 39), 0, 1340, 0, 1.0))
    act.append(g(DP.goat(1980, PAPER), 1060, 1860, 0, -1.0, 1.0))
    rng = np.random.default_rng(11)
    for j in range(22):
        x, y = rng.uniform(-500, 1600), rng.uniform(1400, 2700)
        if 0 < x < 1150 and 1500 < y < 2100:
            continue
        sc = 0.5 + (y - 1100) / 1500
        act.append(g(DP.scrub(1700 + j, 1.0, k) if j % 2 else DP.stones(1800 + j, 5, k), x, y, 0, sc))
    return "".join(act)


# ------------------------------------------------------------------ Dadi's house, front (the lane opens on the left)
@lru_cache(None)
def _door_wall(door_open=0.0, lamp=True):
    o = [D.rect(-1400, 1500, 2480, 3200, KS.SAND_SH)]
    w = [KS.doorstep_static()]
    if door_open > 0:
        w.append(shape([(540, 1500), (540 + 210 * (1 - door_open), 1500), (540 + 210 * (1 - door_open), 650),
                        (540, 610)], INK, seed=2195, w=0, outline=False, shade=0, hi=0))
    w.append(ink([(170, 640), (230, 760), (290, 640)], w=2, seed=8101, color=DP.WOODD_DK))     # chilli garland
    for k in range(9):
        a = k / 8
        x, y = 260 + 120 * a, 640 + 120 * np.sin(np.pi * a)
        w.append(shape([(x - 6, y), (x + 6, y), (x, y + 34)], BRICK, seed=8110 + k, w=1.6, shade=0.2, hi=0.2))
    w.append(g(DP.pots(8120, 3), 1080, 1500, 0, 1.3) + g(DP.pots(8130, 2), 1090, 1420, 0, 1.0))
    w.append(D.rect(1300, 820, 1480, 1010, "#3A2A1E") + D.rect(1314, 834, 1466, 996, "#1C1410"))
    w.append(g(DP.goat(8160, DP.WOODD_HI), 1400, 1700, 0, -1.25, 1.25))
    o.append(f'<clipPath id="wallc"><rect x="230" y="-900" width="3000" height="4000"/></clipPath>'
             f'<g clip-path="url(#wallc)">{"".join(w)}</g>')
    o.append(shape([(190, -900), (250, -900), (250, 1520), (190, 1560)], DP.MUD_SH, seed=8170, w=5, shade=0, hi=0,
                   smooth=False))
    return "".join(o)


def doorstep(t, kind="dusk", lamp=True, door_open=0.0, lane_people=True):
    k = "dawn" if kind != "night" else "night"
    o = [PL(DP.sky(k, 1000, light=(-1200, 1060) if k == "dawn" else (-600, 200)), 0),
         PL(DP.far_hills(k, 1000), 0.12, 2.0, 0.35),
         PL(DP.ground(k, 1040), 0.3, 1.0, 0.1),
         PL(DP.village_row(k, 21, 1040, 0.34, -1400, 400, 1.4), 0.25, 2.0, 0.3),
         PL(DP.village_row(k, 23, 1160, 0.6, -1500, 300), 0.5, 1.4, 0.15)]
    if lane_people and k == "dawn":
        o.append(PL(g(DP.villager(41, k, "pot", 0.7 + t * 3), 60 - 14 * t, 1260, 0, 0.6) +
                    g(DP.villager(43, k, None, 2 + t * 3), 170 + 10 * t, 1300, 0, -0.62, 0.62), 0.5, 1.4, 0.15, anim=True))
    act = [_door_wall(round(door_open, 2), lamp), KS.diya(t, 898, 1056, 1.1, seed=3, lit=lamp)]
    o.append(PL("".join(act), 1.0))
    near = (g(DP.pots(8190, 3), 980, 2000, 0, 2.4) + g(DP.scrub(8191, 1.0), 60, 2010, 0, 3.0) +
            g(DP.charpai(8192), 120, 2050, 0, 2.6))
    o.append(PL(near, 1.3, 6, 0))
    if lamp:
        light(930, 1020, 420 * flick(t), 1.3)
    light(-600, 900, 1400, 0.3 if k == "dawn" else 0.12)
    return "".join(o)


# ------------------------------------------------------------------ inside Dadi's house (night)
@lru_cache(None)
def _room_static(drawings=0, tinbox=False, charpai="dadi", gramophone=False):
    o = []
    # back wall, mud plaster with lime handprints, a niche, shelves
    o.append(D.rect(-1400, -900, 2480, 1700, "#8C7458"))
    o.append(D.stipple([(-1400, -900), (2480, -900), (2480, 1700), (-1400, 1700)], 500, 9100, "#6E5A44", 2.6, 0.6))
    o.append(D.rect(-1400, 1580, 2480, 1700, "#A88E6A"))     # lime skirting band
    for k in range(int(3880 / 50)):
        x = -1400 + k * 50
        o.append(ink([(x, 1580), (x + 25, 1552), (x + 50, 1580)], w=3, seed=9110 + k, color=DP.LIME))
    # doorway on the left: night outside
    o.append(shape([(-760, 1700), (-360, 1700), (-360, 600), (-560, 520), (-760, 600)], "#0E1424", seed=9120, w=6,
                   shade=0, hi=0, smooth=False))
    # the lamp niche
    o.append(shape([(830, 1060), (990, 1060), (990, 920), (910, 870), (830, 920)], "#3A2A1E", seed=2180, w=4, shade=0,
                   hi=0, smooth=False))
    # shelf with pots and a brass plate
    o.append(shape([(1150, 900), (1700, 900), (1700, 930), (1150, 930)], DP.WOODD, seed=9130, w=4, shade=0.2, hi=0.2,
                   smooth=False))
    o.append(g(DP.pots(9131, 4), 1420, 900, 0, 1.2))
    o.append(shape(ellipse_pts(1260, 840, 50, 54, n=16), OCHRE, seed=9132, w=3, shade=0.25, hi=0.3))
    # hanging quilt roll and a rope
    o.append(shape([(-200, 500), (200, 500), (220, 640), (-220, 640)], BRICK, seed=9140, w=4, shade=0.25, hi=0.12,
                   tex="dots", tex_n=20))
    o.append(ink([(-300, 470), (300, 470)], w=4, seed=9141, color=DP.WOODD_DK))
    # Munna's charcoal drawings (one per show)
    for k in range(drawings):
        x, y = -200 + (k % 4) * 260, 820 + (k // 4) * 260
        o.append(g(wall_drawing(k), x, y, 0, 1.0))
    # floor
    o.append(D.rect(-1400, 1700, 2480, 3200, "#5A4636"))
    o.append(D.stipple([(-1400, 1700), (2480, 1700), (2480, 3200), (-1400, 3200)], 300, 9150, "#3E3024", 2.4, 0.6))
    # charpai (Dadi's bed) and the tin box under it
    if charpai:
        o.append(g(charpai_big(charpai), 1150, 2000, 0, 1.0))
    if tinbox:
        o.append(g(tin_box(), 1150, 2040, 0, 0.9))
    if gramophone:
        o.append(g(gramophone_svg(0.0), 300, 1900, 0, 1.0))
    return "".join(o)


def room(t, lamp=True, drawings=0, tinbox=False, charpai="dadi", gramophone=False, record_spin=None, lamp_xy=(898, 1056)):
    o = [PL(DP.sky("night", 1500, light=(-560, 700)), 0.2, 2, 0),
         PL(g(DP.village_row("night", 51, 1640, 0.4, -900, -200, 1.4), 0, 0, 0, 1.0), 0.35, 3, 0.2)]
    act = [_room_static(drawings, tinbox, charpai, gramophone)]
    if lamp:
        act.append(KS.diya(t, lamp_xy[0], lamp_xy[1], 1.1, seed=3))
    if record_spin is not None:
        act.append(g(record_disc(record_spin), 300, 1900 - 150, 0, 1.0))
    o.append(PL("".join(act), 1.0))
    if lamp:
        light(lamp_xy[0] + 32, lamp_xy[1] - 36, 560 * flick(t), 1.35)
    light(-560, 900, 600, 0.25)      # moonlight through the doorway
    return "".join(o)


@lru_cache(None)
def charpai_big(state="dadi"):
    o = [shape([(-330, -120), (330, -120), (346, -90), (-346, -90)], DP.WOODD, seed=9200, w=4, shade=0.2, hi=0.2,
               smooth=False)]
    for k in range(26):
        x = -320 + k * 25
        o.append(ink([(x, -116), (x + 12, -94)], w=2, seed=9210 + k, color=DP.SAND_HI))
    for x in (-326, 326):
        o.append(shape([(x - 12, -100), (x + 12, -100), (x + 10, 0), (x - 10, 0)], DP.WOODD, seed=9240 + x, w=3,
                       shade=0.2, hi=0.1, smooth=False))
    if state == "dadi":       # folded quilt and pillow
        o.append(shape([(-300, -120), (-120, -120), (-130, -160), (-290, -164)], PAPER, seed=9250, w=3.5, shade=0.25, hi=0.1))
        o.append(shape([(-80, -120), (300, -120), (290, -150), (-70, -152)], BRICK, seed=9251, w=3.5, shade=0.25, hi=0.1,
                       tex="dots", tex_n=12))
    return "".join(o)


@lru_cache(None)
def tin_box():
    return (shape([(-120, 0), (120, 0), (120, -90), (-120, -90)], "#6E7A84", seed=9300, w=4, shade=0.25, hi=0.2,
                  smooth=False) +
            shape([(-126, -90), (126, -90), (122, -112), (-122, -112)], "#8A96A0", seed=9301, w=3.5, shade=0.2, hi=0.2,
                  smooth=False) +
            shape(ellipse_pts(0, -60, 14, 10, n=8), OCHRE, seed=9302, w=2, shade=0.2, hi=0.3) +
            "".join(ink([(-100 + k * 40, -20), (-90 + k * 40, -70)], w=2, seed=9303 + k, color=BRICK) for k in range(5)))


def wall_drawing(k):
    """Munna's charcoal drawings on the mud wall (k = which show it records)"""
    ch = lambda pts, w=4, s=0: ink(pts, w=w, seed=9400 + k * 20 + s, color="#1E1612", taper=(0.2, 0.3), wobble=1.6)
    o = [ch([(-90, 0), (-90, -120), (90, -120), (90, 0)], 4, 0), ch([(-110, -120), (0, -170), (110, -120)], 4, 1)]
    if k == 0:      # the first: the booth with a puppet in a well
        o.append(ch([(-30, -40), (30, -40)], 3, 2) + ch([(0, -40), (0, -90)], 2, 3))
    elif k in (1, 2, 3):
        o.append(ch([(-20, -50), (0, -90), (20, -50)], 3, 4))
    if k >= 4:      # the giant in the sky holding strings, the puppeteer hanging too
        o.append(ch([(-60, -260), (0, -320), (60, -260)], 5, 5) + ch([(0, -320), (0, -380)], 5, 6))
        for j in range(5):
            o.append(ch([(-80 + j * 40, -250), (-80 + j * 40, -120)], 1.6, 7 + j))
        o.append(ch([(120, -60), (120, -200)], 1.6, 13) + ch([(108, -60), (132, -60), (120, -20)], 3, 14))
    return "".join(o)


@lru_cache(None)
def gramophone_svg(_=0.0):
    o = [shape([(-160, 0), (160, 0), (150, -150), (-150, -150)], "#5A3A20", seed=9500, w=4, shade=0.2, hi=0.12,
               tex="ticks", tex_n=8, smooth=False)]
    o.append(ink([(120, -160), (170, -320), (240, -420)], w=16, seed=9501, color=OCHRE))
    o.append(shape([(200, -420), (380, -640), (440, -520), (300, -380)], OCHRE, seed=9502, w=4, shade=0.25, hi=0.3))
    o.append(shape(ellipse_pts(410, -580, 50, 90, n=14, rot=0.6), "#7A5218", seed=9503, w=3, shade=0.2, hi=0.2))
    return "".join(o)


def record_disc(spin):
    o = [shape(ellipse_pts(0, 0, 130, 30, n=24), "#141010", seed=9510, w=3, shade=0, hi=0)]
    a = spin * 6.0
    o.append(ink([(np.cos(a) * 90, np.sin(a) * 20), (np.cos(a) * 110, np.sin(a) * 24)], w=2, seed=9511, color="#5A5050"))
    o.append(shape(ellipse_pts(0, 0, 40, 10, n=14), BRICK, seed=9512, w=2, shade=0, hi=0))
    o.append(ink([(120, -110), (60, -10)], w=5, seed=9513, color="#8A8A8A"))
    return "".join(o)


# ------------------------------------------------------------------ inside the booth / under the stage
def booth_inside(t, kinds=("king", "woman", "ganga", "man", "dancer"), new_index=2, new_swing=0.0, lamp=None):
    o = [PL(KS.booth_inside_static(), 0.85, 2.0, 0.0)]
    act = []
    n = len(kinds)
    for k, kind in enumerate(kinds):
        x = 540 + (k - (n - 1) / 2) * 300
        sw = KC.puppet_sway(t, k, 1.5) + (new_swing * 9 * np.sin(t * 2.2) if k == new_index else 0)
        act.append(KC.puppet(kind, x, 820, 0.9, sway=sw, arm_l=-6, arm_r=6, droop=0.15, seed=k, string_top=450))
    o.append(PL("".join(act), 1.0))
    o.append(PL("".join(ink([(x, -900), (x + 10, 3000)], w=3, seed=9600 + j, color="#3A2A20")
                        for j, x in enumerate((-200, 60, 1080, 1300))), 1.35, 5, 0))
    for k in range(6):   # dawn light through the plank gaps
        light(-900 + k * 510 + 170, 300, 520, 0.35)
    if lamp:
        light(lamp[0], lamp[1], 520 * flick(t), 1.3)
    return "".join(o)


def under_stage(t, lid=0.0, puppet_rise=0.0, kind="chhoti", lamp=None):
    o = [PL(KS.under_stage_static(round(lid, 2)), 1.0)]
    if puppet_rise > 0:
        o.append(PL(g(KC.puppet_head(kind, 6100), 540, 1700 - 120 * puppet_rise, 0, 1.15), 1.0))
    o.append(PL(ink([(-300, 3000), (-200, 1200)], w=90, seed=9700, color="#1A120E") +
                ink([(1450, 3000), (1350, 1300)], w=80, seed=9701, color="#1A120E"), 1.4, 8, 0))
    if lamp:
        light(lamp[0], lamp[1], 520 * flick(t), 1.3)
    light(540, 220, 500, 0.3)        # slits of footlight between the stage planks
    return "".join(o)
