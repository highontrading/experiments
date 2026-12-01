"""The shot list. Every shot is a function of local time returning (svg, camera).
Shot boundaries were laid out on the first cut's timeline and are remapped onto the
current one (VO sped up 10%, gag beats inserted) by timeline.remap()."""
import numpy as np
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
from rig import Track, pose_track, spring, ease, ease_out, lerp, place
import chars as C
import props as P
import sets as S
import timeline as TL

W, H = 1080, 1920
SHOTS = []


def shot(start, end, trans="zoom", fx=None):
    def deco(fn):
        SHOTS.append(dict(start=TL.remap(start), end=TL.remap(end), draw=fn, trans=trans, fx=fx, name=fn.__name__))
        return fn
    return deco


def BG(svg):
    """mark the painted backdrop layer"""
    return "<!--BG-->" + svg + "<!--/BG-->"


def cam(t, dur, z0, z1, c0, c1, drift=1.0):
    p = ease(t / dur)
    z = lerp(z0, z1, p)
    cx = lerp(c0[0], c1[0], p) + drift * (9 * np.sin(t * 0.9 + 1) + 4 * np.sin(t * 2.3))
    cy = lerp(c0[1], c1[1], p) + drift * (7 * np.sin(t * 1.2) + 3 * np.sin(t * 2.9 + 2))
    return z, cx, cy


def pop(t, t0, k=11, w=19):
    """0->1 spring pop starting at t0."""
    return spring(t - t0, k, w) if t >= t0 else 0.0


def antic(t, t0, amt=0.09, pre=0.16):
    """Anticipation squash before t0, stretch + wobble after. Returns (sx, sy)."""
    if t < t0 - pre:
        return 1.0, 1.0
    if t < t0:
        p = ease((t - (t0 - pre)) / pre)
        return 1 + amt * 0.55 * p, 1 - amt * p
    x = t - t0
    k = np.exp(-x * 9) * np.cos(x * 22)
    return 1 - amt * 0.45 * k, 1 + amt * 1.3 * k


def M(pose, expr="smug", hand=None):
    return C.person(C.major_rig(), pose, expr, hand)


def walk_human(phase, amp=26, base=None):
    """contact/passing walk: legs, counter-swinging arms, bob, lean, head counter-tilt."""
    p = dict(base or {})
    p["leg_f"] = amp * np.sin(phase)
    p["leg_b"] = -amp * np.sin(phase)
    p.setdefault("arm_f", 0)
    p.setdefault("arm_b", 0)
    p["arm_f"] += -amp * 0.9 * np.sin(phase)
    p["arm_b"] += amp * 0.9 * np.sin(phase)
    p["fore_f"] = p.get("fore_f", 0) - 22 - 12 * max(0, -np.sin(phase))
    p["fore_b"] = p.get("fore_b", 0) + 22 + 12 * max(0, np.sin(phase))
    p["bob"] = -abs(np.sin(phase)) * 14
    p["head"] = p.get("head", 0) + 3 * np.sin(phase * 2)
    p["lean"] = amp * 0.12
    p["sq_y"] = 1 - 0.035 * np.cos(phase * 2)      # squash on the contact pose
    return p


def breathe(t, seed=0):
    return 1 + 0.012 * np.sin(t * 3.1 + seed)


def person_at(rig, pose, expr, x, y, s, flip=False, t=0, seed=0, sq=(1.0, 1.0), foot=170):
    bob = pose.get("bob", 0)
    sy = sq[1] * pose.get("sq_y", 1.0) * breathe(t, seed)
    lean = pose.get("lean", 0) * (-1 if flip else 1)
    return place(C.person(rig, pose, expr), x, y + bob * s + foot * s * (1 - sy), s * sq[0], rot=lean, flip=flip,
                 sy=s * sy)


def emu_at(pose, expr, x, y, s, flip=True, seed=0, war=False, extra=None, hero=False, sq=(1.0, 1.0)):
    return place(C.emu(pose, expr, seed, war, extra, hero), x, y + EMU_FOOT * s * (1 - sq[1]), s * sq[0], flip=flip,
                 sy=s * sq[1])


def hold(rig, mx, my, s, targets, flip=False, bend=1.0):
    """IK pose so each hand lands on a world-space target: {"f": (x, y), "b": (x, y)}."""
    pose = {}
    for side, (wx, wy) in targets.items():
        pose.update(C.reach(rig, side, C.world_to_local(wx, wy, mx, my, s, flip), bend))
    return pose


def hand_over(pose, side, wx, wy, s, flip=False, seed=0):
    """Redraw a hand on top of a prop it is gripping (props are drawn after the body)."""
    a = pose["arm_" + side] + pose["fore_" + side]
    return g(g(C.mitten(300 + seed), 0, -10), wx, wy, -a if flip else a, -s if flip else s, s)


def gun_pt(px, py, gx, gy, rot, sc, flip=False):
    """a point on the Lewis gun (gun-local) -> world"""
    r = np.radians(rot)
    x, y = px * sc * (-1 if flip else 1), py * sc
    return gx + x * np.cos(r) - y * np.sin(r), gy + x * np.sin(r) + y * np.cos(r)


GRIP, SHROUD = (-22, 34), (110, 16)


def helmet():
    return g(P.emu_helmet(0), 2, -36, 0, 0.62)


def beak_item(svg, s=1.0, rot=0):
    """an item held in the beak (head-local coords, beak tip ~ (90,-12))"""
    return g(svg, 84, -8, rot, s)


EMU_FOOT = 300  # body-centre to foot distance (rig units)


def sweat_drops(t, x, y, s=1.0, seed=0):
    o = []
    for k in range(3):
        ph = (t * 1.4 + k / 3) % 1
        xx = x + (k - 1) * 90 * s + np.sin(k * 3) * 20
        yy = y + ph * 160 * s
        o.append(g(shape([(0, -22), (10, 0), (0, 8), (-10, 0)], PAPER, seed=4000 + k, w=3, shade=0.1, hi=0.3,
                         hi_col="#FFFFFF"), xx, yy, 0, s * (1 - ph * 0.4)))
    return "".join(o)


def motion_puffs(t, x, y, n=4, seed=0, s=1.0):
    o = []
    for k in range(n):
        ph = (t * 2 + k / n) % 1
        o.append(P.dust(x - ph * 200 * s, y - ph * 40 * s, (30 + ph * 50) * s, seed + k, t))
    return "".join(o)


def leaf_bits(t, t0, x, y, n=7, seed=0):
    o = []
    if t < t0:
        return ""
    ts = t - t0
    rng = np.random.default_rng(seed)
    for k in range(n):
        vx, vy = rng.uniform(-260, 260), rng.uniform(-520, -200)
        px, py = x + vx * ts, y + vy * ts + 900 * ts * ts
        o.append(g(shape(ellipse_pts(0, 0, 16, 8, n=7), TEAL, seed=6100 + k, w=3, shade=0.2, hi=0), px, py,
                   ts * 600 * (1 if k % 2 else -1)))
    return "".join(o)


