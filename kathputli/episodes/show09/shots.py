"""KATHPUTLI - Show 9 ("The Carver's Journal"). Device: Ramkishan's journal, found under the stage floor.
Opens on Dadi's puppet (Show 8), ends on thin red string marks on Chhoti's fingers."""
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end


def sketch_baby():
    o = [ink([(-560, 160), (-500, 60), (-380, 40), (-300, 120), (-330, 240), (-460, 280), (-560, 160)], w=4, seed=9001,
             color="#3A2A1E")]
    o.append(ink([(-470, 150), (-450, 150)], w=4, seed=9002, color="#3A2A1E") +
             ink([(-400, 150), (-380, 150)], w=4, seed=9003, color="#3A2A1E") +
             ink([(-450, 200), (-420, 214), (-390, 200)], w=3, seed=9004, color="#3A2A1E"))
    return "".join(o)


def sketch_tooth():
    return (shape([(300, 60), (420, 60), (410, 200), (380, 160), (350, 220), (320, 160)], "#F4ECD8", seed=9010, w=4,
                  shade=0.1, hi=0.1) + P.text("her first tooth!", 360, 290, 40, "#3A2A1E", family="Caveat", weight=700))


def sketch_puppet():
    return g(KC.puppet("chhoti_both", 0, 0, 0.36, sway=8, arm_l=-60, arm_r=60, seed=9, string_top=-300), 460, 200, 0, 1.0,
             extra=' opacity="0.85"')


def journal_shot(t, left, right, sketch=None, dark=False, zoom=(0.62, 0.7), c0=(540, 1000), c1=(540, 1000), dur=3.0,
                 tt=99.0, lamp=(1000, 300)):
    j = journal(left, right, sketch, t=tt, dark=dark)
    return BG(table_set(t, lamp) + K.PL(g(j, 540, 1050, -1, 0.62), 1.0)), cam(t, dur, zoom[0], zoom[1], c0, c1, drift=0.3)


# ============================================================ 01 previously: Dadi was gone
@shot(0.0, A("Her puppet"), fx="replay", look="lamp")
def s01_recap(t):
    dur = A("Her puppet")
    o = [BG(K.booth_inside(t, kinds=(), lamp=(800, 1300)))]
    o.append(big_puppet_head("dadi", 540, 1050, 3.0, rot=4 * np.sin(t * 2.2), seed=6000 + 35))
    o.append(FX(previously(t)))
    return "".join(o), cam(t, dur, 1.6, 1.7, (580, 960), (580, 950))


# ============================================================ 02 her puppet hung in the booth
@shot(A("Her puppet"), A("I lifted"), look="lamp")
def s02_hung(t):
    dur = A("I lifted") - A("Her puppet")
    kinds = ("ganga", "potter", "headwife", "vikram", "man", "dadi")
    return BG(K.booth_inside(t, kinds=kinds, new_index=5, new_swing=0.4, lamp=(900, 1500))), \
        cam(t, dur, 0.9, 0.98, (900, 1160), (840, 1150))


# ============================================================ 03 I lifted the stage floor
@shot(A("I lifted"), A("Underneath,"), look="lamp")
def s03_lift(t):
    dur = A("Underneath,") - A("I lifted")
    o = [BG(K.under_stage(t, lid=1.0))]
    ch, _ = chhoti_lamp(t, 900, 2080, 0.95, "resolve", flip=True, r=640, gain=1.4)
    bundle = shape(ellipse_pts(0, 0, 150, 60, n=14), "#C8B898", seed=9200, w=4, shade=0.2, hi=0.1, tex="ticks", tex_n=8)
    o.append(g(bundle, 400, 1900, -6, 1.0) + ch)
    return "".join(o), cam(t, dur, 0.9, 1.05, (600, 1560), (560, 1700))


