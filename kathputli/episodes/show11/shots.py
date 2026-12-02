"""KATHPUTLI - Show 11 ("Above the Sky"). Device: every past show flickering by on the climb.
Opens on Munna pulled into the dark (Show 10), ends on the carver turning: "Beti... you came home." """
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end
HALL = dict(ambient=(0.16, 0.16, 0.3), key=(1.9, 1.05, 0.5), haze=(0.12, 0.1, 0.16), lz=200, rays=0.3, ray_thresh=0.7,
            ray_src=200, motes=80, mote_r=700, back_rim=0.5, exposure=0.66, glow=0.05, rim=1.2, bloom_thresh=0.92,
            sat=1.05)
HUNG = ("munna", "dadi", "ganga", "potter", "vikram", "headwife")


def climber(t, x=540, feet=2350, s=1.6, expr="resolve"):
    ph = t * 3.2
    pose = {"arm_f": -165 + 12 * np.sin(ph), "arm_b": -160 - 12 * np.sin(ph), "fore_f": -5, "fore_b": -5,
            "leg_f": 26 * np.sin(ph), "leg_b": -26 * np.sin(ph), "head": -16}
    svg, _ = stand("chhoti", pose, expr, x, feet - 20 * np.sin(ph), s, t=t)
    light(x + 200, feet - 700 * s / 1.6, 900, 1.0)      # moonlight on her from above the clouds
    return svg


def climb_shot(t, prog0, prog1, dur, past=False, expr="resolve"):
    p = lerp(prog0, prog1, min(1, t / dur))
    o = [BG(K3.sky_climb(t, p, past=past)), climber(t, expr=expr)]
    return "".join(o), cam(t, dur, 0.78, 0.84, (540, 1620), (540, 1580), drift=0.4)   # her face above the captions


def carver(t, x, feet, s, expr="calm", flip=False, knife=True, head=None):
    hip = feet - (146 + 32) * s
    d = -1 if flip else 1
    hx, hy = x + d * 150 * s, hip - 180 * s
    pose = hold("charred", x, hip, s, {"f": (hx, hy), "b": (hx - d * 20 * s, hy + 30 * s)}, flip=flip)
    pose["head"] = head if head is not None else 10
    svg, _ = stand("charred", pose, expr, x, feet, s, flip=flip, t=t)
    o = svg + g(KC.puppet_head("chhoti_both", 6300), hx, hy + 10 * s, -60 * d, 0.3 * s)
    if knife:
        o += ink([(hx - d * 20 * s, hy + 30 * s), (hx + d * 30 * s, hy - 10 * s)], w=6 * s, seed=11010, color="#C8C8D0")
    o += hand_over(pose, "f", hx, hy, s, flip=flip) + hand_over(pose, "b", hx - d * 20 * s, hy + 30 * s, s, flip=flip, seed=1)
    return o


# ============================================================ 01 previously: a string took Munna up into the dark
@shot(0.0, A("So I grabbed"), fx="replay", look=HALL)
def s01_recap(t):
    dur = A("So I grabbed")
    from kshots import chhoti_lamp as _cl
    mu, hip = stand("munna", {"arm_f": -170, "head": -20}, "shock", 440, 1500 - 300 * t, 0.86, t=t, seed=3)
    o = [BG(K3.hall(t, eyes=1.0, lamp=None, bench=False)), mu]
    o.append(ink([(448, 1500 - 300 * t - 280), (452, -2000)], w=2.6, seed=10010, color="#E8DCC0", taper=(0, 0)))
    ch, _ = _cl(t, 640, 1980, 1.0, "terror", r=700, gain=1.4)
    o.append(ch)
    o.append(FX(previously(t)))
    return "".join(o), cam(t, dur, 0.66, 0.64, (520, 1300), (520, 1100))


# ============================================================ 02 so I grabbed the strings. And I climbed.
@shot(A("So I grabbed"), A("Past the booth."), look="sky")
def s02_grab(t):
    return climb_shot(t, 0.0, 0.12, A("Past the booth.") - A("So I grabbed"))


@shot(A("Past the booth."), A("Past the banyan."), look="sky")
def s03_booth(t):
    return climb_shot(t, 0.12, 0.3, A("Past the banyan.") - A("Past the booth."))


@shot(A("Past the banyan."), A("Past the stars."), trans="whip", look="sky")
def s04_banyan(t):
    return climb_shot(t, 0.3, 0.55, A("Past the stars.") - A("Past the banyan."))


@shot(A("Past the stars."), A("Every show"), trans="whip", look="sky")
def s05_stars(t):      # the past-show cards start streaming in here and carry on through s06
    return climb_shot(t, 0.55, 0.85, A("Every show") - A("Past the stars."), past=t + 1e-3)


# ============================================================ 06 every show flickered past me
@shot(A("Every show"), A("The well."), trans="cut", look="sky")
def s06_flicker(t):
    dur = A("The well.") - A("Every show")
    o = [BG(K3.sky_climb(t, 0.9, past=t + A("Every show") - A("Past the stars."))), climber(t)]
    return "".join(o), cam(t, dur, 0.62, 0.66, (540, 1600), (540, 1580))


@shot(A("The well."), A("The patterns."), trans="cut", fx="replay", look="dawn")
def s07_well(t):
    return BG(K.well(t, "dawn", pots=True, villagers=False)), cam(t, A("The patterns.") - A("The well."), 0.9, 1.0,
                                                                   (540, 1450), (540, 1430))


@shot(A("The patterns."), A("The fire."), trans="cut", fx="replay", look="paper")
def s08_patterns(t):
    return BG(table_set(t, (1000, 400)) + K.PL(g(pattern_sheet("the daughter", "chhoti", seed=12), 540, 1000, -3, 1.2),
                                              1.0)), cam(t, A("The fire.") - A("The patterns."), 1.0, 1.06, (540, 1000),
                                                         (540, 990))


