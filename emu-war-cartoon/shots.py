"""The shot list. Every shot is a function of local time returning (svg, camera).
Times are on the FINAL timeline (VO starts at 0.60 s; a 0.70 s beat is inserted
before the punchline)."""
import numpy as np
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
from rig import Track, pose_track, spring, ease, ease_out, lerp, place
import chars as C
import props as P
import sets as S

W, H = 1080, 1920
SHOTS = []


def shot(start, end, trans="zoom", fx=None):
    def deco(fn):
        SHOTS.append(dict(start=start, end=end, draw=fn, trans=trans, fx=fx, name=fn.__name__))
        return fn
    return deco


def cam(t, dur, z0, z1, c0, c1, drift=1.0):
    p = ease(t / dur)
    z = lerp(z0, z1, p)
    cx = lerp(c0[0], c1[0], p) + drift * (9 * np.sin(t * 0.9 + 1) + 4 * np.sin(t * 2.3))
    cy = lerp(c0[1], c1[1], p) + drift * (7 * np.sin(t * 1.2) + 3 * np.sin(t * 2.9 + 2))
    return z, cx, cy


def pop(t, t0, k=11, w=19):
    """0->1 spring pop starting at t0."""
    return spring(t - t0, k, w) if t >= t0 else 0.0


def M(pose, expr="smug", hand=None):
    return C.person(C.major_rig(), pose, expr, hand)


def walk_human(phase, amp=26, base=None):
    p = dict(base or {})
    p["leg_f"] = amp * np.sin(phase)
    p["leg_b"] = -amp * np.sin(phase)
    p.setdefault("arm_f", 0)
    p.setdefault("arm_b", 0)
    p["arm_f"] += -amp * 0.8 * np.sin(phase)
    p["arm_b"] += amp * 0.8 * np.sin(phase)
    p["fore_f"] = p.get("fore_f", 0) - 20
    p["fore_b"] = p.get("fore_b", 0) + 20
    p["bob"] = -abs(np.sin(phase)) * 12
    return p


def breathe(t, seed=0):
    return 1 + 0.012 * np.sin(t * 3.1 + seed)


def person_at(rig, pose, expr, x, y, s, flip=False, t=0, seed=0):
    bob = pose.get("bob", 0)
    return place(C.person(rig, pose, expr), x, y + bob * s, s, flip=flip, sy=s * breathe(t, seed))


def emu_at(pose, expr, x, y, s, flip=True, seed=0, war=False, extra=None):
    return place(C.emu(pose, expr, seed, war, extra), x, y, s, flip=flip)


HELMET = None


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


# =========================================================== S1 the jam (cold open)
@shot(0.0, 2.35)
def s01_jam(t):
    o = [S.outback(t, horizon=1180, road=False)]
    # distant staring emus on the horizon
    for k in range(5):
        o.append(emu_at(C.emu_idle(t, k), "stare", 760 + k * 70, 1180 - 30, 0.16, flip=True, seed=k))
    firing = t < 1.15
    shake = (np.sin(t * 90) * 6) if firing else 0
    jam = pop(t, 1.15)
    expr = "angry" if t < 1.15 else "shock"
    pose = {"arm_f": -58, "fore_f": -42, "arm_b": -48, "fore_b": -52, "head": -4 + jam * 8}
    o.append(person_at(C.major_rig(), pose, expr, 380 + shake * 0.4, 1470 - jam * 30, 1.18, t=t))
    gx, gy = 330 + shake, 1260
    o.append(g(P.lewis_gun(), gx, gy, -6 + (np.sin(t * 70) * 2 if firing else -4 * jam), 1.55))
    if firing and int(t * 30) % 3 != 0:
        o.append(g(P.muzzle_flash(t), gx + 300 * 1.55 * np.cos(np.radians(-6)), gy - 30, 0, 1.4))
    if firing:  # flying casings
        for k in range(4):
            ph = (t * 3 + k / 4) % 1
            o.append(g(P.bullet(k), gx + 80 - ph * 160, gy - 140 - 300 * ph + 420 * ph * ph, ph * 900, 1.2))
    else:  # spring boings out, smoke
        ts = t - 1.15
        sx = gx + 120 + ts * 260
        sy = gy - 100 - 700 * ts + 900 * ts * ts
        o.append(g(P.spring_coil(90 + 30 * np.sin(ts * 30)), sx, sy, ts * 400, 1.4))
        for k in range(3):
            o.append(g(P.smoke_puff(22 + ts * 40 + k * 10, 4100 + k), gx + 470 + k * 50, gy - 60 - ts * 160 - k * 60,
                       0, 1 + ts * 0.4))
        o.append(P.stars_burst(470, 640, 170, 4110, t))
    z, cx, cy = cam(t, 2.35, 1.08, 1.3, (560, 1060), (520, 1020))
    if not firing:
        z *= 1 + 0.05 * np.exp(-(t - 1.15) * 8) * np.sin((t - 1.15) * 40)
    return "".join(o), (z, cx, cy)