# =========================================================== S1 the jam (cold open)
@shot(0.0, 2.35)
def s01_jam(t):
    o = [BG(S.outback(t, horizon=1180, road=False))]
    for k in range(5):
        o.append(emu_at(C.emu_idle(t, k), "stare", 760 + k * 70, 1180 - 30, 0.16, flip=True, seed=k))
    firing = t < 1.15
    shake = (np.sin(t * 90) * 6) if firing else 0
    jam = pop(t, 1.15)
    expr = "angry" if t < 1.15 else ("shock" if t < 2.15 else "side")
    rig = C.major_rig()
    mx, my, ms = 380 + shake * 0.4, 1470, 1.18
    grot = -6 + (np.sin(t * 70) * 2 if firing else -4 * jam)
    gx, gy = 330 + shake, 1260
    grip, shroud = gun_pt(*GRIP, gx, gy, grot, 1.55), gun_pt(*SHROUD, gx, gy, grot, 1.55)
    pose = hold(rig, mx, my, ms, {"f": shroud, "b": grip})
    up = pop(t, 1.2, 9, 16)  # hands fly off the gun in shock
    if up > 0:
        for k, v in {"arm_f": -160, "fore_f": -20, "arm_b": 160, "fore_b": 20}.items():
            pose[k] = lerp(pose[k], v, min(1, up))
    pose["head"] = -4 + jam * 8 + (6 * pop(t, 2.15) if t > 2.15 else 0)
    o.append(person_at(rig, pose, expr, mx, my, ms, t=t, sq=antic(t, 1.15, 0.12)))
    o.append(g(P.lewis_gun(), gx, gy, grot, 1.55))
    if up < 0.05:
        o.append(hand_over(pose, "f", *shroud, ms))
    if firing and int(t * 30) % 3 != 0:
        o.append(g(P.muzzle_flash(t), gx + 300 * 1.55 * np.cos(np.radians(-6)), gy - 30, 0, 1.4))
    if firing:  # flying casings
        for k in range(4):
            ph = (t * 3 + k / 4) % 1
            o.append(g(P.bullet(k), gx + 160 + ph * 140, gy - 90 - 360 * ph + 520 * ph * ph, ph * 900, 1.2))
    else:  # spring boings out, smoke
        ts = t - 1.15
        sx = gx + 120 + ts * 260
        sy = gy - 100 - 700 * ts + 600 * ts * ts
        if sy < 2100:
            o.append(g(P.spring_coil(90 + 30 * np.sin(ts * 30)), sx, sy, ts * 400, 1.4))
        for k in range(3):
            o.append(g(P.smoke_puff(22 + ts * 40 + k * 10, 4100 + k), gx + 470 + k * 50, gy - 60 - ts * 160 - k * 60,
                       0, 1 + ts * 0.4))
        if ts < 1.0:
            o.append(P.stars_burst(470, 640, 170, 4110, t))
    z, cx, cy = cam(t, 2.8, 1.08, 1.3, (560, 1060), (520, 1020))
    if not firing:
        z *= 1 + 0.05 * np.exp(-(t - 1.15) * 8) * np.sin((t - 1.15) * 40)
    return "".join(o), (z, cx, cy)


# =========================================================== S2 a thousand emus, staring
@shot(2.35, 4.10)
def s02_stare(t):
    o = [BG(S.outback(t, horizon=980, road=False))]
    tilt = pop(t, 0.7) * 18
    rows = [(1110, 0.36, 9, 120), (1310, 0.55, 6, 190), (1640, 0.86, 4, 300)]
    for r, (fy, s, n, sp) in enumerate(rows):
        for k in range(n):
            x = 540 + (k - (n - 1) / 2) * sp + (r % 2) * sp * 0.3
            seed = r * 10 + k
            hero = (r == 2 and k == 1)
            base = {"ehead": -4 + tilt * (1 if k % 2 else -0.6), "n3": -6}
            expr = ("wink" if 1.0 < t < 1.25 else "stare") if hero else "stare"
            o.append(emu_at(C.emu_idle(t, seed, base), expr, x, fy - EMU_FOOT * s, s, flip=True, seed=seed, hero=hero))
    z, cx, cy = cam(t, 1.6, 1.0, 1.12, (540, 1000), (540, 960))
    return "".join(o), (z, cx, cy)


# =========================================================== S3 the Major, sweating
@shot(4.10, 6.05)
def s03_sweat(t):
    o = [BG(S.outback(t, horizon=1250, road=False))]
    expr = "panic" if t < 0.9 else ("side" if t < 1.4 else "shock")
    gulp = pop(t, 1.4)
    pose = {"head": -6 + np.sin(t * 20) * 1.5, "arm_f": -10, "arm_b": 10, "head_s": 1.0 + 0.04 * np.sin(t * 25)}
    o.append(person_at(C.major_rig(), pose, expr, 470, 1840, 1.95, t=t, sq=antic(t, 1.4, 0.05)))
    o.append(sweat_drops(t, 500, 520, 1.3))
    e = pop(t, 0.5, 9, 15)
    ex = lerp(1500, 930, e)
    base = {"n1": -18, "n2": -10, "n3": -14, "ehead": 0}
    o.append(emu_at(C.emu_idle(t, 3, base), "stare" if t < 1.55 else "wink", ex, 1380, 1.2, flip=True, seed=3,
                    hero=True))
    z, cx, cy = cam(t, 2.4, 1.0, 1.1 + 0.05 * gulp, (560, 1000), (580, 980))
    return "".join(o), (z, cx, cy)


# =========================================================== S4 Australia, 1932
@shot(6.05, 8.85)
def s04_map(t):
    o = [BG(S.map_set(t))]
    # emu footprints trekking across the map
    n = int(min(1, t / 2.4) * 16)
    for k in range(n):
        x = 1000 - k * 46
        y = 860 + np.sin(k * 0.8) * 30 + (k % 2) * 18
        o.append(g(ink([(0, 0), (-12, -14)], w=4, seed=4200 + k) + ink([(0, 0), (0, -18)], w=4, seed=4220 + k) +
                   ink([(0, 0), (12, -14)], w=4, seed=4240 + k), x, y, -90))
    # pin drops on Western Australia
    pd = pop(t, 0.35)
    py = lerp(300, 870, min(1, (t - 0.35) * 4)) if t > 0.35 else -500
    o.append(g(ink([(0, 0), (0, -70)], w=5, seed=4300) +
               shape(ellipse_pts(0, -80, 26, 26, n=10), BRICK, seed=4301, w=4, shade=0.2, hi=0.25), 250, py))
    if t > 0.6:
        o.append(g(shape(ellipse_pts(0, 0, 40, 14, n=10), tone(PAPER)[1], seed=4302, w=0, outline=False, shade=0, hi=0),
                   250, 872, 0, pd))
    # calendar slams in
    cs = pop(t, 1.25, 10, 18)
    o.append(g(P.calendar(), 640, lerp(-400, 560, cs), lerp(-30, 8, cs), 0.95))
    if t > 1.3:
        o.append(P.speed_lines(440, 330, 840, 360, 3, 4310 + int(t * 8) % 3))
    o.append(P.text_path("WESTERN AUSTRALIA", 260, 960, 26, UMBER, spacing=2))
    z, cx, cy = cam(t, 2.8, 0.92, 1.25, (540, 960), (430, 900))
    return "".join(o), (z, cx, cy)