# ============================================================ 04 underneath, wrapped in cloth, a carver's journal
@shot(A("Underneath,"), A("Ramkishan's."), look="paper")
def s04_cloth(t):
    dur = A("Ramkishan's.") - A("Underneath,")
    op = ease(min(1, t / 1.2))
    cloth = shape([(-500, -360), (500, -380), (520, 380), (-520, 360)], "#C8B898", seed=9210, w=4, shade=0.2, hi=0.1,
                  tex="ticks", tex_n=20)
    book = shape([(-330, -420), (330, -420), (340, 420), (-340, 420)], "#4A2A18", seed=9211, w=5, shade=0.25, hi=0.12,
                 tex="ticks", tex_n=12, smooth=False)
    flap = shape([(-500, -360), (500, -380), (480, -380 + 740 * (1 - op)), (-480, -360 + 740 * (1 - op))], "#B8A888",
                  seed=9212, w=4, shade=0.15, hi=0.1)
    return BG(table_set(t, (1000, 300)) + K.PL(g(cloth + book + flap, 540, 1050, -3, 0.9), 1.0)), \
        cam(t, dur, 0.8, 0.9, (540, 1060), (540, 1040))


# ============================================================ 05 Ramkishan's
@shot(A("Ramkishan's."), A("Gentle pages."), look="paper")
def s05_name(t):
    dur = A("Gentle pages.") - A("Ramkishan's.")
    book = (shape([(-330, -420), (330, -420), (340, 420), (-340, 420)], "#4A2A18", seed=9211, w=5, shade=0.25, hi=0.12,
                  tex="ticks", tex_n=12, smooth=False) +
            P.text("Ramkishan", 0, 0, 90, OCHRE, family="Caveat", weight=700, rot=-4))
    return BG(table_set(t, (1000, 300)) + K.PL(g(book, 540, 1050, -3, 0.9), 1.0)), \
        cam(t, dur, 1.2, 1.35, (540, 1050), (540, 1040), drift=0.3)


# ============================================================ 06 gentle pages
@shot(A("Gentle pages."), A("Gauri's first"), look="paper")
def s06_gentle(t):
    return journal_shot(t, ["Gauri, two days old.", "She holds my finger", "like a string."], ["The rains came early.",
                        "A good year for wood."], sketch_baby(), dur=A("Gauri's first") - A("Gentle pages."))


@shot(A("Gauri's first"), A("A puppet of her"), trans="whip", look="paper")
def s07_tooth(t):
    return journal_shot(t, ["Gauri, two days old.", "She holds my finger", "like a string."],
                        ["Her first tooth!", "She bit the dancer's nose."], sketch_baby() + sketch_tooth(),
                        zoom=(1.0, 1.1), c0=(740, 1000), c1=(760, 990), dur=A("A puppet of her") - A("Gauri's first"))


# ============================================================ 08 a puppet of her, laughing (memory)
@shot(A("A puppet of her"), A("Then nineteen"), fx="replay", look="dawn")
def s08_laughing(t):
    dur = A("Then nineteen") - A("A puppet of her")
    o = [BG(K.clearing(t, "dawn", "closed", villagers=False))]
    hip = 2200 - (146 + 32) * 1.1
    pose = hold("ramkishan", 640, hip, 1.1, {"f": (780, hip - 330)})
    rk, _ = stand("ramkishan", pose, "laugh", 640, 2200, 1.1, t=t)
    pup = KC.puppet("chhoti_both", 780, hip - 120, 0.4, sway=10 * np.sin(t * 4), arm_l=-40 * np.sin(t * 6),
                    arm_r=40 * np.sin(t * 6), seed=9, string_top=hip - 330)
    gr, _ = stand("gauri", {"head": -14, "arm_f": -80 + 20 * np.sin(t * 8)}, "curious", 420, 2240, 0.8, t=t, seed=2)
    o.append(rk + pup + gr + hand_over(pose, "f", 780, hip - 330, 1.1))
    return "".join(o), cam(t, dur, 0.82, 0.9, (600, 1660), (620, 1640))


