"""THE THIRTEENTH DOOR - Door 1 ("The Keyhole"). Storytelling device: June's diary.
Every shot is a function of local time returning (svg, camera)."""
import numpy as np
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
from rig import pose_track, spring, ease, ease_out, lerp, place
import chars as C
import cast as K
import props as P
import sets as S
import timeline as TL

F = TL.F
SHOTS = []
BOOT = 32


def shot(start, end, trans="dip", fx=None):
    def deco(fn):
        SHOTS.append(dict(start=start, end=end, draw=fn, trans=trans, fx=fx, name=fn.__name__))
        return fn
    return deco


def BG(svg):
    return "<!--BG-->" + svg + "<!--/BG-->"


def FX(svg):
    return "<!--FX-->" + svg + "<!--/FX-->"


def cam(t, dur, z0, z1, c0, c1, drift=1.0):
    p = ease(t / dur)
    z = lerp(z0, z1, p)
    cx = lerp(c0[0], c1[0], p) + drift * (6 * np.sin(t * 0.7 + 1) + 3 * np.sin(t * 1.9))
    cy = lerp(c0[1], c1[1], p) + drift * (5 * np.sin(t * 0.9) + 2 * np.sin(t * 2.3 + 2))
    return z, cx, cy


def pop(t, t0, k=11, w=19):
    return spring(t - t0, k, w) if t >= t0 else 0.0


def antic(t, t0, amt=0.09, pre=0.16):
    if t < t0 - pre:
        return 1.0, 1.0
    if t < t0:
        p = ease((t - (t0 - pre)) / pre)
        return 1 + amt * 0.55 * p, 1 - amt * p
    x = t - t0
    k = np.exp(-x * 9) * np.cos(x * 22)
    return 1 - amt * 0.45 * k, 1 + amt * 1.3 * k


def breathe(t, seed=0, amt=0.012):
    return 1 + amt * np.sin(t * 2.6 + seed)


def stand(rig, leg, pose, expr, x, feet, s, flip=False, t=0, seed=0, sq=(1.0, 1.0), extra=""):
    """place a character by where their FEET are"""
    hip = feet - (leg + BOOT) * s
    sy = sq[1] * breathe(t, seed)
    svg = C.person(rig, pose, expr) + extra
    return place(svg, x, hip + (leg + BOOT) * s * (1 - sy), s * sq[0], flip=flip, sy=s * sy), hip


def hold(rig, mx, my, s, targets, flip=False, bend=1.0):
    pose = {}
    for side, (wx, wy) in targets.items():
        pose.update(C.reach(rig, side, C.world_to_local(wx, wy, mx, my, s, flip), bend))
    return pose


def hand_over(pose, side, wx, wy, s, flip=False, seed=0):
    a = pose["arm_" + side] + pose["fore_" + side]
    return g(g(C.mitten(300 + seed), 0, -10), wx, wy, -a if flip else a, -s if flip else s, s)


def walk(phase, amp=20, base=None):
    p = dict(base or {})
    p["leg_f"] = amp * np.sin(phase)
    p["leg_b"] = -amp * np.sin(phase)
    p["bob"] = -abs(np.sin(phase)) * 8
    return p


def candle_light(t, x, y, r=360):
    """flicker radius for a candle flame at (x, y)"""
    return (x, y, r * (1 + 0.03 * np.sin(t * 23) + 0.02 * np.sin(t * 41)))


# ============================================================ timing anchors (final timeline)
A = dict(
    s02=F(2.28), s03=F(4.78) + 0.6, s04=F(5.10), s05=F(6.78), s06=F(8.86), s07=F(10.06), s08=F(12.38),
    s09=F(15.26), s10=F(17.66), s11=F(20.86), s12=F(24.07) + 0.05, s13=F(24.14), s14=F(26.95), s15a=F(27.34),
    s15b=TL.T_EYE - 0.3, s16=F(29.0), s17=F(32.10), s18a=F(34.60), s18b=F(34.60) + 1.9, title=TL.T_TITLE,
)


