"""THE THIRTEENTH DOOR - Door 10: "The Countdown".
Device: a REAL-TIME COUNTDOWN. The kitchen regulator clock and typed time cards (12:00, 1:00, 2:00, 2:47)
cut between the beats while the hammering comes down through the house toward June and Pip.
Hidden clue: the clock dial has a thirteenth numeral, a tiny red XIII squeezed between XII and I."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import local as L

at, end = epi.at, epi.end

import sets_shared as SS

# ------------------------------------------------------------------ anchors (final timeline)
A = dict(
    s02=at("is for"), s03=at("Night twelve."), s04=at("with every lamp"), s05=at("I knew"), s06=at("Count the doors."),
    s07=at("And if the"), s08=at("Midnight."), s09=at("The hammering began"), s10=at("Slow."), s11=at("One in the"),
    s12=at("It came down"), s13=at("Two in the"), s14=at("It was in"), s15=at("Every blow"), s16=at("I held Pip's"),
    s17=at("that he cried."), s18=at("And then,"), s19=at("the hammering stopped."), s20=at("Rule three."),
    s21=at("We crawled"), s22=at("In the dark,"), s23=at("I could hear my"), s24=at("Then I heard"),
    s25=at("Footsteps."), s26=at("Stopping right"), s27=at("I held my breath."), s28=at("And a hand"),
    scare=at("dragged him"), title=epi.T_TITLE)
A["s30"] = A["scare"] + 2.7


# ------------------------------------------------------------------ the kitchen (shared set when it lands)
def kitchen(t):
    return SS.kitchen(t, night=True)


def KD(t, pools, op=(0.5, 0.32)):
    """night darkness for the kitchen: the room's own lights plus this shot's lamps"""
    return P.darkness(SS.kitchen_lights(t, True) + list(pools), op=op)


def lamps(t, spots, jump=0.0):
    """oil lamps standing on the floor/table around the children: spots = [(x, base_y, scale)]"""
    o = []
    for k, (x, y, s) in enumerate(spots):
        o.append(g(L.oil_lamp(t, jump * (1 - 0.25 * (k % 3)), k), x, y, 0, s))
    return "".join(o)


def lamp_pools(t, spots, r=330, jump=0.0):
    return [candle_light(t, x, y - 170 * s, r * s * (1 + 0.25 * jump)) for x, y, s in spots]


SIT_J = {"leg_f": -84, "leg_b": -78, "arm_f": -30, "fore_f": -60, "arm_b": 20, "fore_b": -20}
SIT_P = {"leg_f": -84, "leg_b": -78, "arm_f": -20, "fore_f": -40, "arm_b": 10}


def kids_back_to_back(t, x, floor, s, ej="scared", ep="scared", look=0.0, hug=0.0, seed=0):
    """June facing left, Pip facing right, sitting back to back on the floor; look = heads tilted up"""
    pj = dict(SIT_J, head=-14 * look)
    pp = dict(SIT_P, head=-16 * look, arm_f=-20 - 50 * hug, fore_f=-40 - 40 * hug)
    hip_j = floor - 40 * s
    hip_p = floor - 34 * s
    o = person("june", pj, ej, x - 90 * s, hip_j, s, flip=True, t=t, seed=seed)
    o += person("pip", pp, ep, x + 100 * s, hip_p, s * 0.92, t=t, seed=seed + 1,
                extra=g(K.teddy(), 70, -40, -10, 0.9))
    return o


# ============================================================ S01  recap: the saw in the cellar
@shot(0.0, A["s02"], fx="replay")
def s01_recap_saw(t):
    o = [BG(L.cellar_recap_static())]
    o.append(L.saw_in_dark(t, 330, 760, 0.9))
    o.append(person("june", {"arm_f": -60, "fore_f": -70, "arm_b": -20, "head": -10 + 4 * min(1, t)}, "scared",
                    820, 1500, 0.95, flip=True, t=t))
    o.append(g(L.oil_lamp(t, 0, 2), 640, 1290, 0, 1.0))
    o.append(previously(t))
    o.append(FX(P.darkness([candle_light(t, 640, 1120, 560), (330, 760, 300)], op=(0.52, 0.34))))
    return "".join(o), cam(t, A["s02"], 0.92, 1.02, (560, 1050), (520, 1000))


# ============================================================ S02  the countdown begins: the clock, 11:58
@shot(A["s02"], A["s03"])
def s02_clock_night(t):
    mm = 58 + min(1.0, t / 2.6)
    o = [BG(L.kitchen_wall())]
    o.append(g(L.regulator(t, 11, mm), 540, 960, 0, 1.0))
    o.append(g(L.time_card(t - 0.5, "NIGHT 12", "THE COUNTDOWN") if t > 0.5 else "", 540, 330, 0, 0.9))
    o.append(g(L.oil_lamp(t, 0, 3), 120, 1640, 0, 0.9))
    o.append(FX(P.darkness([(540, 900, 520), candle_light(t, 120, 1480, 330)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 2.6, 1.0, 1.1, (540, 980), (540, 900))


# ============================================================ S03  night twelve: back to back on the kitchen floor
SP3 = [(130, 1640, 1.0), (930, 1660, 1.0), (300, 1220, 0.7), (780, 1210, 0.7)]


@shot(A["s03"], A["s04"])
def s03_kitchen_wide(t):
    o = [BG(kitchen(t))]
    o.append(lamps(t, SP3[2:]))
    o.append(kids_back_to_back(t, 540, 1700, 0.8))
    o.append(lamps(t, SP3[:2]))
    o.append(FX(KD(t, lamp_pools(t, SP3) + [(540, 1450, 360)], op=(0.5, 0.32))))
    dur = A["s04"] - A["s03"]
    return "".join(o), cam(t, dur, 0.78, 0.9, (540, 1200), (540, 1300))


# ============================================================ S04  every lamp in the house burning
@shot(A["s04"], A["s05"])
def s04_lamps(t):
    o = [BG(kitchen(t))]
    row = [(-40, 1500, 0.9), (200, 1480, 1.1), (470, 1520, 1.3), (760, 1490, 1.05), (1020, 1510, 0.9)]
    o.append(D.rect(-900, 1480, 1980, 1560, D.WOOD2))           # the table edge
    o.append(D.thin([(-900, 1480), (1980, 1480)], 4, D.GRAIN, 13100))
    o.append(lamps(t, row))
    o.append(FX(KD(t, lamp_pools(t, row, 300), op=(0.5, 0.32)) + P.glow(470, 1200, 420, "#EDB65C", 0.12)))
    dur = A["s05"] - A["s04"]
    return "".join(o), cam(t, dur, 1.0, 1.12, (480, 1200), (520, 1150))


# ============================================================ S05  I knew the rules by heart
@shot(A["s05"], A["s06"])
def s05_june_rules(t):
    o = [BG(kitchen(t))]
    pose = {"arm_f": -70, "fore_f": -80, "arm_b": 10, "head": -4 + 3 * np.sin(t * 3)}
    o.append(person("june", dict(SIT_J, **pose), "brave", 500, 1830, 1.5, t=t))
    o.append(g(L.rules_sheet(), 760, 1500, -20, 0.38))
    o.append(g(L.oil_lamp(t, 0, 2), 900, 1980, 0, 1.3))
    o.append(FX(KD(t, [candle_light(t, 900, 1760, 480)], op=(0.5, 0.32))))
    dur = A["s06"] - A["s05"]
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 1260), (560, 1200))


# ============================================================ S06/S07  the rules
@shot(A["s06"], A["s07"])
def s06_rules(t):
    mark = 0 if t < at("Never open") - A["s06"] else 1
    t0 = 0 if mark == 0 else at("Never open") - A["s06"]
    o = [BG(D.rect(-900, -900, 1980, 3000, D.WOOD) + D.floor(-300, 2400, 540, seed=9))]
    o.append(g(L.rules(t - t0, mark), 540, 860, -3, 0.92))
    o.append(g(L.oil_lamp(t, 0, 1), 940, 1820, 0, 1.0))
    o.append(FX(P.darkness([(620, 900, 640), candle_light(t, 940, 1650, 300)], op=(0.45, 0.3))))
    dur = A["s07"] - A["s06"]
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 820), (540, 900))


@shot(A["s07"], A["s08"])
def s07_rule_three(t):
    o = [BG(D.rect(-900, -900, 1980, 3000, D.WOOD) + D.floor(-300, 2400, 540, seed=9))]
    o.append(g(L.rules(t, 2), 540, 860, -3, 0.92))
    o.append(g(L.oil_lamp(t, 0, 1), 940, 1820, 0, 1.0))
    # the lamp gutters as she reads HIDE
    gut = 1 - 0.25 * max(0, min(1, (t - 2.6) / 0.4))
    o.append(FX(P.darkness([(560, 880, 600 * gut), candle_light(t, 940, 1650, 300)], op=(0.48, 0.32))))
    dur = A["s08"] - A["s07"]
    return "".join(o), cam(t, dur, 1.1, 1.7, (540, 900), (480, 660))


# ============================================================ the countdown cards
def card_shot(t, dur, hh, mm, big, small, red=False, stopped=False, blows=(), mm_to=None, frame="mid", still_t=None):
    """THE DEVICE. frame: 'wide' (the whole kitchen wall, the kids tiny under the clock), 'low' (low angle on
    the pendulum), 'hands' (extreme close-up of the dial), 'push' (slow push on the face as it goes still).
    The typed time card is pinned to the screen top like a title card."""
    m = mm if mm_to is None else lerp(mm, mm_to, ease(min(1, t / max(dur * 0.8, 0.1))))
    shake = sum(np.exp(-max(0, t - b) * 14) * (t > b) for b in blows)
    o = [BG(L.kitchen_wall() + D.floor(1980, 3000, 540, seed=23))]
    o.append(g(L.regulator(t, hh, m, stopped, shake), 540 + shake * 5 * np.sin(t * 61), 960, shake * 1.5, 1.0))
    for k, b in enumerate(blows):
        o.append(P.dust_fall(t, b, 300 + k * 240, 160, 9, 13200 + k))
    pools = [(540, 900, 520), candle_light(t, 120, 1480, 330)]
    if frame == "wide":
        sp = [(60, 2080, 1.0), (1020, 2080, 1.0)]
        o.append(kids_back_to_back(t, 540, 2120, 0.8, look=0.6))
        o.append(lamps(t, sp, shake))
        pools = [(540, 900, 520)] + lamp_pools(t, sp, 380, shake)
        z, cx, cy = cam(t, dur, 0.6, 0.66, (540, 1420), (540, 1400))
    else:
        o.append(g(L.oil_lamp(t, shake * 0.6, 3), 120, 1640, 0, 0.9))
        if frame == "low":
            z, cx, cy = cam(t, dur, 1.5, 1.62, (540, 1420), (540, 1380))
            pools = [(540, 1300, 420)] + pools
        elif frame == "hands":
            z, cx, cy = cam(t, dur, 2.6, 2.9, (540, 1000), (550, 975))
        else:
            z, cx, cy = cam(t, dur, 1.05, 1.9, (540, 1000), (540, 960), drift=0.2)
    z *= 1 + 0.012 * shake
    # the card, pinned to the screen (world position derived from the camera)
    o.append(g(L.time_card(t, big, small, red), cx, cy + (330 - 960) / z, 0, 0.9 / z))
    o.append(FX(P.darkness(pools, op=(0.5, 0.32))))
    return "".join(o), (z, cx, cy)


@shot(A["s08"], A["s09"])
def s08_card_midnight(t):
    return card_shot(t, A["s09"] - A["s08"], 12, 0, "12:00", "MIDNIGHT", blows=(0.9,), frame="wide")


# ============================================================ S09  the hammering began upstairs
@shot(A["s09"], A["s10"])
def s09_ceiling(t):
    dur = A["s10"] - A["s09"]
    blows = [0.3, 1.3]
    o = [BG(kitchen(t))]
    # the ceiling over the kitchen: beams, a hanging lamp swinging on its chain
    o.append(L.ceiling_plaster())
    for k in range(6):
        x = -300 + k * 300
        o.append(shape([(x, -400), (x + 70, -400), (x + 70, 240), (x, 240)], D.WOOD, seed=13300 + k, w=4, shade=0.2,
                       hi=0.1, smooth=False))
    for k, (b, (bx, by)) in enumerate(zip(blows, ((420, 60), (760, -40)))):   # the plaster bulges and cracks
        if t > b:
            o.append(g(P.bulge(90, True, 13340 + k), bx, by, 0, 0.6 + 0.4 * pop(t, b, 14, 24)))
    shake = sum(np.exp(-max(0, t - b) * 9) * (t > b) for b in blows)
    sw = 10 * np.sin(t * 2.4) * (0.3 + shake)
    o.append(g(D.thin([(0, 0), (0, 420)], 4, OCHRE, 13310) + g(L.oil_lamp(t, shake * 0.5, 4), 0, 720, 0, 1.2),
               540, 0, sw))
    for k, b in enumerate(blows):
        bx, by = ((420, 60), (760, -40))[k]
        o.append(P.dust_fall(t, b, bx, by + 60, 16, 13320 + k))
        o.append(P.dust_fall(t, b + 0.05, bx + 80, by + 80, 10, 13330 + k))
    o.append(FX(KD(t, [candle_light(t, 540 + sw * 12, 600, 560)], op=(0.48, 0.3))))
    z, cx, cy = cam(t, dur, 1.0, 1.08, (540, 560), (540, 600))
    return "".join(o), (z * (1 + 0.012 * shake), cx, cy)


# ============================================================ S10  slow. patient. (the kids look up)
@shot(A["s10"], A["s11"])
def s10_look_up(t):
    dur = A["s11"] - A["s10"]
    blows = [0.5, 1.7]
    shake = sum(np.exp(-max(0, t - b) * 9) * (t > b) for b in blows)
    o = [BG(kitchen(t))]
    sp = [(120, 1900, 1.2), (980, 1910, 1.2)]
    o.append(kids_back_to_back(t, 560, 1950, 1.25, "scared", "scared", look=1.0))
    o.append(lamps(t, sp, shake))
    for k, b in enumerate(blows):
        o.append(P.dust_fall(t, b, 400 + k * 300, 900, 10, 13400 + k))
    o.append(FX(KD(t, lamp_pools(t, sp, 380, shake) + [(560, 1300, 420)], op=(0.5, 0.32))))
    z, cx, cy = cam(t, dur, 1.0, 1.1, (560, 1450), (560, 1420))
    return "".join(o), (z * (1 + 0.01 * shake), cx, cy)


@shot(A["s11"], A["s12"])
def s11_card_one(t):
    return card_shot(t, A["s12"] - A["s11"], 1, 0, "1:00", "ONE IN THE MORNING", blows=(0.2, 0.9), mm_to=0, frame="low")


# ============================================================ S12  it came down the stairs
@shot(A["s12"], A["s13"])
def s12_stairs(t):
    dur = A["s13"] - A["s12"]
    blows = [(0.15, 9), (0.75, 8), (1.35, 7), (1.9, 6)]
    o = [BG(L.stairs(t, blows))]
    hit = sum(np.exp(-max(0, t - b) * 10) * (t > b) for b, _ in blows)
    o.append(FX(P.darkness([(900, 1900, 520), (220, 330, 120)], op=(0.55, 0.34))))
    z, cx, cy = cam(t, dur, 1.0, 1.18, (560, 1100), (420, 900))
    return "".join(o), (z * (1 + 0.01 * hit), cx, cy)


@shot(A["s13"], A["s14"])
def s13_card_two(t):
    return card_shot(t, A["s14"] - A["s13"], 2, 0, "2:00", "TWO IN THE MORNING", blows=(0.1, 0.55, 1.0), frame="hands")


# ============================================================ S14  right outside the kitchen
@shot(A["s14"], A["s15"])
def s14_doorway(t):
    """the kitchen doorway: the dark hall beyond, the frame jumping with every blow"""
    dur = A["s15"] - A["s14"]
    blows = [0.4, 1.3, 2.2]
    shake = sum(np.exp(-max(0, t - b) * 10) * (t > b) for b in blows)
    o = [BG(kitchen(t))]
    # the doorway into the hall: a black rectangle with a moulded frame
    HX = 1180     # the doorway to the hall, at the right end of the kitchen
    o.append(shape([(330 + HX, 1460), (330 + HX, 560), (750 + HX, 560), (750 + HX, 1460)], "#0E0B08", seed=13500, w=5,
                   shade=0, hi=0, smooth=False))
    o.append(D.poly([(330 + HX, 1460), (750 + HX, 1460), (980 + HX, 1700), (100 + HX, 1700)], "#14100C", 0.6))
    for k, pts in enumerate(([(290 + HX, 1460), (290 + HX, 520), (330 + HX, 520), (330 + HX, 1460)],
                             [(750 + HX, 1460), (750 + HX, 520), (790 + HX, 520), (790 + HX, 1460)],
                             [(270 + HX, 560), (810 + HX, 560), (810 + HX, 510), (270 + HX, 510)])):
        o.append(g(shape(pts, "#5A4230", seed=13510 + k, w=4.5, shade=0.22, hi=0.12, hi_col="#7A5A40", smooth=False),
                   shake * 6 * np.sin(t * 50 + k), 0))
    for k, b in enumerate(blows):
        o.append(P.dust_fall(t, b, 540 + HX, 540, 12, 13520 + k))
    sp = [(120 + HX, 1760, 1.0), (960 + HX, 1760, 1.0)]
    o.append(lamps(t, sp, shake))
    o.append(FX(KD(t, lamp_pools(t, sp, 360, shake), op=(0.52, 0.34))))
    z, cx, cy = cam(t, dur, 0.95, 1.15, (540 + HX, 1150), (540 + HX, 1020))
    return "".join(o), (z * (1 + 0.015 * shake), cx, cy)


# ============================================================ S15  every blow made the lamps jump
@shot(A["s15"], A["s16"])
def s15_lamps_jump(t):
    dur = A["s16"] - A["s15"]
    blows = [0.25, 1.0, 1.75]
    shake = sum(np.exp(-max(0, t - b) * 12) * (t > b) for b in blows)
    jump = sum(np.exp(-max(0, t - b) * 7) * np.abs(np.sin(min(np.pi, (t - b) * 9))) * (t > b) for b in blows)
    o = [BG(kitchen(t))]
    o.append(D.rect(-900, 1480, 1980, 2400, D.WOOD2))
    o.append(D.thin([(-900, 1480), (1980, 1480)], 4, D.GRAIN, 13600))
    row = [(160, 1500, 1.25), (540, 1520, 1.6), (900, 1500, 1.25)]
    o.append(lamps(t, row, min(1.0, jump)))
    o.append(FX(KD(t, lamp_pools(t, row, 320, min(1, jump)), op=(0.5, 0.32))))
    z, cx, cy = cam(t, dur, 1.0, 1.08, (540, 1180), (540, 1140))
    return "".join(o), (z * (1 + 0.02 * shake), cx, cy)


# ============================================================ S16  I held Pip's hand so tightly
@shot(A["s16"], A["s17"])
def s16_hands(t):
    dur = A["s17"] - A["s16"]
    sq = 1 if t > 0.5 else 0
    o = [BG(D.rect(-900, -900, 1980, 3000, D.WOOD2) + D.floor(600, 2600, 540, seed=13))]
    shiver = 3 * np.sin(t * 40) * sq
    o.append(g(L.clasped_hands(sq), 540 + shiver, 900, -8, 1.3 + 0.04 * sq))
    o.append(FX(P.darkness([(480, 820, 620)], op=(0.45, 0.3)) + P.glow(300, 700, 300, "#EDB65C", 0.12)))
    return "".join(o), cam(t, dur, 1.0, 1.15, (540, 960), (520, 900))


# ============================================================ S17  ...that he cried
@shot(A["s17"], A["s18"])
def s17_pip_cries(t):
    dur = A["s18"] - A["s17"]
    o = [BG(kitchen(t))]
    pose = {"arm_f": -40, "fore_f": -100, "arm_b": -30, "fore_b": -60, "head": 6 + 3 * np.sin(t * 9)}
    H = 150
    o.append(person("pip", pose, "scared", 560, 1700, 2.0, t=t,
                    extra=g(K.teddy(), 50, -70, -10, 1.0) + g(L.tears(t), 0, -H * 0.98)))
    o.append(FX(KD(t, [(700, 1100, 520)], op=(0.48, 0.32)) + P.glow(820, 1000, 300, "#EDB65C", 0.14)))
    return "".join(o), cam(t, dur, 1.0, 1.06, (560, 1080), (560, 1050))


# ============================================================ S18  two forty-seven
@shot(A["s18"], A["s19"])
def s18_card_247(t):
    dur = A["s19"] - A["s18"]
    stop_t = dur - 0.15
    blows = (0.2, 0.75, 1.3, 1.85)
    o, (z, cx, cy) = card_shot(t, dur, 2, 44, "2:47", "THE HAMMERING STOPS", red=True, stopped=t > stop_t,
                               blows=blows, mm_to=47, frame="push")
    return o, (z, cx, cy)


# ============================================================ S19  silence
@shot(A["s19"], A["s20"])
def s19_silence(t):
    dur = A["s20"] - A["s19"]
    o = [BG(kitchen(t))]
    o.append(lamps(t, SP3[2:]))
    o.append(kids_back_to_back(t, 540, 1700, 0.8, "shock", "shock", look=0.3))
    o.append(lamps(t, SP3[:2]))
    o.append(FX(KD(t, lamp_pools(t, SP3) + [(540, 1450, 360)], op=(0.52, 0.34))))
    return "".join(o), cam(t, dur, 0.9, 1.05, (540, 1300), (540, 1340), drift=0.4)


# ============================================================ S20  rule three. hide.
@shot(A["s20"], A["s21"])
def s20_hide(t):
    dur = A["s21"] - A["s20"]
    o = [BG(kitchen(t))]
    k = at("Hide.", 2) - A["s20"]
    up = ease(min(1, max(0, (t - k + 0.3) / 0.5)))
    sx, sy = antic(t, k)
    pj = {"arm_f": -60 - 30 * up, "fore_f": -40, "arm_b": 20, "leg_f": -84 * (1 - up) + 10 * up,
          "leg_b": -78 * (1 - up) - 10 * up, "head": -6}
    hip = 1720 - 120 * up
    o.append(person("june", pj, "brave" if up > 0.5 else "scared", 500, hip, 1.1, t=t, sq=(sx, sy)))
    o.append(person("pip", dict(SIT_P, head=-10), "scared", 760, 1730, 1.0, t=t, extra=g(K.teddy(), 70, -40, -10, 0.9)))
    sp = [(120, 1900, 1.1)]
    o.append(lamps(t, sp))
    o.append(FX(KD(t, lamp_pools(t, sp, 400) + [(620, 1300, 440)], op=(0.5, 0.32))))
    return "".join(o), cam(t, dur, 1.0, 1.08, (600, 1260), (600, 1220))


# ============================================================ S21  into the pantry, pull the door shut
@shot(A["s21"], A["s22"])
def s21_pantry(t):
    dur = A["s22"] - A["s21"]
    o = [BG(kitchen(t))]
    close = ease(min(1, max(0, (t - (dur - 1.1)) / 0.8)))
    crawl = min(1, t / (dur - 1.2))
    o.append(shape([(-770, 1450), (-770, 690), (-470, 690), (-470, 1450)], "#0E0B08", seed=13700, w=4, shade=0, hi=0,
                   smooth=False))
    crawl_pose = {"leg_f": -60, "leg_b": 30, "arm_f": -80, "arm_b": -60, "head": 30}
    if crawl < 0.98:
        o.append(person("pip", crawl_pose, "scared", lerp(-160, -600, crawl), 1560, 0.6, t=t, rot=-70, flip=True))
        o.append(person("june", crawl_pose, "scared", lerp(80, -520, crawl), 1600, 0.68, t=t, rot=-70, flip=True))
    if close > 0:
        o.append(g(SS.plank_door(300, 760, ajar=1.0 - close, seed=9500), -620, 1450))
    o.append(g(L.oil_lamp(t, 0, 0), 120, 1700, 0, 1.0))
    o.append(FX(KD(t, [candle_light(t, 120, 1530, 460), (-560, 1250, 300)], op=(0.52, 0.34))))
    return "".join(o), cam(t, dur, 1.0, 1.1, (-260, 1180), (-480, 1150))


# ============================================================ inside the pantry (sets_shared.pantry)
# the crack of light under the door runs x 540..790 at y 1447; the kids crouch either side, near the viewer.
CRX, CRY = 665, 1447


def pantry_dark(t, lit=1.0):
    o = SS.pantry(t, strip=0.35)
    if lit < 1:
        o += D.poly([(530, 1440), (800, 1440), (900, 1700), (470, 1700)], "#0E0B08", (1 - lit) * 0.95)
    return o


def strip_pools(t, lit=1.0, extra=()):
    f = 1 + 0.03 * np.sin(t * 17)
    return [(CRX, 1420, 260 * f * lit + 1)] + list(extra)


def feet(t, x, op=1.0):
    """two dark shapes standing in the crack of light (heels toward us)"""
    o = []
    for dx in (-30, 30):
        o.append(D.poly([(x + dx - 22, 1441), (x + dx + 22, 1441), (x + dx + 22, 1453), (x + dx - 22, 1453)], "#0E0B08", op))
        o.append(D.poly([(x + dx - 22, 1453), (x + dx + 22, 1453), (x + dx + 40, 1700), (x + dx - 40, 1700)], "#0E0B08",
                        0.45 * op))
    return "".join(o)


def crouch(who, x, hip, s, expr, t, flip=False, pose=None, extra="", seed=0, sq=(1, 1)):
    p = {"arm_f": -120, "fore_f": -90, "arm_b": -100, "fore_b": -80, "head": 4}
    p.update(pose or {})
    return person(who, p, expr, x, hip, s, flip=flip, t=t, seed=seed, extra=extra, sq=sq)


def two_kids(t, ej, ep, br=0.0):
    o = crouch("june", 300, 1840, 1.05, ej, t, flip=True, pose={"head": -6})
    o += crouch("pip", 1010, 1850, 1.1, ep, t, sq=(1 + br, 1 - br), extra=g(K.teddy(), 50, -90, -10, 1.0))
    return o


WIDE_POOLS = [(300, 1450, 220), (1010, 1460, 230)]


@shot(A["s22"], A["s23"])
def s22_dark(t):
    dur = A["s23"] - A["s22"]
    o = [BG(pantry_dark(t))]
    o.append(two_kids(t, "scared", "scared", 0.025 * np.sin(t * 7)))
    o.append(FX(P.darkness(strip_pools(t, extra=WIDE_POOLS), op=(0.6, 0.4)) + P.glow(CRX, 1460, 150, "#EDB65C", 0.1)))
    return "".join(o), cam(t, dur, 1.15, 1.22, (640, 1400), (680, 1380))


@shot(A["s23"], A["s24"])
def s23_heart(t):
    dur = A["s24"] - A["s23"]
    o = [BG(pantry_dark(t))]
    beat = max(0, np.sin(t * 2 * np.pi * 1.6)) ** 6
    o.append(crouch("june", 520, 2000, 2.0, "scared", t, pose={"arm_f": -30, "fore_f": -120, "head": 4}))
    o.append(FX(P.darkness(strip_pools(t, extra=[(540, 1380, 380 * (1 + 0.06 * beat))]), op=(0.6, 0.4))))
    z, cx, cy = cam(t, dur, 1.05, 1.12, (560, 1500), (560, 1480))
    return "".join(o), (z * (1 + 0.02 * beat), cx, cy)


@shot(A["s24"], A["s25"])
def s24_strip(t):
    dur = A["s25"] - A["s24"]
    o = [BG(pantry_dark(t))]
    o.append(D.dust_motes(t, 540, 1300, 790, 1450, 18, 13950, col="#FFF3CF"))
    o.append(FX(P.darkness(strip_pools(t), op=(0.6, 0.42)) + P.glow(CRX, 1460, 150, "#EDB65C", 0.1)))
    return "".join(o), cam(t, dur, 1.8, 2.1, (665, 1320), (665, 1360))


@shot(A["s25"], A["s26"])
def s25_footsteps(t):
    dur = A["s26"] - A["s25"]
    o = [BG(pantry_dark(t))]
    step = min(3, int(t / 0.85))
    o.append(feet(t, 470 + step * 65))
    o.append(D.dust_motes(t, 540, 1300, 790, 1450, 14, 13951, col="#FFF3CF"))
    o.append(FX(P.darkness(strip_pools(t), op=(0.6, 0.42)) + P.glow(CRX, 1460, 150, "#EDB65C", 0.1)))
    z, cx, cy = cam(t, dur, 2.1, 2.3, (665, 1380), (665, 1390))
    bump = sum(np.exp(-max(0, t - k * 0.85) * 12) * (t > k * 0.85) for k in range(4))
    return "".join(o), (z * (1 + 0.012 * bump), cx, cy)


@shot(A["s26"], A["s27"])
def s26_stop(t):
    dur = A["s27"] - A["s26"]
    o = [BG(pantry_dark(t))]
    o.append(feet(t, CRX))
    o.append(two_kids(t, "shock", "shock"))
    o.append(FX(P.darkness(strip_pools(t, extra=WIDE_POOLS), op=(0.62, 0.42))))
    return "".join(o), cam(t, dur, 1.12, 1.22, (660, 1400), (665, 1420))


@shot(A["s27"], A["s28"])
def s27_breath(t):
    dur = A["s28"] - A["s27"]
    o = [BG(pantry_dark(t))]
    o.append(feet(t, CRX))
    o.append(crouch("june", 520, 2020, 2.1, "shock", t, pose={"arm_f": -150, "fore_f": -110, "head": 2}))
    o.append(FX(P.darkness(strip_pools(t, extra=[(540, 1380, 360)]), op=(0.62, 0.42))))
    return "".join(o), cam(t, dur, 1.05, 1.15, (560, 1520), (560, 1500), drift=0.3)


def pip_leg(x0=1060, y0=1800, x1=760, y1=1560, seed=13800):
    """Pip's striped pyjama leg stretched toward the door, a bare foot in the light"""
    o = C.tube((x0, y0), (x1, y1), 54, 44, OCHRE, seed, wline=3.5)
    for k in range(5):
        u = 0.15 + k * 0.17
        x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
        o += ink([(x - 14, y - 22), (x + 14, y + 22)], w=4, seed=seed + 1 + k, color="#946222")
    foot = shape(ellipse_pts(x1 - 26, y1 - 6, 32, 18, n=12, rot=0.6), SKIN, seed=seed + 9, w=3, shade=0.2, hi=0.1)
    return o + foot