# =========================================================== S2 a thousand emus, staring
@shot(2.35, 4.10)
def s02_stare(t):
    o = [S.outback(t, horizon=980, road=False)]
    tilt = pop(t, 0.85) * 18
    rows = [(1110, 0.36, 9, 120), (1310, 0.55, 6, 190), (1640, 0.86, 4, 300)]
    for r, (fy, s, n, sp) in enumerate(rows):
        for k in range(n):
            x = 540 + (k - (n - 1) / 2) * sp + (r % 2) * sp * 0.3
            seed = r * 10 + k
            base = {"ehead": -4 + tilt * (1 if k % 2 else -0.6), "n3": -6}
            expr = "wink" if (r == 2 and k == 1 and 1.2 < t < 1.45) else "stare"
            o.append(emu_at(C.emu_idle(t, seed, base), expr, x, fy - EMU_FOOT * s, s, flip=True, seed=seed))
    z, cx, cy = cam(t, 1.75, 1.0, 1.12, (540, 1000), (540, 960))
    return "".join(o), (z, cx, cy)


# =========================================================== S3 the Major, sweating
@shot(4.10, 6.05)
def s03_sweat(t):
    o = [S.outback(t, horizon=1250, road=False)]
    expr = "panic" if t < 0.95 else ("side" if t < 1.45 else "shock")
    gulp = pop(t, 1.45)
    pose = {"head": -6 + np.sin(t * 20) * 1.5, "arm_f": -10, "arm_b": 10, "head_s": 1.0 + 0.04 * np.sin(t * 25)}
    o.append(person_at(C.major_rig(), pose, expr, 470, 1840, 1.95, t=t))
    o.append(sweat_drops(t, 500, 520, 1.3))
    # an emu head slides in from the right and stares
    e = pop(t, 0.55, 9, 15)
    ex = lerp(1500, 930, e)
    base = {"n1": -18, "n2": -10, "n3": -14, "ehead": 0}
    o.append(emu_at(C.emu_idle(t, 3, base), "stare" if t < 1.6 else "wink", ex, 1380, 1.25, flip=True, seed=3))
    z, cx, cy = cam(t, 1.95, 1.0, 1.1 + 0.05 * gulp, (560, 1000), (580, 980))
    return "".join(o), (z, cx, cy)


