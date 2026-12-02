"""KATHPUTLI - Show 7 ("The Record"). Device: a 1912 gramophone record from the zamindar's study.
Opens on the report's last line (Show 6), ends on Dadi whispering "Baba" with the girl on the record."""
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end
STUDY = dict(ambient=(0.4, 0.38, 0.42), key=(1.5, 1.15, 0.8), haze=(0.6, 0.5, 0.4), rays=0.45, ray_thresh=0.7,
             ray_src=400, motes=120, mote_r=900, back_rim=0.3, exposure=0.7, glow=0.04, rim=1.0, bloom_thresh=0.92, sat=1.0)


def gram_room(t, spin=None, dadi=0.0):
    """Dadi's room, the gramophone on the floor, the record turning"""
    o = [BG(K.room(t, lamp=True, drawings=5, charpai="dadi", gramophone=True, record_spin=spin))]
    if dadi > 0:
        da, _ = stand("dadi", {"head": 6}, "haunted", lerp(1500, 1180, dadi), 1880, 1.1, flip=True, t=t, seed=4)
        o.append(da)
    return o


# ============================================================ 01 previously: "She is the thirteenth."
@shot(0.0, A("The Thanedar"), fx="replay", look="paper")
def s01_recap(t):
    dur = A("The Thanedar")
    return BG(table_set(t, (980, 400)) + K.PL(g(report(extra=99), 540, 1050, -2, 1.05), 1.0)) + FX(previously(t)), \
        cam(t, dur, 1.8, 1.9, (560, 1460), (540, 1460))


# ============================================================ 02 the Thanedar left Dhoolgarh that same day
@shot(A("The Thanedar"), A("So I climbed"), look="dawn")
def s02_left(t):
    dur = A("So I climbed") - A("The Thanedar")
    o = [BG(K.clearing(t, "dawn", "closed", villagers=False))]
    p = t / dur
    sv, hip = stand("thanedar", walk(t * 6, 16, {"head": 10}), "fear", lerp(500, -100, p), lerp(2300, 1900, p),
                    lerp(1.0, 0.7, p), flip=True, t=t)
    o.append(sv)
    return "".join(o), cam(t, dur, 0.66, 0.7, (500, 1700), (400, 1640))


# ============================================================ 03 so I climbed to the old haveli on the hill
@shot(A("So I climbed"), A("Empty for"), look="dawn")
def s03_haveli(t):
    dur = A("Empty for") - A("So I climbed")
    p = t / dur
    o = [BG(K3.haveli_ext(t))]
    ch, _ = stand("chhoti", walk(t * 6, 16, {"head": -12}), "resolve", lerp(540, 600, p), lerp(2600, 2300, p),
                  lerp(1.0, 0.85, p), t=t)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.55, 0.62, (560, 1600), (560, 1500))


# ============================================================ 04 empty for forty years
@shot(A("Empty for"), A("In his study"), look=STUDY)
def s04_empty(t):
    dur = A("In his study") - A("Empty for")
    return BG(K3.study(t, gramophone=True, record=True)), cam(t, dur, 0.62, 0.7, (300, 1000), (500, 1100))


# ============================================================ 05 in his study stood a gramophone
@shot(A("In his study"), A("And one record,"), look=STUDY)
def s05_gramophone(t):
    dur = A("And one record,") - A("In his study")
    o = [BG(K3.study(t))]
    ch, _ = stand("chhoti", {"head": -6}, "curious", -20, 2100, 1.0, t=t)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.75, 0.82, (200, 1560), (250, 1580))


# ============================================================ 06 and one record, dated the night of the fire
@shot(A("And one record,"), A("I carried"), trans="zoom", look=STUDY)
def s06_record(t):
    dur = A("I carried") - A("And one record,")
    return BG(K3.study(t)), cam(t, dur, 2.6, 3.0, (700, 1640), (700, 1640), drift=0.3)


# ============================================================ 07 I carried it home and lowered the needle
@shot(A("I carried"), A("Crackle."), look="lamp")
def s07_needle(t):
    dur = A("Crackle.") - A("I carried")
    o = gram_room(t, spin=max(0, t - 1.0))
    ch, _ = stand("chhoti", {"head": -16, "arm_f": -60, "fore_f": -40}, "wary", 560, 1960, 1.0, t=t)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.9, 1.1, (480, 1500), (380, 1700))


# ============================================================ 08 crackle. a crowd. bells.
@shot(A("Crackle."), A("A man shouting"), fx="replay", look="night")
def s08_crowd(t):
    dur = A("A man shouting") - A("Crackle.")
    o = [BG(K.clearing(t, "night", "show", curtain=0.0, bells=False, torches=[(250, 2000), (1480, 2000)]) +
            K.PL(ring_bells(t, 20, rings=False), 1.0))]
    o.append(K.crowd(t, rows=3))
    return "".join(o), cam(t, dur, 0.7, 0.8, (760, 1700), (820, 1620))