# ============================================================ 09 then 1912. the famine. the zamindar's lie.
@shot(A("Then nineteen"), A("Then the last"), look="paper")
def s09_1912(t):
    dur = A("Then the last") - A("Then nineteen")
    return journal_shot(t, ["1912. No rain.", "The zamindar's barns are full.", "Ours are dust."],
                        ["He says I stole.", "He paid them to say so.", "Gauri is frightened."], None, zoom=(0.8, 0.9),
                        dur=dur)


# ============================================================ 10 then the last pages... dated after the fire
@shot(A("Then the last"), A('"The strings'), look="lamp")
def s10_after(t):
    dur = A('"The strings') - A("Then the last")
    return journal_shot(t, ["After the fire."], [], None, dark=True, zoom=(0.8, 1.0), c0=(540, 1000), c1=(300, 880),
                        dur=dur, lamp=(1000, 300))


# ============================================================ 11 "The strings would not let me die. Twelve watched."
@shot(A('"The strings'), A("The daughter grew"), look="lamp")
def s11_strings(t):
    dur = A("The daughter grew") - A('"The strings')
    return journal_shot(t, ["After the fire."], ["The strings would not", "let me die.", "Twelve watched.",
                                                  "Twelve will be carved."], None, dark=True, zoom=(1.0, 1.1),
                        c0=(780, 900), c1=(800, 960), dur=dur, tt=t * 1.0 + 0.5)


# ============================================================ 12 "The daughter grew old. Her granddaughter will do." (SCARE)
@shot(A("The daughter grew"), A("Whoever holds"), trans="zoom", look="lamp")
def s12_will_do(t):
    dur = A("Whoever holds") - A("The daughter grew")
    return journal_shot(t, ["After the fire."], ["The daughter grew old.", "Her granddaughter", "will do."], None,
                        dark=True, zoom=(1.3, 1.7), c0=(780, 940), c1=(760, 1020), dur=dur, tt=t * 1.0 + 0.3)


# ============================================================ 13 "Whoever holds the strings becomes the puppeteer. Forever."
@shot(A("Whoever holds"), A("I ran"), look="lamp")
def s13_forever(t):
    dur = A("I ran") - A("Whoever holds")
    return journal_shot(t, ["Whoever holds", "the strings", "becomes the puppeteer."], ["Forever."], None, dark=True,
                        zoom=(0.9, 1.0), c0=(420, 980), c1=(560, 960), dur=dur, tt=t * 1.0 + 0.2)


# ============================================================ 14 I ran to the box
@shot(A("I ran"), A("My puppet had"), look="night")
def s14_run(t):
    dur = A("My puppet had") - A("I ran")
    o = [BG(K.clearing(t, "night", "closed"))]
    p = t / dur
    ch, _ = chhoti_lamp(t, lerp(200, 700, p), lerp(2500, 2100, p), lerp(1.0, 0.85, p), "terror", walk_amp=28, r=360)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.72, 0.8, (500, 1900), (760, 1800))


# ============================================================ 15 my puppet had both eyes painted now
@shot(A("My puppet had"), A("And on my"), trans="zoom", look="lamp")
def s15_eyes(t):
    dur = A("And on my") - A("My puppet had")
    o = [BG(K.under_stage(t, lid=1.0, lamp=(780, 1560)))]
    o.append(g(KC.puppet_head("chhoti_both", 6100), 540, 1660, 0, 1.0))
    p = ease(min(1, t / dur))
    return "".join(o), (lerp(1.4, 3.4, p), 540, lerp(1600, 1580, p))


# ============================================================ 16 and on my fingers... thin red lines (SCARE)
@shot(A("And on my"), epi.T_TITLE, look="lamp")
def s16_marks(t):
    dur = epi.T_TITLE - A("And on my")
    tl = A("thin red lines.") - A("And on my")
    o = [BG(K.PL(dark_bg("#1A120E"), 0.5) + K.PL(KS.diya(t, 540, 1700, 2.2, seed=7), 1.0))]
    o.append(hands(t, marks=min(1, max(0, (t - tl) / 1.5))))
    light(560, 1600, 900, 1.4)
    return "".join(o), cam(t, dur, 1.0, 1.3, (540, 1150), (540, 1050), drift=0.3)


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card09(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