# =========================================================== S5 the invasion
@shot(8.85, 11.85)
def s05_horde(t):
    o = [BG(S.wheatfield(t, horizon=1000, eaten=min(0.5, t * 0.18)))]
    rng = np.random.default_rng(5)
    rows = [(1130, 0.3, 12), (1270, 0.42, 9), (1450, 0.6, 7), (1720, 0.82, 4)]
    for r, (fy, s, n) in enumerate(rows):
        for k in range(n):
            spd = 150 + r * 40
            x = ((k * (1900 / n) + rng.uniform(-60, 60) + t * spd) % 2200) - 600
            ph = t * 9 + k * 1.7 + r
            expr = "smug" if (k + r) % 3 == 0 else "stare"
            o.append(emu_at(C.emu_walk(ph, 1.0), expr, x, fy - EMU_FOOT * s, s, flip=False, seed=k + r))
            if r >= 2 and k % 2 == 0:
                o.append(P.dust(x - 120 * s, fy - 10, 40 * s * (1 + 0.3 * np.sin(ph)), 4400 + k, t))
    z, cx, cy = cam(t, 3.0, 0.95, 1.08, (420, 1000), (660, 1020))
    return "".join(o), (z, cx, cy)


# =========================================================== S6 ...and ate everything
@shot(11.85, 13.95)
def s06_eat(t):
    o = [BG(S.wheatfield(t, horizon=900, eaten=0.55, house=False))]
    # fence post being eaten (shrinks)
    post_h = max(0, 150 - max(0, t - 0.7) * 160)
    o.append(g(P.fence(500, 3), -120, 1250, 0, 1.2))
    o.append(shape([(820, 1250), (820, 1250 - post_h), (856, 1250 - post_h - 4), (856, 1250)], UMBER, seed=4500, w=4,
                   shade=0.2, hi=0.12, smooth=False) if post_h > 4 else "")
    # emu A pecks wheat, B gulps a straw hat, C chews the post
    for k, (x, fy, s, flip, seed) in enumerate(((300, 1700, 1.05, False, 1), (790, 1560, 0.85, True, 2),
                                                 (960, 1290, 0.6, True, 0))):
        ph = t * 6.3 + k * 1.3
        peck = max(0, np.sin(ph)) ** 2
        base = {"n1": 30 + 60 * peck, "n2": 20 + 30 * peck, "n3": 10 + 30 * peck, "ehead": 10 + 20 * peck}
        if k == 1:
            base = {"n1": 10, "n2": -4, "n3": -10, "ehead": -10 + 10 * np.sin(t * 14)}
        expr = "eat" if peck > 0.4 or k == 1 else "smug"
        hat = None
        if k == 1:  # a straw hat, shrinking into the beak
            hs = max(0, 1 - max(0, t - 0.4) * 0.7)
            hat = beak_item(C.straw_hat(), 0.34 * hs, 15) if hs > 0.05 else None
        o.append(emu_at(C.emu_idle(t, seed, base), expr, x, fy - EMU_FOOT * s, s, flip=flip, seed=seed, extra=hat))
    # chewed-off crumbs flying
    for k in range(6):
        ph = (t * 1.7 + k / 6) % 1
        o.append(dot(400 + k * 30 + ph * 80, 1400 - ph * 200 + ph * ph * 300, 6, OCHRE))
    z, cx, cy = cam(t, 2.1, 1.12, 1.0, (560, 1240), (540, 1180))
    return "".join(o), (z, cx, cy)


# =========================================================== S7 the farmers call the army
@shot(13.95, 16.50)
def s07_phone(t):
    o = [BG(S.wheatfield(t, horizon=1150, eaten=0.85))]
    yell = t > 0.6
    shake = np.sin(t * 40) * 3 if yell else 0
    rig = C.farmer_rig()
    fx, fy, fs = 380, 1560, 1.15
    ear = (248, 1118)
    stem = (636, 1282)
    pose = hold(rig, fx, fy, fs, {"f": stem, "b": ear})
    pose["head"] = shake - 4
    expr = ("angry" if yell else "smug") + "_bald"
    o.append(g(P.phone(), 640, 1400, 0, 1.0))
    o.append(person_at(rig, pose, expr, fx, fy, fs, t=t, sq=antic(t, 0.6, 0.06)))
    o.append(g(P.earpiece(), 250, 1060, 12, 0.9))
    o.append(hand_over(pose, "b", *ear, fs, seed=1))
    o.append(hand_over(pose, "f", *stem, fs, seed=2))
    if yell:  # shout lines
        for k in range(3):
            a = -0.5 + k * 0.4
            r0 = 120 + (t * 300 % 60)
            o.append(ink([(420 + np.cos(a) * r0, 1180 + np.sin(a) * r0),
                          (420 + np.cos(a) * (r0 + 70), 1180 + np.sin(a) * (r0 + 70))], w=7, seed=4600 + k))
    hs = max(0, 1 - max(0, t - 1.3) * 1.5)
    base = {"n1": -6, "n2": -10, "n3": 4, "ehead": -6 + 8 * np.sin(t * 16) * (hs > 0)}
    hat = beak_item(C.straw_hat(), 0.32 * hs, 20) if hs > 0.03 else None
    o.append(emu_at(C.emu_idle(t, 2, base), "eat" if hs > 0 else "smug", 880, 1420 - EMU_FOOT * 0.9, 0.9, seed=2,
                    extra=hat, hero=True))
    z, cx, cy = cam(t, 2.3, 1.0, 1.14, (540, 1080), (500, 1040))
    return "".join(o), (z, cx, cy)


# =========================================================== S8 one major
@shot(16.50, 18.75)
def s08_major(t):
    o = [BG(S.tent(t))]
    pp = pose_track([(0, {"arm_f": -20, "fore_f": -10, "arm_b": 20, "fore_b": 10, "head": 0}),
                     (0.8, {"arm_f": -150, "fore_f": -112, "arm_b": 30, "fore_b": 10, "head": -6})])(t)
    s = pop(t, 0.1, 10, 17)
    expr = "smug" if t < 0.8 else ("proud" if t < 1.45 else "grin")
    sq = antic(t, 0.8, 0.1)
    sc = 1.35 * (0.6 + 0.4 * s)
    o.append(place(M(pp, expr), 540, 1760 + (1 - s) * 900 + 170 * sc * (1 - sq[1]), sc * sq[0],
                   sy=sc * sq[1] * breathe(t)))
    if 0.8 < t < 0.95:  # smear arcs on the snap salute
        for k in range(3):
            o.append(ink([(700 + k * 18, 1180 - k * 30), (730 + k * 14, 1020 - k * 30), (650 + k * 10, 900 - k * 20)],
                         w=6 - k, seed=4710 + k))
    if 0.9 < t < 1.8:
        o.append(P.stars_burst(400, 1180, 50, 4700, t))
    z, cx, cy = cam(t, 2.0, 0.98, 1.14, (540, 1100), (540, 1040))
    return "".join(o), (z, cx, cy)


