"""KATHPUTLI - Show 3 ("The Desert Mail"). Device: 1912 newspaper clippings from the school cupboard.
Opens on Show 2's last line (the fire), ends on the silver ring in the photograph: Dadi's ring."""
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end
SCHOOL = dict(ambient=(0.5, 0.48, 0.5), key=(1.3, 1.0, 0.7), haze=(0.6, 0.5, 0.4), rays=0.3, ray_thresh=0.75,
              ray_src=300, motes=60, mote_r=700, back_rim=0.3, exposure=0.68, glow=0.03, rim=0.9, bloom_thresh=0.95,
              sat=1.05)


def paper_doc(t, svg, x=540, y=1000, rot=0.0, s=1.0, lamp=None):
    return BG(table_set(t, lamp) + K.PL(g(svg, x, y, rot, s), 1.0))


def desert_night(t, hz=1250):
    return (K.PL(DP.sky("night", hz, light=(1500, 300)), 0) + K.PL(DP.far_hills("night", hz), 0.1, 2.0, 0.3) +
            K.PL(KS.dunes(hz, night=True), 0.6, 0.6, 0.05))


# ============================================================ 01 previously: "I watched him burn."
@shot(0.0, A("Dadi wouldn't"), fx="replay", look="fire")
def s01_recap(t):
    dur = A("Dadi wouldn't")
    o = [BG(K3.fire_night(t, burn=1.0)), FX(previously(t))]
    return "".join(o), cam(t, dur, 0.9, 1.0, (K.BX, 1480), (K.BX, 1420))


# ============================================================ 02 Dadi wouldn't say another word
@shot(A("Dadi wouldn't"), A("So I opened"), look="lamp")
def s02_silent(t):
    dur = A("So I opened") - A("Dadi wouldn't")
    o = [BG(K.room(t, lamp=True, drawings=1, charpai="dadi"))]
    da, _ = stand("dadi", {"head": -14}, "broken", 1180, 1900, 1.05, t=t)
    ch, _ = stand("chhoti", {"head": 8}, "wary", 420, 1960, 0.95, t=t, seed=2)
    o.append(da + ch)
    return "".join(o), cam(t, dur, 0.8, 0.86, (780, 1420), (760, 1400))


# ============================================================ 03 so I opened the school cupboard
@shot(A("So I opened"), A("where the master"), look=SCHOOL)
def s03_cupboard(t):
    dur = A("where the master") - A("So I opened")
    op = ease(min(1, max(0, (t - 0.4) / 0.9)))
    o = [BG(K3.school(t, open_=round(op, 2)))]
    hip = 1920 - 132 * 1.0
    pose = hold("chhoti", 900, hip, 1.0, {"f": (lerp(1000, 1060, op), 1100)})
    ch, _ = stand("chhoti", pose, "curious", 900, 1920, 1.0, t=t)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.66, 0.74, (720, 1200), (900, 1140))


# ============================================================ 04 where the master kept old newspapers
@shot(A("where the master"), A("The Desert Mail."), look=SCHOOL)
def s04_bundles(t):
    dur = A("The Desert Mail.") - A("where the master")
    return BG(K3.school(t, open_=1.0)), cam(t, dur, 1.3, 1.45, (1300, 900), (1300, 1200), drift=0.5)


# ============================================================ 05 The Desert Mail. Nineteen twelve.
@shot(A("The Desert Mail."), A("A famine."), trans="zoom", look="paper")
def s05_masthead(t):
    dur = A("A famine.") - A("The Desert Mail.")
    p = ease(min(1, t / dur))
    return paper_doc(t, newspaper(0), 540, 1100, -2, 1.1, lamp=(980, 360)), \
        (lerp(1.9, 1.5, p), lerp(540, 540, p), lerp(560, 640, p))


