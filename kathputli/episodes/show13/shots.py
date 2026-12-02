"""KATHPUTLI - Show 13 ("The Last Show"). Device: the last show, every device at once.
Opens on "Tomorrow, I perform. Or I hang." (Show 12), ends at dawn: twelve were taken, thirteen came home."""
from shotkit import *
import looks
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end
HUNG = ("munna", "dadi", "ganga", "potter", "vikram", "headwife")


# the fire on the booth: warm and hot but exposed for the puppets (the stock "fire" look blew them out to white)
STAGE_FIRE = dict(looks.LOOKS["fire"], exposure=0.55, key=(1.7, 0.8, 0.3), haze=(0.16, 0.08, 0.05), glow=0.03,
                  bloom_thresh=1.0, rays=0.2, sat=1.2)


def stage(t, puppets, cur=1.0, fire=0.0):
    def pup(tt):
        o = puppets(tt)
        if fire > 0:
            for k in range(7):
                o += KS.flame(tt + k * 0.3, -200 + k * 70, -300, 1.6 * fire, 300 + k)
        return o
    if fire > 0:
        light(540, 1100, 620, 0.8)
    return BG(K.stage_front(t, cur, "well", True, pup))


def P_(kind, x, tt, seed, droop=0.0, slack=0.0, arm_l=None, arm_r=None, s=0.36):
    sw = KC.puppet_sway(tt, seed, 4)
    return KC.puppet(kind, x, -300 - 448 * s, s, sway=sw, arm_l=arm_l if arm_l is not None else -10 + 14 * np.sin(tt * 3 + seed),
                     arm_r=arm_r if arm_r is not None else 10 - 14 * np.sin(tt * 3 + seed), droop=droop, slack=slack,
                     seed=seed, string_top=-1100)


def sickle(x, y, rot, s=1.0):
    blade = [(0, 0)] + [(140 * np.cos(a) - 140, -140 * np.sin(a)) for a in np.linspace(0, 2.6, 10)]
    return g(shape([(-14, 0), (14, 0), (12, 180), (-12, 180)], DP.WOODD, seed=13001, w=3, shade=0.2, hi=0.2) +
             ink(blade, w=14, seed=13002, color="#B8BCC4", taper=(0.05, 0.6)), x, y, rot, s)


# ============================================================ 01 previously: perform, or hang
@shot(0.0, A("The whole"), fx="replay", look="sky")
def s01_recap(t):
    dur = A("The whole")
    pup = KC.puppet("chhoti_both", 540, 900, 1.3, sway=KC.puppet_sway(t, 3, 6), droop=0.4, seed=9, string_top=-900)
    light(540, 1200, 800, 1.2)
    return BG(K3.workshop(t, hung=HUNG)) + pup + FX(previously(t)), cam(t, dur, 0.9, 0.95, (540, 1000), (540, 980))


# ============================================================ 02 the whole village came
@shot(A("The whole"), A("Vikram's mother"), look="night")
def s02_village(t):
    dur = A("Vikram's mother") - A("The whole")
    o = [BG(K.clearing(t, "night", "show", curtain=0.0, torches=[(250, 2000), (1480, 2000)])), K.crowd(t, rows=3)]
    return "".join(o), cam(t, dur, 0.6, 0.7, (720, 1600), (820, 1660))


# ============================================================ 03 Vikram's mother sat in front
@shot(A("Vikram's mother"), A("I lit"), look="night")
def s03_mother(t):
    dur = A("I lit") - A("Vikram's mother")
    o = [BG(K.clearing(t, "night", "show", curtain=0.0, torches=[(250, 2000), (1480, 2000)])), K.crowd(t, rows=3)]
    return "".join(o), cam(t, dur, 1.3, 1.4, (560, 1960), (600, 1960), drift=0.4)


# ============================================================ 04 I lit the lamp
@shot(A("I lit"), A("and I made"), look="lamp")
def s04_lit(t):
    dur = A("and I made") - A("I lit")
    o = [BG(K.stage_front(t, 0.0, "well", t > 0.6))]
    svg, _ = lamp_in_hands(t, "chhoti", "resolve", 520, 2500, 2.2, r=700)
    o.append(svg)
    return "".join(o), cam(t, dur, 1.0, 1.06, (540, 1560), (540, 1540), drift=0.4)   # her face above the caption


# ============================================================ 05 and I made the puppets tell the truth
@shot(A("and I made"), A("The famine."), look="night")
def s05_truth(t):
    dur = A("The famine.") - A("and I made")
    cur = ease(min(1, t / 0.9))
    return stage(t, lambda tt: P_("man", -120, tt, 1) + P_("woman", 120, tt, 2), cur), \
        cam(t, dur, 1.0, 1.1, (540, 980), (540, 940))


@shot(A("The famine."), A("The zamindar's hidden"), trans="zoom", look="night")
def s06_famine(t):
    return stage(t, lambda tt: P_("man", -120, tt, 1, droop=0.7) + P_("woman", 120, tt, 2, droop=0.6)), \
        cam(t, A("The zamindar's hidden") - A("The famine."), 1.3, 1.4, (540, 820), (540, 800), drift=0.3)


