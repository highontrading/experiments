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


# ============================================================ 02 and Vikram never came home: his puppet, hauled up the strings
@shot(A("And Vikram"), A("My little"), look="night")
def s02_vikram(t):
    dur = A("My little") - A("And Vikram")
    hit = A("came home") - A("And Vikram")
    shoe = shape([(-60, 0), (60, 0), (80, -20), (20, -40), (-50, -36)], OCHRE, seed=5100, w=4, shade=0.25, hi=0.2) + \
        ink([(70, -18), (110, -50)], w=6, seed=5101, color=OCHRE)
    o = [BG(K3.booth_back(t, flap=0.0, strings=0.6) + K.PL(g(shoe, 760, 2120, 15, 1.4), 1.0))]
    # Vikram, a wooden puppet now, limp on the strings and being drawn up into the dark
    rise = 60 * t + (90 * ease(min(1, (t - hit) / 0.35)) if t > hit else 0)
    jerk = 14 * np.exp(-max(0, t - hit) * 6) * np.sin(max(0, t - hit) * 30) if t > hit else 0
    o.append(KC.puppet("vikram", 560, 560 - rise, 0.95, sway=KC.puppet_sway(t, 3, 3) + jerk, arm_l=-4, arm_r=6,
                       droop=0.85 if t < hit else 0.15, seed=5, string_top=-900, tilt=-14 if t > hit else 0))
    # open on the shoe in the sand, then tilt up the strings to him
    p = ease(min(1, t / 1.25))
    return "".join(o), (lerp(1.45, 1.3, p) + 0.12 * max(0, t - hit), lerp(760, 560, p), lerp(1960, 640 - rise * 0.8, p))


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


# ============================================================ wall stretch helpers: something always moves at the edge
def moth(t, x0, y0, x1, y1, dur, s=1.0, seed=0):
    """a moth blundering across the frame toward the lamp"""
    p = min(1.0, t / dur)
    x = lerp(x0, x1, p) + 40 * s * np.sin(t * 9 + seed)
    y = lerp(y0, y1, p) + 30 * s * np.sin(t * 13 + seed * 2)
    flap = 0.35 + 0.65 * abs(np.sin(t * 38 + seed))
    o = ""
    for sx in (-1, 1):
        o += shape([(0, 0), (sx * 46 * s, -30 * s * flap), (sx * 54 * s, 6 * s), (sx * 20 * s, 22 * s)], "#B8A488",
                   seed=5300 + seed + sx, w=2.5, shade=0.2, hi=0.1)
    o += shape(ellipse_pts(0, 6 * s, 8 * s, 24 * s, n=10), "#5A4A3A", seed=5310 + seed, w=2, shade=0.2, hi=0.1)
    return g(o, x, y, 25 * np.sin(t * 5 + seed), 1.0)


def thread(t, x, top, length, seed=0, amp=18, twitch=None, w=3):
    """a real string hanging down out of the dark in front of the wall"""
    sw = amp * np.sin(t * 1.6 + seed) + 0.4 * amp * np.sin(t * 3.7 + seed)
    if twitch is not None and t > twitch:
        sw += 60 * np.exp(-(t - twitch) * 5) * np.sin((t - twitch) * 24)
    bot = top + length
    return ink([(x, top), (x + sw * 0.4, top + length * 0.5), (x + sw, bot)], w=w, seed=5400 + seed,
               color=tone(PAPER)[1], taper=(0, 0), wobble=0.2, opacity=0.9) + \
        shape(ellipse_pts(x + sw, bot, 4 + 1.5 * w, 4 + 1.5 * w, n=8), "#7A5A3A", seed=5410 + seed, w=2, shade=0.2, hi=0.2)


def charcoal_hand(x, y, rot=0.0, s=1.0):
    """Munna's small hand gripping a stick of charcoal (tip at x, y)"""
    o = ink([(0, 0), (-16, -90)], w=16, seed=5500, color="#14100C", taper=(0, 0))
    o += shape(ellipse_pts(-30, -120, 46, 34, n=14), SKIN, seed=5501, w=4, shade=0.2, hi=0.1)
    for k in range(3):
        o += shape(ellipse_pts(-6 + k * 4, -96 + k * 18, 22, 11, n=10, rot=0.3), SKIN, seed=5502 + k, w=3, shade=0.2,
                   hi=0.05)
    o += shape([(-62, -130), (6, -142), (30, -330), (-50, -330)], SKIN, seed=5509, w=4, shade=0.2, hi=0.08)
    o += shape([(-58, -320), (34, -322), (46, -700), (-70, -700)], OCHRE, seed=5510, w=4, shade=0.25, hi=0.1)
    return g(o, x, y, rot, s)


# ============================================================ 04 and he'd been drawing, all over
@shot(A("And he'd been"), A("our mud"), look="lamp")
def s04_wall(t):
    dur = A("our mud") - A("And he'd been")
    o = [BG(wall(t, 4))]
    mu, _ = stand("munna", {"arm_f": -110 + 26 * np.sin(t * 6), "fore_f": -20, "head": -14}, "calm", 1000, 2300, 1.4,
                  flip=True, t=t)
    o.append(mu)
    return "".join(o), cam(t, dur, 0.55, 0.66, (540, 1200), (660, 1280))