@shot(A("The fire."), A("The record."), trans="cut", fx="replay", look="fire")
def s09_fire(t):
    return BG(K3.fire_night(t, 1.0)), cam(t, A("The record.") - A("The fire."), 0.9, 1.0, (K.BX, 1500), (K.BX, 1460))


@shot(A("The record."), A("At the top"), trans="cut", fx="replay", look="lamp")
def s10_record(t):
    return BG(K.room(t, lamp=True, drawings=5, charpai="dadi", gramophone=True, record_spin=t)), \
        cam(t, A("At the top") - A("The record."), 1.3, 1.4, (420, 1760), (420, 1740))


# ============================================================ 11 at the top was a workshop
@shot(A("At the top"), A("Wood shavings."), look="sky")
def s11_top(t):
    dur = A("Wood shavings.") - A("At the top")
    rise = ease(min(1, t / 1.2))
    o = [BG(K3.workshop(t, hung=HUNG))]
    o.append(carver(t, 900, 2350, 1.05, "side", flip=False, head=0))
    ch, _ = stand("chhoti", {"head": 8, "arm_f": -40}, "wary", 220, lerp(2700, 2280, rise), 1.0, t=t, seed=2)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.56, 0.62, (560, 1500), (620, 1520))


# ============================================================ 12 wood shavings. paint. the smell of smoke.
@shot(A("Wood shavings."), A("On the walls"), look="sky")
def s12_details(t):
    dur = A("On the walls") - A("Wood shavings.")
    p = ease(min(1, t / dur))
    smoke = DP.smoke(t, 850, 1600, 1.2, 5, "#7A7068", 0.4)
    return BG(K3.workshop(t, hung=HUNG) + K.PL(smoke, 1.0, 0, 0, anim=True)), (1.3, lerp(300, 1100, p), lerp(2200, 1700, p))


# ============================================================ 13 on the walls hung everyone. Munna. Dadi. swaying, breathing.
@shot(A("On the walls"), A("At the bench,"), look="sky")
def s13_wall(t):
    dur = A("At the bench,") - A("On the walls")
    p = ease(min(1, t / dur))
    return BG(K3.workshop(t, hung=HUNG)), (lerp(1.2, 1.5, p), lerp(420, 700, p), lerp(800, 760, p))


# ============================================================ 14 at the bench, a man sat carving
@shot(A("At the bench,"), A("Black wood."), look="sky")
def s14_bench(t):
    dur = A("Black wood.") - A("At the bench,")
    o = [BG(K3.workshop(t, hung=HUNG)), carver(t, 640, 2350, 1.15, "side", head=6 * np.sin(t * 6))]
    return "".join(o), cam(t, dur, 0.74, 0.8, (640, 1600), (680, 1580))


# ============================================================ 15 black wood. charred hands.
@shot(A("Black wood."), A("He didn't"), trans="zoom", look="sky")
def s15_hands(t):
    dur = A("He didn't") - A("Black wood.")
    o = [BG(K3.workshop(t, hung=HUNG)), carver(t, 640, 2350, 1.15, "side", head=6 * np.sin(t * 6))]
    return "".join(o), cam(t, dur, 1.8, 2.0, (820, 1820), (830, 1800), drift=0.3)


# ============================================================ 16 he didn't look up
@shot(A("He didn't"), A("Then he set"), look="sky")
def s16_still(t):
    dur = A("Then he set") - A("He didn't")
    o = [BG(K3.workshop(t, hung=HUNG))]
    o.append(bust("chhoti", "terror", 540, 960, 2.3, t=t, pose={"head": 8}))
    light(700, 1500, 700, 1.0)
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 1000), (540, 980), drift=0.4)


# ============================================================ 17 then he set down his knife... and turned (SCARE)
@shot(A("Then he set"), A("And he smiled"), look="sky")
def s17_turn(t):
    dur = A("And he smiled") - A("Then he set")
    tt = A("and turned.") - A("Then he set")
    o = [BG(K3.workshop(t, hung=HUNG))]
    if t < tt:
        o.append(carver(t, 640, 2350, 1.15, "side", knife=t < tt - 0.4, head=0))
        z = cam(t, dur, 0.8, 0.86, (660, 1600), (660, 1580))
    else:
        o.append(bust("charred", "stern", 540, 960, 2.4, t=t))
        z = cam(t, dur, 1.0, 1.1, (540, 980), (540, 960), drift=0.5)
    return "".join(o), z


# ============================================================ 18 and he smiled at me, so gently
@shot(A("And he smiled"), A('"Gauri?"'), look="sky")
def s18_smile(t):
    dur = A('"Gauri?"') - A("And he smiled")
    o = [BG(K3.workshop(t, hung=HUNG)), bust("charred", "smile", 540, 960, 2.4, t=t)]
    return "".join(o), cam(t, dur, 1.0, 1.06, (540, 980), (540, 970), drift=0.4)


# ============================================================ 19 "Gauri? Beti... you came home." (SCARE, cliffhanger)
@shot(A('"Gauri?"'), epi.T_TITLE, trans="zoom", look="sky")
def s19_home(t):
    dur = epi.T_TITLE - A('"Gauri?"')
    o = [BG(K3.workshop(t, hung=HUNG)), bust("charred", "smile", 540, 960, 2.4, t=t, pose={"head": 6})]
    p = ease(min(1, t / dur))
    return "".join(o), (lerp(1.1, 1.8, p), 540, lerp(980, 930, p))


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card11(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
