"""KATHPUTLI - Show 6 ("The Report"). Device: the Thanedar's police report.
Opens on Dadi's puppet (Show 5), ends on the line under the report: "She is the thirteenth." """
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end
FIVE = ("ganga", "potter", "headwife", "vikram", "man")


def thanedar_walk(t, x, feet, s, flip=False, expr="smug", extra=None):
    """the Thanedar with his swagger stick under the arm"""
    pose = dict(walk(t * 5, 14, {"arm_f": -40, "fore_f": -70, "head": -4}))
    pose.update(extra or {})
    svg, hip = stand("thanedar", pose, expr, x, feet, s, flip=flip, t=t)
    d = -1 if flip else 1
    stick = ink([(x + d * 30 * s, hip - 200 * s), (x + d * 150 * s, hip - 300 * s)], w=10 * s, seed=6600, color="#3A2416")
    return svg + stick


# ============================================================ 01 previously: tonight's puppet was Dadi
@shot(0.0, A("Five people"), fx="replay", look="night")
def s01_recap(t):
    dur = A("Five people")
    pup = lambda tt: show_puppet(tt, "dadi", x=40, s=0.44)
    return BG(K.stage_front(t, 1.0, "well", True, pup)) + FX(previously(t)), cam(t, dur, 1.6, 1.8, (600, 820), (620, 780))


# ============================================================ 02 five people gone
@shot(A("Five people"), A("The Thanedar"), look="lamp")
def s02_five(t):
    dur = A("The Thanedar") - A("Five people")
    return BG(K.booth_inside(t, kinds=FIVE, new_index=4, new_swing=0.6, lamp=(540, 1500))), \
        cam(t, dur, 0.85, 0.95, (300, 1180), (700, 1160))


# ============================================================ 03 the Thanedar rode in from the district
@shot(A("The Thanedar"), A("He arrested"), look="day")
def s03_arrive(t):
    dur = A("He arrested") - A("The Thanedar")
    o = [BG(K.clearing(t, "dawn", "closed"))]
    p = t / dur
    o.append(thanedar_walk(t, lerp(-200, 380, p), 2300, 1.1))
    return "".join(o), cam(t, dur, 0.66, 0.74, (360, 1700), (540, 1700))


# ============================================================ 04 he arrested the puppeteer
@shot(A("He arrested"), A("locked him"), look="day")
def s04_arrest(t):
    dur = A("locked him") - A("He arrested")
    o = [BG(K.clearing(t, "dawn", "closed", villagers=False))]
    su, _ = stand("sutradhar", {"head": 6}, "glare", 760, 2180, 1.0, t=t)
    hip = 2180 - (150 + 32) * 1.05
    pose = hold("thanedar", 420, hip, 1.05, {"f": (700, hip - 260)})
    th, _ = stand("thanedar", pose, "stern", 420, 2180, 1.05, t=t, seed=2)
    o.append(su + th + hand_over(pose, "f", 700, hip - 260, 1.05))
    return "".join(o), cam(t, dur, 0.76, 0.84, (580, 1640), (600, 1620))


# ============================================================ 05 locked him in the cell
@shot(A("locked him"), A("and pocketed"), trans="cut", look="lamp")
def s05_cell(t):
    dur = A("and pocketed") - A("locked him")
    shut = ease(min(1, t / 0.7))
    su, _ = stand("sutradhar", {"head": -4}, "glare", 1150, 1700, 0.95, t=t)
    return BG(K3.chowki(t, door=round(0.6 * (1 - shut), 2), inside=su)), cam(t, dur, 0.72, 0.8, (640, 1100), (700, 1080))


# ============================================================ 06 ...and pocketed the key
@shot(A("and pocketed"), A("No show"), look="lamp")
def s06_key(t):
    dur = A("No show") - A("and pocketed")
    su, _ = stand("sutradhar", {"head": -4}, "glare", 1150, 1700, 0.95, t=t)
    o = [BG(K3.chowki(t, inside=su))]
    o.append(bust("thanedar", "smug", 360, 960, 2.1, t=t, pose={"arm_f": 40, "fore_f": 60}))
    kx, ky = 460, lerp(1300, 1620, ease(min(1, t / 0.8)))
    o.append(shape(ellipse_pts(kx, ky, 26, 26, n=12), OCHRE, seed=6610, w=4, shade=0.2, hi=0.4, outline=True) +
             ink([(kx, ky + 26), (kx, ky + 110), (kx + 24, ky + 110)], w=8, seed=6611, color=OCHRE))
    return "".join(o), cam(t, dur, 1.0, 1.06, (480, 1100), (480, 1080), drift=0.4)


# ============================================================ 07 "No show tonight," he said.
@shot(A("No show"), A("At midnight,"), look="lamp")
def s07_noshow(t):
    dur = A("At midnight,") - A("No show")
    o = [BG(K3.chowki(t))]
    o.append(bust("thanedar", "stern", 540, 960, 2.2, t=t, pose={"head": -4}))
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 1000), (540, 980), drift=0.4)


# ============================================================ 08 at midnight, the bells rang anyway
@shot(A("At midnight,"), A("The booth was lit."), look="night")
def s08_bells(t):
    dur = A("The booth was lit.") - A("At midnight,")
    o = [BG(K.clearing(t, "night", "closed", bells=False) + K.PL(ring_bells(t, 28), 1.0))]
    return "".join(o), cam(t, dur, 1.2, 1.5, (K.BX, 1300), (K.BX, 1200), drift=0.4)