# =========================================================== S4 Australia, 1932
@shot(6.05, 8.85)
def s04_map(t):
    o = [S.map_set(t)]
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
    o = [S.wheatfield(t, horizon=1000, eaten=min(0.5, t * 0.18))]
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
    o = [S.wheatfield(t, horizon=900, eaten=0.55, house=False)]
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
    o = [S.wheatfield(t, horizon=1150, eaten=0.85)]
    yell = t > 0.75
    shake = np.sin(t * 40) * 3 if yell else 0
    pose = {"arm_f": -70, "fore_f": -40, "arm_b": -110, "fore_b": -70, "head": shake - 4}
    expr = ("angry" if yell else "smug") + "_bald"
    o.append(person_at(C.farmer_rig(), pose, expr, 380, 1560, 1.15, t=t))
    o.append(g(P.phone(), 640, 1400, 0, 1.0))
    o.append(g(P.earpiece(), 196, 1060, 30, 0.9))
    if yell:  # shout lines
        for k in range(3):
            a = -0.5 + k * 0.4
            r0 = 120 + (t * 300 % 60)
            o.append(ink([(420 + np.cos(a) * r0, 1180 + np.sin(a) * r0), (420 + np.cos(a) * (r0 + 70), 1180 + np.sin(a) * (r0 + 70))],
                         w=7, seed=4600 + k))
    # behind him, an emu finishes off his straw hat
    hs = max(0, 1 - max(0, t - 1.4) * 1.5)
    base = {"n1": -6, "n2": -10, "n3": 4, "ehead": -6}
    hat = beak_item(C.straw_hat(), 0.32 * hs, 20) if hs > 0.03 else None
    o.append(emu_at(C.emu_idle(t, 2, base), "eat" if hs > 0 else "smug", 880, 1420 - EMU_FOOT * 0.9, 0.9, seed=2,
                    extra=hat))
    z, cx, cy = cam(t, 2.55, 1.0, 1.14, (540, 1080), (500, 1040))
    return "".join(o), (z, cx, cy)


# =========================================================== S8 one major
@shot(16.50, 18.75)
def s08_major(t):
    o = [S.tent(t)]
    sal = t > 0.9
    pp = pose_track([(0, {"arm_f": -20, "fore_f": -10, "arm_b": 20, "fore_b": 10, "head": 0}),
                     (0.9, {"arm_f": -150, "fore_f": -112, "arm_b": 30, "fore_b": 10, "head": -6})])(t)
    s = pop(t, 0.12, 10, 17)
    expr = "smug" if t < 0.9 else ("proud" if t < 1.6 else "grin")
    o.append(place(M(pp, expr), 540, 1760 + (1 - s) * 900, 1.35 * (0.6 + 0.4 * s), sy=1.35 * (0.6 + 0.4 * s) * breathe(t)))
    if 1.0 < t < 1.9:  # medal glints
        o.append(P.stars_burst(400, 1180, 50, 4700, t))
    z, cx, cy = cam(t, 2.25, 0.98, 1.14, (540, 1100), (540, 1040))
    return "".join(o), (z, cx, cy)


# =========================================================== S9 two soldiers, two guns
@shot(18.75, 21.45)
def s09_soldiers(t):
    o = [S.tent(t + 2)]
    o.append(place(M({"arm_f": -35, "fore_f": 90, "arm_b": 35, "fore_b": -90}, "proud"), 540, 1500, 0.95,
                   sy=0.95 * breathe(t)))
    gun_t = 1.35
    for k, (kind, x, t0) in enumerate((("loft", 200, 0.05), ("stub", 880, 0.45))):
        s = pop(t, t0, 10, 17)
        has_gun = t > gun_t + k * 0.12
        stagger = pop(t, gun_t + k * 0.12, 8, 22) if has_gun else 0
        pose = {"arm_f": -60 if has_gun else -10, "fore_f": -50 if has_gun else 0, "arm_b": -40 if has_gun else 10,
                "fore_b": -60 if has_gun else 0, "head": -6 if has_gun else 0}
        expr = "shock" if has_gun and t < gun_t + 0.6 else ("grin" if has_gun else "smug")
        y = 1820 + (1 - s) * 900 + (np.sin(stagger * 9) * 20 * (1 - stagger) if has_gun else 0)
        o.append(person_at(C.soldier_rig(kind), pose, expr, x, y, 0.95 if kind == "loft" else 1.05, flip=(k == 1), t=t,
                           seed=k))
        gy = lerp(-300, 1220 if kind == "loft" else 1390, pop(t, gun_t - 0.25 + k * 0.12, 12, 16)) if t > gun_t - 0.25 + k * 0.12 else -900
        o.append(g(P.lewis_gun(k), x + (40 if k == 0 else -40), gy, 0, 0.9, extra="") if k == 0 else
                 place(P.lewis_gun(k), x - 40, gy, 0.9, flip=True))
    z, cx, cy = cam(t, 2.7, 0.95, 1.05, (540, 1080), (540, 1060))
    return "".join(o), (z, cx, cy)


