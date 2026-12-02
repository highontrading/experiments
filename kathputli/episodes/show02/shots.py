"""KATHPUTLI - Show 2 ("The Patterns"). Device: the carver's pattern sheets.
Opens where Show 1 ended (under the stage, the box open) and ends on Dadi: "I watched him burn." """
from shotkit import *
import looks
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end
NAMES = [("Ganga", "ganga"), ("the potter", "potter"), ("the headman's wife", "headwife"), ("Dhanno", "woman"),
         ("Bhola", "man"), ("Raghu", "king"), ("Sitara", "dancer"), ("Vikram", "vikram"), ("Munna", "munna"),
         ("Sugna", "dadi"), ("Hari", "man"), ("Kesar", "woman")]


def sheets_table(t, focus=None, spread=1.0, shown=12):
    """the twelve named patterns spread on the table, the thirteenth on top"""
    o = []
    for k in range(min(shown, 12)):
        r, c = divmod(k, 4)
        x = 40 + c * 340 + 20 * np.sin(k * 2.1)
        y = 600 + r * 520 + 30 * np.cos(k * 1.3)
        o.append(g(pattern_sheet(NAMES[k][0], NAMES[k][1], seed=k), lerp(540, x, spread), lerp(1200, y, spread),
                   (k % 5 - 2) * 3, 0.5))
    return "".join(o)


def table_doc(t, svg, x=540, y=1000, rot=0.0, s=1.0, lamp=(1000, 520)):
    return BG(table_set(t, lamp) + K.PL(g(svg, x, y, rot, s), 1.0))


# ============================================================ 01 previously: my face, in a box under the stage
@shot(0.0, A("Beneath it"), fx="replay", look="lamp")
def s01_recap(t):
    dur = A("Beneath it")
    o = [BG(K.under_stage(t, lid=1.0, lamp=(760, 1600)))]
    o.append(g(KC.puppet_head("chhoti", 6100), 540, 1660, 0, 1.0))
    o.append(FX(previously(t)))
    return "".join(o), cam(t, dur, 1.3, 1.6, (560, 1560), (540, 1600))


# ============================================================ 02 beneath it lay thirteen paper patterns
@shot(A("Beneath it"), A("the kind"), look="lamp")
def s02_beneath(t):
    dur = A("the kind") - A("Beneath it")
    lift = ease(min(1, t / 1.6))
    o = [BG(K.under_stage(t, lid=1.0))]
    o.append(g(pattern_sheet("the daughter", "chhoti", seed=12), 540, 1660 - 240 * lift, -4 + 6 * lift, 0.34))
    ch, _ = chhoti_lamp(t, 980, 2080, 0.95, "wary", flip=True, r=640, gain=1.4)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.95, 1.15, (640, 1540), (620, 1460))


# ============================================================ 03 the kind a carver draws before he cuts the wood
@shot(A("the kind"), A("Dated"), look="paper")
def s03_carver(t):
    dur = A("Dated") - A("the kind")
    return table_doc(t, sheets_table(t, spread=ease(min(1, t / 1.5))), 0, 0), cam(t, dur, 0.62, 0.7, (560, 1300), (600, 1220))


# ============================================================ 04 dated nineteen twelve
@shot(A("Dated"), A("Twelve had"), trans="zoom", look="paper")
def s04_dated(t):
    dur = A("Twelve had") - A("Dated")
    return table_doc(t, pattern_sheet("Ganga", "ganga", seed=0), 540, 1100, -3, 1.2), \
        cam(t, dur, 2.0, 2.3, (800, 650), (820, 640), drift=0.3)


# ============================================================ 05 twelve had names
@shot(A("Twelve had"), A("Ganga."), look="paper")
def s05_twelve(t):
    dur = A("Ganga.") - A("Twelve had")
    return table_doc(t, sheets_table(t), 0, 0), cam(t, dur, 0.66, 0.72, (420, 1200), (680, 1160))


