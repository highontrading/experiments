"""KATHPUTLI - Show 12 ("Father and Daughter"). Device: a face-off across the workbench.
Opens on "Gauri. You came home." (Show 11), ends on "Tomorrow, you perform. Or you hang." """
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end
HUNG = ("munna", "dadi", "ganga", "potter", "vikram", "headwife")
# 1912 flashback faces: an under-lit torch scare, but bright enough to read on a phone
FLASH = dict(ambient=(0.24, 0.26, 0.42), key=(1.8, 1.0, 0.48), haze=(0.18, 0.2, 0.34), rays=0.25, ray_thresh=0.7,
             ray_src=220, motes=50, mote_r=500, back_rim=0.5, exposure=0.8, glow=0.04, rim=1.5, lz=170,
             bloom_thresh=0.95, sat=1.08)


def underlight(x=540, y=960, flick_t=0.0, gain=1.0):
    """torch held low: a strong warm key under the chin plus a soft fill so the eyes still read"""
    f = 0.92 + 0.08 * np.sin(flick_t * 23) * np.sin(flick_t * 7)
    light(x + 40, y + 460, 700, 1.15 * f * gain)
    light(x - 60, y - 120, 800, 0.3 * gain)


def shop(t):
    return K3.workshop(t, hung=HUNG)


def two_shot(t, cexpr="resolve", rexpr="stern", chead=0, rhead=0):
    ch, _ = stand("chhoti", {"head": chead, "arm_f": -20}, cexpr, 260, 2300, 1.05, t=t)
    rk, _ = stand("charred", {"head": rhead, "arm_f": -50, "fore_f": -60}, rexpr, 980, 2350, 1.15, flip=True, t=t, seed=2)
    return ch + rk


def strings_down(t, prog):
    o = ""
    for k in range(4):
        x = 330 + k * 70 + (k > 1) * 280
        y1 = lerp(-900, 900 + abs(k - 1.5) * 40, prog)
        o += ink([(x + 6 * np.sin(t * 2 + k), -900), (x, y1)], w=2.6, seed=12000 + k, color="#E8DCC0", taper=(0, 0))
    return o


# ============================================================ 01 previously: "Gauri. You came home."
@shot(0.0, A('"I\'m not'), fx="replay", look="sky")
def s01_recap(t):
    dur = A('"I\'m not')
    return BG(shop(t)) + bust("charred", "smile", 540, 960, 2.4, t=t) + FX(previously(t)), \
        cam(t, dur, 1.6, 1.7, (540, 1000), (540, 990))


# ============================================================ 02 "I'm not Gauri. I'm her granddaughter."
@shot(A('"I\'m not'), A("And she was ten."), look="sky")
def s02_not(t):
    dur = A("And she was ten.") - A('"I\'m not')
    return BG(shop(t)) + bust("chhoti", "resolve", 540, 960, 2.3, t=t, pose={"head": -4}), \
        cam(t, dur, 1.0, 1.08, (540, 1000), (540, 980), drift=0.4)


# ============================================================ 03 "And she was ten. She was terrified."
@shot(A("And she was ten."), A("I told him"), fx="replay", look=FLASH)
def s03_ten(t):
    dur = A("I told him") - A("And she was ten.")
    o = [BG(K.clearing(t, "night", "closed", torches=[(250, 2000), (1480, 2000)]))]
    o.append(bust("gauri", "terror", 540, 960, 2.6, t=t, pose={"head": 4 * np.sin(t * 9)}))
    underlight(flick_t=t)
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 1260), (540, 1220), drift=0.6)   # face held above the captions


# ============================================================ 04 I told him about the lamp
@shot(A("I told him"), A("Forty years."), look="sky")
def s04_told(t):
    dur = A("Forty years.") - A("I told him")
    return BG(shop(t)) + two_shot(t), cam(t, dur, 0.66, 0.72, (620, 1600), (620, 1580))


# ============================================================ 05 forty years. every single night.
@shot(A("Forty years."), A("His hands"), fx="replay", look="dusk")
def s05_forty(t):
    dur = A("His hands") - A("Forty years.")
    o = [BG(K.doorstep(t, "dusk", lamp=True))]
    pose = hold("dadi", 640, 1580 - 152, 1.25, {"f": (880, 1040)})
    pose.update({"head": -10})
    svg, _ = stand("dadi", pose, "tender", 640, 1580, 1.25, t=t)
    o.append(svg + hand_over(pose, "f", 880, 1040, 1.25))
    return "".join(o), cam(t, dur, 1.1, 1.25, (760, 1100), (840, 1060))


# ============================================================ 06 his hands went still
@shot(A("His hands"), A('"Then why'), trans="dip", look="sky")
def s06_still(t):
    dur = A('"Then why') - A("His hands")
    hip = 2350 - (146 + 32) * 1.15
    hx, hy = 640 + 150 * 1.15, hip - 180 * 1.15
    pose = hold("charred", 640, hip, 1.15, {"f": (hx, hy), "b": (hx - 23, hy + 35)})
    svg, _ = stand("charred", pose, "sad", 640, 2350, 1.15, t=0)
    o = [BG(shop(t)), svg + g(KC.puppet_head("chhoti_both", 6300), hx, hy + 12, -60, 0.35) +
         hand_over(pose, "f", hx, hy, 1.15) + hand_over(pose, "b", hx - 23, hy + 35, 1.15, seed=1)]
    # framed on the whole carver, head to bench, so the still hands sit in the lower third and nothing is cropped
    return "".join(o), cam(t, dur, 1.3, 1.4, (hx - 110, hy - 20), (hx - 100, hy - 10), drift=0.2)


