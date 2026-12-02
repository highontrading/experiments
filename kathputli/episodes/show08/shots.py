"""KATHPUTLI - Show 8 ("Dadi's Letter"). Device: Dadi's letter in a tin box under her charpai.
Opens on Dadi whispering "Baba" (Show 7), ends on her puppet in the booth: white shawl, silver ring."""
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end
LETTER = ['"Chhoti.', "My name is not Sugna.", "It is Gauri.", "Ramkishan was my father.",
          "They held my arms and made me point.", "I was ten. I pointed.", "For forty years I have lit this lamp,",
          "so he can find his way home", "and forgive me.", "But he doesn't want me any more.", "He wants a daughter.",
          "And Chhoti... you have my face."]
DAWN_ROOM = dict(ambient=(0.38, 0.38, 0.5), key=(1.2, 1.0, 0.8), haze=(0.4, 0.4, 0.5), rays=0.4, ray_thresh=0.7,
                 ray_src=500, motes=60, mote_r=700, back_rim=0.4, exposure=0.68, glow=0.03, rim=1.0, bloom_thresh=0.95,
                 sat=1.0)


def letter_shot(t, upto, focus_line, reveal_t=99.0):
    """the letter on the table, lines up to `upto` written, camera on focus_line"""
    lines = LETTER[:upto]
    full = sum(len(x) for x in LETTER[:upto - 1])
    svg = letter(lines, t=(full / 26.0) + reveal_t, speed=26.0)
    # keep the whole sheet in frame (paper spans x 110-970): zoom <= 1.22 centred on x 540, and only lean
    # gently toward the line being read instead of cropping into it
    y = 1000 + (focus_line - 5) * 14
    return BG(table_set(t, (1000, 300)) + K.PL(g(svg, 540, 1000, -1.5, 1.0), 1.0)), y


# ============================================================ 01 previously: Dadi whispered "Baba"
@shot(0.0, A("She went"), fx="replay", look="lamp")
def s01_recap(t):
    dur = A("She went")
    o = [BG(K.room(t, lamp=True, drawings=5, charpai="dadi", gramophone=True, record_spin=t))]
    o.append(bust("dadi", "broken", 540, 960, 2.4, t=t))
    o.append(FX(previously(t)))
    return "".join(o), cam(t, dur, 1.2, 1.3, (540, 1160), (540, 1150))


# ============================================================ 02 she went to sleep without a word
@shot(A("She went"), A("Under her"), look="lamp")
def s02_sleep(t):
    dur = A("Under her") - A("She went")
    o = [BG(K.room(t, lamp=True, drawings=5, charpai="dadi", gramophone=True))]
    da, _ = stand("dadi", {"head": -18}, "broken", 1250, 1880, 1.05, flip=True, t=t)
    ch, _ = stand("chhoti", {"head": 6}, "grief", 420, 1960, 0.95, t=t, seed=2)
    o.append(da + ch)
    return "".join(o), cam(t, dur, 0.78, 0.84, (820, 1420), (860, 1420))


# ============================================================ 03 under her charpai I found a tin box
@shot(A("Under her"), A("A letter,"), look="lamp")
def s03_tin(t):
    dur = A("A letter,") - A("Under her")
    o = [BG(K.room(t, lamp=False, drawings=5, tinbox=True, charpai="dadi"))]
    svg, _ = chhoti_lamp(t, 820, 2200, 1.0, "curious", r=700, gain=1.5)
    o.append(svg)
    return "".join(o), cam(t, dur, 1.2, 1.5, (1000, 1900), (1120, 1960), drift=0.4)


# ============================================================ 04 a letter, for me
@shot(A("A letter,"), A('"Chhoti.'), look="paper")
def s04_letter(t):
    dur = A('"Chhoti.') - A("A letter,")
    o = [BG(table_set(t, (1000, 300)) + K.PL(g(tin_open(), 540, 1300, 0, 1.0) + g(letter([], 0), 540, 900, -1.5, 0.9), 1.0))]
    return "".join(o), cam(t, dur, 0.7, 0.8, (540, 1100), (540, 1000))


def tin_open():
    return (shape([(-420, 300), (420, 300), (420, 0), (-420, 0)], "#6E7A84", seed=8300, w=5, shade=0.25, hi=0.2,
                  smooth=False) + shape([(-400, 280), (400, 280), (400, 20), (-400, 20)], "#2A2E34", seed=8301, w=3,
                                        shade=0, hi=0, smooth=False))


# ============================================================ 05 "Chhoti. My name is not Sugna. It is Gauri."
@shot(A('"Chhoti.'), A("Ramkishan was"), look="paper")
def s05_gauri(t):
    dur = A("Ramkishan was") - A('"Chhoti.')
    svg, y = letter_shot(t, 3, 1, reveal_t=t * 1.1 - 1.15)
    return svg, cam(t, dur, 1.1, 1.18, (540, y - 20), (540, y), drift=0.3)


# ============================================================ 06 "Ramkishan was my father."
@shot(A("Ramkishan was"), A("The zamindar's men"), look="paper")
def s06_father(t):
    dur = A("The zamindar's men") - A("Ramkishan was")
    svg, y = letter_shot(t, 4, 3, reveal_t=t - 0.2)
    return svg, cam(t, dur, 1.14, 1.22, (540, y - 10), (540, y + 10), drift=0.3)


