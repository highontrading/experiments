"""THE THIRTEENTH DOOR - Door 7: The Recording.  Storytelling device: a wax-cylinder recording."""
import os, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from shotkit import *
import local as L

_spec = importlib.util.spec_from_file_location("door06_local", os.path.join(HERE, "..", "door06", "local.py"))
L6 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(L6)

try:
    import cast_extra as X
    X.register()
except Exception:
    X = None
try:
    import sets_shared as SS
except Exception:
    SS = None

A = epi.at
E = epi.end
WHIS = "#71906A"


def ghost(svg, op=0.5, fid="gh"):
    if X is not None and hasattr(X, "ghost"):
        return X.ghost(svg, opacity=op, fid=fid)
    flt = (f'<filter id="{fid}"><feColorMatrix type="matrix" values="0.2 0.3 0.1 0 0.55  0.2 0.3 0.1 0 0.52  '
           f'0.2 0.3 0.1 0 0.45  0 0 0 {op} 0"/></filter>')
    return f'{flt}<g filter="url(#{fid})">{svg}</g>'


def corridor(t):
    if SS is not None and hasattr(SS, "corridor"):
        try:
            return SS.corridor(t)
        except Exception:
            pass
    return L.corridor(t)


# ------------------------------------------------------------------ the recording's loudness (drives the needle)
DAD = [(A("June It's Dad"), E("fifty years.")), (A("listen to me") - 1.0, E("your mother.")),
       (A("She's been here"), E("before."))]
_W = epi.words()


def amp(T):
    """how loud the cylinder is at final time T: Dad's words, the static, the hammering"""
    for a, b in DAD:
        if a <= T <= b:
            return 0.95 if any(w["s"] - 0.05 <= T <= w["e"] + 0.05 for w in _W) else 0.25
    if A("Static") <= T < A("Hammering"):
        return 0.45 * (0.6 + 0.4 * np.sin(T * 47) * np.sin(T * 13))
    if A("Hammering") <= T < A("Then a voice"):
        return 1.0 if (T * 2.6) % 1 < 0.22 else 0.2
    if A("Then a voice") <= T < A("June It's Dad"):
        return 0.35 + 0.15 * np.sin(T * 9)
    return 0.12