# ============================================================ 09 a man shouting "Thief!"
@shot(A("A man shouting"), A("A small voice"), fx="replay", look="night")
def s09_thief(t):
    dur = A("A small voice") - A("A man shouting")
    o = [BG(K.clearing(t, "night", "closed", torches=[(250, 2000), (1480, 2000)]))]
    o.append(bust("vikram", "stern", 520, 960, 2.2, t=t, pose={"arm_f": -110, "fore_f": 0, "head": 6}))
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 1000), (540, 980), drift=0.6)


# ============================================================ 10 a small voice: "It was him!"
@shot(A("A small voice"), A("Then fire."), fx="replay", look="night")
def s10_point(t):
    dur = A("Then fire.") - A("A small voice")
    o = [BG(K.clearing(t, "night", "closed", torches=[(250, 2000), (1480, 2000)]))]
    gx, gfeet, gs = 560, 2300, 1.3
    hip = gfeet - (98 + 32) * gs
    gr, _ = stand("gauri", {"arm_f": -100, "fore_f": 0, "head": 4, "arm_b": 30}, "terror", gx, gfeet, gs, t=t)
    hands = ""
    for k, (x, flip) in enumerate(((260, False), (860, True))):
        sv, _ = stand("vikram" if k == 0 else "potter", {"arm_f": -40, "fore_f": -30}, "stern", x, 2400, 1.25, flip=flip,
                      t=t, seed=2 + k)
        hands += sv
    o.append(hands + gr)
    return "".join(o), cam(t, dur, 0.8, 0.86, (560, 1740), (560, 1720))


# ============================================================ 11 then fire. another man, burning, calm.
@shot(A("Then fire."), A("I will come back"), fx="replay", look="fire")
def s11_fire(t):
    dur = A("I will come back") - A("Then fire.")
    man, _ = stand("charred", {"head": 0}, "calm", K.BX, K.BOOTH_Y - 20, 0.5, t=t)
    return BG(K3.fire_night(t, burn=min(1, 0.4 + t / 1.5), man=man)), cam(t, dur, 0.9, 1.2, (K.BX, 1500), (K.BX, 1400))


# ============================================================ 12 "I will come back for my daughter."
@shot(A("I will come back"), A("A little girl"), fx="replay", look="fire")
def s12_vow(t):
    dur = A("A little girl") - A("I will come back")
    o = [BG(K3.fire_night(t + 3, burn=1.0, crowd=False))]
    o.append(bust("charred", "calm", 540, 980, 2.2, t=t))
    light(540, 1700, 900, 1.6)
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 1000), (540, 960), drift=0.4)


# ============================================================ 13 a little girl screamed: "Baba!" (SCARE)
@shot(A("A little girl"), A("Behind me,"), fx="replay", look="fire")
def s13_baba(t):
    dur = A("Behind me,") - A("A little girl")
    o = [BG(K3.fire_night(t + 5, burn=1.0, crowd=False))]
    o.append(bust("gauri", "terror", 540, 980, 2.6, t=t))
    return "".join(o), cam(t, dur, 0.95, 1.05, (540, 1140), (540, 1120), drift=0.8)


# ============================================================ 14 behind me, Dadi whispered it with her
@shot(A("Behind me,"), A('"Baba."', 2), look="lamp")
def s14_behind(t):
    dur = A('"Baba."', 2) - A("Behind me,")
    o = gram_room(t, spin=t + 6, dadi=ease(min(1, t / 1.2)))
    ch, _ = stand("chhoti", {"head": 14}, "terror", 560, 1960, 1.0, t=t)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.82, 0.9, (800, 1460), (860, 1420))


# ============================================================ 15 "Baba." same breath, same word, same voice (SCARE)
@shot(A('"Baba."', 2), A("Same voice."), trans="zoom", look="lamp")
def s15_dadi(t):
    dur = A("Same voice.") - A('"Baba."', 2)
    o = gram_room(t, spin=t + 8)
    o.append(bust("dadi", "broken", 540, 960, 2.4, t=t, pose={"head": 3}))
    return "".join(o), cam(t, dur, 0.92, 1.05, (540, 1150), (540, 1130), drift=0.3)


# ============================================================ 16 same voice. (match: the girl's face over Dadi's)
@shot(A("Same voice."), epi.T_TITLE, trans="zoom", look="lamp")
def s16_same(t):
    dur = epi.T_TITLE - A("Same voice.")
    mix = 0.5 + 0.5 * np.sin(t * 3.0)
    o = gram_room(t, spin=t + 10)
    face = bust("dadi", "broken", 540, 960, 2.6, t=t) if mix < 0.5 else bust("gauri", "grief", 540, 960, 3.0, t=t)
    o.append(face)
    return "".join(o), cam(t, dur, 1.1, 1.3, (540, 1100), (540, 1090), drift=0.3)


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card07(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