# =========================================================== S9 two soldiers, two guns
@shot(18.75, 21.45)
def s09_soldiers(t):
    o = [BG(S.tent(t + 2))]
    o.append(place(M({"arm_f": -35, "fore_f": 90, "arm_b": 35, "fore_b": -90}, "proud"), 540, 1500, 0.95,
                   sy=0.95 * breathe(t)))
    gun_t = 1.25
    for k, (kind, x, t0) in enumerate((("loft", 200, 0.05), ("stub", 880, 0.4))):
        rig = C.soldier_rig(kind)
        s = pop(t, t0, 10, 17)
        sc = 0.95 if kind == "loft" else 1.05
        flip = (k == 1)
        land = gun_t + k * 0.12
        has_gun = t > land
        stagger = pop(t, land, 8, 22) if has_gun else 0
        y = 1820 + (1 - s) * 900 + (np.sin(stagger * 9) * 20 * (1 - stagger) if has_gun else 0)
        gy0 = 1340 if kind == "loft" else 1480
        gy = lerp(-300, gy0, pop(t, land - 0.25, 12, 16)) if t > land - 0.25 else -900
        gx = x + (40 if k == 0 else -40)
        if has_gun:
            grip, shroud = gun_pt(*GRIP, gx, gy, 0, 0.9, flip), gun_pt(*SHROUD, gx, gy, 0, 0.9, flip)
            pose = hold(rig, x, y, sc, {"f": shroud, "b": grip}, flip=flip)
            pose["head"] = -6
        else:
            pose = {"arm_f": -10, "fore_f": 0, "arm_b": 10, "fore_b": 0}
        expr = "shock" if has_gun and t < land + 0.55 else ("grin" if has_gun else "smug")
        o.append(person_at(rig, pose, expr, x, y, sc, flip=flip, t=t, seed=k, sq=antic(t, land, 0.1)))
        o.append(g(P.lewis_gun(k), gx, gy, 0, 0.9) if k == 0 else place(P.lewis_gun(k), gx, gy, 0.9, flip=True))
        if has_gun:
            o.append(hand_over(pose, "f", *shroud, sc, flip=flip, seed=k))
    z, cx, cy = cam(t, 2.45, 0.95, 1.05, (540, 1080), (540, 1060))
    return "".join(o), (z, cx, cy)


# =========================================================== S10 ten thousand bullets
@shot(21.45, 23.45)
def s10_crate(t):
    o = [BG(S.tent(t + 4))]
    cs = pop(t, 0.1, 12, 20)
    land = t > 0.26
    rig = C.major_rig()
    mx, my, ms = 840, 1700, 1.0
    if t < 0.9:
        pose = {"arm_f": -150 * pop(t, 0.3), "fore_f": -20, "arm_b": 150 * pop(t, 0.3), "fore_b": 20}
    else:  # pats the crate, pleased
        pat = abs(np.sin((t - 0.9) * 12))
        pose = hold(rig, mx, my, ms, {"f": (590, 1286 - 40 * pat)}, flip=True)
        pose.update({"arm_b": 20, "fore_b": 10})
    o.append(person_at(rig, pose, "shock" if t < 0.9 else "smug", mx, my, ms, flip=True, t=t, sq=antic(t, 0.3, 0.14)))
    o.append(g(P.crate(), 420, lerp(-600, 1480, cs), 0, 1.25 * (1 + 0.08 * (1 - cs))))
    if t >= 0.9:
        o.append(hand_over(pose, "f", 590, 1286 - 40 * abs(np.sin((t - 0.9) * 12)), ms, flip=True))
    if land:
        ts = t - 0.26
        for k in range(5):
            o.append(P.dust(240 + k * 90, 1640, 60 + ts * 60, 4800 + k, t))
        for k in range(7):  # bullets hop out
            ph = min(1, ts * 1.2 + k * 0.05)
            bx = 420 + (k - 3) * 70 * ph * 2
            by = 1300 - 600 * ph + 800 * ph * ph
            o.append(g(P.bullet(k), bx, min(by, 1690), ph * 400 * (1 if k % 2 else -1), 1.6))
    z, cx, cy = cam(t, 2.1, 1.0, 1.15, (560, 1200), (520, 1160))
    if land:
        z *= 1 + 0.04 * np.exp(-(t - 0.26) * 9) * np.sin((t - 0.26) * 50)
    return "".join(o), (z, cx, cy)


# =========================================================== S11 the ambush: a bush disguise
BUSH_SUIT = [(-96, -60, 92), (64, -36, 104), (-70, -196, 96), (88, -184, 92), (0, -118, 118), (-30, 40, 86),
             (104, 58, 78), (-120, 70, 70)]
BITE = 3   # the clump the Chief eats


@shot(23.45, 25.25)
def s11_ambush(t):
    o = [BG(S.outback(t, horizon=1000, road=False))]
    mx, my, ms = 470, 1520, 0.82
    t_bite = 0.72
    expr = "angry" if t < t_bite + 0.08 else ("shock" if t < 1.25 else "panic")
    o.append(place(P.lewis_gun(), mx + 60, my - 110, 0.7))
    o.append(person_at(C.major_rig(), {"head": np.sin(t * 6) * 3}, expr, mx, my, ms, t=t,
                       sq=antic(t, t_bite + 0.08, 0.1)))
    suit = []
    for k, (bx, by, r) in enumerate(BUSH_SUIT):
        if k == BITE and t > t_bite:
            continue
        suit.append(g(P.bush(r * 2.2, r * 1.4, 30 + k), bx, by + r * 0.6, np.sin(t * 8 + k) * 2))
    o.append(place("".join(suit), mx, my, ms))
    for k, (lx, ly) in enumerate(((-40, -566), (34, -584), (0, -600))):  # leaves stuck on the hat
        o.append(place(shape(ellipse_pts(lx, ly, 26, 12, n=8, rot=0.5 * (k - 1)), TEAL, seed=6200 + k, w=3.5,
                             shade=0.2, hi=0.1), mx, my, ms))
    # the Chief strolls up and takes a bite
    es = 0.74
    bite_pose = {"n1": 74, "n2": 18, "n3": 6, "ehead": -70}
    tx, ty = C.emu_beak_tip(C.emu_vary(C.emu_idle(0, 0, bite_pose), 0, True))
    target = (mx + ms * BUSH_SUIT[BITE][0], my + ms * BUSH_SUIT[BITE][1])
    ex_stop = target[0] + es * tx
    ey = target[1] - es * ty
    walk = min(1, t / 0.5)
    ex = lerp(1400, ex_stop, ease_out(walk))
    b = pop(t, t_bite - 0.18, 12, 20) - (pop(t, t_bite + 0.18, 9, 15) if t > t_bite + 0.18 else 0)
    if t < 0.5:
        pose = C.emu_walk(t * 9, 0.9)
    else:
        idle = C.emu_idle(t, 0, {"n1": 8, "n2": -2, "n3": -6, "ehead": -4 + (8 * np.sin(t * 18) if t > t_bite else 0)})
        pose = {k: lerp(idle.get(k, 0), bite_pose.get(k, idle.get(k, 0)), b) if k in bite_pose else v
                for k, v in idle.items()}
    eexpr = "eat" if t_bite - 0.15 < t < t_bite + 0.5 else ("smug" if t > t_bite else "stare")
    o.append(emu_at(pose, eexpr, ex, ey, es, flip=True, seed=0, hero=True))
    o.append(leaf_bits(t, t_bite, *target, 8, 61))
    z, cx, cy = cam(t, 1.8, 1.0, 1.1, (560, 1080), (580, 1060))
    return "".join(o), (z, cx, cy)