# ============================================================ 09 the booth was lit. the show went on.
@shot(A("The booth was lit."), A("Dadi's puppet"), look="night")
def s09_lit(t):
    dur = A("Dadi's puppet") - A("The booth was lit.")
    cur = ease(min(1, max(0, (t - 0.6) / 0.9)))
    o = [BG(K.clearing(t, "night", "show", curtain=round(cur, 2), show=lambda tt: show_puppet(tt, "dadi", x=20),
                       torches=[(250, 2000), (1480, 2000)]))]
    o.append(K.crowd(t, rows=2))
    ch, _ = stand("chhoti", {"head": -10}, "terror", 300, 2600, 1.0, t=t)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.72, 0.8, (600, 1900), (640, 1800))


# ============================================================ 10 Dadi's puppet fell (SCARE)
@shot(A("Dadi's puppet"), A("I ran home."), trans="zoom", look="night")
def s10_fell(t):
    dur = A("I ran home.") - A("Dadi's puppet")
    tf = A("fell.") - A("Dadi's puppet")
    sl = min(1, max(0, (t - tf) / 0.35))
    pup = lambda tt: show_puppet(tt, "dadi", x=50, droop=0.2 + 0.8 * sl, slack=sl, s=0.44)
    return BG(K.stage_front(t, 1.0, "well", True, pup)), cam(t, dur, 1.5, 1.8, (620, 800), (640, 760), drift=0.5)


# ============================================================ 11 I ran home. I couldn't breathe.
@shot(A("I ran home."), A("Dadi was"), look="night")
def s11_run(t):
    dur = A("Dadi was") - A("I ran home.")
    p = t / dur
    o = [BG(K.doorstep(t, "night", lamp=True, door_open=1.0, lane_people=False))]
    ch, _ = stand("chhoti", walk(t * 11, 30, {"head": -10}), "terror", lerp(-100, 520, p), 1660 + 20 * abs(np.sin(t * 11)),
                  0.85, t=t)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.78, 0.86, (400, 1260), (560, 1240))


# ============================================================ 12 Dadi was sitting by her lamp. Alive.
@shot(A("Dadi was"), A("The first one"), look="lamp")
def s12_alive(t):
    dur = A("The first one") - A("Dadi was")
    o = [BG(K.room(t, lamp=True, drawings=4, charpai="dadi"))]
    o.append(bust("dadi", "tender", 760, 1000, 2.0, t=t, pose={"head": -10}, flip=True))
    return "".join(o), cam(t, dur, 0.92, 1.02, (760, 1060), (780, 1040), drift=0.4)


# ============================================================ 13 the first one ever spared
@shot(A("The first one"), A("At dawn,"), look="lamp")
def s13_spared(t):
    dur = A("At dawn,") - A("The first one")
    o = [BG(K.room(t, lamp=True, drawings=4, charpai="dadi"))]
    da, _ = stand("dadi", {"head": 10, "arm_f": -50, "fore_f": -40}, "tender", 900, 1900, 1.1, flip=True, t=t)
    ch, _ = stand("chhoti", {"head": -6, "arm_f": -70, "fore_f": -30}, "grief", 680, 1920, 0.95, t=t, seed=2)
    o.append(da + ch)
    return "".join(o), cam(t, dur, 0.86, 0.94, (800, 1420), (800, 1400))


# ============================================================ 14 at dawn, the Thanedar opened the cell
@shot(A("At dawn,"), A("Inside lay"), look="lamp")
def s14_open(t):
    dur = A("Inside lay") - A("At dawn,")
    op = ease(min(1, max(0, (t - 0.8) / 1.0)))
    o = [BG(K3.chowki(t, door=round(0.7 * op, 2), puppet=True, lantern=False, dawn=True))]
    o.append(thanedar_walk(0, 420, 1860, 1.05, expr="smug" if op < 0.5 else "shock", extra={"leg_f": 0, "leg_b": 0}))
    return "".join(o), cam(t, dur, 0.72, 0.8, (640, 1100), (700, 1100))


# ============================================================ 15 inside lay a wooden puppet, holding his key (SCARE beat)
@shot(A("Inside lay"), A("And under"), trans="zoom", look="lamp")
def s15_puppet(t):
    dur = A("And under") - A("Inside lay")
    key = g(shape(ellipse_pts(0, 0, 22, 22, n=12), OCHRE, seed=6610, w=4, shade=0.2, hi=0.4) +
            ink([(0, 22), (0, 100), (20, 100)], w=7, seed=6611, color=OCHRE), 1240, 1560, -30, 1.0)
    # dawn light through the open door falls across the cell floor so the puppet reads on a phone
    o = [BG(K3.chowki(t, door=0.7, puppet=True, lantern=False, dawn=True, inside=key) +
            light(1180, 1440, 560, 0.55))]
    return "".join(o), cam(t, dur, 1.5, 1.9, (1160, 1440), (1200, 1500), drift=0.4)


# ============================================================ 16 and under his report, in someone else's hand
@shot(A("And under"), A("She is not"), look="paper")
def s16_report(t):
    dur = A("She is not") - A("And under")
    return BG(table_set(t, (980, 400)) + K.PL(g(report(), 540, 1050, -2, 1.05), 1.0)), \
        cam(t, dur, 0.9, 1.2, (540, 900), (540, 1300))


# ============================================================ 17 "She is not one of the twelve. She is the thirteenth." (SCARE)
@shot(A("She is not"), epi.T_TITLE, look="paper")
def s17_thirteenth(t):
    dur = epi.T_TITLE - A("She is not")
    p = ease(min(1, t / dur))
    return BG(table_set(t, (980, 400)) + K.PL(g(report(extra=t * 1.3 + 0.1), 540, 1050, -2, 1.05), 1.0)), \
        (lerp(1.5, 1.9, p), lerp(560, 540, p), lerp(1460, 1460, p))


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card06(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