# ============================================================ S01  3:00 a.m.
@shot(0.0, A["s02"])
def s01_clock(t):
    o = [BG(S.void("#120D0A"))]
    knocks = [0.2, 0.6, 1.0]
    shake = sum(np.exp(-max(0, t - k) * 18) * np.sin((t - k) * 60) * (t > k) for k in knocks)
    mn = -6 + 6 * min(1, pop(t, 1.25, 14, 22))
    o.append(g(P.clock_face() + P.clock_hands(90, mn), 540 + shake * 6, 880, shake * 2, 1.0))
    o.append(g(P.candle(t, 1), 230, 1560, 0, 1.0))
    o.append(FX(P.darkness([candle_light(t, 230, 1400, 560)], op=(0.55, 0.45))))
    z, cx, cy = cam(t, 2.3, 1.0, 1.18, (540, 1000), (520, 940))
    return "".join(o), (z, cx, cy)


# ============================================================ S02  something started hammering (inside the walls)
@shot(A["s02"], A["s03"])
def s02_hammering(t):
    o = [BG(S.hallway(t, morning=False, door=False))]
    hits = [1.25 + k * 0.5 for k in range(5)]
    spots = [(420, 900), (640, 960), (520, 760), (700, 820), (380, 1020)]
    tilt = 0
    for k, (h, (x, y)) in enumerate(zip(hits, spots)):
        if t > h:
            s = pop(t, h, 14, 24)
            o.append(g(P.bulge(80, True, 7000 + k), x, y, 0, 0.6 + 0.4 * s))
            o.append(P.dust_fall(t, h, x, y + 40, 8, 7100 + k))
            tilt += 4
    o.append(FX(P.darkness([(-200, 800, 520), (560, 900, 420)], op=(0.6, 0.45))))
    shake = sum(np.exp(-max(0, t - h) * 16) * (t > h) for h in hits)
    z, cx, cy = cam(t, 3.0, 1.05, 1.22, (560, 920), (540, 880))
    return "".join(o), (z * (1 + 0.015 * shake), cx, cy)


# ============================================================ S03  June wakes
@shot(A["s03"], A["s04"])
def s03_wake(t):
    o = [BG(S.bedroom(t))]
    o.append(g(P.bed(1, TEAL), 120, 1560, 0, 0.7))                       # Pip's bed, far
    o.append(g(P.pillow(2), -70, 1440, 0, 0.7))
    o.append(place(C.person(K.pip_rig(), {}, "sleep"), 40, 1560, 0.5, rot=-80))
    o.append(g(P.quilt(1, TEAL), 120, 1560, 0, 0.7))
    o.append(g(P.bed(0), 560, 1880, 0, 1.15))                            # June's bed
    o.append(g(P.pillow(0), 260, 1640, 0, 1.15))
    rig = K.june_rig()
    pose = {"arm_f": -40, "fore_f": -40, "arm_b": -30, "fore_b": -40, "head": -4 + 3 * np.sin(t * 18) * (t > 0.2)}
    o.append(place(C.person(rig, pose, "sleep" if t < 0.18 else "shock"), 470, 1700, 1.15,
                   sy=1.15 * antic(t, 0.18, 0.1)[1]))
    o.append(g(P.quilt(0), 560, 1880, 0, 1.15))
    o.append(g(P.candle(t, 2), 960, 1560, 0, 0.9))
    o.append(FX(P.darkness([candle_light(t, 960, 1420, 520), (820, 700, 300)], op=(0.6, 0.42))))
    z, cx, cy = cam(t, 1.3, 1.1, 1.2, (560, 1180), (540, 1160))
    return "".join(o), (z, cx, cy)


# ============================================================ S04  the diary: "Night 1"
DIARY_L = (("Nov. 2nd, 1931", -250, -250, 46, -2, "#3A2A20"),
           ("Night 1.", -300, -160, 64, -3, INK),
           ("3 a.m. - HAMMERING", -230, -70, 50, -2, INK),
           ("inside the walls!!", -240, 10, 52, -2, BRICK),
           ("Pip slept through it.", -230, 110, 44, -1, "#3A2A20"))