# =========================================================== S12 a thousand emus walk right in
_PECK = {}


def peck_pose(dy_local):
    """search the neck chain for a pose whose beak tip sits dy_local below the body centre"""
    key = round(dy_local)
    if key not in _PECK:
        best = None
        for n1 in range(30, 121, 6):
            for n2 in range(-10, 61, 10):
                for n3 in (-10, 0, 10, 20):
                    p = {"n1": n1, "n2": n2, "n3": n3, "ehead": 40 - n1 * 0.2}
                    tx, ty = C.emu_beak_tip(C.emu_vary(C.emu_idle(0, 0, p), 0, True))
                    err = abs(ty - dy_local) + 0.05 * abs(tx - 330)
                    if best is None or err < best[0]:
                        best = (err, p, tx)
        _PECK[key] = best[1], best[2]
    return _PECK[key]


@shot(25.25, 27.70)
def s12_walk_in(t):
    o = [BG(S.outback(t, horizon=1060, road=False))]
    t_stop, t_peck = 1.35, 2.15
    s, foot = 0.58, 1560
    gx, gy0, grot0 = -120, 1610, -12
    jolt = pop(t, t_peck + 0.06, 10, 25) * np.exp(-max(0, t - t_peck) * 4) if t > t_peck else 0
    grot = grot0 - 10 * jolt
    tip = gun_pt(300, -3, gx, gy0, grot0, 2.2)
    by = foot - EMU_FOOT * s
    pp, tx = peck_pose((tip[1] - by) / s)
    x_stop = tip[0] + s * tx
    for k in range(7):
        hero = (k == 0)
        x = 1300 - t * 210 - k * 230
        if hero:
            x = lerp(1300, x_stop, min(1, t / t_stop))
        if hero and t > t_stop:
            idle = C.emu_idle(t, 0)
            b = pop(t, t_peck - 0.12, 13, 20) - (pop(t, t_peck + 0.15, 9, 15) if t > t_peck + 0.15 else 0)
            pose = {kk: lerp(v, pp[kk], b) if kk in pp else v for kk, v in idle.items()}
            expr = "stare" if t < t_peck - 0.15 else ("eat" if t < t_peck + 0.3 else "smug")
        else:
            pose = C.emu_walk(t * 7 + k, 0.8)
            expr = "smug" if k % 2 else "side"
        o.append(emu_at(pose, expr, x, by if hero else foot - 120 - EMU_FOOT * 0.5, s if hero else 0.5, flip=True,
                        seed=k, hero=hero))
    tr = np.sin(t * 50) * 2
    o.append(place(P.lewis_gun(), gx + tr, gy0, 2.2, rot=grot))
    if t_peck < t < t_peck + 0.35:
        o.append(P.stars_burst(tip[0], tip[1] - 40, 70, 6300, t))
    o.append(g(P.bush(700, 260, 11), 60, 1950, 0, 1.4))
    z, cx, cy = cam(t, 2.9, 1.02, 1.12, (540, 1100), (560, 1080))
    return "".join(o), (z, cx, cy)


# =========================================================== S13 "...well. You saw."
@shot(27.70, 30.40, fx="replay")
def s13_callback(t):
    o = [BG(S.outback(t, horizon=1250, road=False))]
    droop = pop(t, 0.8, 6, 12)
    expr = "shock" if t < 0.8 else "sad"
    pose = {"head": 6 * droop, "arm_f": -10, "arm_b": 10}
    o.append(person_at(C.major_rig(), pose, expr, 470, 1760 + droop * 40, 1.8, t=t, sq=antic(t, 0.8, 0.06)))
    ts = t
    sx = 760 + ts * 200
    sy = 600 - 500 * ts + 420 * ts * ts
    if sy < 2200:
        o.append(g(P.spring_coil(110 + 30 * np.sin(ts * 30)), sx, sy, ts * 300, 1.6))
    e = pop(t, 1.55, 9, 15)
    o.append(emu_at(C.emu_idle(t, 1, {"n1": -22, "n2": -8, "n3": -8, "ehead": 4}),
                    "wink" if 1.95 < t < 2.2 else "stare", lerp(1600, 990, e), 1330, 1.2, flip=True, seed=1, hero=True))
    z, cx, cy = cam(t, 2.45, 1.0, 1.08, (560, 980), (560, 1000))
    return "".join(o), (z, cx, cy)


# =========================================================== S14 the emus simply split up
@shot(30.40, 33.05)
def s14_split(t):
    o = [BG(S.outback(t, horizon=900, road=False))]
    t_go = 1.0
    burst = max(0, t - t_go)
    sq = antic(t, t_go, 0.14, pre=0.25)
    rng = np.random.default_rng(14)
    items = []
    for k in range(16):
        a = rng.uniform(0, 2 * np.pi)
        r0 = rng.uniform(0, 220)
        x0, y0 = 540 + np.cos(a) * r0, 1350 + np.sin(a) * r0 * 0.45
        d = burst * 900
        x = x0 + np.cos(a) * d
        y = y0 + np.sin(a) * d * 0.35
        s = 0.28 + (y - 1000) / 1600
        flip = np.cos(a) < 0
        pose = C.emu_walk(t * 13 + k, 2.0) if burst > 0 else C.emu_idle(t, k)
        expr = "stare" if burst == 0 else ("laugh" if k % 3 == 0 else "smug")
        items.append((y, emu_at(pose, expr, x, y - EMU_FOOT * s, s, flip=flip, seed=k, hero=(k == 5), sq=sq)))
        if burst > 0 and k % 2 == 0:
            items.append((y - 1, P.dust(x - np.cos(a) * 80 * s, y - 10, 40 * s + burst * 30, 4900 + k, t)))
    items.sort(key=lambda kv: kv[0])
    o += [s for _, s in items]
    if burst > 0:  # the Major, alone, spinning
        sp = int(t * 6) % 2 == 0
        o.append(place(M({"arm_f": -150, "fore_f": -20, "arm_b": 150, "fore_b": 20}, "shock" if sp else "panic"),
                       540, 1500, 0.55 * min(1, burst * 3), flip=sp))
    z, cx, cy = cam(t, 2.9, 1.2, 0.95, (540, 1240), (540, 1180))
    return "".join(o), (z, cx, cy)


