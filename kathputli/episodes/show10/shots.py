"""KATHPUTLI - Show 10 ("Inside the Booth"). Device: a lamp's circle inside the booth.
Opens on the red string marks (Show 9), ends with Munna pulled up into the dark."""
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


def kids_in_hall(t, x, feet, s, munna_lift=0.0, expr="wary", mexpr="scared", reach=0.0):
    """Chhoti with the lamp and Munna beside her, inside the hall"""
    ch, _ = chhoti_lamp(t, x, feet, s, expr, r=700, gain=1.4,
                        extra={"arm_b": -120 * reach, "fore_b": -10 * reach} if reach else None)
    my = feet - 1400 * munna_lift ** 1.6
    mpose = {"arm_f": -170 if munna_lift > 0 else 10, "head": -20 if munna_lift > 0 else 6,
             "leg_f": 20 * munna_lift, "leg_b": -14 * munna_lift}
    mu, hip = stand("munna", mpose, mexpr, x - 200 * s, my, s * 0.86, t=t, seed=3)
    o = mu + ch
    if munna_lift > 0 or mexpr == "shock":
        wx, wy = x - 200 * s + 8 * s, hip - 330 * s * 0.86
        o += ink([(wx, wy), (wx + 4, wy - 1500), (wx + 8, -2000)], w=2.6, seed=10010, color="#E8DCC0", taper=(0, 0))
        o += shape(ellipse_pts(wx, wy, 18 * s, 8 * s, n=10), "#E8DCC0", seed=10011, w=2, shade=0, hi=0, outline=True)
    return o


def edge_puppets(t, spots, seed=0):
    """big out-of-focus puppets hanging right in front of the lens at the frame edges, swinging.
    spots: [(x, y, scale, kind)]; x near -60 or 1140 keeps them on the edge"""
    o = []
    for k, (x, y, s, kind) in enumerate(spots):
        sw = 9 * np.sin(t * 1.1 + k * 2.1 + seed) + 3 * np.sin(t * 2.3 + k)
        o.append(KC.puppet(kind, x + 30 * np.sin(t * 0.6 + k), y, s, sway=sw, droop=0.15, seed=40 + k + seed,
                           string_top=-1600))
    return PL("".join(o), 1.45, 6.5, 0.0, anim=True)


PL = K3.PL


# ============================================================ 01 previously: red string marks on my fingers
@shot(0.0, A("I had to"), fx="replay", look="lamp")
def s01_recap(t):
    dur = A("I had to")
    p = ease(min(1, t / dur))
    marks = min(1.0, 0.34 + t / (dur * 0.75))                 # the red lines climb the fingers, one row at a time
    shake = 1 + 2.5 * p                                          # the tremble builds
    jx = shake * (4 * np.sin(t * 17) + 2.5 * np.sin(t * 29 + 1))
    jy = shake * (3 * np.sin(t * 19 + 2) + 2 * np.sin(t * 31))
    sc = lerp(0.88, 1.12, p)                                     # the hands come up toward her face (the lens)
    rot = 3 * np.sin(t * 0.9) * (1 - p) + 2.5 * p
    hd = g(g(hands(t, marks), -540, -1150), 540 + jx, 1150 - 120 * p + jy, rot, sc)
    o = [BG(K.PL(dark_bg("#1A120E"), 0.5) + K.PL(KS.diya(t, 540, 1700, 2.2, seed=7), 1.0)), hd]
    light(560, 1600, 900, 1.4 * K.flick(t))
    o.append(FX(previously(t)))
    return "".join(o), cam(t, dur, 1.15, 1.45, (540, 1100), (540, 1000), drift=1.6)


# ============================================================ 02 I had to steal my puppet back
@shot(A("I had to"), A("Munna came"), look="lamp")
def s02_steal(t):
    dur = A("Munna came") - A("I had to")
    o = [BG(K.room(t, lamp=True, drawings=9, charpai="empty"))]
    o.append(bust("chhoti", "resolve", 540, 960, 2.3, t=t, pose={"head": -6}))
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 1000), (540, 980), drift=0.4)


