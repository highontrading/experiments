"""KATHPUTLI - Show 4 ("The Rules"). Device: the rules painted on the back of the curtain.
Opens on the photograph's silver ring (Show 3), ends behind the booth: strings rising into the night sky."""
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end


def curtain_doc(t, n, tt=99.0, focus=None):
    return BG(K.PL(dark_bg("#3A0E0A"), 0.5) + K.PL(rules_curtain(n, tt, focus), 1.0))


def rule_cam(t, dur, k):
    """slow push on the rule being read; zoom kept low enough that its widest line stays inside the frame"""
    cy = RULE_Y[k] + 10
    return cam(t, dur, 1.22, 1.3, (540, cy + 12), (540, cy), drift=0.25)


# ============================================================ 01 previously: the girl wore Dadi's ring
@shot(0.0, A("That night"), fx="replay", look="paper")
def s01_recap(t):
    dur = A("That night")
    return BG(K.PL(g(photo_girl(1.0), 540, 960, 0, 1.0), 1.0)) + FX(previously(t)), \
        cam(t, dur, 1.15, 1.6, (560, 1040), (562, 1090))


# ============================================================ 02 that night I asked her
@shot(A("That night"), A("She stared"), look="lamp")
def s02_asked(t):
    dur = A("She stared") - A("That night")
    o = [BG(K.room(t, lamp=True, drawings=1, charpai="dadi"))]
    da, _ = stand("dadi", {"head": 6}, "guarded", 1040, 1880, 1.15, flip=True, t=t)
    ch, _ = stand("chhoti", {"head": -6, "arm_f": -30, "fore_f": -50}, "resolve", 560, 1900, 0.95, t=t, seed=2)
    o.append(da + ch)
    return "".join(o), cam(t, dur, 0.8, 0.88, (800, 1380), (820, 1360))


# ============================================================ 03 she stared at her lamp for a long time
@shot(A("She stared"), A("I was there"), look="lamp")
def s03_stare(t):
    dur = A("I was there") - A("She stared")
    o = [BG(K.room(t, lamp=True, drawings=1, charpai="dadi", lamp_xy=(898, 1056)))]
    o.append(bust("dadi", "haunted", 600, 980, 2.2, t=t, pose={"head": 14}))
    return "".join(o), cam(t, dur, 1.0, 1.15, (700, 1000), (740, 1000), drift=0.3)


# ============================================================ 04 "I was there. Just a child. I did nothing."
@shot(A("I was there"), A("She was lying."), look="lamp")
def s04_lie(t):
    dur = A("She was lying.") - A("I was there")
    o = [BG(K.room(t, lamp=True, drawings=1, charpai="dadi"))]
    o.append(bust("dadi", "broken", 520, 960, 2.3, t=t, pose={"head": -4 + 3 * np.sin(t * 2)}))
    return "".join(o), cam(t, dur, 1.0, 1.06, (540, 980), (540, 960), drift=0.4)


# ============================================================ 05 she was lying. I knew it.
@shot(A("She was lying."), A("At the show,"), look="lamp")
def s05_knew(t):
    dur = A("At the show,") - A("She was lying.")
    o = [BG(K.room(t, lamp=True, drawings=1, charpai="dadi"))]
    o.append(bust("chhoti", "resolve", 560, 980, 2.2, t=t, pose={"head": -8}))
    return "".join(o), cam(t, dur, 1.0, 1.08, (560, 1000), (560, 980), drift=0.4)


# ============================================================ 06 at the show, the curtain swung
@shot(A("At the show,"), A("in old flaking"), look="night")
def s06_swing(t):
    dur = A("in old flaking") - A("At the show,")
    cur = 1.0 - 0.6 * abs(np.sin(min(1, t / 1.2) * np.pi))
    return BG(K.stage_front(t, round(cur, 2), "well", True)), cam(t, dur, 1.0, 1.15, (540, 980), (540, 940))


# ============================================================ 07 in old flaking paint, were rules
@shot(A("in old flaking"), A("Sit before"), trans="zoom", look="lamp")
def s07_rules(t):
    dur = A("Sit before") - A("in old flaking")
    light(540, 400, 900, 1.2)
    return curtain_doc(t, 3), cam(t, dur, 0.7, 0.8, (540, 1000), (540, 960))


@shot(A("Sit before"), A("Never clap"), look="lamp")
def s08_r1(t):
    light(540, RULE_Y[0], 900, 1.2)
    return curtain_doc(t, 3, focus=0), rule_cam(t, A("Never clap") - A("Sit before"), 0)