# =========================================================== S15 bolt a gun onto a truck
@shot(33.05, 35.70)
def s15_bolt(t):
    o = [BG(S.outback(t, horizon=1050))]
    o.append(g(P.truck(), 420, 1560, 0, 1.0))
    for x in (200, 650):
        o.append(g(P.wheel(), x, 1560, 0, 1.0))
    o.append(g(P.lewis_gun(), 150, 1420, -8, 0.9))
    hits = [0.25, 0.75, 1.25]
    sw = sum(np.exp(-max(0, t - h) * 9) * (t > h) for h in hits)
    sw = min(1, sw) if t > hits[0] else 0
    rig = C.major_rig()
    mx, my, ms = 360, 1490, 0.75
    t_up = 1.75
    bolt, raised = (180, 1426), (232, 1196)
    if t < t_up:
        hand = (lerp(raised[0], bolt[0], sw), lerp(raised[1], bolt[1], sw))
        pose = hold(rig, mx, my, ms, {"f": hand}, flip=True)
        pose.update({"arm_b": -20, "fore_b": 30})
        expr = "angry"
    else:
        pose = {"arm_f": -165, "fore_f": -20, "arm_b": 20, "fore_b": 10}
        expr = "grin"
    o.append(person_at(rig, pose, expr, mx, my, ms, flip=True, t=t, sq=antic(t, t_up, 0.1), hand="fist") if False else
             person_at(rig, pose, expr, mx, my, ms, flip=True, t=t, sq=antic(t, t_up, 0.1)))
    if t < t_up:
        rot = 120 + 80 * (1 - sw)
        o.append(g(g(P.wrench(), -20, 0), hand[0], hand[1], rot, 0.62))
        o.append(hand_over(pose, "f", *hand, ms, flip=True))
    for h in hits:
        if h < t < h + 0.3:
            o.append(P.stars_burst(180, 1400, 60 + (t - h) * 200, 5000, t))
    z, cx, cy = cam(t, 2.4, 1.18, 1.05, (420, 1300), (460, 1240))
    return "".join(o), (z, cx, cy)


# =========================================================== S16 the emus outran the truck
@shot(35.70, 37.95)
def s16_chase(t):
    hz = 1000
    scroll = t * 900
    o = [BG(S.sky(hz) + S.clouds(t, hz) + S.hills(hz, 1) + S.plain(hz, 1, road=False))]
    for k in range(6):  # parallax bushes and trees
        x = ((k * 520 - scroll * 1.2) % 3000) - 900
        o.append(g(P.gum_tree(700, k % 3), x, hz + 30, 0, 0.6))
    for k in range(5):
        x = ((k * 600 + 200 - scroll * 2.0) % 3200) - 1000
        o.append(g(P.bush(300, 190, k), x, hz + 760, 0, 1.4))
    bob = abs(np.sin(t * 14)) * 18
    tx = 240 + 30 * np.sin(t * 1.5)
    o.append(motion_puffs(t, tx - 300, 1640, 4, 5100, 1.2))
    o.append(g(P.truck(), tx, 1640 - bob, np.sin(t * 14) * 1.5, 0.85))
    for x in (tx - 0.85 * 220, tx + 0.85 * 230):
        o.append(g(P.wheel(), x, 1640, -t * 900, 0.85))
    gx, gy = tx - 120, 1500 - bob
    grot = -10 + np.sin(t * 40) * 6
    rig = C.major_rig()
    mx, my, ms = tx - 230, 1580 - bob, 0.62
    grip, shroud = gun_pt(*GRIP, gx, gy, grot, 0.75), gun_pt(*SHROUD, gx, gy, grot, 0.75)
    pose = hold(rig, mx, my, ms, {"f": shroud, "b": grip})
    pose["head"] = np.sin(t * 20) * 4
    o.append(person_at(rig, pose, "panic", mx, my, ms, t=t))
    o.append(g(P.lewis_gun(), gx, gy, grot, 0.75))
    o.append(hand_over(pose, "f", *shroud, ms))
    if int(t * 30) % 4 < 2:
        o.append(g(P.muzzle_flash(t), gx + 230, gy - 50 + np.sin(t * 40) * 30, 0, 0.8))
    for k, (x0, s, back) in enumerate(((760, 0.6, False), (940, 0.52, True), (1100, 0.5, False))):
        x = x0 + 40 * np.sin(t * 2 + k) + t * 30
        ph = t * 15 + k * 2
        expr = "smug" if back else ("laugh" if k == 2 else "stare")
        o.append(emu_at(C.emu_walk(ph, 2.0 if not back else 1.2), expr, x, 1640 - EMU_FOOT * s, s, flip=back, seed=k,
                        hero=back))
        o.append(motion_puffs(t + k, x - 80, 1640, 3, 5200 + k * 9, 0.7))
    o.append(P.speed_lines(-200, 1100, 600, 1500, 6, 5300 + int(t * 10) % 4, w=4))
    z, cx, cy = cam(t, 2.4, 0.95, 1.02, (560, 1300), (600, 1280))
    return "".join(o), (z, cx, cy)


# =========================================================== S17 the newspapers laughed
@shot(37.95, 39.75)
def s17_news(t):
    o = [BG(S.burst(t, BRICK))]
    for k in range(4):  # background papers flying
        ph = (t * 0.7 + k / 4) % 1
        o.append(g(P.newspaper("EMUS", "1 : 0", seed=k), -200 + ph * 1500, 300 + k * 420, ph * 360 + k * 50, 0.35))
    sp = ease_out(min(1, t / 0.55))
    laugh = t > 0.75
    shake = np.sin(t * 50) * 4 * laugh
    o.append(g(P.newspaper("EMUS 1", "ARMY 0", laugh=laugh), 540 + shake, 900, (1 - sp) * 720 + shake * 0.5,
               0.05 + sp * 1.25 + (0.04 * np.sin(t * 30) if laugh else 0)))
    if laugh:
        for k in range(3):
            o.append(P.text_path("HA!", 220 + k * 330, 300 + 40 * np.sin(t * 9 + k), 70 + 10 * k, PAPER, rot=-10 + k * 10))
    z, cx, cy = cam(t, 1.8, 1.0, 1.08, (540, 960), (540, 940))
    return "".join(o), (z, cx, cy)


