"""KATHPUTLI - Show 5 ("Munna's Wall"). Device: Munna's charcoal drawings on the mud wall.
Opens behind the booth (Show 4's strings), ends on the newest drawing: tonight's puppet is Dadi."""
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end


def wall(t, n=4, fresh=False, lamp=(1500, 1500)):
    o = K.PL(mural_static(n, fresh), 1.0)
    if lamp:
        o += K.PL(KS.diya(t, lamp[0], lamp[1], 1.6, seed=4), 1.0)
        light(lamp[0] + 30, lamp[1] - 50, 1100 * K.flick(t), 1.3)
    return o


# ============================================================ 01 previously: nobody behind the booth, only strings
@shot(0.0, A("And Vikram"), fx="replay", look="night")
def s01_recap(t):
    dur = A("And Vikram")
    return BG(K3.booth_back(t, flap=1.0, strings=1.0)) + FX(previously(t)), cam(t, dur, 0.8, 0.7, (560, 1400), (560, 900))


# ============================================================ 02 and Vikram never came home (his shoe behind the booth)
@shot(A("And Vikram"), A("My little"), look="night")
def s02_vikram(t):
    dur = A("My little") - A("And Vikram")
    shoe = shape([(-60, 0), (60, 0), (80, -20), (20, -40), (-50, -36)], OCHRE, seed=5100, w=4, shade=0.25, hi=0.2) + \
        ink([(70, -18), (110, -50)], w=6, seed=5101, color=OCHRE)
    o = [BG(K3.booth_back(t, flap=0.0, strings=0.6) + K.PL(g(shoe, 760, 2120, 15, 1.4), 1.0))]
    return "".join(o), cam(t, dur, 1.0, 1.2, (700, 1900), (740, 2000), drift=0.4)


# ============================================================ 03 Munna had been sneaking out to every show
@shot(A("My little"), A("And he'd been"), look="night")
def s03_munna(t):
    dur = A("And he'd been") - A("My little")
    o = [BG(K.clearing(t, "night", "show", show=lambda tt: show_puppet(tt, "dancer", x=20),
                       torches=[(250, 2000), (1480, 2000)]))]
    o.append(K.crowd(t, rows=2))
    p = t / dur
    mu, _ = stand("munna", walk(t * 8, 18, {"head": 10}), "secret", lerp(-150, 300, p), 2560, 0.85, t=t)
    o.append(mu)
    return "".join(o), cam(t, dur, 0.74, 0.8, (400, 1860), (560, 1840))


# ============================================================ 04 and he'd been drawing, all over our mud wall
@shot(A("And he'd been"), A("A giant"), look="lamp")
def s04_wall(t):
    dur = A("A giant") - A("And he'd been")
    o = [BG(wall(t, 4))]
    mu, _ = stand("munna", {"arm_f": -110 + 20 * np.sin(t * 5), "fore_f": -20, "head": -14}, "calm", 1000, 2300, 1.4,
                  flip=True, t=t)
    o.append(mu)
    return "".join(o), cam(t, dur, 0.55, 0.62, (540, 1200), (620, 1260))


# ============================================================ 05 a giant in the sky, holding strings
@shot(A("A giant"), A("Under him,"), look="lamp")
def s05_giant(t):
    dur = A("Under him,") - A("A giant")
    return BG(wall(t, 4)), cam(t, dur, 1.4, 1.5, (540, 300), (540, 360), drift=0.3)


# ============================================================ 06 under him, the booth. and the puppeteer, hanging too
@shot(A("Under him,"), A("He's a puppet"), look="lamp")
def s06_booth(t):
    dur = A("He's a puppet") - A("Under him,")
    p = ease(min(1, t / dur))
    return BG(wall(t, 4)), (lerp(1.3, 1.9, p), lerp(540, 860, p), lerp(950, 700, p))


# ============================================================ 07 "He's a puppet, didi. Someone works him." (SCARE)
@shot(A("He's a puppet"), A("One drawing"), look="lamp")
def s07_works(t):
    dur = A("One drawing") - A("He's a puppet")
    o = [BG(wall(t, 4, lamp=(1500, 1700)))]
    o.append(bust("munna", "secret" if t < dur * 0.5 else "scared", 560, 1000, 2.4, t=t, pose={"head": 10}))
    return "".join(o), cam(t, dur, 1.0, 1.1, (560, 1040), (560, 1000), drift=0.4)


# ============================================================ 08 one drawing for every show
@shot(A("One drawing"), A("Then I saw"), look="lamp")
def s08_every(t):
    dur = A("Then I saw") - A("One drawing")
    p = ease(min(1, t / dur))
    return BG(wall(t, 4)), (0.9, lerp(-300, 1400, p), lerp(1500, 1400, p))


# ============================================================ 09 then I saw the newest one, the charcoal still fresh
@shot(A("Then I saw"), A("Tonight's show."), look="lamp")
def s09_newest(t):
    dur = A("Tonight's show.") - A("Then I saw")
    o = [BG(wall(t, 4, True, lamp=None))]
    svg, _ = lamp_in_hands(t, "chhoti", "wary", 120, 2700, 1.5, r=900, gain=1.5)
    o.append(svg)
    return "".join(o), cam(t, dur, 0.66, 0.74, (360, 1900), (440, 1960))


# ============================================================ 10 tonight's show
@shot(A("Tonight's show."), A("On the stage..."), trans="zoom", look="lamp")
def s10_tonight(t):
    dur = A("On the stage...") - A("Tonight's show.")
    o = [BG(wall(t, 4, True, lamp=(200, 2300)))]
    return "".join(o), cam(t, dur, 1.1, 1.25, (540, 1900), (540, 1880), drift=0.4)


# ============================================================ 11 a puppet in a white shawl, a silver nose ring
@shot(A("On the stage..."), A("Dadi."), look="lamp")
def s11_shawl(t):
    dur = A("Dadi.") - A("On the stage...")
    tr = A("With a silver") - A("On the stage...")
    o = [BG(wall(t, 4, True, lamp=(200, 2300)))]
    p = ease(min(1, max(0, (t - tr) / 0.8)))
    return "".join(o), (lerp(1.9, 5.0, p), lerp(540, 560, p), lerp(1940, 1960, p))


# ============================================================ 12 Dadi. (SCARE: the puppet itself, in the booth)
@shot(A("Dadi."), epi.T_TITLE, trans="zoom", look="night")
def s12_dadi(t):
    dur = epi.T_TITLE - A("Dadi.")
    pup = lambda tt: show_puppet(tt, "dadi", x=40, s=0.44)
    return BG(K.stage_front(t, 1.0, "well", True, pup)), cam(t, dur, 1.5, 1.9, (600, 820), (620, 760), drift=0.4)


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card05(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