# ============================================================ 07 "Then why did she point?"
@shot(A('"Then why'), A('"Because they'), look="sky")
def s07_why(t):
    dur = A('"Because they') - A('"Then why')
    return BG(shop(t)) + bust("charred", "sad", 540, 960, 2.4, t=t, pose={"head": -6}), \
        cam(t, dur, 1.0, 1.08, (540, 990), (540, 970), drift=0.4)


# ============================================================ 08 "Because they held her arms. Because they lied. Not her."
@shot(A('"Because they'), A("For a long"),
      look=lambda lt: FLASH if lt < A("Because they lied.") - A('"Because they') else "sky")
def s08_because(t):
    dur = A("For a long") - A('"Because they')
    tl = A("Because they lied.") - A('"Because they')
    if t < tl:
        o = [BG(K.clearing(t, "night", "closed", torches=[(250, 2000)])),
             bust("gauri", "grief", 540, 960, 2.6, t=t, pose={"arm_f": -100, "fore_f": 0})]
        underlight(flick_t=t, gain=0.6)
        return "".join(o), cam(t, dur, 1.0, 1.05, (540, 1260), (540, 1250), drift=0.6)
    return BG(shop(t)) + bust("chhoti", "grief", 540, 960, 2.3, t=t, pose={"head": 4}), \
        cam(t, dur, 1.05, 1.12, (540, 1000), (540, 980), drift=0.4)


# ============================================================ 09 for a long time, the workshop was silent
@shot(A("For a long"), A('"The show must'), look="sky")
def s09_silent(t):
    dur = A('"The show must') - A("For a long")
    return BG(shop(t)) + two_shot(t, "grief", "sad", 8, -10), cam(t, dur, 0.6, 0.56, (620, 1500), (620, 1420))


# ============================================================ 10 "The show must still be finished. By my blood."
@shot(A('"The show must'), A('"Then I\'ll'), look="sky")
def s10_blood(t):
    dur = A('"Then I\'ll') - A('"The show must')
    return BG(shop(t)) + bust("charred", "stern", 540, 960, 2.4, t=t), \
        cam(t, dur, 1.0, 1.15, (540, 990), (540, 950), drift=0.4)


# ============================================================ 11 "Then I'll finish it. But I'll tell it my way."
@shot(A('"Then I\'ll'), A("The strings slid"), look="sky")
def s11_myway(t):
    dur = A("The strings slid") - A('"Then I\'ll')
    return BG(shop(t)) + bust("chhoti", "resolve", 540, 960, 2.3, t=t, pose={"head": -8}), \
        cam(t, dur, 1.0, 1.1, (540, 1000), (540, 970), drift=0.4)


# ============================================================ 12 the strings slid down and tied themselves around my fingers
@shot(A("The strings slid"), A("I pulled."), look="lamp")
def s12_tie(t):
    dur = A("I pulled.") - A("The strings slid")
    p = ease(min(1, t / (dur * 0.7)))
    o = [BG(K.PL(dark_bg("#1A120E"), 0.5) + K.PL(KS.diya(t, 540, 1700, 2.2, seed=7), 1.0)), hands(t, 1.0),
         strings_down(t, p)]
    light(560, 1600, 900, 1.4)
    return "".join(o), cam(t, dur, 0.9, 1.0, (540, 900), (540, 1000))


# ============================================================ 13 I pulled. They would not come off. (SCARE)
@shot(A("I pulled."), A('"Tomorrow,'), look="lamp")
def s13_pull(t):
    dur = A('"Tomorrow,') - A("I pulled.")
    yank = 30 * np.sin(t * 14) * (t < 1.4)
    o = [BG(K.PL(dark_bg("#1A120E"), 0.5) + K.PL(KS.diya(t, 540, 1700, 2.2, seed=7), 1.0)),
         g(hands(t, 1.0) + strings_down(t, 1.0), 0, yank)]
    light(560, 1600, 900, 1.4)
    return "".join(o), cam(t, dur, 1.1, 1.2, (540, 1000), (540, 980), drift=0.8)


# ============================================================ 14 "Tomorrow, you perform," he said. "Or you hang." (SCARE)
@shot(A('"Tomorrow,'), epi.T_TITLE, trans="zoom", look="sky")
def s14_hang(t):
    dur = epi.T_TITLE - A('"Tomorrow,')
    th = A('"Or you hang."') - A('"Tomorrow,')
    if t < th:
        return BG(shop(t)) + bust("charred", "stern", 540, 960, 2.4, t=t), cam(t, dur, 1.1, 1.25, (540, 960), (540, 930))
    pup = KC.puppet("chhoti_both", 540, 900, 1.3, sway=KC.puppet_sway(t, 3, 6), droop=0.4, seed=9, string_top=-900)
    o = [BG(shop(t)), pup]
    light(540, 1200, 800, 1.2)
    return "".join(o), cam(t - th, dur - th, 0.8, 0.95, (540, 1000), (540, 950))


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card12(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