DIARY_R = (("This morning:", 230, -250, 48, 2, INK),)


@shot(A["s04"], A["s05"])
def s04_diary(t):
    o = [BG(S.desk_static())]
    n = min(len(DIARY_L), int(t / 0.28) + 1)
    o.append(g(P.diary_spread(DIARY_L[:n], DIARY_R if t > 1.2 else ()), 540, 960, -2, 1.0))
    if t > 1.25:  # the right page sketch of a door draws itself on
        p = min(1, (t - 1.25) / 0.4)
        pts = [(170, 140), (170, -150), (330, -150), (330, 140)]
        o.append(g(ink(pts[:2 + int(p * 2)], w=5, seed=7200), 540, 960, -2))
        if p >= 1:
            o.append(g(dot(305, 0, 7, INK) + P.text("?", 360, -60, 90, BRICK), 540, 960, -2))
    o.append(g(P.candle(t, 3), 980, 1460, 0, 0.9))
    o.append(f'<path d="M-200,500 L700,380 L1300,1700 L200,1900 Z" fill="#F7EFDC" fill-opacity="0.12"/>')  # morning
    z, cx, cy = cam(t, 1.7, 1.0, 1.12, (520, 960), (560, 940))
    return "".join(o), (z, cx, cy)


# ============================================================ S05  there was one more door
@shot(A["s05"], A["s06"])
def s05_door(t):
    o = [BG(S.hallway(t, morning=True))]
    sting = TL.F(7.76) - A["s05"]
    breath = 1 + 0.02 * np.exp(-max(0, t - sting) * 3) * np.sin((t - sting) * 6) * (t > sting)
    o.append(g(P.the_door(), 540, 1450, 0, 1.0, breath))
    z, cx, cy = cam(t, 3.2, 0.85, 1.2, (540, 1250), (540, 1080))
    if t > sting:
        z *= 1 + 0.03 * np.exp(-(t - sting) * 6)
    return "".join(o), (z, cx, cy)