def hand_from_gap(curl, x, reach, cid="gapclip"):
    """the long hand slides out from UNDER the door (clipped to below the crack), toward the camera"""
    hand = g(L.long_hand(curl), x, 1400 + 170 * reach, 70, 0.42)
    return (f'<clipPath id="{cid}"><rect x="-2000" y="1451" width="5000" height="3000"/></clipPath>'
            f'<g clip-path="url(#{cid})">{hand}</g>')


@shot(A["s28"], A["scare"])
def s28_hand(t):
    dur = A["scare"] - A["s28"]
    o = [BG(pantry_dark(t))]
    reach = ease(min(1, t / (dur * 0.75)))
    curl = ease(min(1, max(0, (t - dur * 0.78) / 0.3)))
    o.append(pip_leg())
    o.append(hand_from_gap(curl, 690, reach))
    o.append(FX(P.darkness(strip_pools(t, extra=[(760, 1600, 200)]), op=(0.6, 0.42))))
    return "".join(o), cam(t, dur, 1.7, 2.1, (720, 1520), (730, 1560))


@shot(A["scare"], A["s30"], trans="zoom")
def s29_dragged(t):
    dur = A["s30"] - A["scare"]
    pull = ease(min(1, t / (dur * 0.95)))
    lit = 1 - 0.85 * min(1, t / 1.6)
    o = [BG(pantry_dark(t, lit))]
    # Pip slides away toward the door on his back, shrinking into the dark; the hand never lets go
    px, py, ps = lerp(900, 700, pull), lerp(1600, 1440, pull), lerp(1.3, 0.45, pull)
    o.append(person("pip", {"arm_f": -170, "fore_f": -20, "arm_b": -160, "fore_b": -10, "head": 10}, "shock",
                    px, py, ps, t=t, rot=-60))
    o.append(FX(P.darkness([(CRX, 1420, 260 * lit + 40), (px, py - 150 * ps, 220 * ps + 40)], op=(0.64, 0.46))))
    return "".join(o), cam(t, dur, 1.6, 1.35, (820, 1330), (720, 1330))


@shot(A["s30"], A["title"])
def s30_hold(t):
    dur = A["title"] - A["s30"]
    o = [BG(pantry_dark(t, 0.2))]
    o.append(D.thin([(760, 1640), (700, 1540), (670, 1452)], 10, "#14100C", 13900, op=0.7))       # drag marks
    o.append(D.thin([(820, 1650), (740, 1540), (700, 1452)], 7, "#14100C", 13901, op=0.6))
    o.append(g(K.teddy(), 790, 1620, -60, 0.95))
    o.append(crouch("june", 300, 1840, 1.05, "shock", t, flip=True, pose={"arm_f": -70, "fore_f": -10, "head": 8}))
    o.append(FX(P.darkness([(790, 1590, 230), (300, 1430, 260), (CRX, 1440, 120)], op=(0.6, 0.4)) +
                P.glow(790, 1600, 170, "#EDB65C", 0.16)))
    return "".join(o), cam(t, dur, 1.15, 1.25, (600, 1420), (620, 1440), drift=0.4)


# ============================================================ END CARD
@shot(A["title"], epi.DUR)
def end_card10(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, epi.DUR - A["title"], 1.0, 1.04, (540, 1000), (540, 980))