# ============================================================ 06 a famine
@shot(A("A famine."), A("Grain stolen"), fx="replay", look="day")
def s06_famine(t):
    dur = A("Grain stolen") - A("A famine.")
    crack = "".join(ink([(x, y), (x + 60, y + 30), (x + 40, y + 90), (x + 110, y + 130)], w=3, seed=4000 + k,
                        color=DP.MUD_SH) for k, (x, y) in enumerate(
        [(-300 + (k * 211) % 1700, 1400 + (k * 137) % 1400) for k in range(40)]))
    o = [BG(K._back("day", 1150, (1300, 300), seeds=(81, 83)) +
            K.PL(DP.ground("dawn", 1200) + crack + g(DP.khejri(1.2, 85, "dawn"), 900, 1700, 0, 1.4) +
                 g(DP.pots(86, 2), 300, 2000, 0, 1.8) + g(DP.goat(87, PAPER), 600, 2200, 80, 1.2), 1.0))]
    return "".join(o), cam(t, dur, 0.7, 0.78, (540, 1500), (560, 1560))


# ============================================================ 07 grain stolen from the zamindar
@shot(A("Grain stolen"), A("A travelling"), fx="replay", look="dawn")
def s07_grain(t):
    dur = A("A travelling") - A("Grain stolen")
    sacks = "".join(shape(ellipse_pts(300 + k * 120 + (k // 4) * 40, 2050 - (k // 4) * 90, 70, 56, n=12), "#C8B080",
                          seed=4100 + k, w=4, shade=0.25, hi=0.15, tex="ticks", tex_n=6) for k in range(10))
    o = [BG(K3.haveli_ext(t) + K.PL(sacks, 1.0))]
    vk, _ = stand("vikram", {"head": -6, "arm_f": -60}, "smug", 820, 2140, 1.05, flip=True, t=t)
    o.append(vk)
    return "".join(o), cam(t, dur, 0.6, 0.7, (560, 1500), (600, 1600))


# ============================================================ 08 a travelling puppeteer accused
@shot(A("A travelling"), A("Ramkishan."), fx="replay", look="dawn")
def s08_accused(t):
    dur = A("Ramkishan.") - A("A travelling")
    o = [BG(K.clearing(t, "dawn", "closed", villagers=False))]
    rk, _ = stand("ramkishan", {"head": 6, "arm_f": 30}, "fear", 760, 2200, 1.0, t=t)
    gr, _ = stand("gauri", {"head": 10}, "terror", 600, 2230, 0.8, t=t, seed=2)
    acc = ""
    for k, x in enumerate((140, 1260, 1420)):
        s, _ = stand("potter" if k != 1 else "bapu", {"arm_f": -95, "fore_f": 0, "head": 4}, "stern", x, 2300, 1.0,
                     flip=x > 760, t=t, seed=3 + k)
        acc += s
    o.append(rk + gr + acc)
    return "".join(o), cam(t, dur, 0.66, 0.74, (760, 1700), (760, 1660))


# ============================================================ 09 Ramkishan. (a gentle man)
@shot(A("Ramkishan."), A("They burned"), fx="replay", look="dawn")
def s09_face(t):
    dur = A("They burned") - A("Ramkishan.")
    o = [BG(K.clearing(t, "dawn", "closed", villagers=False))]
    o.append(bust("ramkishan", "calm", 540, 780, 2.2, t=t, pose={"head": 4}))
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 1000), (540, 980), drift=0.4)


# ============================================================ 10 they burned his booth... with him inside
@shot(A("They burned"), A("His little"), fx="replay", look="fire")
def s10_burn(t):
    dur = A("His little") - A("They burned")
    return BG(K3.fire_night(t, burn=min(1, 0.2 + t / 1.5))), cam(t, dur, 0.8, 1.05, (K.BX, 1500), (K.BX, 1380))


# ============================================================ 11 his little daughter ran into the desert
@shot(A("His little"), A("Never found."), fx="replay", look="night")
def s11_ran(t):
    dur = A("Never found.") - A("His little")
    x = lerp(500, 820, t / dur)
    gr, _ = stand("gauri", walk(t * 9, 26, {"head": -10}), "terror", x, lerp(2300, 1700, t / dur), lerp(0.7, 0.42, t / dur),
                  flip=False, t=t)
    o = [BG(desert_night(t)), gr]
    light(1500, 300, 1800, 0.4)
    light(-200, 2600, 900 * K.flick(t), 0.7)      # the fire behind her, off frame
    return "".join(o), cam(t, dur, 0.74, 0.8, (560, 1700), (680, 1560))