# =========================================================== S18 retreat / came back / retreat again
def march(t, direction, expr_m, expr_s, speed, flag_droop, x0, chased=False):
    o = [BG(S.outback(t, horizon=1050))]
    if not chased:
        for k in range(3):
            o.append(emu_at(C.emu_idle(t, k), "smug" if speed < 1.5 else "laugh", 860 + k * 120,
                            1250 - EMU_FOOT * 0.4, 0.4, flip=True, seed=k, hero=(k == 1)))
    xs = x0 + direction * t * 330 * speed
    ph = t * 9 * speed
    for k, (rig, s, dx, ex) in enumerate(((C.soldier_rig("loft"), 0.62, -230, expr_s), (C.major_rig(), 0.7, 0, expr_m),
                                          (C.soldier_rig("stub"), 0.66, 230, expr_s))):
        x = xs + dx * direction
        pose = walk_human(ph + k, 28 * min(1.6, speed))
        o.append(person_at(rig, pose, ex, x, 1640, s, flip=direction < 0, t=t, seed=k))
        if k == 2:
            o.append(place(P.flag(droop=flag_droop), x + 40 * direction, 1440 + pose["bob"] * s, 0.9,
                           flip=direction < 0))
    if speed > 1.5:
        o.append(motion_puffs(t, xs + 400, 1630, 4, 5400, 1.0))
    if chased:  # two emus trot after them, laughing
        for k in range(2):
            x = xs + (560 + k * 200) * -direction
            o.append(emu_at(C.emu_walk(t * 14 + k * 2, 1.8), "laugh", x, 1660 - EMU_FOOT * 0.55, 0.55,
                            flip=direction < 0, seed=k + 3, hero=(k == 0)))
    return "".join(o)


@shot(39.75, 41.30)
def s18a_retreat(t):
    z, cx, cy = cam(t, 1.4, 1.0, 1.05, (540, 1250), (500, 1250))
    return march(t, -1, "sad", "sad", 1.0, True, 760), (z, cx, cy)


@shot(41.30, 42.35, trans="pan")
def s18b_back(t):
    z, cx, cy = cam(t, 0.95, 1.0, 1.05, (540, 1250), (580, 1250))
    return march(t, 1, "angry", "smug", 1.1, False, 260), (z, cx, cy)


@shot(42.35, 43.85, trans="pan")
def s18c_again(t):
    z, cx, cy = cam(t, 1.75, 1.05, 0.95, (540, 1250), (560, 1250))
    return march(t, -1, "panic", "panic", 2.4, True, 820, chased=True), (z, cx, cy)