# ============================================================ 07 they held my arms and made me point (flashback)
@shot(A("The zamindar's men"), A("For forty"), fx="replay", look="night")
def s07_held(t):
    dur = A("For forty") - A("The zamindar's men")
    o = [BG(K.clearing(t, "night", "closed", torches=[(250, 2000), (1480, 2000)]))]
    gr, _ = stand("gauri", {"arm_f": -100, "fore_f": 0, "head": 4 + 3 * np.sin(t * 9), "arm_b": 30}, "grief", 560, 2300,
                  1.3, t=t)
    men = ""
    for k, (x, flip) in enumerate(((300, False), (820, True))):
        sv, _ = stand("vikram" if k == 0 else "potter", {"arm_f": -40, "fore_f": -30}, "stern", x, 2400, 1.25, flip=flip,
                      t=t, seed=2 + k)
        men += sv
    o.append(men + gr)
    tp = A("I pointed.") - A("The zamindar's men")
    p = ease(min(1, max(0, (t - tp) / 0.6)))
    return "".join(o), (lerp(0.86, 1.5, p), lerp(560, 520, p), lerp(1820, 1690, p))


# ============================================================ 08 "For forty years I have lit this lamp"
@shot(A("For forty"), A("But he doesn't"), look="dusk")
def s08_lamp(t):
    dur = A("But he doesn't") - A("For forty")
    o = [BG(K.doorstep(t, "dusk", lamp=True))]
    pose = hold("dadi", 640, 1580 - 152, 1.25, {"f": (880, 1040)})
    pose.update({"head": -10})
    svg, _ = stand("dadi", pose, "tender", 640, 1580, 1.25, t=t)
    o.append(svg + hand_over(pose, "f", 880, 1040, 1.25))
    return "".join(o), cam(t, dur, 1.0, 1.2, (720, 1120), (840, 1060))


# ============================================================ 09 "But he doesn't want me any more. He wants a daughter."
@shot(A("But he doesn't"), A("And Chhoti..."), look="paper")
def s09_wants(t):
    dur = A("And Chhoti...") - A("But he doesn't")
    svg, y = letter_shot(t, 11, 10, reveal_t=t - 0.2)
    return svg, cam(t, dur, 1.12, 1.2, (540, y - 20), (540, y), drift=0.3)


# ============================================================ 10 "And Chhoti... you have my face." (SCARE)
@shot(A("And Chhoti..."), A("In the morning,"), trans="zoom", look="lamp")
def s10_face(t):
    dur = A("In the morning,") - A("And Chhoti...")
    tf = A("you have my face.") - A("And Chhoti...")
    o = [BG(K.room(t, lamp=False, drawings=5, tinbox=True, charpai="dadi"))]
    if t < tf:
        svg, _ = lamp_in_hands(t, "chhoti", "wary", 520, 1860, 2.2, r=650)
    else:
        svg = bust("gauri", "terror", 540, 960, 2.6, t=t) if (t - tf) % 0.5 < 0.25 else ""
        if not svg:
            svg, _ = lamp_in_hands(t, "chhoti", "terror", 520, 1860, 2.2, r=650)
        light(540, 1300, 700, 1.3)
    o.append(svg)
    return "".join(o), cam(t, dur, 1.0, 1.12, (540, 1200), (540, 1170), drift=0.5)


# ============================================================ 11 in the morning, her charpai was empty
@shot(A("In the morning,"), A("Her lamp had"), look=DAWN_ROOM)
def s11_empty(t):
    dur = A("Her lamp had") - A("In the morning,")
    o = [BG(K.room(t, lamp=False, drawings=5, charpai="empty"))]
    light(-560, 1000, 1400, 1.0)
    ch, _ = stand("chhoti", {"head": 4}, "grief", 300, 1960, 0.95, t=t)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.74, 0.82, (700, 1500), (900, 1600))


# ============================================================ 12 her lamp had gone out
@shot(A("Her lamp had"), A("And in the booth"), look=DAWN_ROOM)
def s12_out(t):
    dur = A("And in the booth") - A("Her lamp had")
    smoke = DP.smoke(t, 910, 980, 0.5, 3, "#C8C0B8", 0.4)
    o = [BG(K.room(t, lamp=False, drawings=5, charpai="empty") + K.PL(KS.diya(t, 898, 1056, 1.1, seed=3, lit=False) +
                                                                     smoke, 1.0))]
    light(-560, 1000, 1400, 0.8)
    return "".join(o), cam(t, dur, 2.0, 2.3, (910, 1020), (910, 1010), drift=0.3)


# ============================================================ 13 and in the booth hung a new puppet
@shot(A("And in the booth"), A("White shawl."), look="lamp")
def s13_booth(t):
    dur = A("White shawl.") - A("And in the booth")
    kinds = ("ganga", "potter", "headwife", "vikram", "man", "dadi")
    return BG(K.booth_inside(t, kinds=kinds, new_index=5, new_swing=1.0, lamp=(900, 1500))), \
        cam(t, dur, 0.85, 1.05, (300, 1180), (900, 1150))


# ============================================================ 14 white shawl. silver ring. (SCARE)
@shot(A("White shawl."), epi.T_TITLE, trans="zoom", look="lamp")
def s14_ring(t):
    dur = epi.T_TITLE - A("White shawl.")
    tr = A("Silver ring.") - A("White shawl.")
    o = [BG(K.booth_inside(t, kinds=(), lamp=(800, 1300)))]
    o.append(big_puppet_head("dadi", 540, 1050, 3.0, rot=6 * np.sin(t * 2.2), seed=6000 + 35))
    p = ease(min(1, max(0, (t - tr) / 0.8)))
    return "".join(o), (lerp(1.0, 2.3, p), lerp(540, 590, p), lerp(1020, 1110, p))


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card08(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