@shot(A("Never clap"), A("Never stand"), trans="whip", look="lamp")
def s09_r2(t):
    light(540, RULE_Y[1], 900, 1.2)
    return curtain_doc(t, 3, focus=1), rule_cam(t, A("Never stand") - A("Never clap"), 1)


@shot(A("Never stand"), A("And the last"), trans="whip", look="lamp")
def s10_r3(t):
    light(540, RULE_Y[2], 900, 1.2)
    return curtain_doc(t, 3, focus=2), rule_cam(t, A("And the last") - A("Never stand"), 2)


# ============================================================ 11 and the last rule, in a child's hand
@shot(A("And the last"), A("Vikram,"), look="lamp")
def s11_last(t):
    dur = A("Vikram,") - A("And the last")
    tw = A("the show ends") - A("And the last")
    light(540, HAND_Y, 900, 1.3)
    p = ease(min(1, t / dur))
    # printed rules dim once the child's line starts writing; push stops before rule I leaves the top of frame
    foc = -1 if t > tw - 0.3 else None
    return curtain_doc(t, 4, max(0, t - tw + 0.3), foc), (lerp(0.95, 1.1, p), 540, lerp(960, HAND_Y - 150, p))


# ============================================================ 12 Vikram, the zamindar's grandson, laughed
@shot(A("Vikram,"), A("and walked"), look="night")
def s12_vikram(t):
    dur = A("and walked") - A("Vikram,")
    o = [BG(K.clearing(t, "night", "show", show=lambda tt: show_puppet(tt, "dancer", x=20),
                       torches=[(250, 2000), (1480, 2000)]))]
    o.append(K.crowd(t, rows=2))
    lf = 0.5 + 0.5 * np.sin(t * 9)
    vk, _ = stand("vikram", {"head": -12 + 6 * lf, "arm_f": -20 - 20 * lf}, "laugh", 420, 2560, 1.15, t=t)
    o.append(vk)
    return "".join(o), cam(t, dur, 0.86, 0.94, (520, 1860), (500, 1840))


# ============================================================ 13 ...and walked behind the booth
@shot(A("and walked"), A("I followed"), look="night")
def s13_walks(t):
    dur = A("I followed") - A("and walked")
    o = [BG(K.clearing(t, "night", "show", show=lambda tt: show_puppet(tt, "dancer", x=20),
                       torches=[(250, 2000), (1480, 2000)]))]
    o.append(K.crowd(t, rows=2))
    p = t / dur
    vk, _ = stand("vikram", walk(t * 6, 16, {"head": 8}), "smug", lerp(1250, 1120, p), lerp(2200, 1700, p),
                  lerp(0.9, 0.62, p), flip=True, t=t)
    o.append(vk)
    return "".join(o), cam(t, dur, 0.72, 0.78, (840, 1800), (900, 1720))


# ============================================================ 14 I followed him
@shot(A("I followed"), A("There was nobody"), look="night")
def s14_follow(t):
    dur = A("There was nobody") - A("I followed")
    p = t / dur
    o = [BG(K3.booth_back(t, flap=0.0, strings=0.0))]
    ch, _ = chhoti_lamp(t, lerp(80, 300, p), 2500, 1.0, "wary", walk_amp=14, r=360)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.66, 0.72, (420, 1800), (480, 1760))


# ============================================================ 15 there was nobody there. No puppeteer. (SCARE)
@shot(A("There was nobody"), A("Just strings"), look="night")
def s15_nobody(t):
    dur = A("Just strings") - A("There was nobody")
    tn = A("No puppeteer.") - A("There was nobody")
    fl = ease(min(1, t / 0.8))
    o = [BG(K3.booth_back(t, flap=fl, strings=0.0))]
    ch, _ = chhoti_lamp(t, 300, 2500, 1.0, "shock" if t > tn else "wary", r=360)
    o.append(ch)
    # framed so her face sits above the caption band and the dark opening stays in shot; snap-push on the scare
    return "".join(o), cam(t, dur, 1.0, 1.22 if t > tn else 1.06, (540, 1960), (540, 1900))


# ============================================================ 16 just strings... rising into the night sky (cliffhanger)
@shot(A("Just strings"), epi.T_TITLE, trans="zoom", look="night")
def s16_strings(t):
    dur = epi.T_TITLE - A("Just strings")
    o = [BG(K3.booth_back(t, flap=1.0, strings=min(1, t / 0.6)))]
    ch, _ = chhoti_lamp(t, 300, 2500, 1.0, "terror", r=360, extra={"head": -20})
    o.append(ch)
    p = ease(min(1, t / dur))
    # pull back rather than tilt away: she stays whole (face clear of the caption) as the strings rise behind
    return "".join(o), (lerp(0.85, 0.68, p), 560, lerp(1750, 1650, p))


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card04(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