# =========================================================== S19 final count
@shot(43.85, 45.40)
def s19a_board(t):
    o = [BG(S.classroom_static())]
    o.append(P.text_path("FINAL COUNT", 540, 580, 70, "#F4EAD2", family="Archivo Expanded", weight=800))
    n = int(min(1, t / 1.2) * 20)
    for k in range(n):  # tally groups of five
        grp, i = divmod(k, 5)
        gx = 170 + (grp % 4) * 190
        gy = 700 + (grp // 4) * 200
        if i < 4:
            o.append(P.chalk([(gx + i * 30, gy), (gx + i * 30 + 4, gy + 130)], 5500 + k, 7))
        else:
            o.append(P.chalk([(gx - 16, gy + 90), (gx + 120, gy + 30)], 5500 + k, 7))
    o.append(P.text_path("x 500", 860, 1150, 54, "#F4EAD2", weight=800))
    o.append(place(M({"arm_f": -110 + 8 * np.sin(t * 12), "fore_f": -30, "arm_b": 20, "fore_b": 10}, "side"), 900, 2130,
                   0.9, sy=0.9 * breathe(t)))
    z, cx, cy = cam(t, 1.55, 1.0, 1.08, (540, 1000), (540, 980))
    return "".join(o), (z, cx, cy)


@shot(45.40, 47.10)
def s19b_pile(t):
    o = [BG(S.tent(t + 6))]
    rng = np.random.default_rng(19)
    pile = []
    for k in range(70):
        layer = k // 14
        x = 540 + rng.normal(0, 260 - layer * 45)
        y = 1650 - layer * 55 - rng.uniform(0, 30)
        appear = k / 70 * 0.9
        if t > appear:
            s = pop(t, appear, 12, 20)
            pile.append(g(P.bullet(k % 5), x, y, rng.uniform(-90, 90), 1.4 * s))
    o += pile
    o.append(g(P.crate("9,860"), 880, 1540, -18 + np.sin(t * 3) * 1, 0.62))
    o.append(P.text_path("EMPTY", 880, 1300, 40, BRICK, rot=-18))
    z, cx, cy = cam(t, 1.7, 1.12, 1.0, (560, 1400), (540, 1300))
    return "".join(o), (z, cx, cy)


# =========================================================== S20 about ten for every emu
@shot(47.10, 49.35)
def s20_ten(t):
    o = [BG(S.outback(t, horizon=1050, road=False))]
    look = t > 1.2
    base = {"n1": 24 if look else 6, "n2": 20 if look else -2, "n3": 20 if look else -6, "ehead": 10 if look else -4}
    o.append(emu_at(C.emu_idle(t, 1, base), "side" if look else "smug", 540, 1660 - EMU_FOOT * 1.05, 1.05, flip=True,
                    seed=1, hero=True, sq=antic(t, 1.2, 0.05)))
    for k in range(10):
        t0 = 0.1 + k * 0.09
        if t > t0:
            a = np.pi + k * np.pi / 9
            x = 540 + np.cos(a) * 380
            y = 1680 + np.sin(a) * -60 + (k % 2) * 30
            o.append(g(P.bullet(k % 5), x, y, 90 + k * 7, 1.9 * pop(t, t0, 12, 20)))
    o.append(g(P.text_path("x10", 0, 0, 120, BRICK, weight=900), 770, 760, -8, pop(t, 1.0)) if t > 1.0 else "")
    z, cx, cy = cam(t, 2.3, 1.0, 1.1, (540, 1200), (540, 1160))
    return "".join(o), (z, cx, cy)


# =========================================================== S21 the Major's boast
@shot(49.35, 52.20)
def s21_boast(t):
    o = [BG(S.stage(t))]
    pp = pose_track([(0, {"arm_f": -20, "fore_f": -10, "arm_b": 20, "head": 0}),
                     (0.5, {"arm_f": -100, "fore_f": -20, "arm_b": 25, "head": -4}),
                     (1.6, {"arm_f": -165, "fore_f": -10, "arm_b": 40, "head": -8})])(t)
    o.append(place(M(pp, "proud" if t < 1.6 else "grin"), 330, 1640, 1.1, sy=1.1 * breathe(t)))
    # lectern + microphone
    o.append(shape([(130, 1480), (540, 1480), (500, 1960), (170, 1960)], UMBER, seed=5600, w=5, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(ink([(470, 1480), (500, 1330)], w=7, seed=5601))
    o.append(shape(ellipse_pts(504, 1300, 26, 36, n=10), INK, seed=5602, w=3, shade=0, hi=0.2, hi_col="#7A5A40"))
    # thought bubble: emus in helmets
    b = pop(t, 0.8, 9, 15)
    if b > 0:
        bub = [shape(ellipse_pts(0, 0, 330, 230, n=16, lump=0.08, seed=4), "#FBF1D8", seed=5610, w=6, shade=0.08, hi=0)]
        for k in range(3):
            ph = t * 8 + k
            pose = C.emu_walk(ph, 0.8)
            e = C.emu(pose, "smug", k, head_extra=helmet())
            bub.append(place(e, -200 + k * 180, 20, 0.32))
        o.append(g("".join(bub), 700, 560, 0, b))
        for k, (x, y, r) in enumerate(((520, 960, 40), (470, 1060, 26))):
            o.append(g(shape(ellipse_pts(0, 0, r, r * 0.8, n=8), "#FBF1D8", seed=5620 + k, w=4, shade=0.1, hi=0), x, y,
                       0, b))
    z, cx, cy = cam(t, 2.85, 1.0, 1.1, (540, 1050), (560, 1000))
    return "".join(o), (z, cx, cy)


# =========================================================== S22 ...any army on Earth
@shot(52.20, 54.40)
def s22_globe(t):
    o = [BG(S.space(t))]
    o.append(g(P.globe(420), 540, 1500, t * 25, 1.0))
    for k in range(7):  # emu army marching over the top of the world
        a = np.radians(-150 + k * 20 + t * 14)
        r = 420
        x = 540 + np.cos(a) * r
        y = 1500 + np.sin(a) * r
        ang = np.degrees(a) + 90
        e = C.emu(C.emu_walk(t * 9 + k, 1.0), "smug", k, head_extra=helmet(), hero=(k == 3))
        o.append(g(g(e, 0, -EMU_FOOT, 0, 1.0), x, y, ang, 0.3))
    # ...while one tiny Major runs for it along the underside
    a = np.radians(8 + t * 14)
    x, y = 540 + np.cos(a) * 420, 1500 + np.sin(a) * 420
    mpose = walk_human(t * 22, 40)
    o.append(g(g(M(mpose, "panic"), 0, -200, 0, 1.0), x, y, np.degrees(a) + 90, -0.2, 0.2))
    o.append(P.text_path("ANY ARMY", 540, 420, 64, PAPER, weight=900) if t > 0.5 else "")
    z, cx, cy = cam(t, 2.0, 0.95, 1.1, (540, 1100), (540, 1060))
    return "".join(o), (z, cx, cy)


# =========================================================== S23 officially... (hold) ...the emus won
@shot(54.40, 56.21)
def s23a_officially(t):
    o = [BG(S.stage(t + 3))]
    o.append(g(P.podium(), 540, 1960, 0, 1.6))
    # the Chief on the top step, staring straight down the lens through the drumroll
    base = {"n1": -4, "n2": -4, "n3": -6, "ehead": -2 + (6 if int(t * 4) % 2 else -6) * min(1, t)}
    o.append(emu_at(C.emu_idle(0, 0, base), "stare", 520, 1544 - EMU_FOOT * 0.95, 0.95, flip=True, seed=0, hero=True))
    # the Major's hat and eyes peeking in, side-eye
    o.append(place(M({"head": -6}, "side"), 1020, 2230, 1.0))
    o.append(P.speed_lines(160, 260, 900, 380, 2, 5700 + int(t * 12) % 3, w=3, col=PAPER))
    z, cx, cy = cam(t, 1.9, 1.0, 1.22, (560, 1080), (540, 1000), drift=0.6)
    return "".join(o), (z, cx, cy)


def victory(t, medal_t):
    o = [BG(S.stage(t + 3))]
    o.append(g(P.podium(), 540, 1720))
    won = t > medal_t
    cheer = pop(t, medal_t + 0.1)
    for k, (x, y, s, seed) in enumerate(((540, 1460, 0.62, 0), (280, 1560, 0.5, 1))):
        bounce = abs(np.sin(t * 9 + k)) * 30 * cheer
        base = {"n1": 4 - 20 * cheer, "n2": -6, "n3": -6, "ehead": -10 * cheer}
        expr = "stare" if not won else ("laugh" if k else "smug")
        o.append(emu_at(C.emu_idle(t, seed, base), expr, x, y - EMU_FOOT * s - bounce, s, flip=True, seed=seed + 2,
                        war=(won and k == 0), hero=(k == 0), sq=antic(t, medal_t, 0.12) if k == 0 else (1, 1)))
    o.append(place(M({"arm_f": 6, "arm_b": -6, "head": 10}, "sad" if won else "side"), 800, 1610, 0.42))
    if won:
        md = pop(t, medal_t, 12, 18)
        rng = np.random.default_rng(int(t * 3))
        for k in range(26):  # confetti
            ph = (t - medal_t) * 0.9 + k * 0.03
            x = 540 + rng.normal(0, 360)
            y = 300 + ph * 900 + 120 * np.sin(k)
            col = (OCHRE, TEAL, PAPER, BRICK)[k % 4]
            o.append(g(shape([(-12, -6), (12, -6), (12, 6), (-12, 6)], col, seed=5800 + k, w=2.4, shade=0, hi=0,
                             smooth=False), x, y, t * 300 + k * 40))
        o.append(P.stars_burst(540, 1000, 160 * md, 5900, t))
    return "".join(o)


@shot(56.21, 57.95)
def s23b_won(t):
    medal_t = TL.vo_to_final(55.62) - TL.remap(56.21)   # lands on "won"
    z, cx, cy = cam(t, 1.6, 0.92, 1.12, (540, 1200), (540, 1150))
    if t > medal_t:
        z *= 1 + 0.05 * np.exp(-(t - medal_t) * 7) * np.sin((t - medal_t) * 40)
    return victory(t, medal_t), (z, cx, cy)


# =========================================================== S24 tag: the wink
@shot(57.95, 60.0)
def s24_tag(t):
    o = [BG(S.stage(t + 7))]
    o.append(place(M({"arm_f": 6, "arm_b": -6, "head": 12}, "sad"), 330, 2150, 1.5))
    lean = pop(t, 0.2, 9, 15)
    base = {"n1": -30 * lean, "n2": -10, "n3": -4, "ehead": 6}
    wink = t > 1.0 and (t < 1.5 or t > 1.8)   # ...and holds the wink as the iris closes
    o.append(emu_at(C.emu_idle(t, 0, base), "wink" if wink else "smug", lerp(1500, 860, lean), 1560, 1.15,
                    flip=True, seed=0, war=True, hero=True))
    z, cx, cy = cam(t, 2.3, 1.05, 1.3, (600, 1150), (720, 1180), drift=0.5)
    return "".join(o), (z, cx, cy)


SHOTS.sort(key=lambda s: s["start"])