# ============================================================ 03 Munna came with me. He always did.
@shot(A("Munna came"), A("During the show,"), look="night")
def s03_together(t):
    dur = A("During the show,") - A("Munna came")
    o = [BG(K.clearing(t, "night", "show", curtain=0.0, torches=[(250, 2000), (1480, 2000)]))]
    p = t / dur
    x = lerp(-150, 340, p)
    ch, _ = chhoti_lamp(t, x, 2600 - 10 * abs(np.sin(t * 6)), 0.85, "resolve", walk_amp=18)
    mu, _ = stand("munna", walk(t * 7 + 1, 18, {"head": -8}), "calm", x - 180, 2630 - 16 * abs(np.sin(t * 7)), 0.7, t=t,
                  seed=3)
    o.append(mu + ch)
    return "".join(o), cam(t, dur, 0.66, 0.72, (360, 2000), (560, 1940))


# ============================================================ 04 during the show, we crawled through the back flap
@shot(A("During the show,"), A("Inside, it was"), look="night")
def s04_flap(t):
    dur = A("Inside, it was") - A("During the show,")
    fl = ease(min(1, t / 1.0))
    p = ease(min(1, max(0, (t - 0.8) / (dur - 0.8))))
    o = [BG(K3.booth_back(t, flap=fl, strings=0.0))]
    ch, _ = chhoti_lamp(t, lerp(300, 500, p), lerp(2300, 1960, p), lerp(0.9, 0.7, p), "wary",
                        extra={"head": -20, "leg_f": 40, "leg_b": -20})
    mu, _ = stand("munna", {"head": -10, "leg_f": 30}, "scared", lerp(140, 420, p), lerp(2340, 2000, p), lerp(0.7, 0.56, p),
                  t=t, seed=3)
    o.append(mu + ch)
    return "".join(o), cam(t, dur, 0.8, 0.95, (480, 1700), (540, 1640))


# ============================================================ 05 inside, it was bigger. much bigger.
@shot(A("Inside, it was"), A("A hall,"), look=HALL)
def s05_bigger(t):
    dur = A("A hall,") - A("Inside, it was")
    o = [BG(K3.hall(t, lamp=None) + edge_puppets(t, [(-60, 300, 1.7, "dancer")])),
         kids_in_hall(t, 640, 2950, 0.95, expr="shock")]
    return "".join(o), cam(t, dur, 0.66, 0.54, (600, 1560), (520, 1300))


# ============================================================ 06 a hall, going on and on
@shot(A("A hall,"), A("And from the dark"), trans="zoom", look=HALL)
def s06_onandon(t):
    dur = A("And from the dark") - A("A hall,")
    o = BG(K3.hall(t, lamp=(540, 1900)) + edge_puppets(t, [(1160, 200, 1.8, "king"), (-120, 420, 1.6, "woman")], 3))
    return o, cam(t, dur, 1.05, 1.35, (260, 1080), (820, 980))


# ============================================================ 07 from the dark hung puppets. hundreds. everyone.
@shot(A("And from the dark"), A("Hundreds."), look=HALL)
def s07_hung(t):
    dur = A("Hundreds.") - A("And from the dark")
    p = ease(min(1, t / dur))
    # start up in the strings, tilt down until the puppets drop into frame
    return BG(K3.hall(t, rows=5, lamp=(540, 1800)) + edge_puppets(t, [(1150, 120, 1.7, "potter")], 5)), \
        (lerp(1.2, 0.95, p), 540 + 8 * np.sin(t * 0.8), lerp(420, 780, p))


@shot(A("Hundreds."), A("Everyone"), trans="zoom", look=HALL)
def s07b_look(t):
    """reaction cutaway: Chhoti, lamp under her chin, looking up at them"""
    dur = A("Everyone") - A("Hundreds.")
    o = [BG(K3.hall(t, rows=3, lamp=None, bench=False) + edge_puppets(t, [(-40, -60, 1.5, "ganga")], 7))]
    o.append(bust("chhoti", "shock", 540, 900, 2.5, t=t, pose={"head": -14}))
    light(640, 1250, 760, 1.5 * K.flick(t))
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 980), (540, 940), drift=0.6)


@shot(A("Everyone"), A("Ganga."), look=HALL)
def s07c_village(t):
    dur = A("Ganga.") - A("Everyone")
    p = ease(min(1, t / dur))
    return BG(K3.hall(t, rows=5, lamp=(540, 1800)) + edge_puppets(t, [(-100, 260, 1.8, "man")], 9)), \
        (0.78, lerp(860, 260, p), lerp(760, 700, p))


def head_whip(t, kind, seed, dur):
    o = [BG(K3.hall(t, rows=3, lamp=(800, 1400), bench=False)), big_puppet_head(kind, 540, 1080, 3.0,
                                                                                 rot=5 * np.sin(t * 2), seed=seed)]
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 900), (540, 890), drift=0.4)