# ======================================================================== 01 recap (sepia): June at the wall
@shot(0.0, A("Rule four"), fx="replay")
def s01_recap_wall(t):
    o = [BG(L6.wall_section(t))]
    wx = 520
    o.append(D.wallpaper(wx, -400, 2200, 1300, seed=3) + D.wainscot(1300, 340, wx, 2200) + D.rect(wx, 1640, 2200, 2400, "#3B2A1E"))
    o.append(person("june", {"arm_f": -30, "arm_b": -160, "fore_b": -10, "head": -2}, "scared", wx + 160, 1560, 1.25, t=t))
    o.append(g(L6.wall_slice(), wx, -200))
    o.append(P.glow(wx - 330, 1250, 420, "#EDB65C", 0.35))
    d = C.person(K.dad_rig(), {"arm_f": -150, "fore_f": -20, "arm_b": -30, "fore_b": -60, "head": 6}, "worried")
    o.append(D.cast_shadow(d, wx - 230, 1500, -1.25, 1.25, 0.0, op=0.95, fid="dsil1"))
    o.append(g(L6.lantern(t), wx - 470, 1180, 0, 0.5))
    o.append(previously(t))
    o.append(FX(P.darkness([(900, 1840, 560), (wx - 300, 1200, 420)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 4.1, 1.0, 1.12, (540, 1150), (560, 1100))


# ======================================================================== 02 rule four
@shot(A("Rule four"), A("I didn't answer"))
def s02_rule_four(t):
    o = [BG(S2.hall(t, night=True))]
    o.append(g(L.rules_scrap(), 540, 900, 3, 1.25))
    o.append(g(P.candle(t, 2), 860, 1600, 0, 0.8))
    o.append(FX(P.darkness([candle_light(t, 860, 1440, 620), (440, 1100, 330)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 3.3, 1.0, 1.35, (540, 960), (420, 1080))


# ======================================================================== 03 hands over her ears
def june_in_bed(t, expr, ears=True, s=1.1, x=440, hip=1700):
    o = []
    rig_pose = {}
    if ears:
        rig_pose = hold("june", x, hip, s, {"f": (x + 112 * s, hip - 312 * s), "b": (x - 112 * s, hip - 312 * s)})
    rig_pose["head"] = 2 * np.sin(t * 9) if ears else 0
    june = C.person(K.june_rig(), rig_pose, expr)
    o.append(D.cast_shadow(june, x - 160, 1250, -1.9, 1.7, 0.25, op=0.5, fid="jbed"))
    o.append(g(S2.bed_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(P.pillow(0), 230, 1650, 0, 1.1))
    o.append(person("june", rig_pose, expr, x, hip, s, t=t))
    o.append(g(S2.quilt_detailed(0), 520, 1880, 0, 1.1))
    return "".join(o), rig_pose


@shot(A("I didn't answer"), A("It was the hardest"))
def s03_ears(t):
    o = [BG(S2.bedroom(t))]
    sv, _ = june_in_bed(t, "scared")
    o.append(sv)
    o.append(g(S2.nightstand(), 960, 1820, 0, 0.95))
    o.append(g(P.candle(t, 3), 930, 1550, 0, 0.75))
    # the voice, seeping out of the wall as faint green breath
    for k in range(4):
        u = (t * 0.5 + k * 0.25) % 1
        o.append(ink([(-40 + 160 * u, 700 + k * 90), (60 + 200 * u, 680 + k * 90), (160 + 240 * u, 700 + k * 90)], w=6,
                     seed=7100 + k, color=WHIS, opacity=0.5 * (1 - u)))
    o.append(FX(P.darkness([candle_light(t, 930, 1400, 600), (800, 640, 280)], op=(0.48, 0.3))))
    return "".join(o), cam(t, 1.7, 1.0, 1.08, (520, 1200), (500, 1160))


# ======================================================================== 04 the hardest thing
@shot(A("It was the hardest"), A("In the attic"))
def s04_hardest(t):
    o = [BG(S2.bedroom(t))]
    sv, _ = june_in_bed(t, "sleep")
    o.append(sv)
    # one tear
    o.append(shape(ellipse_pts(470, 1280 + 60 * ((t * 0.4) % 1), 7, 11, n=8), "#C9D2C0", seed=7120, w=1.5, shade=0.2, hi=0.3))
    o.append(g(P.candle(t, 3), 930, 1550, 0, 0.75))
    o.append(FX(P.darkness([candle_light(t, 930, 1400, 700)], op=(0.48, 0.3))))
    return "".join(o), cam(t, 3.3, 1.45, 1.7, (440, 1330), (450, 1300))


# ======================================================================== 05 the attic
@shot(A("In the attic"), A("and a box"))
def s05_attic(t):
    o = [BG(L.attic(t))]
    o.append(g(L.phonograph(t, 0, 0), 560, 1700, 0, 0.8))
    lift = ease(np.clip((t - 1.0) / 0.8, 0, 1))
    if lift < 1:   # the dust sheet slides off it onto the floor
        top = 1060 + 600 * lift
        o.append(shape([(330 + 120 * lift, 1720), (300 + 140 * lift, top + 180), (450 + 160 * lift, top),
                        (720 + 160 * lift, top + 40), (820 + 120 * lift, 1720)], "#C9BD9C", seed=7130, w=4, shade=0.2,
                       hi=0.1, tex="ticks", tex_n=8))
    x, feet, s = 930, 1820, 0.72
    hip = feet - (104 + 32) * s
    pose = hold("june", x, hip, s, {"f": (x - 60, hip - 30)}, flip=True)
    o.append(person("june", pose, "awe" if lift > 0.5 else "curious", x, hip, s, flip=True, t=t))
    o.append(g(P.candle(t, 4), x - 60, hip - 10, 0, 0.45))
    o.append(FX(P.darkness([(540, 760, 300), candle_light(t, x - 60, hip - 80, 520)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 2.6, 0.9, 0.98, (540, 1250), (560, 1300))


# ======================================================================== 06 a box of blank wax cylinders
@shot(A("and a box"), A("I set"))
def s06_box(t):
    o = [BG(L.attic(t))]
    o.append(g(L.cylinder_box(), 540, 1700, 0, 1.3))
    x, feet, s = 900, 1980, 1.0
    hip = feet - (104 + 32) * s
    up = ease(np.clip((t - 1.2) / 0.8, 0, 1))
    hx, hy = 690 - 40 * up, 1320 - 200 * up
    pose = hold("june", x, hip, s, {"f": (hx, hy)}, flip=True)
    o.append(person("june", pose, "curious", x, hip, s, flip=True, t=t))
    if up > 0:
        o.append(g(L.wax_cylinder(t * 0.2, 90, 70, seed=4), hx, hy + 10, 80, 1.0))
        o.append(hand_over(pose, "f", hx, hy, s, flip=True, seed=6))
    o.append(g(P.candle(t, 5), 200, 1760, 0, 0.8))
    o.append(FX(P.darkness([candle_light(t, 200, 1600, 600), (540, 760, 300)], op=(0.5, 0.32)) +
                P.glow(200, 1600, 300, "#EDB65C", 0.12)))
    return "".join(o), cam(t, 2.9, 1.1, 1.22, (560, 1400), (620, 1370))


# ======================================================================== 07 set it against the wall
@shot(A("I set"), A("cranked the handle"))
def s07_set_wall(t):
    o = [BG(S2.hall(t, night=True) + L6.wall_patch(300, 590, 780, 1450, 1.0, cid="vp7"))]
    o.append(g(L.phonograph(t, 0, 0), 820, 1700, 0, 0.8))
    o.append(stand("june", {"arm_f": -70, "fore_f": -40}, "brave", 1000, 1800, 0.74, flip=True, t=t)[0])
    o.append(g(P.candle(t, 6), 240, 1720, 0, 0.7))
    o.append(FX(P.darkness([candle_light(t, 240, 1580, 600), (700, 1300, 300)], op=(0.52, 0.34))))
    return "".join(o), cam(t, 1.6, 0.95, 1.0, (620, 1260), (640, 1240))


# ======================================================================== 08 cranked the handle and let it listen all night
@shot(A("cranked the handle"), A("In the morning"))
def s08_crank(t):
    o = [BG(S2.hall(t, night=True) + L6.wall_patch(300, 590, 780, 1450, 1.0, cid="vp8"))]
    crank = t * 300 if t < 1.6 else 480
    o.append(g(L.phonograph(t, crank, t * 0.8), 520, 1750, 0, 1.6))
    if t < 1.6:   # June's hand on the crank knob
        a = np.radians(crank)
        kx, ky = 520 + (236 + np.cos(a) * 70 + 16) * 1.6, 1750 + (-110 + np.sin(a) * 70) * 1.6
        o.append(C.tube((1300, 2100), (kx + 30, ky + 20), 60, 48, PAPER, 7140))
        o.append(g(C.mitten(7141), kx + 20, ky + 10, 60, 1.4))
    o.append(g(P.candle(t, 6), 240, 1780, 0, 0.7))
    # clock: the night passing (the hall clock's pendulum keeps time with dust in the candlelight)
    o.append(D.dust_motes(t, 300, 900, 900, 1700, 16, 81, "#EDB65C"))
    o.append(FX(P.darkness([candle_light(t, 240, 1640, 640 - 60 * ease(min(1, t / 3.5))), (620, 1300, 340)], op=(0.52, 0.34))))
    return "".join(o), cam(t, 3.6, 1.7, 1.45, (760, 1520), (680, 1400))


# ======================================================================== 09 in the morning, I played it back
@shot(A("In the morning"), A("Static"))
def s09_morning(t):
    o = [BG(S2.hall(t, night=False) + L6.wall_patch(300, 590, 780, 1450, 1.0, cid="vp9"))]
    o.append(g(L.phonograph(t, t * 200, t), 560, 1720, 0, 0.9))
    o.append(stand("june", {"arm_f": -110, "fore_f": -40, "head": -6}, "curious", 880, 1860, 0.78, flip=True, t=t, seed=1)[0])
    o.append(stand("pip", {"arm_f": -40, "fore_f": -70}, "secret", 1040, 1880, 0.6, flip=True, t=t, seed=2,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    return "".join(o), cam(t, 3.0, 0.95, 1.05, (640, 1390), (640, 1360))


# ======================================================================== 10-11 DEVICE: static, hammering, a voice
@shot(A("Static"), A("Then a voice"), trans="zoom")
def s10_static(t):
    T = A("Static") + t
    return L.device(T, amp, t * 0.9), cam(t, 1.8, 1.0, 1.15, (540, 960), (560, 980))


@shot(A("Then a voice"), A("But his"))
def s11_voice(t):
    T = A("Then a voice") + t
    return L.device(T, amp, t * 0.9 + 0.3), cam(t, 3.4, 1.4, 1.6, (520, 960), (600, 970))


# ======================================================================== 12 but his
@shot(A("But his"), A("June It's Dad"))
def s12_but_his(t):
    o = [BG(S2.hall(t, night=False) + L6.wall_patch(300, 590, 780, 1450, 1.0, cid="vp12"))]
    o.append(g(L.phonograph(t, 0, t), 360, 1900, 0, 1.2))
    o.append(stand("june", {"arm_f": -60, "fore_f": -110, "arm_b": -60, "fore_b": -110}, "awe", 760, 2060, 1.15,
                   flip=True, t=t, sq=antic(t, 0.4, 0.05))[0])
    return "".join(o), cam(t, 1.9, 1.15, 1.25, (620, 1370), (640, 1320))


# ======================================================================== 13 "June. It's Dad." (needle)
@shot(A("June It's Dad"), A("Don't answer me"), trans="zoom")
def s13_its_dad(t):
    T = A("June It's Dad") + t
    o = [L.device(T, amp, t * 0.9 + 0.6)]
    # his face, faint in the brass of the reproducer
    o.append(ghost(C.person(K.dad_rig(), {}, "worried"), 0.25, fid="dface").replace("<g filter", '<g transform="translate(690,560) scale(0.5)"><g filter', 1) + "</g>")
    add_face(700, 363, 68)
    return "".join(o), cam(t, 2.0, 1.25, 1.35, (620, 800), (630, 760))


# ======================================================================== 14 don't answer me. don't open anything.
def cstand(who, pose, e, Z, Xl, t=0, flip=False, seed=0, mult=1.0, extra=""):
    """stand someone in the shared corridor at depth Z / lateral Xl"""
    x, feet, s = SS.corridor_place(Z, Xl)
    return stand(who, pose, e, x, feet, s * mult, flip=flip, t=t, seed=seed, extra=extra)


@shot(A("Don't answer me"), A("The doors don't"))
def s14_dad_speaks(t):
    o = [BG(SS.corridor(t))]
    x, feet, s = SS.corridor_place(-380, 40)
    hip = feet - (190 + 32) * s
    lx, ly = x - 260, hip - 40 + 5 * np.sin(t * 2)
    pose = hold("dad", x, hip, s, {"f": (lx, ly)}, flip=True)
    pose["head"] = 4 * np.sin(t * 1.3)
    o.append(person("dad", pose, "worried" if t < 1.6 else "stern", x, hip, s, flip=True, t=t))
    o.append(g(L6.lantern(t, swing=4 * np.sin(t * 2)), lx, ly, 0, 0.9))
    o.append(hand_over(pose, "f", lx, ly + 8, s, flip=True, seed=1))
    o.append(FX(P.darkness([candle_light(t, lx, ly + 220, 760)] + SS.corridor_lights(t), op=(0.55, 0.36)) +
                P.glow(lx, ly + 220, 380, "#EDB65C", 0.16)))
    return "".join(o), cam(t, 3.1, 1.0, 1.08, (540, 1020), (520, 990))


# ======================================================================== 15 the doors all open onto the same corridor
@shot(A("The doors don't"), A("and it goes"))
def s15_corridor(t):
    o = [BG(SS.corridor(t))]
    Z = 200 + 260 * t
    x, feet, s = SS.corridor_place(Z, 60)
    o.append(stand("dad", walk(t * 6, 14, {"arm_f": -20, "fore_f": -60}), "worried", x, feet, s, flip=True, t=t)[0])
    lx, ly = x - 120 * s, feet - 380 * s
    o.append(g(L6.lantern(t, swing=6 * np.sin(t * 6)), lx, ly, 0, 0.7 * s))
    o.append(FX(P.darkness([candle_light(t, lx, ly + 200 * s, 700 * s + 140)] + SS.corridor_lights(t), op=(0.55, 0.36)) +
                P.glow(lx, ly + 200 * s, 360 * s, "#EDB65C", 0.18)))
    return "".join(o), cam(t, 4.3, 0.95, 1.08, (540, 1150), (550, 1060))


# ======================================================================== 16 and it goes on forever
@shot(A("and it goes"), A("There are other"))
def s16_forever(t):
    o = [BG(SS.corridor(t))]
    x, feet, s = SS.corridor_place(2600 + 300 * t, 40)
    o.append(stand("dad", walk(t * 6, 14), "worried", x, feet, s, flip=True, t=t)[0])
    o.append(FX(P.darkness([(x, feet - 200 * s, 260 * s + 50)] + SS.corridor_lights(t), op=(0.6, 0.42)) +
                P.glow(x, feet - 200 * s, 90, "#EDB65C", 0.22)))
    return "".join(o), cam(t, 2.2, 1.25, 1.55, (540, 1020), (542, 1010))


# ======================================================================== 17-19 other people in here: families, children
def ghosts(t, Z0, X0, flip, seed, n=3, walk_on=True, tint="bone", op=0.5):
    """a lost family walking the corridor (returns ghosts for the FX layer)"""
    o = []
    fam = [("dad", 1.0, "worried"), ("mom", 1.0, "sad"), ("june", 1.0, "scared"), ("pip", 1.0, "scared")][:n]
    for k, (who, ss, e) in enumerate(fam):
        x, feet, s = SS.corridor_place(Z0 + 30 * k, X0 + (k - (n - 1) / 2) * 150)
        pose = walk(t * 4 + k, 10) if walk_on else {}
        svg, _ = stand(who, pose, e, x, feet, s * ss, flip=flip, t=t, seed=seed + k,
                       extra=K.shawl() if who == "mom" else "")
        o.append(X.ghost(svg, op, fid=f"g{seed}{k}", tint=tint))
    return "".join(o)


@shot(A("There are other"), A("Families"))
def s17_others(t):
    o = [BG(SS.corridor(t))]
    o.append(cstand("dad", {"arm_f": -40, "fore_f": -80}, "shock", -350, 330, t=t, flip=True)[0])
    gh = ghosts(t, 1500 - 200 * t, -120, True, 10, 3)
    o.append(FX(P.darkness([(760, 1300, 420)] + SS.corridor_lights(t), op=(0.55, 0.36)) + gh))
    return "".join(o), cam(t, 1.7, 1.0, 1.08, (580, 1080), (570, 1060))


@shot(A("Families"), A("Some of them"))
def s18_families(t):
    o = [BG(SS.corridor(t))]
    gh = ghosts(t, 500 - 120 * t, 60, True, 20, 4) + ghosts(t, 2400, -260, False, 30, 3, tint="mould")
    o.append(FX(P.darkness([(540, 1300, 520)] + SS.corridor_lights(t), op=(0.55, 0.36)) + P.glow(540, 1300, 380, WHIS, 0.12) + gh))
    return "".join(o), cam(t, 2.2, 1.0, 1.1, (540, 1080), (540, 1050))


@shot(A("Some of them"), A("The cylinder hissed"))
def s19_fifty_years(t):
    """low and close: lost children walk hand in hand past us; far down the hall, Dad's lantern"""
    o = [BG(SS.corridor(t))]
    x, feet, s = SS.corridor_place(2200, 0)
    o.append(stand("dad", {"arm_f": -30, "fore_f": -60}, "worried", x, feet, s, t=t)[0])
    o.append(g(L6.lantern(t), x + 30, feet - 110 * s * 4, 0, 0.6 * s))
    gh = []
    for k, (who, dx) in enumerate((("june", 0), ("pip", 230), ("june", 470))):
        gx = -260 + dx + 170 * t
        svg, _ = stand(who, walk(t * 5 + k, 12, {"arm_b": 40 if k else 0, "arm_f": -40 if k < 2 else 0}), "sleep",
                       gx, 2430, 1.0 if who == "june" else 1.1, t=t, seed=60 + k)
        gh.append(X.ghost(svg, 0.5, fid=f"g19{k}"))
    o.append(FX(P.darkness([(x, feet - 100 * s, 170)] + SS.corridor_lights(t), op=(0.55, 0.36)) +
                P.glow(x, feet - 100 * s, 120, "#EDB65C", 0.2) + "".join(gh)))
    return "".join(o), cam(t, 3.2, 1.0, 1.06, (520, 1160), (540, 1140))


# ======================================================================== 20 the cylinder hissed and skipped
@shot(A("The cylinder hissed"), A("listen to me") - 1.0, trans="zoom")
def s20_skip(t):
    T = A("The cylinder hissed") + t
    ts = A("and skipped") - A("The cylinder hissed")
    skip = 0.0
    if t >= ts:
        k = int((t - ts) * 6)
        skip = (1 if k % 2 == 0 else -0.6) * max(0, 1 - (t - ts) * 0.8)
    z, cx, cy = cam(t, 3.6, 1.3, 1.5, (560, 960), (600, 980))
    if t >= ts and int(t * 15) % 3 == 0:
        cx += 12
    return L.device(T, amp, t * 0.9, skip=skip, crack=t >= ts), (z, cx, cy)


# ======================================================================== 21 listen to me
@shot(A("listen to me") - 1.0, A("Don't trust"))
def s21_listen(t):
    o = [BG(S2.hall(t, night=False) + L6.wall_patch(300, 590, 780, 1450, 1.0, cid="vp21"))]
    o.append(g(L.phonograph(t, 0, t), 420, 1960, 0, 1.25))
    o.append(stand("june", {"arm_f": -60, "fore_f": -90, "head": -10}, "curious", 800, 2080, 1.2, flip=True, t=t)[0])
    o.append(stand("pip", {"arm_f": -40, "fore_f": -70}, "scared", 1050, 2330, 0.9, flip=True, t=t, seed=3,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    return "".join(o), cam(t, 2.0, 1.15, 1.25, (660, 1380), (640, 1340))


# ======================================================================== 22 "Don't trust your mother." (Mom, in a doorway)
@shot(A("Don't trust"), A("A long silence"))
def s22_mom_doorway(t):
    o = [BG(S2.hall(t, night=False))]
    # door one stands ajar; Mom watches from its dark gap
    o.append(D.rect(370, 670, 710, 1450, "#0E0B08"))
    o.append(stand("mom", {"arm_f": -20, "fore_f": -150, "head": -4}, "hiding", 560, 1500, 0.86, t=t, extra=K.shawl())[0])
    o.append(g(P.the_door(), 370, 1450, 0, -0.45, 1.0))
    o.append(g(P.candle(t, 7), 900, 1900, 0, 0.8))
    o.append(FX(P.darkness([(560, 1000, 210), candle_light(t, 900, 1740, 520)], op=(0.5, 0.34))))
    return "".join(o), cam(t, 3.0, 1.0, 1.15, (600, 1300), (580, 1260))


# ======================================================================== 23 a long silence (the groove runs empty)
@shot(A("A long silence"), A("Then so quietly"))
def s23_silence(t):
    T = A("A long silence") + t
    return L.device(T, lambda q: 0.04, t * 0.9), cam(t, 2.0, 1.0, 1.12, (560, 960), (600, 980))


# ======================================================================== 24 so quietly I almost missed it
@shot(A("Then so quietly"), A("She's been here"))
def s24_quiet(t):
    o = [BG(S2.hall(t, night=False) + L6.wall_patch(300, 590, 780, 1450, 1.0, cid="vp24"))]
    x, hip, s = 680, 1820, 1.9
    o.append(person("june", {"arm_f": -20, "head": -14}, "curious", x, hip, s, flip=True, t=t))
    o.append(g(L.phonograph(t, 0, t), 120, 2000, 0, 1.5))
    return "".join(o), cam(t, 3.4, 1.0, 1.18, (560, 1210), (560, 1190))


# ======================================================================== 25 SCARE: "She's been here before."  Mom's face in shadow
@shot(A("She's been here"), A("She's been here") + 2.9, trans="zoom")
def s25_mom_face(t):
    o = [BG(S2.hall(t, night=True))]
    o.append(D.rect(-200, 300, 1300, 2400, "#0E0B08"))
    x, hip, s = 540, 1880, 2.3
    o.append(person("mom", {"head": -3 + 2 * np.sin(t * 0.7)}, "stern", x, hip, s, t=t, extra=K.shawl()))
    # a single slit of light across her eyes
    eyes_y = hip - s * (0.98 * 190 + 160)
    o.append(FX(D.rect(-900, -400, 1980, eyes_y - 60, INK, 0.72) + D.rect(-900, eyes_y + 50, 1980, 2400, INK, 0.62) +
                P.glow(560, eyes_y, 300, "#EDB65C", 0.08)))
    return "".join(o), cam(t, 2.9, 1.15, 1.25, (560, 1180), (560, 1150))


# ======================================================================== 26 cliffhanger: the photograph, the girl in the attic window
@shot(A("She's been here") + 2.9, epi.T_TITLE)
def s26_photo(t):
    o = [BG(L.attic(t))]
    o.append(g(L.old_photo(), 540, 1150, -4, 1.0))
    o.append(g(P.candle(t, 9), 940, 1900, 0, 0.8))
    wy = 1150 + ((-655 * 1.2 + 1500) * 0.55 - 1560 * 0.55 + 200)
    o.append(FX(P.darkness([candle_light(t, 940, 1740, 700), (540, wy, 200)], op=(0.45, 0.28))))
    return "".join(o), cam(t, 2.7, 1.1, 2.1, (540, 1150), (548, wy + 120))


# ======================================================================== end card
@shot(epi.T_TITLE, epi.DUR)
def end_card_door7(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1100), (540, 1080), drift=0.3)