def name_sheet(t, k, dur):
    nm, kind = NAMES[k] if k < 12 else ("the daughter", "chhoti")
    # framed high so the handwritten name lands above the caption band, not under it
    return table_doc(t, pattern_sheet(nm, kind, seed=k), 540, 1020, (k % 3 - 1) * 3, 1.25), \
        cam(t, dur, 1.0, 1.08, (540, 1240), (540 + 20 * (k % 2 * 2 - 1), 1250), drift=0.4)


@shot(A("Ganga."), A("The potter."), trans="whip", look="paper")
def s06_ganga(t):
    return name_sheet(t, 0, A("The potter.") - A("Ganga."))


@shot(A("The potter."), A("The headman's"), trans="whip", look="paper")
def s07_potter(t):
    return name_sheet(t, 1, A("The headman's") - A("The potter."))


@shot(A("The headman's"), A("The thirteenth"), trans="whip", look="paper")
def s08_headwife(t):
    return name_sheet(t, 2, A("The thirteenth") - A("The headman's"))


# ============================================================ 09 the thirteenth just said... the daughter
@shot(A("The thirteenth"), A("And it was"), trans="whip", look="paper")
def s09_daughter(t):
    dur = A("And it was") - A("The thirteenth")
    svg, c = name_sheet(t, 12, dur)
    return svg, cam(t, dur, 1.0, 1.5, (540, 1240), (540, 1400), drift=0.3)     # push in toward "the daughter"


# ============================================================ 10 and it was my face
@shot(A("And it was"), A("That night,"), look="lamp")
def s10_myface(t):
    dur = A("That night,") - A("And it was")
    o = [BG(K.room(t, lamp=False, drawings=1, charpai="dadi"))]
    svg, _ = lamp_in_hands(t, "chhoti", "shock" if t > 0.4 else "wary", 500, 1900, 2.0, r=700)
    o.append(svg)
    o.append(g(pattern_sheet("the daughter", "chhoti", seed=12), 830, 1300, 8, 0.55))
    return "".join(o), cam(t, dur, 1.0, 1.1, (560, 980), (560, 940), drift=0.4)


# ============================================================ 11 that night, Bapu laughed
@shot(A("That night,"), A("and went"), look="dusk")
def s11_bapu(t):
    dur = A("and went") - A("That night,")
    o = [BG(K.doorstep(t, "night", lamp=True, door_open=1.0, lane_people=False))]
    lf = 0.5 + 0.5 * np.sin(t * 9)
    svg, _ = stand("bapu", {"head": -10 + 6 * lf, "arm_f": -30 - 20 * lf, "fore_f": -40}, "laugh", 620, 1620, 1.1, t=t)
    da, _ = stand("dadi", {"head": 8}, "stern", 330, 1600, 1.05, t=t, seed=2)
    ch, _ = stand("chhoti", {"head": 6}, "wary", 820, 1660, 0.78, flip=True, t=t, seed=3)
    o.append(da + svg + ch)
    return "".join(o), cam(t, dur, 0.8, 0.9, (560, 1240), (600, 1220))


# ============================================================ 12 and went to the show
@shot(A("and went"), A("The potter's puppet"), look="night")
def s12_show(t):
    dur = A("The potter's puppet") - A("and went")
    o = [BG(K.clearing(t, "night", "show", show=lambda tt: show_puppet(tt, "potter", x=20),
                       torches=[(250, 2000), (1480, 2000)]))]
    o.append(K.crowd(t, rows=2, skip=((1, 2),)))
    x = lerp(-150, 260, ease(min(1, t / dur)))
    svg, _ = stand("bapu", walk(t * 6, 16, {"head": -6}), "smile", x, 2560, 1.1, t=t)
    pt, _ = stand("potter", {"head": 8}, "calm", 1180, 2420, 1.0, flip=True, t=t, seed=2)
    o.append(pt + svg)
    return "".join(o), cam(t, dur, 0.74, 0.82, (520, 1860), (640, 1800))