# ============================================================ 04b our mud wall, in charcoal (a fresh mark going on)
@shot(A("our mud"), A("A giant"), look="lamp")
def s04b_charcoal(t):
    dur = A("A giant") - A("our mud")
    o = [BG(wall(t, 4, lamp=(1500, 1500)))]
    p = min(1.0, t / (dur * 0.85))
    x0, y0, x1, y1 = 1180, 1380, 1180, 1660
    n = max(2, int(2 + 10 * p))
    pts = [(lerp(x0, x1, k / 11) + 6 * np.sin(k), lerp(y0, y1, k / 11)) for k in range(n)]
    o.append(ink(pts, w=9, seed=5520, color="#0E0A08", taper=(0.1, 0.2), wobble=2.0))
    tip = pts[-1]
    o.append(charcoal_hand(tip[0], tip[1], 100 + 6 * np.sin(t * 7), 1.15))   # hand comes in from the frame edge
    return "".join(o), cam(t, dur, 1.3, 1.45, (1380, 1680), (1340, 1700), drift=0.5)


# ============================================================ 05 a giant in the sky, holding strings
# (tilt up to his face with a moth at the edge, then drop to the strings as a real one swings in front of them)
@shot(A("A giant"), A("Under him,"), look="lamp")
def s05_giant(t):
    dur = A("Under him,") - A("A giant")
    th = A("holding strings") - A("A giant")
    o = [BG(wall(t, 4)), moth(t, 1000, 820, 640, 160, th + 0.4, 1.2, seed=1)]
    if t > th - 0.3:
        o.append(thread(t, 820, -200, 760, seed=1, amp=24))
    if t < th:
        p = ease(min(1, t / th))
        return "".join(o), (lerp(1.35, 1.75, p), 540 + 8 * np.sin(t * 0.8), lerp(560, 300, p))
    p = ease(min(1, (t - th) / 0.55))
    return "".join(o), (lerp(1.75, 1.6, p) + 0.04 * (t - th), lerp(540, 560, p), lerp(300, 640, p))


# ============================================================ 06 under him, the booth (the lamp is carried in from the edge)
@shot(A("Under him,"), A("And the puppeteer"), look="lamp")
def s06_booth(t):
    dur = A("And the puppeteer") - A("Under him,")
    p = ease(min(1, t / dur))
    lx, ly = lerp(-60, 160, p), lerp(1420, 1360, p)
    o = [BG(wall(t, 4, lamp=None))]
    o.append(K.PL(KS.diya(t, lx, ly, 2.2, seed=4), 1.0))
    light(lx + 70, ly - 90, 1000 * K.flick(t), 1.4)
    return "".join(o), cam(t, dur, 1.25, 1.4, (500, 1000), (540, 960), drift=0.5)


# ============================================================ 06b and the puppeteer... (push in; a moth crosses the lamp)
@shot(A("And the puppeteer"), A("hanging from"), look="lamp")
def s06b_puppeteer(t):
    dur = A("hanging from") - A("And the puppeteer")
    p = ease(min(1, t / dur))
    o = [BG(wall(t, 4, lamp=(1100, 1100))), moth(t, 1120, 960, 760, 600, dur, 1.0, seed=7)]
    return "".join(o), (lerp(1.6, 2.2, p), lerp(900, 860, p), lerp(760, 700, p))


# ============================================================ 06c hanging from strings... too. (a real string drops in and twitches)
@shot(A("hanging from"), A("He's a puppet"), trans="zoom", look="lamp")
def s06c_hanging(t):
    dur = A("He's a puppet") - A("hanging from")
    too = A("too.") - A("hanging from")
    drop = ease(min(1, max(0, t - 0.3) / 0.5))
    o = [BG(wall(t, 4, lamp=(1100, 1100))), thread(t, 690, 300, 60 + 320 * drop, seed=4, amp=10, twitch=too, w=7)]
    jolt = 0.12 * np.exp(-max(0, t - too) * 6) if t > too else 0
    return "".join(o), (2.4 + 0.15 * t / dur + jolt, 850, 700 + 6 * np.sin(t * 2))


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
    z, cx, cy = cam(t, dur, 1.5, 1.9, (600, 820), (620, 760), drift=0.4)
    y0 = cy + (1300 - 960) / z            # world y of the caption band: a shadow falls over the stage skirt there
    shade = (f'<defs><linearGradient id="capsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080402" '
             f'stop-opacity="0"/><stop offset="0.3" stop-color="#080402" stop-opacity="0.97"/><stop offset="0.75" '
             f'stop-color="#080402" stop-opacity="0.97"/><stop offset="1" stop-color="#080402" stop-opacity="0"/>'
             f'</linearGradient></defs><rect x="-1400" y="{y0:.1f}" width="3900" height="{330 / z:.1f}" fill="url(#capsh)"/>')
    return BG(K.stage_front(t, 1.0, "well", True, pup)) + FX(shade), (z, cx, cy)


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card05(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