# =========================================================== S10 ten thousand bullets
@shot(21.45, 23.45)
def s10_crate(t):
    o = [S.tent(t + 4)]
    cs = pop(t, 0.12, 12, 20)
    land = t > 0.28
    o.append(place(M({"arm_f": -10 if t < 0.95 else -95 - 15 * np.sin(max(0, t - 0.95) * 14),
                      "fore_f": 0 if t < 0.95 else 60, "arm_b": 15, "fore_b": 10},
                     "shock" if t < 0.6 else "smug"), 820, 1700, 1.0, sy=breathe(t)))
    o.append(g(P.crate(), 420, lerp(-600, 1480, cs), 0, 1.25 * (1 + 0.08 * (1 - cs))))
    if land:
        ts = t - 0.28
        for k in range(5):
            o.append(P.dust(240 + k * 90, 1640, 60 + ts * 60, 4800 + k, t))
        for k in range(7):  # bullets hop out
            ph = min(1, ts * 1.2 + k * 0.05)
            bx = 420 + (k - 3) * 70 * ph * 2
            by = 1300 - 600 * ph + 800 * ph * ph
            o.append(g(P.bullet(k), bx, min(by, 1690), ph * 400 * (1 if k % 2 else -1), 1.6))
    z, cx, cy = cam(t, 2.0, 1.0, 1.15, (560, 1200), (520, 1160))
    if land:
        z *= 1 + 0.04 * np.exp(-(t - 0.28) * 9) * np.sin((t - 0.28) * 50)
    return "".join(o), (z, cx, cy)


# =========================================================== S11 the ambush
@shot(23.45, 24.95)
def s11_ambush(t):
    o = [S.outback(t, horizon=1000, road=False)]
    peek = pop(t, 0.55) - pop(t, 1.15)
    # Major's hat pops up from the big bush, barrel poking out
    o.append(place(P.lewis_gun(), 640, 1360, 0.8, flip=False))
    o.append(place(M({}, "angry"), 470, 1500 - peek * 150, 0.6))
    o.append(g(P.bush(560, 360, 7, eyes=False), 470, 1500, np.sin(t * 9) * 1.5, 1.2))
    o.append(g(P.bush(300, 200, 8, eyes=True), 120, 1330, np.sin(t * 7) * 2, 1.0))
    o.append(g(P.bush(300, 200, 9, eyes=True), 900, 1290, np.sin(t * 6) * 2, 0.9))
    z, cx, cy = cam(t, 1.5, 1.0, 1.1, (520, 1060), (540, 1040))
    return "".join(o), (z, cx, cy)


# =========================================================== S12 a thousand emus walk right in
@shot(24.95, 27.70)
def s12_walk_in(t):
    o = [S.outback(t, horizon=1060, road=False)]
    for k in range(7):
        x = 1300 - t * 210 - k * 230
        stop = (k == 0 and t > 1.7)
        if stop:
            x = 1300 - 1.7 * 210
        s = 0.55
        pose = C.emu_idle(t, k) if stop else C.emu_walk(t * 7 + k, 0.8)
        expr = "stare" if stop else ("smug" if k % 2 else "side")
        o.append(emu_at(pose, expr, x, 1420 - EMU_FOOT * s, s, flip=True, seed=k))
    # POV: gun barrel in the foreground, trembling
    tr = np.sin(t * 50) * 2
    o.append(place(P.lewis_gun(), -120 + tr, 1700, 2.2, rot=-8))
    o.append(g(P.bush(700, 260, 11), 60, 1950, 0, 1.4))
    z, cx, cy = cam(t, 2.75, 1.02, 1.12, (540, 1100), (560, 1080))
    return "".join(o), (z, cx, cy)


