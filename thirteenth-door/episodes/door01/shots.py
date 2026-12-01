"""THE THIRTEENTH DOOR - Door 1: "The Keyhole". Storytelling device: June's diary.
Every shot is a function of local time returning (svg, camera). Anchored to the narration with epi.at()."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import local as L

A = epi.at
BOOT = 32
E = epi.end


def dark(pools, op=(0.5, 0.32), extra=""):
    return FX(P.darkness(pools, op=op) + extra)


def hits_shake(t, hits, k=16):
    return sum(np.exp(-max(0, t - h) * k) * np.sin((t - h) * 60) * (t > h) for h in hits)


# ============================================================ timing anchors
T = dict(
    hook=0.0, intro=1.25, autumn=A("In the autumn"), moved=A("we moved"), cheap=A("It was cheap"),
    luck=A("Dad called"), mom=A("Mom didn't"), stairs=A("She just stood"), wouldnt=A("and wouldn't"),
    seven=A("For seven"), quiet=A("was quiet"), eighth=A("On the eighth"), three=A("at three"),
    hammer=A("to hammering"), steady=A("Steady"), pipes=A("Dad said"), nopipes=A("But there were"),
    morning=A("In the morning", 2), hallthat=A("hall that had"), darkwood=A("Dark wood"), keyhole=A("Only a keyhole"),
    laughed=A("Dad laughed"), wallpaper=A("But the wallpaper"), asif=A("as if the door"), promise=A("Mom made"),
    night=A("That night"), crept=A("crept down"), knelt=A("and knelt"), first=A("At first"),
    something=A("Then something"), eye=epi.SCARE_TIMES[0] - 0.07, knocked=A("It knocked"), waiting=A("as if it was"),
    run=A("I should have"), instead=A("Instead"), opens=A("And the door"), title=epi.T_TITLE,
)
T["wide_open"] = A("began to open") + 0.9


# ============================================================ S01  HOOK: the eye behind the keyhole (flash-forward)
@shot(T["hook"], T["intro"])
def s01_hook_eye(t):
    eo = pop(t, 0.12, 14, 20) if t > 0.12 else 0
    look = -0.6 * ease(min(1, max(0, t - 0.6) / 0.4))
    z, cx, cy = cam(t, 1.25, 1.05, 1.22, (540, 900), (540, 760), drift=0.3)
    return L.keyhole_pov(t, eo, look) + dark([(540, 650, 380)], op=(0.42, 0.26)), (z, cx, cy)


# ============================================================ S02  My name is June Hollis
@shot(T["intro"], T["autumn"])
def s02_june_intro(t):
    o = [BG(S2.hall(t, night=False, door=False))]
    o.append(g(D.hall_table(), 960, 1700, 0, 0.7))
    x, feet, s = 540, 1960, 1.5
    hip = feet - (104 + BOOT) * s
    book = (x + 30, hip - 150 + 4 * np.sin(t * 2))
    pose = hold("june", x, hip, s, {"f": (book[0] + 60, book[1] + 10), "b": (book[0] - 60, book[1] + 14)})
    pose["head"] = -5 + 4 * ease(min(1, t / 1.2))
    expr = "calm" if t < 1.6 else "curious"
    svg, _ = stand("june", pose, expr, x, feet, s, t=t)
    o.append(svg)
    o.append(g(L.diary_closed(), book[0], book[1], -6, 1.05))
    o.append(hand_over(pose, "f", book[0] + 60, book[1] + 10, s))
    o.append(hand_over(pose, "b", book[0] - 60, book[1] + 14, s, seed=1))
    z, cx, cy = cam(t, 2.7, 1.16, 1.26, (540, 1330), (540, 1300))
    return "".join(o), (z, cx, cy)


# ============================================================ S03  In the autumn of 1931, when I was ten (the diary)
DIARY_TITLE = (("Autumn, 1931", -250, -250, 60, -2, "#3A281B"),
               ("The Diary of", -250, -110, 54, -2, INK),
               ("June Hollis", -240, -10, 84, -3, BRICK),
               ("age 10", -230, 110, 58, -1, INK))


@shot(T["autumn"], T["moved"])
def s03_diary_title(t):
    o = [BG(L.desk_static())]
    show = [0.0, 0.9, 1.2, 2.3]
    lines = tuple(l for l, s in zip(DIARY_TITLE, show) if t >= s)
    right = (("PRIVATE", 240, -200, 64, 3, BRICK), ("keep out, Pip!", 240, -110, 46, 2, INK))
    o.append(g(P.diary_spread(lines, right if t > 1.6 else ()), 540, 1000, -2, 1.0))
    o.append(g(P.candle(t, 3), 1000, 1500, 0, 0.9))
    o.append(D.poly([(-200, 400), (700, 300), (1300, 1700), (200, 1900)], "#F7EFDC", 0.10))
    z, cx, cy = cam(t, 3.4, 1.0, 1.1, (520, 1000), (500, 960))
    return "".join(o), (z, cx, cy)


# ============================================================ S04  we moved into a farmhouse at the end of Crowe Lane
@shot(T["moved"], T["cheap"])
def s04_crowe_lane(t):
    o = [BG(S2.dusk(t))]
    arrive = ease_out(min(1, t / 1.1))
    bounce = 4 * np.sin(t * 18) * (1 - arrive)
    o.append(g(S2.moving_car(), lerp(-200, 300, arrive), 1640 + bounce, -1 + bounce * 0.2, 0.95))
    svg, _ = stand("mom", {"arm_f": -60, "fore_f": -90}, "worried", 470, 1372, 0.22, t=t, seed=1, extra=K.shawl())
    o.append(svg)
    step = ease(min(1, max(0, t - 0.8) / 0.8))
    svg, _ = stand("dad", {"arm_f": -60 - 60 * pop(t, 1.6), "fore_f": -30}, "grin", lerp(600, 660, step), 1660, 0.42, t=t,
                   seed=3)
    o.append(svg)
    svg, _ = stand("june", {"arm_f": -20, "arm_b": 10, "head": -4 * step}, "curious", lerp(700, 760, step), 1700, 0.48,
                   t=t, seed=4)
    o.append(svg)
    o.append(S2.foreground_fence(-300, 1400, 2080, 9700))
    o.append(S2.foreground_grass(-300, 1400, 2140, 9800))
    o.append(dark([(740, 980, 240), (230, 380, 260), (540, 1450, 600)], op=(0.26, 0.16)))
    z, cx, cy = cam(t, 3.4, 1.0, 1.08, (560, 1260), (560, 1300))
    return "".join(o), (z, cx, cy)


# ============================================================ S05  It was cheap. Too cheap.
def sign_strikes(t, t1, t2, t3):
    o = [L.strike(-262, -366, -36, -380, (t - t1) / 0.25, 12550),
         L.strike(30, -376, 210, -388, (t - t2) / 0.25, 12551)]
    if t > t3:
        a = pop(t, t3, 12, 18)
        o.append(g(P.text("$40", 0, 0, 64, BRICK, rot=-6), 200, -270, 0, a))
    return "".join(o)


@shot(T["cheap"], T["luck"])
def s05_for_sale(t):
    o = [BG(S2.dusk(t + 4))]
    tc = A("Too cheap") - T["cheap"]
    sign = L.for_sale_sign() + sign_strikes(t, 0.35, tc - 0.1, tc + 0.35)
    sway = 0.6 * np.sin(t * 1.3)
    o.append(g(sign, 520, 1900, -3 + sway, 1.3))
    o.append(g(P.crow(t * 0.2, 1), 520 + 330 * 1.3 * 0.98, 1900 - 640 * 1.3, 0, -1.3, 1.3))
    o.append(S2.foreground_grass(-300, 1400, 2160, 9810))
    o.append(dark([(520, 1300, 520), (230, 380, 260)], op=(0.3, 0.18)))
    z, cx, cy = cam(t, 2.7, 1.08, 1.18, (540, 1390), (560, 1370))
    return "".join(o), (z, cx, cy)


# ============================================================ S06  Dad called it luck
@shot(T["luck"], T["mom"])
def s06_dad_luck(t):
    o = [BG(S2.dusk(t + 6))]
    o.append(g(S2.moving_car(), 140, 1700, -1, 0.95))
    up = pop(t, 0.35, 10, 16)
    x, feet, s = 600, 2120, 1.0
    pose = {"arm_f": -40 - 110 * up, "fore_f": -30 * up, "arm_b": 40 + 100 * up, "fore_b": 30 * up,
            "head": 4 * np.sin(t * 9) * up}
    svg, _ = stand("dad", pose, "grin", x, feet, s, t=t, seed=3, sq=antic(t, 0.35, 0.06))
    o.append(svg)
    o.append(S2.foreground_grass(-300, 1400, 2200, 9820))
    o.append(dark([(740, 980, 240), (230, 380, 260), (600, 1500, 700)], op=(0.26, 0.16)))
    z, cx, cy = cam(t, 1.8, 1.08, 1.16, (600, 1380), (600, 1360))
    return "".join(o), (z, cx, cy)


# ============================================================ S07  Mom didn't say a word
@shot(T["mom"], T["stairs"])
def s07_mom_porch(t):
    o = [BG(S2.dusk(t + 8))]
    x, feet, s = 640, 2160, 1.1
    hip = feet - (150 + BOOT) * s
    grip = ease(min(1, max(0, t - 1.0) / 0.5))
    pose = {"arm_f": -70 - 20 * grip, "fore_f": -100 - 10 * grip, "arm_b": -50, "fore_b": -90, "head": -6 + 3 * grip}
    svg, _ = stand("mom", pose, "hiding" if t < 1.1 else "worried", x, feet, s, flip=True, t=t, seed=1,
                   extra=K.shawl())
    o.append(svg)
    o.append(S2.foreground_grass(-300, 1400, 2220, 9830))
    o.append(dark([(740, 980, 240), (230, 380, 260), (640, 1400, 600)], op=(0.3, 0.18)))
    z, cx, cy = cam(t, 2.0, 1.12, 1.2, (560, 1460), (600, 1440))
    return "".join(o), (z, cx, cy)


# ============================================================ S08  She just stood at the bottom of the stairs...
def dad_with_trunk(t, x, feet, s, seed=3, walking=True):
    hip = feet - (190 + BOOT) * s
    tr = (x - 70 * s, hip - 230 * s)
    pose = hold("dad", x, hip, s, {"f": (tr[0] - 80 * s, tr[1] - 30 * s), "b": (tr[0] + 80 * s, tr[1] - 30 * s)}, flip=True)
    if walking:
        pose.update({"leg_f": 26 * np.sin(t * 6), "leg_b": -26 * np.sin(t * 6)})
    svg, _ = stand("dad", pose, "grin", x, feet, s, flip=True, t=t, seed=seed)
    trunk = g(shape([(-100, 0), (-100, -90), (-80, -110), (80, -110), (100, -90), (100, 0)], BRICK, seed=12360, w=4,
                    shade=0.2, hi=0.12, tex="ticks", tex_n=6) + D.rect(-102, -60, 102, -50, OCHRE), tr[0], tr[1] + 40, -8, s)
    return svg + trunk + hand_over(pose, "f", tr[0] - 80 * s, tr[1] - 30 * s, s, flip=True) + \
        hand_over(pose, "b", tr[0] + 80 * s, tr[1] - 30 * s, s, flip=True, seed=1)


@shot(T["stairs"], T["wouldnt"])
def s08_stairs(t):
    o = [BG(L.entry_hall(t))]
    p = t / 3.0
    dx = lerp(560, 300, p)
    o.append(dad_with_trunk(t, dx, float(L.stair_y(dx)) + 4, 0.62))
    svg, _ = stand("pip", {"arm_f": -40, "fore_f": -70}, "calm", 120, 1700, 0.7, t=t, seed=2,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))
    o.append(svg)
    svg, _ = stand("mom", {"arm_f": -70, "fore_f": -110, "arm_b": -50, "fore_b": -90, "head": -8}, "worried", 870, 1760,
                   0.82, flip=True, t=t, seed=1, extra=K.shawl())
    o.append(svg)
    o.append(dark([(980, 1100, 500), (560, 1300, 520), (200, 1600, 400)], op=(0.36, 0.22)))
    z, cx, cy = cam(t, 2.8, 0.96, 1.02, (560, 1230), (580, 1210))
    return "".join(o), (z, cx, cy)


@shot(T["wouldnt"], T["seven"])
def s09_wont_go_up(t):
    o = [BG(L.entry_hall(t + 3))]
    x, feet, s = 880, 1800, 0.95
    hip = feet - (150 + BOOT) * s
    ball = (L.STAIR_X0 + 40, L.FLOOR - 470)
    pose = hold("mom", x, hip, s, {"f": ball}, flip=True)
    pose.update({"arm_b": -50, "fore_b": -100, "head": -10})
    svg, _ = stand("mom", pose, "scared", x, feet, s, flip=True, t=t, seed=1, extra=K.shawl())
    o.append(svg)
    o.append(hand_over(pose, "f", *ball, s, flip=True))
    o.append(dark([(980, 1100, 420), (820, 1250, 380)], op=(0.5, 0.3)))
    z, cx, cy = cam(t, 2.4, 1.3, 1.36, (800, 1320), (560, 1130))
    return "".join(o), (z, cx, cy)


# ============================================================ S10  For seven nights...
@shot(T["seven"], T["quiet"])
def s10_seven_nights(t):
    o = [BG(L.desk_static())]
    o.append(g(L.diary_nights(t, rate=0.17, start=0.15), 540, 1000, -2, 1.0))
    o.append(g(P.candle(t, 4), 1000, 1500, 0, 0.9))
    o.append(dark([candle_light(t, 1000, 1300, 520), (420, 900, 520)], op=(0.36, 0.2)))
    z, cx, cy = cam(t, 1.9, 1.04, 1.1, (460, 960), (480, 940))
    return "".join(o), (z, cx, cy)


@shot(T["quiet"], T["eighth"])
def s11_moon_house(t):
    clue = 0.5 <= t < 0.567          # two frames: a pale face in the attic window
    o = [BG(L.moon_house(t, face=clue))]
    o.append(S2.foreground_fence(-300, 1400, 2080, 9700))
    o.append(S2.foreground_grass(-300, 1400, 2140, 9800))
    o.append(dark([(230, 360, 240), (560, 900, 380)], op=(0.5, 0.32)))
    z, cx, cy = cam(t, 1.4, 1.0, 1.04, (560, 1150), (560, 1120), drift=0.4)
    return "".join(o), (z, cx, cy)


# ============================================================ S12  On the eighth night, I woke
def bedroom_scene(t, expr, june_rock=0.0, bulges=(), cam_shadow=True):
    o = [BG(S2.bedroom(t))]
    for k, (h, x, y) in enumerate(bulges):
        if t > h:
            s = pop(t, h, 14, 24)
            o.append(g(P.bulge(70, t > h + 0.25, 7000 + k), x, y, 0, 0.6 + 0.4 * s))
            o.append(P.dust_fall(t, h, x, y + 40, 8, 7100 + k))
    o.append(g(S2.bed_detailed(1), 60, 1560, 0, 0.62))
    o.append(g(P.pillow(2), -110, 1460, 0, 0.62))
    o.append(place(C.person(K.pip_rig(), {}, "sleep"), -10, 1540, 0.42, rot=-80))
    o.append(g(S2.quilt_detailed(1, (TEAL, OCHRE, "#C9BD9C", BRICK)), 60, 1560, 0, 0.62))
    rig = K.june_rig()
    pose = {"arm_f": -40, "fore_f": -40, "arm_b": -30, "fore_b": -40, "head": -6 + june_rock}
    june = C.person(rig, pose, expr)
    if cam_shadow:
        o.append(D.cast_shadow(june, 300, 1250, -1.9, 1.7, 0.25, op=0.5, fid="jsh"))
    o.append(g(S2.bed_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(P.pillow(0), 230, 1650, 0, 1.1))
    add_face(440 + 20 * 1.1, 1700 - 1.1 * (0.98 * 190 + 110), 135 * 1.1)
    o.append(place(june, 440, 1700, 1.1))
    o.append(g(S2.quilt_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(S2.nightstand(), 960, 1820, 0, 0.95))
    o.append(g(P.candle(t, 2), 930, 1550, 0, 0.75))
    o.append(FX(P.darkness([candle_light(t, 930, 1400, 600), (800, 640, 280)], op=(0.48, 0.3))))
    return o


@shot(T["eighth"], T["three"])
def s12_wake(t):
    tw = A("I woke") - T["eighth"]
    expr = "sleep" if t < tw else "scared"
    o = bedroom_scene(t, expr, june_rock=4 * np.sin(t * 16) * (t > tw) * np.exp(-(t - tw) * 3))
    z, cx, cy = cam(t, 1.7, 1.02, 1.08, (520, 1270), (500, 1250))
    sq = antic(t, tw, 0.08)
    return "".join(o), (z * (1 + 0.01 * (sq[1] - 1)), cx, cy)


@shot(T["three"], T["hammer"])
def s13_clock(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.nightstand(), 560, 2300, 0, 1.6))
    mn = -6 + 6 * min(1, pop(t, 0.5, 14, 22))
    o.append(g(P.clock_face() + P.clock_hands(90, mn), 520, 1230, 0, 1.05))
    o.append(g(P.candle(t, 2), 860, 1860, 0, 1.0))
    o.append(dark([candle_light(t, 860, 1640, 560), (520, 1230, 330)], op=(0.5, 0.3)))
    z, cx, cy = cam(t, 1.7, 1.0, 1.1, (540, 1150), (530, 1130))
    return "".join(o), (z, cx, cy)


HAMMER_BED = [0.2, 1.55]


@shot(T["hammer"], T["steady"])
def s14_hammer_bedroom(t):
    hits = HAMMER_BED
    o = bedroom_scene(t, "shock", june_rock=-6 * hits_shake(t, hits),
                      bulges=[(hits[0], 170, 760), (hits[1], 330, 620)])
    sh = hits_shake(t, hits)
    z, cx, cy = cam(t, 2.7, 1.0, 1.08, (480, 1240), (460, 1220))
    return "".join(o), (z * (1 + 0.012 * abs(sh)), cx + 6 * sh, cy)


@shot(T["steady"], T["pipes"])
def s15_hammer_hall(t):
    o = [BG(S2.hall(t, night=True, door=False))]
    hits = [0.15, 1.15, 2.15, 3.1]
    spots = [(-60, 860), (160, 760), (380, 900), (540, 820)]
    for k, (h, (x, y)) in enumerate(zip(hits, spots)):
        if t > h:
            s = pop(t, h, 14, 24)
            o.append(g(P.bulge(86, t > h + 0.3, 7200 + k), x, y, 0, 0.6 + 0.4 * s))
            o.append(P.dust_fall(t, h, x, y + 40, 10, 7300 + k))
    sh = hits_shake(t, hits)
    o.append(dark([(540, 820, 360), (110, 1060, 240)], op=(0.55, 0.34)))
    z, cx, cy = cam(t, 3.8, 1.0, 1.22, (300, 1000), (520, 900))
    return "".join(o), (z * (1 + 0.012 * abs(sh)), cx + 5 * sh, cy)


# ============================================================ S16  Dad said it was the pipes
@shot(T["pipes"], T["nopipes"])
def s16_dad_lantern(t):
    o = [BG(S2.hall(t + 4, night=True, door=False))]
    svg, _ = stand("mom", {"arm_f": -60, "fore_f": -100, "arm_b": -40, "fore_b": -90}, "worried", 140, 1640, 0.62, t=t,
                   seed=1, extra=K.shawl())
    o.append(svg)
    x, feet, s = 700, 1760, 0.9
    hip = feet - (190 + BOOT) * s
    lamp = (x - 150, hip - 250 + 6 * np.sin(t * 3))
    pose = hold("dad", x, hip, s, {"f": lamp}, flip=True)
    shrug = pop(t, 0.9, 10, 16)
    pose.update({"arm_b": 40 + 50 * shrug, "fore_b": -100 * shrug, "head": 8 * shrug})
    svg, _ = stand("dad", pose, "smug" if t < 0.9 else "grin", x, feet, s, flip=True, t=t, seed=3)
    o.append(svg)
    o.append(g(L.lantern(t), lamp[0], lamp[1], 2 * np.sin(t * 3), 0.9))
    o.append(hand_over(pose, "f", *lamp, s, flip=True))
    svg, _ = stand("june", {"arm_f": -20, "arm_b": 10, "head": -8}, "curious", 340, 2400, 1.0, t=t, seed=4)
    o.append(svg)
    o.append(dark([(lamp[0], lamp[1] + 150, 520)], op=(0.52, 0.32), extra=P.glow(lamp[0], lamp[1] + 150, 300,
                                                                                    "#EDB65C", 0.12)))
    z, cx, cy = cam(t, 2.4, 1.0, 1.06, (540, 1280), (560, 1260))
    return "".join(o), (z, cx, cy)


@shot(T["nopipes"], T["morning"])
def s17_no_pipes(t):
    o = [BG(S2.hall(t + 6, night=True, door=False))]
    x, feet, s = 600, 1520, 0.95
    hip = feet - (104 + BOOT) * s
    palm = (470, 1150 + 4 * np.sin(t * 2))
    pose = hold("june", x, hip, s, {"f": palm}, flip=True)
    pose["head"] = -10
    expr = "curious" if t < 0.9 else "scared"
    svg, _ = stand("june", pose, expr, x, feet, s, flip=True, t=t, seed=4)
    o.append(svg)
    o.append(hand_over(pose, "f", *palm, s, flip=True))
    away = ease(min(1, t / 2.0))
    o.append(dark([(lerp(800, 1300, away), 1100, 460), (540, 1150, 300)], op=(0.52, 0.34)))
    z, cx, cy = cam(t, 2.1, 1.3, 1.42, (580, 1170), (540, 1140))
    return "".join(o), (z, cx, cy)


# ============================================================ S18  In the morning, there was a door
@shot(T["morning"], T["hallthat"])
def s18_door_appears(t):
    o = [BG(S2.hall(t, night=False))]
    sting = 0.7
    breath = 1 + 0.015 * np.exp(-max(0, t - sting) * 3) * np.sin((t - sting) * 6) * (t > sting)
    o.append(g(P.the_door(), 540, 1450, 0, 1.0, breath))
    z, cx, cy = cam(t, 2.4, 0.9, 1.02, (300, 1200), (540, 1120))
    return "".join(o), (z, cx, cy)


@shot(T["hallthat"], T["darkwood"])
def s19_family_door(t):
    o = [BG(S2.hall(t + 2, night=False))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    back = pop(t, A("not been there") - T["hallthat"], 8, 14)
    svg, _ = stand("mom", {"arm_f": -60, "fore_f": -95, "arm_b": -40, "fore_b": -80}, "scared", 250 - 40 * back, 1700,
                   0.74, t=t, seed=1, extra=K.shawl())
    o.append(svg)
    svg, _ = stand("pip", {"arm_f": -40, "fore_f": -70}, "scared", 120 - 40 * back, 1680, 0.64, t=t, seed=2,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))
    o.append(svg)
    svg, _ = stand("dad", {"arm_f": -35, "fore_f": 90, "arm_b": 35, "fore_b": -90}, "smug", 840, 1740, 0.82, flip=True,
                   t=t, seed=3)
    o.append(svg)
    svg, _ = stand("june", {"arm_f": -20, "arm_b": 10, "head": -6}, "curious", 430, 2560, 1.08, t=t, seed=4)
    o.append(svg)
    z, cx, cy = cam(t, 2.9, 0.96, 1.0, (540, 1340), (540, 1320))
    return "".join(o), (z, cx, cy)


# ============================================================ S20  Dark wood. No handle. Only a keyhole.
@shot(T["darkwood"], T["keyhole"])
def s20_no_handle(t):
    o = [BG(S2.hall(t + 4, night=False))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    reach = ease(min(1, max(0, t - 0.9) / 0.6))
    hx, hy = lerp(260, 640, reach), 1050
    o.append(g(L.sleeve_arm(g(K.pointing_hand(), -6, 4, 0, 1.25)), hx, hy, 0, 1.0))
    z, cx, cy = cam(t, 2.3, 2.2, 2.5, (470, 900), (620, 1060), drift=0.4)
    return "".join(o), (z, cx, cy)


@shot(T["keyhole"], T["laughed"])
def s21_keyhole(t):
    o = [BG(S2.hall(t + 6, night=False))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    p = ease(min(1, t / 1.6))
    z = lerp(2.8, 4.6, p)
    return "".join(o), (z, lerp(640, 670, p) + 3 * np.sin(t), lerp(1100, 1074, p) + 2 * np.sin(t * 1.3))


# ============================================================ S22  Dad laughed... papered over it
@shot(T["laughed"], T["wallpaper"])
def s22_dad_laughs(t):
    o = [BG(S2.hall(t + 8, night=False))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    svg, _ = stand("mom", {"arm_f": -60, "fore_f": -90}, "hiding", 150, 1660, 0.62, t=t, seed=1, extra=K.shawl())
    o.append(svg)
    svg, _ = stand("pip", {"arm_f": -40, "fore_f": -70}, "scared", 40, 1640, 0.52, t=t, seed=2,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))
    o.append(svg)
    x, feet, s = 830, 1720, 0.9
    hip = feet - (190 + BOOT) * s
    pat = abs(np.sin(t * 7)) if t > 0.4 else 0
    target = (668, 1160 - 30 * pat)
    pose = hold("dad", x, hip, s, {"f": target}, flip=True)
    pose.update({"arm_b": 30, "fore_b": -90, "head": 5 * np.sin(t * 10)})
    svg, _ = stand("dad", pose, "grin", x, feet, s, flip=True, t=t, seed=3, sq=(1.0, 1 + 0.015 * np.sin(t * 20)))
    o.append(svg)
    o.append(hand_over(pose, "f", *target, s, flip=True))
    z, cx, cy = cam(t, 4.3, 1.0, 1.14, (560, 1260), (640, 1220))
    return "".join(o), (z, cx, cy)


# ============================================================ S23  ...the wallpaper ran right behind the frame
@shot(T["wallpaper"], T["asif"])
def s23_wallpaper(t):
    o = [BG(S2.hall(t + 10, night=False))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    for y in range(640, 1120, 110):   # the paper carries on right over the moulding
        o.append(g(D.damask_tile(6000), 352, y, 0, 0.3))
    p = ease(min(1, t / 2.6))
    hx, hy = lerp(140, 330, p), lerp(990, 1000, p)
    o.append(g(L.sleeve_arm(g(K.pointing_hand(), -6, 4, 0, 1.25)), hx, hy, 0, 0.8))
    z, cx, cy = cam(t, 3.0, 2.3, 2.6, (310, 960), (350, 980), drift=0.4)
    return "".join(o), (z, cx, cy)


@shot(T["asif"], T["promise"])
def s24_grown(t):
    o = [BG(S2.hall(t + 12, night=False))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    stop = 0.25
    back = pop(t, 0.35, 8, 14)
    svg, _ = stand("mom", {"arm_f": -60, "fore_f": -100, "arm_b": -60, "fore_b": -100}, "scared", 340 - 80 * back, 1700,
                   0.85, t=t, seed=1, extra=K.shawl())
    o.append(svg)
    svg, _ = stand("dad", {"arm_f": -10, "arm_b": 10, "head": 6 * pop(t, stop)}, "grin" if t < stop else "worried",
                   760, 1980, 1.25, flip=True, t=t, seed=3, sq=antic(t, stop, 0.06))
    o.append(svg)
    z, cx, cy = cam(t, 2.8, 1.4, 1.55, (640, 1200), (660, 1180), drift=0.5)
    return "".join(o), (z, cx, cy)


# ============================================================ S25  Mom made us promise
@shot(T["promise"], T["night"])
def s25_promise(t):
    o = [BG(S2.hall(t + 14, night=False))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    nod = A("promise never") - T["promise"]
    svg, _ = stand("june", {"arm_f": -10, "arm_b": 10, "head": -6 + 8 * np.sin(max(0, t - nod) * 9) * (nod < t < nod + 0.8)},
                   "scared" if t < nod else "brave", 760, 2060, 1.0, flip=True, t=t, seed=4)
    o.append(svg)
    svg, _ = stand("pip", {"arm_f": -40, "fore_f": -70}, "scared", 950, 2040, 0.85, flip=True, t=t, seed=2,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))
    o.append(svg)
    x, feet, s = 400, 2080, 1.1
    hip = feet - (150 + BOOT) * s
    sh = (650, 1530)
    pose = hold("mom", x, hip, s, {"f": sh})
    pose.update({"arm_b": -40, "fore_b": -60, "head": 6})
    svg, _ = stand("mom", pose, "stern", x, feet, s, t=t, seed=1, extra=K.shawl())
    o.append(svg)
    o.append(hand_over(pose, "f", *sh, s))
    z, cx, cy = cam(t, 3.5, 1.0, 1.06, (560, 1550), (580, 1540))
    return "".join(o), (z, cx, cy)


# ============================================================ S26  That night, I took a candle
def june_with_candle(t, x, feet, s, expr, walk_amp=0.0, flip=False, seed=4):
    hip = feet - (104 + BOOT) * s
    cand = (x + (-1 if flip else 1) * 110 * s, hip - 120 * s)
    pose = hold("june", x, hip, s, {"f": cand}, flip=flip)
    pose.update(walk(t * 6, walk_amp))
    pose.update({"arm_b": 12})
    rig = K.june_rig()
    body = C.person(rig, pose, expr)
    svg, _ = stand("june", pose, expr, x, feet, s, flip=flip, t=t, seed=seed)
    return svg + g(P.candle(t, 4), cand[0], cand[1] + 20 * s, 0, 0.55 * s / 0.9) + \
        hand_over(pose, "f", *cand, s, flip=flip), body, cand, hip


@shot(T["night"], T["crept"])
def s26_candle(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.bed_detailed(1), 60, 1560, 0, 0.62))
    o.append(g(P.pillow(2), -110, 1460, 0, 0.62))
    o.append(place(C.person(K.pip_rig(), {}, "sleep"), -10, 1540, 0.42, rot=-80))
    o.append(g(S2.quilt_detailed(1, (TEAL, OCHRE, "#C9BD9C", BRICK)), 60, 1560, 0, 0.62))
    lift = ease(min(1, t / 1.2))
    svg, body, cand, hip = june_with_candle(t, 560, 2060 - 40 * lift, 1.35, "brave")
    o.append(D.cast_shadow(body, 560 - 260, 1820 - 120, -2.2, 2.0, 0.2, op=0.45, fid="csh"))
    o.append(svg)
    o.append(dark([candle_light(t, cand[0], cand[1] - 60, 560)], op=(0.55, 0.36)))
    z, cx, cy = cam(t, 2.2, 1.05, 1.14, (560, 1380), (580, 1340))
    return "".join(o), (z, cx, cy)


@shot(T["crept"], T["knelt"])
def s27_walk(t):
    o = [BG(S2.hall(t + 2, night=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    x = lerp(-40, 260, min(1, t / 1.5))
    svg, body, cand, hip = june_with_candle(t, x, 1760, 0.95, "scared", walk_amp=16)
    o.append(D.cast_shadow(body, x - 120, 1500, 2.6, 2.6, -0.35, op=0.45, fid="wsh"))
    o.append(svg)
    o.append(dark([candle_light(t, cand[0], cand[1] - 70, 380), (540, 1000, 160)], op=(0.55, 0.36)))
    z, cx, cy = cam(t, 1.5, 1.0, 1.06, (420, 1240), (460, 1220))
    return "".join(o), (z, cx, cy)


# ============================================================ S28  ...and knelt at the keyhole
@shot(T["knelt"], T["first"])
def s28_kneel(t):
    o = [BG(S2.hall(t + 4, night=True))]
    o.append(g(P.the_door(), 440, 1736, 0, 2.0))
    lean = ease(min(1, t / 1.4))
    head = K.june_profile("peer")
    hx, hy, hs = 430 + 40 * lean, 1220 - 20 * lean, 1.55
    o.append(D.cast_shadow(head, hx - 160, hy - 120, 2.3, 2.3, -0.3, op=0.45, fid="psh"))
    o.append(g(head, hx, hy, 6 * lean, hs))
    add_face(hx + 40 * hs, hy - 140 * hs, 130 * hs)
    o.append(g(P.candle(t, 3), 300, 1700, 0, 0.9))
    o.append(dark([candle_light(t, 380, 1320, 520), (700, 980, 120)], op=(0.55, 0.36),
                  extra=P.glow(560, 1200, 300, "#EDB65C", 0.14)))
    z, cx, cy = cam(t, 2.2, 0.98, 1.06, (560, 1100), (600, 1060))
    return "".join(o), (z, cx, cy)


# ============================================================ S29  At first, there was only darkness
@shot(T["first"], T["something"])
def s29_darkness(t):
    z, cx, cy = cam(t, 2.9, 1.0, 1.12, (540, 980), (540, 900), drift=0.3)
    return L.keyhole_pov(t, 0, 0) + dark([(540, 650, 380)], op=(0.42, 0.26)), (z, cx, cy)


@shot(T["something"], T["eye"])
def s30_hold_breath(t):
    o = [BG(S2.hall(t + 6, night=True))]
    o.append(g(P.the_door(), 440, 1736, 0, 2.0))
    head = K.june_profile("peer")
    hx, hy, hs = 470, 1200, 1.55
    o.append(D.cast_shadow(head, hx - 160, hy - 120, 2.3, 2.3, -0.3, op=0.5, fid="psh2"))
    o.append(g(head, hx, hy, 6, hs))
    add_face(hx + 40 * hs, hy - 140 * hs, 130 * hs)
    o.append(g(P.candle(t, 3), 300, 1700, 0, 0.9))
    gutter = 1 - 0.35 * ease(min(1, t / 2.6))
    o.append(dark([candle_light(t, 380, 1320, 520 * gutter), (700, 980, 120)], op=(0.58, 0.4)))
    z, cx, cy = cam(t, 2.7, 1.3, 1.9, (600, 1040), (650, 990), drift=0.2)
    return "".join(o), (z, cx, cy)


# ============================================================ S31  ...looked back (SCARE)
@shot(T["eye"], T["knocked"], trans="zoom")
def s31_eye(t):
    eo = pop(t, 0.02, 14, 20)
    look = 0.0 if t < 0.9 else np.sin((t - 0.9) * 2.2) * 0.8
    z, cx, cy = cam(t, 2.8, 1.05, 1.22, (540, 900), (540, 740), drift=0.3)
    return L.keyhole_pov(t, eo, look) + dark([(540, 650, 380)], op=(0.42, 0.26)), (z, cx, cy)


# ============================================================ S32  It knocked. Three times.
KNOCK0 = E("It knocked") + 0.05
KNOCKS = [KNOCK0 + d for d in (0.43, 0.65, 0.88)]


@shot(T["knocked"], T["waiting"])
def s32_knocks(t):
    o = [BG(S2.hall(t + 8, night=True))]
    kt = [k - T["knocked"] for k in KNOCKS]
    shake = hits_shake(t, kt, 14)
    o.append(g(P.the_door(), 540 + shake * 8, 1450, shake * 0.6, 1.0))
    for k, kk in enumerate(kt):
        o.append(P.dust_fall(t, kk, 360 + 360 * (k % 2), 680, 10, 7500 + k))
    fall = pop(t, kt[0], 10, 16)
    pose = {"leg_f": -82, "leg_b": -76, "arm_f": 40, "fore_f": 20, "arm_b": 50, "fore_b": 20, "head": -10}
    jx, jy, js = 230 - 50 * fall, 1840, 1.05
    add_face(jx + 20 * js, jy - js * (0.98 * 190 + 110), 135 * js)
    june = C.person(K.june_rig(), pose, "shock" if t > kt[0] else "scared")
    o.append(D.cast_shadow(june, jx - 60, jy - 380, 2.4, 2.2, -0.2, op=0.42, fid="ksh"))
    o.append(place(june, jx, jy, js, sy=js * breathe(t, 0, 0.03)))
    o.append(g(P.candle(t * (1 + abs(shake)), 5), 440, 1900, 0, 0.7))
    flick = 1 - 0.25 * min(1, abs(shake))
    o.append(dark([(440, 1770, 380 * flick), (540, 1050, 230)], op=(0.55, 0.36)))
    z, cx, cy = cam(t, 2.6, 1.0, 1.08, (480, 1400), (500, 1370))
    return "".join(o), (z * (1 + 0.02 * abs(shake)), cx, cy)


@shot(T["waiting"], T["run"])
def s33_waiting(t):
    o = [BG(S2.hall(t + 10, night=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    pose = {"leg_f": -82, "leg_b": -76, "arm_f": 30, "fore_f": 20, "arm_b": 40, "fore_b": 20, "head": -6}
    jx, jy, js = 180, 1840, 1.05
    add_face(jx + 20 * js, jy - js * (0.98 * 190 + 110), 135 * js)
    june = C.person(K.june_rig(), pose, "scared")
    o.append(D.cast_shadow(june, jx - 60, jy - 380, 2.4, 2.2, -0.2, op=0.42, fid="wsh2"))
    o.append(place(june, jx, jy, js, sy=js * breathe(t, 0, 0.03)))
    o.append(g(P.candle(t, 5), 440, 1900, 0, 0.7))
    pulse = 0.5 + 0.5 * np.sin(t * 2.4)
    o.append(dark([candle_light(t, 440, 1770, 380), (670, 1075, 70 + 20 * pulse)], op=(0.55, 0.36),
                  extra=P.glow(670, 1072, 40 + 10 * pulse, L.GREEN, 0.35)))
    z, cx, cy = cam(t, 2.6, 1.05, 1.2, (520, 1420), (580, 1390))
    return "".join(o), (z, cx, cy)


# ============================================================ S34  I should have run.
@shot(T["run"], T["instead"])
def s34_should_run(t):
    o = [BG(S2.hall(t + 12, night=True, door=False))]
    turn = ease(min(1, t / 0.6))
    svg, body, cand, hip = june_with_candle(t, 640, 1960, 1.5, "scared", flip=turn > 0.5)
    o.append(svg)
    o.append(dark([candle_light(t, cand[0], cand[1] - 60, 520), (-200, 900, 200)], op=(0.6, 0.4)))
    z, cx, cy = cam(t, 1.6, 1.15, 1.2, (560, 1260), (520, 1250))
    return "".join(o), (z, cx, cy)


# ============================================================ S35  Instead... I knocked back.
KB = A("I knocked back")
KNOCKBACK = [KB + 0.05, KB + 0.42, KB + 0.79]


@shot(T["instead"], T["opens"])
def s35_knock_back(t):
    o = [BG(S2.hall(t + 14, night=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    kt = [k - T["instead"] for k in KNOCKBACK]
    raise_ = ease(min(1, t / 0.9))
    hit = sum(max(0, 1 - abs(t - k) / 0.12) for k in kt)
    hx = lerp(80, 300, raise_) + 30 * hit
    o.append(g(L.sleeve_arm(L.fist(), length=900), hx, 960, -4, 1.0))
    o.append(dark([candle_light(t, 140, 1150, 420), (670, 1072, 60)], op=(0.55, 0.36)))
    sh = hits_shake(t, kt, 20)
    z, cx, cy = cam(t, 3.2, 1.7, 1.95, (420, 1000), (440, 990), drift=0.3)
    return "".join(o), (z * (1 + 0.01 * abs(sh)), cx, cy)


# ============================================================ S36  And the door... began to open
@shot(T["opens"], T["wide_open"])
def s36_door_opens(t):
    o = [BG(S2.hall(t + 16, night=True))]
    ang = 18 * ease(min(1, max(0, t - 0.8) / 1.6))
    o.append(L.opening_door(t, ang))
    pose = {"leg_f": -82, "leg_b": -76, "arm_f": 30, "fore_f": 20, "arm_b": 40, "fore_b": 20, "head": -6}
    jx, jy, js = 200, 1880, 1.1
    add_face(jx + 20 * js, jy - js * (0.98 * 190 + 110), 135 * js)
    o.append(place(C.person(K.june_rig(), pose, "awe"), jx, jy, js))
    o.append(g(P.candle(t, 5), 450, 1920, 0, 0.7))
    o.append(dark([candle_light(t, 450, 1790, 380), (540, 1100, 120 + 300 * ang / 18)], op=(0.58, 0.38),
                  extra=P.glow(540, 1250, 120 + 260 * ang / 18, L.GREEN, 0.3)))
    z, cx, cy = cam(t, 2.4, 1.0, 1.08, (460, 1400), (480, 1380))
    return "".join(o), (z, cx, cy)


@shot(T["wide_open"], T["title"], trans="zoom")
def s37_block(t):
    o = [BG(S2.hall(t + 18, night=True))]
    ang = 18 + 52 * ease(min(1, t / 1.6))
    o.append(L.opening_door(t, ang))
    tr = 1.0
    if t > tr:
        r = ease_out(min(1, (t - tr) / 1.3))
        bx, by = lerp(560, 420, r), lerp(1430, 1800, r) - 60 * abs(np.sin(r * np.pi * 2)) * (1 - r)
        o.append(g(L.block("J"), bx, by, r * 360, lerp(0.8, 1.5, r)))
    pose = {"leg_f": -82, "leg_b": -76, "arm_f": 30, "fore_f": 20, "arm_b": 40, "fore_b": 20, "head": -10}
    jx, jy, js = 180, 1900, 1.1
    add_face(jx + 20 * js, jy - js * (0.98 * 190 + 110), 135 * js)
    o.append(place(C.person(K.june_rig(), pose, "awe" if t < 2.2 else "scared"), jx, jy, js))
    o.append(g(P.candle(t, 5), 450, 1940, 0, 0.7))
    o.append(dark([candle_light(t, 450, 1810, 360), (540, 1150, 460)], op=(0.58, 0.38),
                  extra=P.glow(500, 1400, 520, L.GREEN, 0.3)))
    z, cx, cy = cam(t, 4.0, 1.0, 1.32, (480, 1400), (380, 1460), drift=0.4)
    return "".join(o), (z, cx, cy)


# ============================================================ end card
@shot(epi.T_TITLE, epi.DUR)
def end_card_door1(t):
    z, cx, cy = cam(t, 4.0, 1.0, 1.06, (540, 1200), (540, 1180), drift=0.2)
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), (z, cx, cy)