# ============================================================ 13 the potter's puppet fell
@shot(A("The potter's puppet"), A("By morning,"), trans="zoom", look="night")
def s13_fell(t):
    dur = A("By morning,") - A("The potter's puppet")
    tf = A("fell.") - A("The potter's puppet")
    sl = min(1, max(0, (t - tf) / 0.35))
    pup = lambda tt: show_puppet(tt, "potter", x=50, droop=0.2 + 0.8 * sl, slack=sl)
    return BG(K.stage_front(t, 1.0, "well", True, pup)), cam(t, dur, 1.5, 1.8, (620, 800), (640, 760), drift=0.5)


# ============================================================ 14 by morning, the potter was gone
@shot(A("By morning,"), A("And in the box,"), look="dawn")
def s14_gone(t):
    dur = A("And in the box,") - A("By morning,")
    return BG(K3.potter_yard(t, "dawn")), cam(t, dur, 0.72, 0.9, (480, 1500), (600, 1720))


# ============================================================ 15 and in the box, one eyebrow painted
@shot(A("And in the box,"), A("I showed"), look="lamp")
def s15_brow(t):
    dur = A("I showed") - A("And in the box,")
    tb = A("one eyebrow") - A("And in the box,")
    kind = "chhoti" if t < tb else "chhoti_brow"
    o = [BG(K.under_stage(t, lid=1.0, lamp=(780, 1560)))]
    o.append(g(KC.puppet_head(kind, 6100), 540, 1660, 0, 1.0))
    p = ease(min(1, max(0, (t - tb + 0.6) / 0.9)))
    return "".join(o), (lerp(1.2, 3.2, p), lerp(560, 520, p), lerp(1560, 1560, p))


# ============================================================ 16 I showed Dadi the patterns
@shot(A("I showed"), A("She didn't"), look="lamp")
def s16_showed(t):
    dur = A("She didn't") - A("I showed")
    o = [BG(K.room(t, lamp=True, drawings=1, charpai="dadi"))]
    da, _ = stand("dadi", {"head": 10, "arm_f": -20}, "guarded", 1040, 1880, 1.15, flip=True, t=t)
    reach = ease(min(1, t / 0.8))
    hip = 1900 - 132 * 0.95
    px, py = lerp(640, 760, reach), 1500
    pose = hold("chhoti", 520, hip, 0.95, {"f": (px, py)})
    ch, _ = stand("chhoti", pose, "wary", 520, 1900, 0.95, t=t)
    o.append(da + ch + g(pattern_sheet("the daughter", "chhoti", seed=12), px + 60, py - 40, 6, 0.32) +
             hand_over(pose, "f", px, py, 0.95))
    return "".join(o), cam(t, dur, 0.8, 0.9, (760, 1380), (800, 1360))


# ============================================================ 17 she didn't look at my face
@shot(A("She didn't"), A("She looked at"), look="lamp")
def s17_eyes(t):
    dur = A("She looked at") - A("She didn't")
    o = [BG(K.room(t, lamp=True, drawings=1, charpai="dadi"))]
    o.append(bust("dadi", "haunted", 560, 900, 2.3, t=t, pose={"head": 12}))
    return "".join(o), cam(t, dur, 1.0, 1.08, (560, 960), (560, 940), drift=0.4)


# ============================================================ 18 she looked at the corner. at the name.
@shot(A("She looked at"), A("Ramkishan."), trans="cut", look="paper")
def s18_corner(t):
    dur = A("Ramkishan.") - A("She looked at")
    sheet = pattern_sheet("the daughter", "chhoti", seed=12) + \
        P.text("Ramkishan", 250, 410, 40, "#4A1A10", family="Caveat", weight=700, anchor="end", rot=-4)
    p = ease(min(1, t / dur))
    return table_doc(t, sheet, 540, 1000, -3, 1.2), (lerp(1.2, 2.3, p), lerp(560, 760, p), lerp(1220, 1500, p))