# =========================================================== S13 "...well. You saw."
@shot(27.70, 30.40, fx="replay")
def s13_callback(t):
    o = [S.outback(t, horizon=1250, road=False)]
    droop = pop(t, 0.9, 6, 12)
    expr = "shock" if t < 0.9 else "sad"
    pose = {"head": 6 * droop, "arm_f": -10, "arm_b": 10}
    o.append(person_at(C.major_rig(), pose, expr, 470, 1760 + droop * 40, 1.8, t=t))
    ts = t
    sx = 760 + ts * 200
    sy = 600 - 500 * ts + 420 * ts * ts
    if sy < 2200:
        o.append(g(P.spring_coil(110 + 30 * np.sin(ts * 30)), sx, sy, ts * 300, 1.6))
    e = pop(t, 1.75, 9, 15)
    o.append(emu_at(C.emu_idle(t, 1, {"n1": -22, "n2": -8, "n3": -8, "ehead": 4}), "wink" if 2.15 < t < 2.4 else "stare",
                    lerp(1600, 990, e), 1330, 1.2, flip=True, seed=1))
    z, cx, cy = cam(t, 2.7, 1.0, 1.08, (560, 980), (560, 1000))
    return "".join(o), (z, cx, cy)


# =========================================================== S14 the emus simply split up
@shot(30.40, 33.05)
def s14_split(t):
    o = [S.outback(t, horizon=900, road=False)]
    burst = max(0, t - 1.1)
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
        items.append((y, emu_at(pose, expr, x, y - EMU_FOOT * s, s, flip=flip, seed=k)))
        if burst > 0 and k % 2 == 0:
            items.append((y - 1, P.dust(x - np.cos(a) * 80 * s, y - 10, 40 * s + burst * 30, 4900 + k, t)))
    items.sort(key=lambda kv: kv[0])
    o += [s for _, s in items]
    if burst > 0:  # the Major, alone, spinning
        sp = int(t * 6) % 2 == 0
        o.append(place(M({"arm_f": -150, "fore_f": -20, "arm_b": 150, "fore_b": 20}, "shock" if sp else "panic"),
                       540, 1500, 0.55 * min(1, burst * 3), flip=sp))
    z, cx, cy = cam(t, 2.65, 1.2, 0.95, (540, 1240), (540, 1180))
    return "".join(o), (z, cx, cy)


# =========================================================== S15 bolt a gun onto a truck
@shot(33.05, 35.70)
def s15_bolt(t):
    o = [S.outback(t, horizon=1050)]
    o.append(g(P.truck(), 420, 1560, 0, 1.0))
    for x in (200, 650):
        o.append(g(P.wheel(), x, 1560, 0, 1.0))
    o.append(g(P.lewis_gun(), 180, 1420, -8, 0.9))
    hits = [0.3, 0.85, 1.4]
    sw = sum(np.exp(-max(0, t - h) * 10) * (t > h) for h in hits)
    pose = {"arm_f": -120 + 70 * sw, "fore_f": -40, "arm_b": -30, "fore_b": -40}
    expr = "angry" if t < 1.9 else "grin"
    if t > 1.9:
        pose = {"arm_f": -160, "fore_f": -30, "arm_b": 30, "fore_b": 10}
    o.append(place(M(pose, expr, hand="fist"), 340, 1490, 0.75, sy=0.75 * breathe(t)))
    # wrench in hand (approximate the hand position)
    if t < 1.9:
        a = np.radians(-120 + 70 * sw)
        hx = 340 + 0.75 * (132 * 0.86 - np.sin(a) * -104 * 1.0)
        o.append(g(P.wrench(), 360 + 60 * sw, 1080 + 120 * sw, -60 + 80 * sw, 0.6))
    for h in hits:
        if h < t < h + 0.3:
            o.append(P.stars_burst(260, 1360, 60 + (t - h) * 200, 5000, t))
    z, cx, cy = cam(t, 2.65, 1.18, 1.05, (420, 1300), (460, 1240))
    return "".join(o), (z, cx, cy)