@shot(A("Ganga."), A("The potter."), trans="whip", look=HALL)
def s08_ganga(t):
    return head_whip(t, "ganga", 6014, A("The potter.") - A("Ganga."))


@shot(A("The potter."), A("Vikram."), trans="whip", look=HALL)
def s09_potter(t):
    return head_whip(t, "potter", 6021, A("Vikram.") - A("The potter."))


@shot(A("Vikram."), A("Dadi."), trans="whip", look=HALL)
def s10_vikram(t):
    return head_whip(t, "vikram", 6028, A("Dadi.") - A("Vikram."))


@shot(A("Dadi."), A("Their eyes"), trans="whip", look=HALL)
def s11_dadi(t):
    return head_whip(t, "dadi", 6035, A("Their eyes") - A("Dadi."))


# ============================================================ 12 their eyes turned... and followed us (SCARE)
@shot(A("Their eyes"), A("and followed"), look=HALL)
def s12_turn(t):
    """close on the front row: the heads turn, slowly, toward us"""
    dur = A("and followed") - A("Their eyes")
    e = ease(min(1, max(0, (t - 0.3) / max(0.3, dur - 0.3))))
    return BG(K3.hall(t, eyes=e, lamp=(540, 1300), bench=False)), cam(t, dur, 1.7, 2.0, (380, 1000), (560, 960), drift=0.5)


@shot(A("and followed"), A("My puppet sat"), trans="zoom", look=HALL)
def s12_follow(t):
    dur = A("My puppet sat") - A("and followed")
    o = [BG(K3.hall(t, eyes=1.0, lamp=None) + edge_puppets(t, [(1170, 250, 1.8, "dadi")], 11)),
         kids_in_hall(t, 600, 2950, 0.95, expr="terror")]
    return "".join(o), cam(t, dur, 0.7, 0.64, (560, 1480), (560, 1500))


# ============================================================ 13 my puppet sat at the far end, on a bench, waiting
@shot(A("My puppet sat"), A("I reached"), trans="zoom", look=HALL)
def s13_bench(t):
    dur = A("I reached") - A("My puppet sat")
    p = ease(min(1, t / dur))
    return BG(K3.hall(t, eyes=1.0, lamp=(540, 1700))), (lerp(1.0, 2.6, p), 540, lerp(1200, 1380, p))


# ============================================================ 14 I reached for it
@shot(A("I reached"), A("Behind me,"), look=HALL)
def s14_reach(t):
    dur = A("Behind me,") - A("I reached")
    o = [BG(K3.hall(t, eyes=1.0, lamp=None) + edge_puppets(t, [(-80, 380, 1.7, "vikram")], 13)),
         kids_in_hall(t, 600, 2780, 0.9, expr="resolve", reach=ease(min(1, t / 0.8)))]
    return "".join(o), cam(t, dur, 0.7, 0.8, (560, 1500), (560, 1450))


# ============================================================ 15 behind me, Munna made a small sound
@shot(A("Behind me,"), A("A string had"), look=HALL)
def s15_sound(t):
    dur = A("A string had") - A("Behind me,")
    o = [BG(K3.hall(t, eyes=1.0, lamp=(900, 1700), bench=False))]
    o.append(bust("munna", "shock", 540, 980, 2.6, t=t, pose={"head": 6}))
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 1000), (540, 980), drift=0.4)


# ============================================================ 16 a string had looped around his wrist
@shot(A("A string had"), A("And it pulled"), trans="zoom", look=HALL)
def s16_wrist(t):
    dur = A("And it pulled") - A("A string had")
    o = [BG(K3.hall(t, eyes=1.0, lamp=None, bench=False)), kids_in_hall(t, 640, 1980, 1.0, expr="terror", mexpr="shock",
                                                                       munna_lift=0.0)]
    return "".join(o), cam(t, dur, 1.3, 1.45, (450, 1560), (440, 1480), drift=0.4)


# ============================================================ 17 and it pulled him... up... into the dark (SCARE)
@shot(A("And it pulled"), epi.T_TITLE, look=HALL)
def s17_up(t):
    dur = epi.T_TITLE - A("And it pulled")
    lift = ease(min(1, t / (dur * 0.7)))
    o = [BG(K3.hall(t, eyes=1.0, lamp=None, bench=False)),
         kids_in_hall(t, 640, 2950, 1.0, expr="terror", mexpr="shock", munna_lift=lift, reach=1.0)]
    return "".join(o), (lerp(0.8, 0.62, lift), 520, lerp(1800, 1080, lift))


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card10(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