# ============================================================ S06  I was ten
@shot(A["s06"], A["s07"])
def s06_june(t):
    o = [BG(S.hallway(t + 3, morning=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    rig = K.june_rig()
    pose = {"arm_f": -70, "fore_f": -60, "arm_b": 10, "head": -4}
    svg, hip = stand(rig, 104, pose, "calm" if t < 0.7 else "curious", 300, 2060, 1.2, t=t)
    o.append(svg)
    o.append(g(shape([(-60, -80), (60, -84), (64, 80), (-56, 84)], BRICK, seed=7300, w=4, shade=0.2, hi=0.1,
                     smooth=False), 470, 1745, -10, 0.85))  # her diary (red cover)
    z, cx, cy = cam(t, 1.2, 1.15, 1.25, (420, 1350), (420, 1320))
    return "".join(o), (z, cx, cy)


# ============================================================ S07  1931 - the farmhouse
@shot(A["s07"], A["s08"])
def s07_farm(t):
    clue = 1.6 < t < 1.67   # two frames of a face in the attic window
    o = [BG(S.dusk(t, attic_figure=False))]
    if clue:
        o.append(S.dusk(t, attic_figure=True).split("</g>")[-1] if False else "")
        o.append(shape(ellipse_pts(554, 768, 18, 22, n=10), "#CFC2A0", seed=6800, w=2.5, shade=0.2, hi=0) +
                 dot(548, 764, 3, INK) + dot(562, 764, 3, INK))
    o.append(FX(P.darkness([(740, 980, 260), (240, 420, 280)], op=(0.35, 0.25))))
    z, cx, cy = cam(t, 3.0, 0.92, 1.12, (540, 1050), (560, 960))
    return "".join(o), (z, cx, cy)


# ============================================================ S08  the family stares at the door
@shot(A["s08"], A["s09"])
def s08_family(t):
    o = [BG(S.hallway(t + 5, morning=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    back = pop(t, 1.2, 8, 14)
    svg, _ = stand(K.mom_rig(), 150, {"arm_f": -60, "fore_f": -90, "arm_b": -40, "fore_b": -80}, "scared",
                   230 - 40 * back, 1690, 0.72, t=t, seed=1, extra=K.shawl())
    o.append(svg)
    svg, _ = stand(K.pip_rig(), 80, {"arm_f": -40, "fore_f": -70}, "scared", 90 - 40 * back, 1650, 0.62, t=t, seed=2,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))
    o.append(svg)
    svg, _ = stand(K.dad_rig(), 190, {"arm_f": -35, "fore_f": 90, "arm_b": 35, "fore_b": -90}, "smug", 850, 1720,
                   0.8, flip=True, t=t, seed=3)
    o.append(svg)
    svg, _ = stand(K.june_rig(), 104, {"arm_f": -20, "arm_b": 10, "head": -6}, "curious", 420, 2170, 1.05, t=t, seed=4)
    o.append(svg)
    z, cx, cy = cam(t, 2.9, 0.92, 1.0, (540, 1320), (540, 1300))
    return "".join(o), (z, cx, cy)


# ============================================================ S09  no handle. just a keyhole.
@shot(A["s09"], A["s10"])
def s09_keyhole(t):
    o = [BG(S.hallway(t + 7, morning=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    t_kh = F(16.32) - A["s09"]
    p = ease(min(1, max(0, (t - t_kh + 0.2) / 1.0)))
    z = lerp(2.4, 4.2, p)
    cx = lerp(560, 670, p)
    cy = lerp(1230, 1076, p)
    return "".join(o), (z, cx + 3 * np.sin(t), cy + 2 * np.sin(t * 1.3))


# ============================================================ S10  Dad laughs it off
@shot(A["s10"], A["s11"])
def s10_dad(t):
    o = [BG(S.hallway(t + 9, morning=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    svg, _ = stand(K.mom_rig(), 150, {"arm_f": -60, "fore_f": -90}, "hiding", 150, 1660, 0.62, t=t, seed=1,
                   extra=K.shawl())
    o.append(svg)
    rig = K.dad_rig()
    x, feet, s = 830, 1720, 0.9
    hip = feet - (190 + BOOT) * s
    pat = abs(np.sin(t * 7)) if t > 0.6 else 0
    target = (668, 1160 - 30 * pat)
    pose = hold(rig, x, hip, s, {"f": target}, flip=True)
    pose.update({"arm_b": 30, "fore_b": -90, "head": 4 * np.sin(t * 10)})
    svg, _ = stand(rig, 190, pose, "grin", x, feet, s, flip=True, t=t, seed=3)
    o.append(svg)
    o.append(hand_over(pose, "f", *target, s, flip=True))
    z, cx, cy = cam(t, 3.2, 1.08, 1.18, (640, 1220), (680, 1200))
    return "".join(o), (z, cx, cy)


# ============================================================ S11  ...the wallpaper ran right behind the frame
@shot(A["s11"], A["s12"])
def s11_wallpaper(t):
    o = [BG(S.hallway(t + 11, morning=True))]
    # the left jamb, prised a finger's width off the wall: wallpaper carries on behind it
    o.append(shape([(338, 640), (362, 640), (362, 1450), (338, 1450)], "#2A2018", seed=7400, w=2, shade=0, hi=0,
                   smooth=False))
    for k in range(6):
        y = 700 + k * 130
        o.append(g(S.motif(6000 + k % 4), 350, y, 0, 0.55))
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    o.append(g(P.door_frame(), 556, 1450, 1.2))
    # June's finger traces the pattern under the frame
    p = ease(min(1, t / 2.6))
    hx, hy = lerp(120, 318, p), lerp(985, 1000, p)
    o.append(g(tube_arm(), hx, hy, 0, 1.1))
    z, cx, cy = cam(t, 3.0, 2.3, 2.7, (320, 1000), (350, 1000), drift=0.4)
    return "".join(o), (z, cx, cy)


def tube_arm():
    """June's forearm in her nightgown sleeve, reaching in from the left, pointing finger"""
    return C.tube((-700, 10), (0, 0), 96, 82, PAPER, 7410) + g(K.pointing_hand(), -6, 4, 0, 1.25) + \
        ink([(-30, -40), (-24, 42)], w=4, seed=7413)


# ============================================================ S12  Dad stops laughing
@shot(A["s12"], A["s13"])
def s12_stop(t):
    o = [BG(S.hallway(t + 13, morning=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    back = pop(t, 0.3, 8, 14)
    svg, _ = stand(K.mom_rig(), 150, {"arm_f": -60, "fore_f": -100, "arm_b": -60, "fore_b": -100}, "scared",
                   340 - 80 * back, 1700, 0.85, t=t, seed=1, extra=K.shawl())
    o.append(svg)
    svg, _ = stand(K.dad_rig(), 190, {"arm_f": -10, "arm_b": 10, "head": 6 * pop(t, 0.2)}, "grin" if t < 0.2 else "shock",
                   760, 1980, 1.25, flip=True, t=t, seed=3, sq=antic(t, 0.2, 0.06))
    o.append(svg)
    z, cx, cy = cam(t, 1.3, 1.5, 1.65, (640, 1050), (660, 1040), drift=0.5)
    return "".join(o), (z, cx, cy)


# ============================================================ S13  that night...
@shot(A["s13"], A["s14"])
def s13_night(t):
    o = [BG(S.hallway(t, morning=False))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    rig = K.june_rig()
    s = 0.9
    x = lerp(-60, 300, min(1, t / 2.6))
    feet = 1720
    hip = feet - (104 + BOOT) * s
    cand = (x + 120 * s, hip - 110 * s)
    pose = hold(rig, x, hip, s, {"f": cand})
    pose.update(walk(t * 6, 14 if t < 2.6 else 0))
    pose.update({"arm_b": 12})
    svg, _ = stand(rig, 104, pose, "brave", x, feet, s, t=t)
    o.append(svg)
    o.append(g(P.candle(t, 4), cand[0], cand[1] + 20 * s, 0, 0.55))
    o.append(hand_over(pose, "f", *cand, s))
    o.append(FX(P.darkness([candle_light(t, cand[0], cand[1] - 70, 330), (-220, 800, 260)], op=(0.68, 0.5))))
    z, cx, cy = cam(t, 2.9, 1.0, 1.1, (420, 1250), (480, 1230))
    return "".join(o), (z, cx, cy)


# ============================================================ S14  eye to the keyhole
@shot(A["s14"], A["s15a"])
def s14_kneel(t):
    o = [BG(S.hallway(t + 2, morning=False))]
    o.append(g(P.the_door(), 534, 1925, 0, 2.2))
    lean = ease(min(1, t / 1.6))
    svg, _ = (place(C.person(K.june_rig(), {"head": 8 + 6 * lean, "arm_f": -10, "arm_b": 10}, "scared"),
                    380 + 60 * lean, 1700, 2.3), None)
    o.append(svg)
    o.append(FX(P.darkness([(640, 1160, 430)], op=(0.7, 0.5)) + P.glow(560, 1250, 260, "#EDB65C", 0.18)))
    z, cx, cy = cam(t, 1.9, 1.0, 1.12, (600, 1000), (640, 980), drift=0.4)
    return "".join(o), (z, cx, cy)


# ============================================================ S15  something looked back
def keyhole_pov(t, eye_open, look):
    big = P.keyhole_shape(22.0)
    d = "M" + " ".join(f"{f1(540 + x)},{f1(1010 + y)}" for x, y in big) + "Z"
    o = [S.void("#1A120C")]
    o.append(g(P.the_door(stain=False), 540 - 130 * 9, 1010 + 378 * 9, 0, 9.0))        # door wood fills frame
    o.append(f'<clipPath id="kh"><path d="{d}"/></clipPath>')
    inner = [S.void("#050302")]
    if eye_open > 0:
        inner.append(g(K.carpenter_eye(min(1, eye_open)), 540 + look * 60, 640, 0, 0.95))
        inner.append(P.darkness([(540 + look * 60, 640, 230)], op=(0.7, 0.45)))
        inner.append(P.glow(540, 640, 300, "#71906A", 0.12))
    o.append(f'<g clip-path="url(#kh)">{"".join(inner)}</g>')
    o.append(f'<path d="{d}" fill="none" stroke="none"/>')
    return "".join(o)


@shot(A["s15a"], A["s15b"])
def s15a_dark(t):
    z, cx, cy = cam(t, 0.5, 1.0, 1.04, (540, 960), (540, 940), drift=0.3)
    return keyhole_pov(t, 0, 0), (z, cx, cy)


@shot(A["s15b"], A["s16"], trans="zoom")
def s15b_eye(t):
    t_open = TL.T_EYE - A["s15b"]
    eo = pop(t, t_open - 0.05, 14, 20) if t > t_open - 0.05 else 0
    look = np.sin(max(0, t - t_open - 0.6) * 2.4) if t > t_open + 0.6 else 0
    z, cx, cy = cam(t, 2.6, 1.0, 1.18, (540, 900), (540, 760), drift=0.3)
    return keyhole_pov(t, eo, look), (z, cx, cy)


# ============================================================ S16  then it knocked. three times.
@shot(A["s16"], A["s17"])
def s16_knock(t):
    o = [BG(S.hallway(t + 4, morning=False))]
    kt = [F(30.48) + 0.07 + k * 0.4 - A["s16"] for k in range(3)]
    shake = sum(np.exp(-max(0, t - k) * 14) * np.sin((t - k) * 70) * (t > k) for k in kt)
    o.append(g(P.the_door(), 540 + shake * 8, 1450, shake * 0.6, 1.0))
    for k, kk in enumerate(kt):
        o.append(P.dust_fall(t, kk, 360 + 360 * (k % 2), 680, 10, 7500 + k))
    rig = K.june_rig()
    pose = {"leg_f": -82, "leg_b": -76, "arm_f": 40, "fore_f": 20, "arm_b": 50, "fore_b": 20, "head": -10}
    o.append(place(C.person(rig, pose, "scared"), 200, 1840, 1.05, sy=1.05 * breathe(t, 0, 0.03)))
    o.append(g(P.candle(t * (1 + shake), 5), 430, 1900, 0, 0.7))
    flick = 1 - 0.25 * min(1, abs(shake))
    o.append(FX(P.darkness([(430, 1770, 340 * flick), (540, 1050, 230)], op=(0.7, 0.52))))
    z, cx, cy = cam(t, 3.6, 1.0, 1.1, (480, 1330), (500, 1290))
    return "".join(o), (z * (1 + 0.02 * abs(shake)), cx, cy)


# ============================================================ S17  Dad said never open it
@shot(A["s17"], A["s18a"])
def s17_never(t):
    o = [BG(S.hallway(t + 6, morning=False))]
    pose = {"arm_f": -150, "fore_f": -40, "arm_b": 10, "head": -4}
    o.append(place(C.person(K.dad_rig(), pose, "stern"), 540, 1640, 1.7, sy=1.7 * antic(t, 0.6, 0.05)[1]))
    o.append(FX(P.darkness([(540, 1480, 600)], op=(0.72, 0.5)) + P.glow(540, 1350, 420, "#EDB65C", 0.14)))
    z, cx, cy = cam(t, 2.6, 1.0, 1.12, (560, 980), (540, 940), drift=0.4)
    return "".join(o), (z, cx, cy)


# ============================================================ S18  so I did.
@shot(A["s18a"], A["s18b"])
def s18a_push(t):
    o = [BG(S.hallway(t + 8, morning=False))]
    gap = ease(min(1, max(0, t - 0.7) / 1.0))
    o.append(shape([(900, 0), (900 + 120 * gap, 0), (900 + 120 * gap, 2400), (900, 2400)], "#9FC79A", seed=7600, w=0,
                   outline=False, shade=0, hi=0, smooth=False))
    o.append(g(P.the_door(), 534 - 40 * gap, 1925, 0, 2.2 * (1 - 0.06 * gap), 2.2))
    reach = ease(min(1, t / 0.6))
    o.append(g(tube_arm(), lerp(-100, 600, reach), 1150, 0, 1.25))
    o.append(FX(P.darkness([(600, 1150, 420), (900 + 60 * gap, 1100, 260 * gap + 1)], op=(0.7, 0.5)) +
                P.glow(950, 1100, 300 * gap + 1, "#71906A", 0.3 * gap)))
    z, cx, cy = cam(t, 1.9, 1.05, 1.15, (600, 1100), (640, 1080), drift=0.4)
    return "".join(o), (z, cx, cy)


@shot(A["s18b"], A["title"], trans="zoom")
def s18b_open(t):
    o = [BG(S.hallway(t + 10, morning=False, door=True))]
    ang = ease(min(1, t / 1.6)) * 70
    sx = np.cos(np.radians(ang))
    # the doorway behind: mould-green light
    o.append(shape([(362, 1450), (362, 672), (718, 672), (718, 1450)], "#9FC79A", seed=7700, w=0, outline=False,
                   shade=0, hi=0, smooth=False))
    o.append(shape([(362, 1450), (718, 1450), (1100, 2300), (60, 2300)], "#9FC79A", seed=7701, w=0, outline=False,
                   shade=0, hi=0, smooth=False).replace('fill="#9FC79A"', 'fill="#9FC79A" fill-opacity="0.35"', 1))
    o.append(g(g(P.the_door(), 180, 0), 360, 1450, 0, sx, 1.0))
    # a child's wooden block rolls out of the room... with a J on it
    if t > 1.9:
        r = ease(min(1, (t - 1.9) / 1.0))
        bx, by = lerp(560, 360, r), lerp(1470, 1790, r)
        blk = shape([(-40, -40), (40, -40), (40, 40), (-40, 40)], OCHRE, seed=7710, w=4, shade=0.2, hi=0.2,
                    smooth=False) + P.text("J", 0, 22, 64, BRICK, family="Liberation Serif", weight=700)
        o.append(g(blk, bx, by, r * 540, 0.8))
    rig = K.june_rig()
    svg, _ = stand(rig, 104, {"arm_f": -40, "fore_f": -40, "arm_b": 10, "head": -6}, "awe" if t < 2.6 else "scared",
                   170, 1960, 1.1, t=t)
    o.append(svg)
    o.append(FX(P.darkness([(540, 1300, 520 + 200 * sx * 0), (230, 1500, 300)], op=(0.62, 0.45)) +
                P.glow(330, 1500, 260, "#9FC79A", 0.22 * (1 - sx * 0.6))))
    z, cx, cy = cam(t, 3.0, 1.0, 1.2, (440, 1320), (420, 1300), drift=0.5)
    if t > 2.6:
        z *= 1 + 0.03 * np.exp(-(t - 2.6) * 5)
    return "".join(o), (z, cx, cy)


# ============================================================ S19  title card
@shot(A["title"], TL.DUR)
def s19_title(t):
    o = [S.void("#0B0806")]
    a = min(1, t / 0.5)
    door = g(P.the_door(stain=True), 540, 1050, 0, 0.62 * (0.9 + 0.1 * a))
    o.append(door)
    o.append(P.text("THE THIRTEENTH DOOR", 540, 1270, 70, PAPER, family="Liberation Serif", weight=700, spacing=2))
    o.append(ink([(200, 1310), (880, 1306)], w=4, seed=7800, color=BRICK))
    o.append(P.text("DOOR 1 OF 13  -  THE KEYHOLE", 540, 1380, 40, tone(PAPER)[1], family="Liberation Serif",
                    weight=700, spacing=6))
    if t > 1.2:
        o.append(P.text("What was behind it?", 540, 1560, 72, PAPER))
    if t > 2.0:
        o.append(P.text("DOOR 2 →", 540, 1660, 60, "#C0392B", family="Liberation Serif", weight=700, spacing=6))
    if t > 2.6:
        o.append(P.text("Would you have opened it?", 540, 1800, 46, tone(PAPER)[1]))
    z, cx, cy = cam(t, 4.0, 1.0, 1.06, (540, 1200), (540, 1180), drift=0.2)
    return "".join(o), (z, cx, cy)


SHOTS.sort(key=lambda s: s["start"])