# =========================================================== S16 the emus outran the truck
@shot(35.70, 37.95)
def s16_chase(t):
    hz = 1000
    scroll = t * 900
    o = [S.sky(hz), S.clouds(t, hz), S.hills(hz, 1), S.plain(hz, 1, road=False)]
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
    o.append(place(M({"arm_f": -58, "fore_f": -42, "arm_b": -48, "fore_b": -52, "head": np.sin(t * 20) * 4},
                     "panic"), tx - 230, 1580 - bob, 0.62))
    o.append(g(P.lewis_gun(), gx, gy, -10 + np.sin(t * 40) * 6, 0.75))
    if int(t * 30) % 4 < 2:
        o.append(g(P.muzzle_flash(t), gx + 230, gy - 50 + np.sin(t * 40) * 30, 0, 0.8))
    # emus ahead, easily faster; one runs backwards, bored
    for k, (x0, s, back) in enumerate(((760, 0.6, False), (940, 0.52, True), (1100, 0.5, False))):
        x = x0 + 40 * np.sin(t * 2 + k) + t * 30
        ph = t * 15 + k * 2
        expr = "smug" if back else ("laugh" if k == 2 else "stare")
        o.append(emu_at(C.emu_walk(ph, 2.0 if not back else 1.2), expr, x, 1640 - EMU_FOOT * s, s, flip=back, seed=k))
        o.append(motion_puffs(t + k, x - 80, 1640, 3, 5200 + k * 9, 0.7))
    o.append(P.speed_lines(-200, 1100, 600, 1500, 6, 5300 + int(t * 10) % 4, w=4))
    z, cx, cy = cam(t, 2.25, 0.95, 1.02, (560, 1300), (600, 1280))
    return "".join(o), (z, cx, cy)


# =========================================================== S17 the newspapers laughed
@shot(37.95, 39.75)
def s17_news(t):
    o = [S.burst(t, BRICK)]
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
def march(t, direction, expr_m, expr_s, speed, flag_droop, x0):
    o = [S.outback(t, horizon=1050)]
    # emus watching from the side
    for k in range(3):
        o.append(emu_at(C.emu_idle(t, k), "smug" if speed < 1.5 else "laugh", 860 + k * 120, 1250 - EMU_FOOT * 0.4, 0.4,
                        flip=True, seed=k))
    xs = x0 + direction * t * 330 * speed
    ph = t * 9 * speed
    for k, (rig, s, dx, ex) in enumerate(((C.soldier_rig("loft"), 0.62, -230, expr_s), (C.major_rig(), 0.7, 0, expr_m),
                                          (C.soldier_rig("stub"), 0.66, 230, expr_s))):
        x = xs + dx * direction
        pose = walk_human(ph + k, 28 * min(1.6, speed))
        o.append(person_at(rig, pose, ex, x, 1640, s, flip=direction < 0, t=t, seed=k))
        if k == 2:
            o.append(place(P.flag(droop=flag_droop), x + 40 * direction, 1440, 0.9, flip=direction < 0))
    if speed > 1.5:
        o.append(motion_puffs(t, xs + 400, 1630, 4, 5400, 1.0))
    return "".join(o)


@shot(39.75, 41.30)
def s18a_retreat(t):
    z, cx, cy = cam(t, 1.55, 1.0, 1.05, (540, 1250), (500, 1250))
    return march(t, -1, "sad", "sad", 1.0, True, 760), (z, cx, cy)


@shot(41.30, 42.35, trans="pan")
def s18b_back(t):
    z, cx, cy = cam(t, 1.05, 1.0, 1.05, (540, 1250), (580, 1250))
    return march(t, 1, "angry", "smug", 1.1, False, 260), (z, cx, cy)


@shot(42.35, 43.85, trans="pan")
def s18c_again(t):
    z, cx, cy = cam(t, 1.5, 1.05, 0.98, (540, 1250), (470, 1250))
    return march(t, -1, "panic", "panic", 2.4, True, 820), (z, cx, cy)


# =========================================================== S19 final count
@shot(43.85, 45.40)
def s19a_board(t):
    o = [S.classroom_static()]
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
    o = [S.tent(t + 6)]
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
    o = [S.outback(t, horizon=1050, road=False)]
    look = t > 1.3
    base = {"n1": 24 if look else 6, "n2": 20 if look else -2, "n3": 20 if look else -6, "ehead": 10 if look else -4}
    o.append(emu_at(C.emu_idle(t, 1, base), "side" if look else "smug", 540, 1660 - EMU_FOOT * 1.05, 1.05, flip=True,
                    seed=1))
    for k in range(10):
        t0 = 0.12 + k * 0.1
        if t > t0:
            a = np.pi + k * np.pi / 9
            x = 540 + np.cos(a) * 380
            y = 1680 + np.sin(a) * -60 + (k % 2) * 30
            o.append(g(P.bullet(k % 5), x, y, 90 + k * 7, 1.9 * pop(t, t0, 12, 20)))
    o.append(g(P.text_path("x10", 0, 0, 120, BRICK, weight=900), 770, 760, -8, pop(t, 1.1)) if t > 1.1 else "")
    z, cx, cy = cam(t, 2.25, 1.0, 1.1, (540, 1200), (540, 1160))
    return "".join(o), (z, cx, cy)