# ============================================================ 12 never found
@shot(A("Never found."), A("Twelve villagers"), fx="replay", look="night")
def s12_never(t):
    dur = A("Twelve villagers") - A("Never found.")
    o = [BG(desert_night(t) + K.PL(KS.footprints(540, 2600, 760, 1500, 10, seed=4, col="#1A2040"), 1.0))]
    light(1500, 300, 1800, 0.4)
    return "".join(o), cam(t, dur, 0.72, 0.68, (600, 1700), (620, 1500))


# ============================================================ 13 twelve villagers stood and watched
@shot(A("Twelve villagers"), A("I read"), fx="replay", look="fire")
def s13_watched(t):
    dur = A("I read") - A("Twelve villagers")
    return BG(K3.fire_night(t + 2, burn=0.8)), cam(t, dur, 0.62, 0.7, (700, 1800), (760, 1820))


# ============================================================ 14 I read their names
@shot(A("I read"), A("Every family"), look="paper")
def s14_names(t):
    dur = A("Every family") - A("I read")
    p = ease(min(1, t / dur))
    return paper_doc(t, newspaper(0, photo=True, names=True), 540, 1100, -2, 1.1, lamp=(980, 360)), \
        (1.5, lerp(420, 450, p), lerp(860, 880, p))     # names column (x 120-420) stays fully in frame


# ============================================================ 15 every family taken
@shot(A("Every family"), A("At the bottom"), look=SCHOOL)
def s15_taken(t):
    dur = A("At the bottom") - A("Every family")
    o = [BG(K3.school(t, 1.0))]
    o.append(bust("chhoti", "terror", 560, 980, 2.1, t=t, pose={"head": -6}))
    return "".join(o), cam(t, dur, 1.0, 1.08, (560, 1000), (560, 980), drift=0.4)


# ============================================================ 16 at the bottom, a photograph of the crowd
@shot(A("At the bottom"), A("In the front"), look="paper")
def s16_photo(t):
    dur = A("In the front") - A("At the bottom")
    p = ease(min(1, t / dur))
    return paper_doc(t, newspaper(0), 540, 1100, -2, 1.1, lamp=(980, 360)), \
        (lerp(1.2, 1.9, p), lerp(540, 560, p), lerp(1000, 1460, p))


# ============================================================ 17 in the front row stood a little girl
@shot(A("In the front"), A("Pointing."), trans="zoom", look="paper")
def s17_girl(t):
    dur = A("Pointing.") - A("In the front")
    light(560, 900, 1300, 1.1)
    return BG(K.PL(g(photo_girl(0.0), 540, 960, 0, 1.0), 1.0)), cam(t, dur, 1.0, 1.1, (540, 1100), (560, 1060), drift=0.3)


# ============================================================ 18 pointing. (SCARE)
@shot(A("Pointing."), A("On her nose"), look="paper")
def s18_point(t):
    dur = A("On her nose") - A("Pointing.")
    light(760, 900, 1300, 1.1)
    # her face and the stretched arm together, so "pointing" reads
    return BG(K.PL(g(photo_girl(0.0), 540, 960, 0, 1.0), 1.0)), cam(t, dur, 1.1, 1.25, (700, 1000), (760, 960), drift=0.3)


# ============================================================ 19 on her nose... a silver ring
@shot(A("On her nose"), A("Dadi's ring."), trans="zoom", look="paper")
def s19_ring(t):
    dur = A("Dadi's ring.") - A("On her nose")
    tr = A("a silver ring.") - A("On her nose")
    gl = ease(min(1, max(0, (t - tr) / 0.5)))
    p = ease(min(1, t / dur))
    light(562, 1080, 900, 1.2)
    return BG(K.PL(g(photo_girl(gl), 540, 960, 0, 1.0), 1.0)), (lerp(1.6, 3.2, p), lerp(560, 562, p), lerp(1060, 1100, p))


# ============================================================ 20 Dadi's ring. (SCARE, match cut to her face)
@shot(A("Dadi's ring."), epi.T_TITLE, trans="zoom", look="lamp")
def s20_dadi(t):
    dur = epi.T_TITLE - A("Dadi's ring.")
    o = [BG(K.room(t, lamp=True, drawings=1, charpai="dadi"))]
    o.append(bust("dadi", "haunted", 540, 980, 2.6, t=t, pose={"head": 2}))
    return "".join(o), cam(t, dur, 1.3, 1.55, (600, 940), (620, 930), drift=0.3)


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card03(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