@shot(A("The zamindar's hidden"), A("The lie."), trans="cut", look="night")
def s07_grain(t):
    sacks = lambda tt: "".join(g(shape(ellipse_pts(0, 0, 40, 32, n=10), "#C8B080", seed=13100 + k, w=3, shade=0.2,
                                       hi=0.15), 100 + k * 50, -320 - (k // 3) * 40) for k in range(6))
    return stage(t, lambda tt: P_("king", -140, tt, 3, arm_r=-60) + sacks(tt)), \
        cam(t, A("The lie.") - A("The zamindar's hidden"), 1.3, 1.4, (540, 820), (560, 800), drift=0.3)


@shot(A("The lie."), A("A little girl,"), trans="zoom", look="night")
def s08_lie(t):
    return stage(t, lambda tt: P_("king", -160, tt, 3, arm_l=-100) + P_("sutradhar", 140, tt, 4, droop=0.3)), \
        cam(t, A("A little girl,") - A("The lie."), 1.3, 1.4, (540, 820), (540, 800), drift=0.3)


@shot(A("A little girl,"), A("The fire."), trans="cut", look="night")
def s09_girl(t):
    return stage(t, lambda tt: P_("man", -180, tt, 5, arm_r=-40) + P_("chhoti_both", 0, tt, 6, arm_r=-100) +
                 P_("king", 180, tt, 7, arm_l=40)), \
        cam(t, A("The fire.") - A("A little girl,"), 1.2, 1.35, (540, 840), (540, 800), drift=0.3)


@shot(A("The fire."), A("Nobody clapped."), trans="zoom", look=STAGE_FIRE)
def s10_fire(t):
    return stage(t, lambda tt: P_("sutradhar", 0, tt, 4, droop=0.2), fire=min(1, 0.3 + t)), \
        cam(t, A("Nobody clapped.") - A("The fire."), 1.3, 1.5, (540, 840), (540, 800), drift=0.5)


# ============================================================ 11 nobody clapped. nobody breathed.
@shot(A("Nobody clapped."), A("Then I took"), look="night")
def s11_silence(t):
    dur = A("Then I took") - A("Nobody clapped.")
    o = [BG(K.clearing(t, "night", "show", show=lambda tt: P_("sutradhar", 0, tt, 4, droop=0.5),
                       torches=[(250, 2000), (1480, 2000)])), K.crowd(t, rows=3)]
    return "".join(o), cam(t, dur, 0.72, 0.68, (760, 1700), (760, 1680))


# ============================================================ 12 then I took Dadi's sickle, and I cut the strings
@shot(A("Then I took"), A("Every puppet"), look="lamp")
def s12_cut(t):
    dur = A("Every puppet") - A("Then I took")
    tc = A("I cut the strings.") - A("Then I took")
    sw = ease(min(1, max(0, (t - tc) / 0.3)))
    o = [BG(K.stage_front(t, 1.0, "well", True))]
    o.append(bust("chhoti", "resolve", 520, 980, 2.2, t=t, pose={"arm_f": -150 + 120 * sw, "fore_f": -20, "head": -10}))
    o.append(sickle(lerp(760, 300, sw), lerp(520, 900, sw), lerp(-40, 80, sw), 1.4))
    st = "".join(ink([(200 + k * 120, -900), (200 + k * 120 + 4, 700 if sw < 0.5 else 200)], w=2.6, seed=13200 + k,
                     color="#E8DCC0", taper=(0, 0)) for k in range(6))
    o.append(st)
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 960), (540, 940), drift=0.6 + sw)


# ============================================================ 13 every puppet dropped (SCARE)
@shot(A("Every puppet"), A("Across the village,"), look=dict(K3.__dict__.get("HALL_LOOK", {}) or
                                                               {"ambient": (0.16, 0.16, 0.3), "key": (1.9, 1.05, 0.5),
                                                                "haze": (0.12, 0.1, 0.16), "lz": 200, "rays": 0.3,
                                                                "ray_thresh": 0.7, "ray_src": 200, "motes": 80,
                                                                "mote_r": 700, "back_rim": 0.5, "exposure": 0.66,
                                                                "glow": 0.05, "rim": 1.2, "bloom_thresh": 0.92}))
def s13_drop(t):
    dur = A("Across the village,") - A("Every puppet")
    o = [BG(K3.hall(t, rows=2, lamp=(540, 1700), bench=False))]
    sl = ease(min(1, t / 0.5))
    row = ""
    kinds = ("ganga", "potter", "headwife", "vikram", "munna", "dadi")
    for k, kind in enumerate(kinds):
        row += KC.puppet(kind, 40 + k * 200, 900, 0.62, droop=sl, slack=sl, seed=k + 30, string_top=-900)
    o.append(row)
    return "".join(o), cam(t, dur, 0.8, 0.86, (540, 1200), (540, 1300))


# ============================================================ 14 across the village, lamps came on
@shot(A("Across the village,"), A("Ganga woke"), look="night")
def s14_lamps(t):
    dur = A("Ganga woke") - A("Across the village,")
    return BG(K3.village_lamps(t, on=min(1, t / dur * 1.2))), cam(t, dur, 0.6, 0.66, (600, 1350), (640, 1330))


def wake(t, who, expr, dur, seed=0):
    o = [BG(K.room(t, lamp=True, drawings=0, charpai="dadi"))]
    o.append(bust(who, expr, 540, 980, 2.3, t=t, pose={"head": 6 * np.sin(t * 2)}, seed=seed))
    return "".join(o), cam(t, dur, 1.0, 1.06, (540, 1000), (540, 990), drift=0.4)


@shot(A("Ganga woke"), A("Munna."), look="lamp")
def s15_ganga(t):
    return wake(t, "ganga", "smile", A("Munna.") - A("Ganga woke"))


@shot(A("Munna."), A("Vikram."), trans="whip", look="lamp")
def s16_munna(t):
    return wake(t, "munna", "calm", A("Vikram.") - A("Munna."), 1)


@shot(A("Vikram."), A("Dadi."), trans="whip", look="lamp")
def s17_vikram(t):
    return wake(t, "vikram", "calm", A("Dadi.") - A("Vikram."), 2)


@shot(A("Dadi."), A("Dadi held"), trans="whip", look="lamp")
def s18_dadi(t):
    return wake(t, "dadi", "tender", A("Dadi held") - A("Dadi."), 3)


# ============================================================ 19 Dadi held a charred hand, just once... and it turned to ash
@shot(A("Dadi held"), A("By dawn,"), look="night")
def s19_ash(t):
    dur = A("By dawn,") - A("Dadi held")
    ta = A("and it turned") - A("Dadi held")
    fade = ease(min(1, max(0, (t - ta) / 1.2)))
    o = [BG(K.clearing(t, "night", "closed"))]
    hip = 2300 - 152 * 1.1
    da, _ = stand("dadi", hold("dadi", 420, hip, 1.1, {"f": (600, hip - 120)}), "tender", 420, 2300, 1.1, t=t)
    rk, _ = stand("charred", {"arm_f": -60, "fore_f": -20, "head": 8}, "smile", 780, 2320, 1.15, flip=True, t=t, seed=2)
    o.append(da + f'<g opacity="{1 - fade:.2f}">' + rk + '</g>')
    rng = np.random.default_rng(int(t * 15))
    ash = "".join(dot(780 + rng.uniform(-200, 200), 1700 - fade * rng.uniform(0, 900) + rng.uniform(-300, 300),
                      rng.uniform(2, 6), "#C8C0B8") for _ in range(int(140 * fade)))
    o.append(ash)
    light(600, 1600, 600, 0.9)
    return "".join(o), cam(t, dur, 0.9, 0.98, (600, 1700), (620, 1660))


# ============================================================ 20 by dawn, the booth was gone
@shot(A("By dawn,"), A("I counted."), look="dawn")
def s20_gone(t):
    dur = A("I counted.") - A("By dawn,")
    o = [BG(K.clearing(t, "dawn", None))]
    ch, _ = stand("chhoti", {"head": 6}, "calm", 420, 2200, 0.9, t=t)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.66, 0.72, (700, 1600), (760, 1560))