# =========================================================== S21 the Major's boast
@shot(49.35, 52.20)
def s21_boast(t):
    o = [S.stage(t)]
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
    o = [S.space(t)]
    o.append(g(P.globe(420), 540, 1500, t * 25, 1.0))
    for k in range(7):  # emu army marching over the top of the world
        a = np.radians(-150 + k * 20 + t * 14)
        r = 420
        x = 540 + np.cos(a) * r
        y = 1500 + np.sin(a) * r
        ang = np.degrees(a) + 90
        e = C.emu(C.emu_walk(t * 9 + k, 1.0), "smug", k, head_extra=helmet())
        o.append(g(g(e, 0, -EMU_FOOT, 0, 1.0), x, y, ang, 0.3))
    o.append(P.text_path("ANY ARMY", 540, 420, 64, PAPER, weight=900) if t > 0.6 else "")
    z, cx, cy = cam(t, 2.2, 0.95, 1.1, (540, 1100), (540, 1060))
    return "".join(o), (z, cx, cy)


# =========================================================== S23 officially... the emus won
def victory(t, medal_t):
    o = [S.stage(t + 3)]
    o.append(g(P.podium(), 540, 1720))
    won = t > medal_t
    cheer = pop(t, medal_t + 0.1)
    for k, (x, y, s, seed) in enumerate(((540, 1460, 0.62, 0), (280, 1560, 0.5, 1))):
        bounce = abs(np.sin(t * 9 + k)) * 30 * cheer
        base = {"n1": 4 - 20 * cheer, "n2": -6, "n3": -6, "ehead": -10 * cheer}
        expr = "stare" if not won else ("laugh" if k else "smug")
        o.append(emu_at(C.emu_idle(t, seed, base), expr, x, y - EMU_FOOT * s - bounce, s, flip=True, seed=seed,
                        war=(won and k == 0)))
    # the Major, third place, deflated
    o.append(place(M({"arm_f": 6, "arm_b": -6, "head": 10}, "sad" if won else "side"), 800, 1610, 0.42))
    if not won:  # drumroll tension
        o.append(P.speed_lines(240, 300, 840, 400, 2, 5700 + int(t * 12) % 3, w=3, col=PAPER))
    else:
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


@shot(54.40, 57.95)
def s23_won(t):
    medal_t = 56.26 - 54.40
    z, cx, cy = cam(t, 3.55, 0.92, 1.18, (540, 1200), (540, 1140))
    if t > medal_t:
        z *= 1 + 0.05 * np.exp(-(t - medal_t) * 7) * np.sin((t - medal_t) * 40)
    return victory(t, medal_t), (z, cx, cy)


# =========================================================== S24 tag: the wink
@shot(57.95, 60.0)
def s24_tag(t):
    o = [S.stage(t + 7)]
    o.append(place(M({"arm_f": 6, "arm_b": -6, "head": 12}, "sad"), 330, 2150, 1.5))
    lean = pop(t, 0.2, 9, 15)
    base = {"n1": -30 * lean, "n2": -10, "n3": -4, "ehead": 6}
    o.append(emu_at(C.emu_idle(t, 0, base), "wink" if 0.9 < t < 1.5 else "smug", lerp(1500, 860, lean), 1560, 1.15,
                    flip=True, seed=0, war=True))
    z, cx, cy = cam(t, 2.05, 1.0, 1.15, (560, 1000), (720, 900))
    return "".join(o), (z, cx, cy)


SHOTS.sort(key=lambda s: s["start"])