# ============================================================ 19 Ramkishan. (SCARE)
@shot(A("Ramkishan."), A("Her lamp"), trans="zoom", look="paper")
def s19_name(t):
    dur = A("Her lamp") - A("Ramkishan.")
    sheet = paper(1200, 600, 9990, "#E2D2AE") + P.text("Ramkishan", 0, 60, 190, "#4A1A10", family="Caveat", weight=700,
                                                        rot=-4)
    return table_doc(t, sheet, 540, 960, 0, 1.0), cam(t, dur, 1.0, 1.15, (540, 960), (540, 940), drift=0.6)


# ============================================================ 20 her lamp fell from her hand
@shot(A("Her lamp"), A("He can't"), look="lamp")
def s20_lampfall(t):
    dur = A("He can't") - A("Her lamp")
    tf = 0.5
    fall = ease(min(1, max(0, (t - tf) / 0.6)))
    o = [BG(K.room(t, lamp=False, drawings=1, charpai="dadi"))]
    o.append(bust("dadi", "broken", 560, 860, 2.0, t=t, pose={"head": -6, "arm_f": -40, "fore_f": -30}))
    lx, ly = 700, lerp(1380, 2300, fall * fall)
    o.append(g(KS.diya(t, 0, 0, 2.2, seed=3, lit=fall < 0.9), lx, ly, 200 * fall))
    light(lx, ly - 60, 900 * (1 - 0.5 * fall), 1.6)
    return "".join(o), cam(t, dur, 1.0, 0.92, (560, 1100), (560, 1300), drift=0.4)


# ============================================================ 21 "he can't be back," she whispered
@shot(A("He can't"), A("I watched"), look="lamp")
def s21_whisper(t):
    dur = A("I watched") - A("He can't")
    o = [BG(K.room(t, lamp=False, drawings=1, charpai="dadi"))]
    o.append(bust("dadi", "haunted", 540, 960, 2.4, t=t, pose={"head": 4}))
    o.append(g(KS.diya(t, 0, 0, 2.2, seed=3), 760, 2000, 160))
    light(760, 1960, 900, 1.2)     # the fallen lamp, lighting her from below
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 1000), (540, 960), drift=0.4)


# ============================================================ 22 "I watched him burn." (SCARE)
# the burn is graded hot rather than sepia: deep night, an orange key, the watchers as dark silhouettes
BURN = dict(looks.LOOKS["fire"], ambient=(0.08, 0.05, 0.09), key=(2.6, 0.95, 0.25), haze=(0.12, 0.04, 0.02),
            exposure=0.72, glow=0.08, rim=2.0, motes=260, mote_r=820, mote_col=(1.0, 0.45, 0.1), rays=0.45,
            bloom_thresh=0.85, sat=1.35)


def embers(t, x0, y0, n=46, seed=22):
    """sparks lifting off the fire on the heat, drifting and winking out"""
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        life = rng.uniform(1.4, 2.6)
        ph = ((t + rng.uniform(0, life)) % life) / life
        x = x0 + rng.uniform(-300, 300) + 60 * np.sin(t * rng.uniform(1, 2.5) + k) * ph
        y = y0 - ph * rng.uniform(500, 1100)
        r = rng.uniform(6, 13) * (1 - 0.5 * ph)
        a = round(float((1 - ph) * rng.uniform(0.6, 1.0)), 2)
        col = "#EDB65C" if k % 3 == 0 else "#D86A4C"
        o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{col}" opacity="{a}"/>')
    return "".join(o)


@shot(A("I watched"), epi.T_TITLE, trans="zoom", look=BURN)
def s22_burn(t):
    dur = epi.T_TITLE - A("I watched")
    return BG(K3.fire_night(t, burn=min(1, 0.3 + t / 1.2))) + FX(embers(t, K.BX, K.BOOTH_Y - 300)), \
        cam(t, dur, 0.85, 1.05, (K.BX, 1500), (K.BX, 1400))


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card02(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