# ============================================================ 21 I counted. Twelve were taken.
@shot(A("I counted."), A("Thirteen came"), look="paper")
def s21_count(t):
    dur = A("Thirteen came") - A("I counted.")
    tally = "".join(KS.chalk([(-300 + k * 50, 40), (-300 + k * 50 + 6, 180)], 5, 13300 + k) for k in range(min(12, int(t * 8))))
    sl = KS.slate([("Taken: 12", 80)], t * 0.8, tally, write_speed=12)
    return BG(table_set(t, (1000, 500)) + K.PL(g(sl, 540, 1000, -2, 1.1), 1.0)), cam(t, dur, 1.0, 1.06, (540, 1000), (540, 990))


# ============================================================ 22 thirteen came home. (SCARE: one more figure in the doorway)
@shot(A("Thirteen came"), epi.T_TITLE, look="dawn")
def s22_thirteen(t):
    dur = epi.T_TITLE - A("Thirteen came")
    o = [BG(K.doorstep(t, "dawn", lamp=True, door_open=1.0, lane_people=False))]
    da, _ = stand("dadi", {"head": -4}, "tender", 380, 1600, 1.1, t=t)
    ch, _ = stand("chhoti", {"head": 6}, "calm", 700, 1650, 0.8, flip=True, t=t, seed=2)
    mu, _ = stand("munna", {"head": -4}, "calm", 560, 1660, 0.7, flip=True, t=t, seed=3)
    gr, _ = stand("gauri", {"head": 10}, "calm", 230, 1610, 0.78, t=t, seed=4)
    a = ease(min(1, max(0, (t - 1.0) / 1.5)))
    o.append(f'<g opacity="{0.25 + 0.6 * a:.2f}">' + gr + '</g>' + da + mu + ch)
    p = ease(min(1, max(0, (t - 1.0) / (dur - 1.0))))
    return "".join(o), (lerp(0.8, 1.6, p), lerp(520, 260, p), lerp(1250, 1180, p))


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card13(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
