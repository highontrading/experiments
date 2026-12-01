"""THE THIRTEENTH DOOR - Door 4 ("The Rules"). Storytelling device: the typed rules found in the pantry wall."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import local as L

A = epi.at
E = epi.end

try:
    import sets_shared as SS
except Exception:       # shared sets not merged yet
    SS = None


# ------------------------------------------------------------------ sets (shared kitchen / pantry / cellar)
def kitchen(t, night=False):
    if SS is not None and hasattr(SS, "kitchen"):
        return SS.kitchen(t, night=night)
    return S2.hall(t, night=night, door=False)


def pantry(t):
    if SS is not None and hasattr(SS, "pantry"):
        return SS.pantry(t)
    return S2.hall(t, night=False, door=False)


def cellar(t):
    if SS is not None and hasattr(SS, "cellar"):
        return SS.cellar(t)
    return S2.hall(t, night=True, door=False)


# ------------------------------------------------------------------ helpers
SX, SY = 80, 300            # where the rules sheet lies on the table (top-left)
LINES, YEND = L.rule_lines()


def line_y(i):
    return SY + [y for (k, x, y, _) in LINES if k == i][0]


def typing(t_abs, a, b):
    return float(np.clip((t_abs - a) / max(0.3, b - a), 0, 1))


def sheet(prog, pencil=0.0, hl=None, rot=-2):
    return g(L.rules_sheet(prog, pencil, hl), SX, SY, rot, 1.0)


def table_light(t, x=620, y=900, r=820):
    return FX(P.darkness([candle_light(t, x, y, r)], op=(0.5, 0.3)) + P.glow(x, y, r * 0.6, "#EDB65C", 0.08))


def ajar_door(gap=0.0):
    """an ordinary bedroom door, standing open `gap` 0..1 onto blackness. Origin = floor centre"""
    o = [P.door_frame(), D.rect(-180, -790, 180, 0, "#0B0806")]
    o.append(g(P.the_door(stain=False) + dot(140, -380, 12, OCHRE), -180 + 180 * (1 - gap * 0.6), 0, 0, 1 - gap * 0.6, 1))
    return "".join(o)


def bedroom_night(t, door_gap=0.0):
    o = [BG(S2.bedroom(t))]
    o.append(g(ajar_door(door_gap), 40, 1450, 0, 0.9))
    return o


def alarm_clock(hour, minute, shake=0.0):
    return g(P.clock_face() + P.clock_hands(hour * 30 + minute * 0.5, minute * 6), 0, 0, shake, 1.0)


# ============================================================ 1. recap: the girl in the photograph
@shot(0.0, A("had my face"), fx="replay")
def s01_recap_photo(t):
    o = [BG(L.table_top())]
    o.append(g(L.old_photo(), 540, 900, -3, 1.55))
    o.append(previously(t))
    o.append(FX(P.darkness([candle_light(t, 560, 920, 640)], op=(0.5, 0.3))))
    return "".join(o), cam(t, 3.1, 1.0, 1.12, (540, 960), (540, 900))


# ============================================================ 2. had my face
@shot(A("had my face"), A("I didn't tell"), trans="zoom")
def s02_face(t):
    o = [BG(L.table_top())]
    shake = 1.5 * np.sin(t * 19) + np.sin(t * 31)
    o.append(g(L.old_photo(), 540, 900, -3 + shake * 0.2, 1.55))
    o.append(g(C.mitten(4321), 150, 1260, 140, 1.4))          # June's trembling thumb on the mount
    o.append(table_light(t, 560, 980, 560))
    return "".join(o), cam(t, 1.9, 2.2, 2.6, (540, 800), (540, 780))


# ============================================================ 3. I didn't tell anyone. Not yet.
@shot(A("I didn't tell"), A("That week"))
def s03_secret(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.nightstand(), 760, 1760, 0, 1.0))
    o.append(g(P.candle(t, 2), 700, 1476, 0, 0.8))
    lift = ease(min(1, max(0, (t - 1.4) / 0.6)))
    tx, ty = 830 - 60 * lift, 1300 + 150 * lift
    mx, hip, s = 470, 1440, 1.0
    pose = hold("june", mx, hip, s, {"f": (tx, ty)})
    pose.update({"arm_b": -18, "head": -4 + 4 * np.sin(t * 1.3)})
    expr = "scared" if t < 1.6 else "brave"
    june = C.person(K.june_rig(), pose, expr)
    o.append(D.cast_shadow(june, 360, 1210, 1.5, 1.4, -0.2, op=0.45, fid="d4sh3"))
    o.append(person("june", pose, expr, mx, hip, s, t=t))
    o.append(g(L.old_photo(), tx, ty, 10, 0.24))
    o.append(hand_over(pose, "f", tx, ty, s))
    # the red diary, open on the nightstand, swallowing the photo
    o.append(g(shape([(-96, 0), (96, 0), (90, -24), (-90, -24)], BRICK, seed=4801, w=3, shade=0.2, hi=0.15, smooth=False),
               760, 1478))
    o.append(FX(P.darkness([candle_light(t, 700, 1400, 620)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 3.2, 1.05, 1.15, (560, 1060), (600, 1080))


# ============================================================ 4. That week the doors kept coming
@shot(A("That week"), A("Door three grew"))
def s04_doors_coming(t):
    o = [BG(S2.hall(t, night=False, door=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    o.append(stand("dad", {"arm_f": -20, "fore_f": -60, "arm_b": 30, "head": 6}, "stern", 830, 1740, 0.8, flip=True,
                   t=t)[0])
    o.append(stand("mom", {"arm_f": -50, "fore_f": -100, "arm_b": -30, "fore_b": -90}, "worried", 250, 1700, 0.72,
                   t=t, seed=2, extra=K.shawl())[0])
    o.append(stand("june", {"arm_f": -10, "arm_b": 10}, "curious", 420, 1690, 0.8, t=t, seed=4)[0])
    o.append(D.dust_motes(t, 100, 300, 1000, 1500, 30, 41))
    return "".join(o), cam(t, 2.6, 1.0, 1.1, (540, 1100), (540, 1060))


# ============================================================ 5. Door three, in the kitchen, behind the stove
@shot(A("Door three grew"), A("Door four,"))
def s05_kitchen_door(t):
    o = [BG(kitchen(t))]
    grow = ease(min(1, t / 2.4))
    o.append(g(P.door_frame() + P.the_door(stain=False), 600, 1500, 0, 0.86, 0.86 * (0.55 + 0.45 * grow)))
    o.append(P.dust_fall(t, 0.2, 600, 900, 14, 4851))
    o.append(stand("pip", {"arm_f": -60, "fore_f": -40}, "shock", 250, 1620, 0.8, t=t,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    return "".join(o), cam(t, 3.2, 1.0, 1.12, (540, 1150), (580, 1080))


# ============================================================ 6. Door four, in the cellar
@shot(A("Door four,"), A("Dad stopped nailing"))
def s06_cellar_door(t):
    o = [BG(cellar(t))]
    o.append(g(P.door_frame() + P.the_door(stain=False), 560, 1560, 0, 0.8))
    o.append(stand("june", {"arm_f": -70, "fore_f": -60}, "scared", 260, 1820, 0.82, t=t)[0])
    o.append(g(P.candle(t, 5), 330, 1300, 0, 0.7))
    o.append(FX(P.darkness([candle_light(t, 330, 1260, 520), (560, 1200, 200)], op=(0.56, 0.36)) +
                P.glow(560, 1200, 260, "#71906A", 0.16)))
    return "".join(o), cam(t, 2.2, 1.05, 1.16, (500, 1200), (520, 1160))


# ============================================================ 7. Dad stopped nailing them shut
@shot(A("Dad stopped nailing"), A("By morning,"))
def s07_dad_nails(t):
    o = [BG(cellar(t))]
    o.append(g(L.boarded_door(t, 0.0), 430, 1600, 0, 0.92))
    hits = [0.25, 0.75, 1.25]
    swing = max([np.exp(-(t - h) * 9) for h in hits if t >= h] + [0]) if t < 1.6 else 0
    mx, hip, s = 760, 1360, 0.84
    hx, hy = 620 - 40 * (1 - swing), 1100 - 120 * (1 - swing) if t < 1.6 else 1300
    if t >= 1.6:                      # he gives up: the hammer drops to his side
        hx, hy = 700, 1450
    pose = hold("dad", mx, hip, s, {"f": (hx, hy)}, flip=True)
    pose["arm_b"] = 20
    expr = "stern" if t < 1.6 else "worried"
    dad = C.person(K.dad_rig(), pose, expr)
    o.append(D.cast_shadow(dad, 900, 1100, -1.5, 1.4, 0.3, op=0.4, fid="d4sh7"))
    o.append(person("dad", pose, expr, mx, hip, s, flip=True, t=t))
    o.append(g(L.hammer(), hx, hy, -70 if t < 1.6 else 160, 0.8))
    o.append(hand_over(pose, "f", hx, hy, s, flip=True))
    o.append(g(P.candle(t, 6), 980, 1720, 0, 0.8))
    o.append(FX(P.darkness([candle_light(t, 980, 1580, 760)], op=(0.52, 0.32))))
    sh = sum(np.exp(-(t - h) * 20) for h in hits if t >= h)
    z, cx, cy = cam(t, 2.2, 1.0, 1.08, (580, 1200), (600, 1180))
    return "".join(o), (z * (1 + 0.01 * sh), cx, cy)


# ============================================================ 8. by morning the nails had worked their way back out
@shot(A("By morning,"), A("Then Pip found"))
def s08_nails_out(t):
    o = [BG(cellar(t))]
    pulls = [ease(np.clip((t - 0.3 - k * 0.32) / 1.6, 0, 1)) for k in range(len(L.NAILS))]
    o.append(g(L.boarded_door(t, pull=pulls), 430, 1600, 0, 0.92))
    # grey morning light down the cellar steps
    o.append(FX(D.poly([(-200, 300), (200, 300), (900, 1900), (300, 1900)], "#F7EFDC", 0.08) +
                P.darkness([(420, 1130, 520)], op=(0.42, 0.26))))
    return "".join(o), cam(t, 4.2, 1.8, 2.15, (420, 1180), (420, 1130))


# ============================================================ 9. Then Pip found something
@shot(A("Then Pip found"), A("behind loose wallpaper"))
def s09_pip_found(t):
    o = [BG(pantry(t))]
    pose = {"arm_f": -120 - 10 * np.sin(t * 6), "fore_f": -30, "arm_b": -30, "fore_b": -60, "head": -8}
    o.append(stand("pip", pose, "secret", 520, 1760, 0.95, t=t, extra=g(K.teddy(), -70, -40, 0, 0.9))[0])
    o.append(g(L.folded_note(0), 700, 1090, -12, 0.5))
    return "".join(o), cam(t, 2.2, 1.05, 1.18, (560, 1200), (600, 1150))


# ============================================================ 10. behind loose wallpaper in the pantry
@shot(A("behind loose wallpaper"), A("folded small"))
def s10_flap(t):
    lift = ease(np.clip((t - 0.3) / 1.3, 0, 1))
    o = [BG(L.pantry_insert(t, lift))]
    o.append(FX(P.darkness([(0, 0, 520)], op=(0.46, 0.28))))
    return "".join(o), cam(t, 2.6, 1.15, 1.35, (0, 140), (0, 80))


# ============================================================ 11. folded small and yellow with age
@shot(A("folded small"), A("A typed list"))
def s11_note(t):
    o = [BG(L.pantry_insert(t, 1.0))]
    take = ease(np.clip((t - 1.2) / 1.0, 0, 1))
    nx, ny = 30 + 40 * take, 40 + 260 * take
    o.append(g(L.folded_note(0), nx, ny, -8 + 10 * take, 1.0))
    # Pip's small hand reaching in from below
    hx, hy = 120 - 60 * (1 - min(1, t / 1.1)) + 40 * take, 640 - 560 * min(1, t / 1.1) + 260 * take
    o.append(g(C.tube((0, 400), (0, 40), 46, 40, OCHRE, 4870) + g(C.mitten(4871), 0, 30, 180, 1.2), hx, hy, 0, 1.0))
    o.append(FX(P.darkness([(40, 100, 480)], op=(0.46, 0.28))))
    return "".join(o), cam(t, 2.7, 1.7, 1.9, (40, 150), (60, 180))


# ============================================================ 12. a typed list
@shot(A("A typed list"), A("here before us"))
def s12_unfold(t):
    o = [BG(L.table_top())]
    o.append(g(L.rules_sheet({}), SX, SY, -2, 1.0))
    # June's hands smoothing it flat
    for k, (x, y, a) in enumerate(((60, 1300, 30), (1000, 1260, -30))):
        o.append(g(C.tube((0, 500), (0, 40), 66, 56, PAPER, 4880 + k) + g(C.mitten(4882 + k), 0, 30, 180, 1.4),
                   x + 10 * np.sin(t * 2 + k), y - 40 * ease(min(1, t / 1.5)), a, 1.0))
    o.append(table_light(t, 520, 800, 860))
    return "".join(o), cam(t, 2.8, 0.92, 1.0, (540, 980), (540, 900))


# ============================================================ 13. someone had lived here before us. And they had made rules.
@shot(A("here before us"), A("One."))
def s13_readers(t):
    o = [BG(kitchen(t, night=True))]
    june = C.person(K.june_rig(), {"arm_f": -70, "fore_f": -60, "arm_b": -70, "fore_b": -60, "head": -10}, "awe")
    o.append(D.cast_shadow(june, 420, 1100, 1.9, 1.8, -0.25, op=0.42, fid="d4sh13"))
    o.append(person("june", {"arm_f": -70, "fore_f": -60, "arm_b": -70, "fore_b": -60, "head": -10}, "awe", 430, 1500,
                    1.0, t=t))
    o.append(person("pip", {"arm_f": -60, "fore_f": -50, "head": 8}, "calm", 790, 1580, 0.95, flip=True, t=t, seed=3))
    o.append(shape([(-200, 1640), (1300, 1640), (1300, 2300), (-200, 2300)], D.WOOD2, seed=4890, w=5, shade=0.1,
                   hi=0.1, hi_col=D.WOOD_HI, smooth=False))
    o.append(g(L.folded_note(1), 600, 1600, 0, 1.2, 0.45))
    o.append(g(P.candle(t, 7), 960, 1640, 0, 0.9))
    o.append(FX(P.darkness([candle_light(t, 900, 1400, 820)], op=(0.52, 0.32))))
    return "".join(o), cam(t, 3.8, 1.0, 1.1, (580, 1150), (560, 1110))


# ============================================================ 14-19. the rules, typing on as they are read
def rule_shot(t, t0, i, a, b, prev, z0, z1):
    ta = t0 + t
    prog = {k: 1.0 for k in prev}
    prog[i] = typing(ta, a, b)
    o = [BG(L.table_top()), sheet(prog, hl=i if prog[i] >= 1 else None)]
    o.append(table_light(t, 640, line_y(i) + 60, 760))
    y = line_y(i)
    cx0 = SX + 320
    cx1 = SX + 300 + 160 * prog[i]
    return "".join(o), cam(t, b - a + 0.6, z0, z1, (cx0, y + 240 / z0), (cx1, y + 240 / z1))


@shot(A("One."), A("Two."))
def s14_rule1(t):
    return rule_shot(t, A("One."), 0, A("One."), E("every morning."), [], 1.45, 1.6)


@shot(A("Two."), A("Three.", 2))
def s15_rule2(t):
    return rule_shot(t, A("Two."), 1, A("Two."), E("alone."), [0], 1.5, 1.62)


@shot(A("Three.", 2), A("hide."))
def s16_rule3(t):
    return rule_shot(t, A("Three.", 2), 2, A("Three.", 2), E("hide."), [0, 1], 1.5, 1.65)


@shot(A("hide."), A("Four.", 2), trans="zoom")
def s17_hide(t):
    """rule three lands: June looks up from the paper at the dark doorway"""
    o = [BG(kitchen(t, night=True))]
    o.append(g(ajar_door(0.35), 860, 1500, 0, 0.9))
    turn = ease(min(1, max(0, (t - 0.3) / 0.4)))
    o.append(person("june", {"head": -12 + 24 * turn, "arm_f": -70, "fore_f": -60}, "scared", 380, 1520, 1.15, t=t))
    o.append(g(P.candle(t, 8), 140, 1700, 0, 0.9))
    o.append(FX(P.darkness([candle_light(t, 160, 1560, 700)], op=(0.55, 0.36))))
    return "".join(o), cam(t, 2.0, 1.25, 1.35, (480, 1050), (520, 1030))


@shot(A("Four.", 2), A("do not answer."))
def s18_rule4(t):
    return rule_shot(t, A("Four.", 2), 3, A("Four.", 2), E("do not answer."), [0, 1, 2], 1.5, 1.6)


@shot(A("do not answer."), A("There were thirteen"))
def s19_dont_answer(t):
    """a whisper from the hall behind her: she keeps her lips pressed shut"""
    o = bedroom_night(t, 0.25)
    o.append(person("june", {"arm_f": -90, "fore_f": -110, "head": -6}, "scared", 640, 1520, 1.15, t=t))
    o.append(g(P.candle(t, 9), 960, 1700, 0, 0.9))
    o.append(FX(P.darkness([candle_light(t, 940, 1560, 700)], op=(0.55, 0.36)) + P.glow(130, 1050, 160, "#71906A", 0.1)))
    return "".join(o), cam(t, 2.1, 1.15, 1.22, (520, 1080), (540, 1060))


# ============================================================ 20. there were thirteen rules
@shot(A("There were thirteen"), A("I read them"))
def s20_thirteen(t):
    ta = A("There were thirteen") + t
    prog = {k: 1.0 for k in range(4)}
    for k in range(4, 12):
        prog[k] = typing(ta, A("There were thirteen") + (k - 4) * 0.2, A("There were thirteen") + (k - 4) * 0.2 + 0.5)
    o = [BG(L.table_top()), sheet(prog)]
    o.append(table_light(t, 560, 900, 900))
    return "".join(o), cam(t, 2.0, 1.0, 0.92, (540, 1000), (540, 980))


# ============================================================ 21. I read them over and over, until I knew them by heart
@shot(A("I read them"), A("But the last"))
def s21_by_heart(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.bed_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(P.pillow(0), 230, 1650, 0, 1.1))
    lips = "calm" if int(t * 4) % 2 else "curious"
    pose = {"arm_f": -110, "fore_f": -40, "arm_b": -100, "fore_b": -50, "head": -4}
    june = C.person(K.june_rig(), pose, lips)
    o.append(D.cast_shadow(june, 300, 1250, -1.9, 1.7, 0.25, op=0.48, fid="d4sh21"))
    o.append(place(june, 440, 1700, 1.1))
    FACES.append((460, 1700 - 1.1 * (K.june_rig().meta["H"] * 0.98 + 110)))
    o.append(g(L.rules_sheet(None), 520, 1060, -14 + 3 * np.sin(t * 1.5), 0.36))
    o.append(g(S2.quilt_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(S2.nightstand(), 960, 1820, 0, 0.95))
    o.append(g(P.candle(t, 2), 930, 1550, 0, 0.75))
    o.append(FX(P.darkness([candle_light(t, 930, 1400, 640)], op=(0.48, 0.3))))
    return "".join(o), cam(t, 3.8, 1.0, 1.08, (520, 1180), (540, 1140))


# ============================================================ 22. the last one had been torn away
@shot(A("But the last"), A("All that"))
def s22_torn(t):
    lift = ease(min(1, t / 2.0))
    o = [BG(L.table_top())]
    o.append(g(L.rules_sheet(None), SX, SY - 40 * lift, -2 - 3 * lift, 1.0))
    o.append(table_light(t, 560, 1350, 760))
    return "".join(o), cam(t, 2.7, 1.3, 1.5, (560, 1350), (600, 1420))


# ============================================================ 23. half a line, in shaking pencil
@shot(A("All that"), A("Thirteen.", 2))
def s23_pencil(t):
    o = [BG(L.table_top()), sheet(None, pencil=1.0)]
    o.append(table_light(t, 380, SY + YEND, 600))
    y = SY + YEND + 20
    return "".join(o), cam(t, 4.0, 1.55, 1.85, (520, y + 160), (440, y + 120))


# ============================================================ 24. Thirteen. Whatever you do,
@shot(A("Thirteen.", 2), A("never...", 2))
def s24_thirteen(t):
    ta = A("Thirteen.", 2) + t
    p = typing(ta, A("Thirteen.", 2), E("Whatever you do,")) * 0.78
    o = [BG(L.table_top()), sheet(None, pencil=max(0.05, p))]
    o.append(table_light(t, 300, SY + YEND, 520))
    y = SY + YEND + 20
    return "".join(o), cam(t, 2.8, 2.0, 2.2, (300, y + 110), (470, y + 100))


# ============================================================ 25. never...
@shot(A("never...", 2), A("That night,"), trans="zoom")
def s25_never(t):
    o = [BG(L.table_top()), sheet(None, pencil=1.0)]
    o.append(FX(P.darkness([(560, SY + YEND + 20, 300 + 10 * np.sin(t * 20))], op=(0.6, 0.4))))
    y = SY + YEND + 20
    return "".join(o), cam(t, 2.4, 2.6, 3.1, (520, y + 90), (560, y + 70))


# ============================================================ 26. that night I lay awake
@shot(A("That night,"), A("listening to"))
def s26_awake(t):
    o = bedroom_night(t, 0.0)
    o.append(g(S2.bed_detailed(0), 560, 1880, 0, 1.1))
    o.append(g(P.pillow(0), 270, 1650, 0, 1.1))
    o.append(place(C.person(K.june_rig(), {"arm_f": -20}, "scared"), 450, 1640, 0.9, rot=-80))
    FACES.append((260, 1640))
    o.append(g(S2.quilt_detailed(0), 560, 1880, 0, 1.1))
    o.append(g(S2.nightstand(), 980, 1820, 0, 0.95))
    o.append(g(alarm_clock(1, 58), 960, 1490, 0, 0.18))
    o.append(FX(P.darkness([(640, 1000, 240), (260, 1600, 200)], op=(0.55, 0.38)) + P.glow(700, 900, 320, "#C9D2C0", 0.08)))
    return "".join(o), cam(t, 2.3, 1.1, 1.2, (520, 1350), (480, 1380))


# ============================================================ 27. listening to the hammering
@shot(A("listening to"), A("And at two"))
def s27_hammering(t):
    o = [BG(S2.hall(t, night=True, door=False))]
    hits = [0.1 + k * 0.32 for k in range(6)]
    spots = [(420, 900), (640, 960), (520, 760), (700, 820), (380, 1020), (560, 880)]
    for k, (h, (x, y)) in enumerate(zip(hits, spots)):
        if t > h:
            o.append(g(P.bulge(80, True, 7400 + k), x, y, 0, 0.6 + 0.4 * pop(t, h, 14, 24)))
            o.append(P.dust_fall(t, h, x, y + 40, 8, 7500 + k))
    o.append(FX(P.darkness([(-200, 800, 520), (560, 900, 420)], op=(0.58, 0.42))))
    sh = sum(np.exp(-(t - h) * 16) for h in hits if t > h)
    z, cx, cy = cam(t, 1.7, 1.05, 1.15, (560, 940), (540, 900))
    return "".join(o), (z * (1 + 0.015 * sh), cx, cy)


# ============================================================ 28. and at two in the morning
@shot(A("And at two"), A("it stopped."))
def s28_two(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.nightstand(), 560, 2150, 0, 1.6))
    tick = 0 if t < 0.6 else 1
    o.append(g(alarm_clock(1, 59 + tick), 540, 1200, 0, 0.9))
    o.append(FX(P.darkness([(540, 1200, 330)], op=(0.55, 0.38)) + P.glow(540, 1200, 260, "#C9D2C0", 0.08)))
    return "".join(o), cam(t, 1.5, 1.2, 1.4, (540, 1250), (540, 1220))


# ============================================================ 29. it stopped. (SCARE: silence, the empty dark hall)
@shot(A("it stopped."), A("it stopped.") + 2.0, trans="zoom")
def s29_stopped(t):
    o = [BG(S2.hall(t, night=True, door=True))]
    gap = 0.3
    o.append(g(D.rect(-180, -780, 180, 0, "#0B0806") + g(P.the_door(), -180 + 180 * (1 - gap), 0, 0, 1 - gap, 1),
               540, 1450))
    o.append(D.dust_motes(t * 0.2, 200, 500, 900, 1500, 26, 77))
    o.append(FX(P.darkness([(-180, 1550, 330), (540, 1100, 170)], op=(0.62, 0.46))))
    return "".join(o), cam(t, 2.0, 1.45, 1.6, (540, 1090), (540, 1070), drift=0.3)


# ============================================================ 30. the hold: June bolt upright, the door open onto nothing
@shot(A("it stopped.") + 2.0, epi.T_TITLE)
def s30_hold(t):
    o = bedroom_night(t, ease(min(1, t / 2.5)) * 0.4)
    o.append(g(S2.bed_detailed(0), 560, 1880, 0, 1.1))
    pose = {"arm_f": -40, "fore_f": -40, "arm_b": -30, "fore_b": -40, "head": -6}
    june = C.person(K.june_rig(), pose, "shock")
    o.append(D.cast_shadow(june, 560, 1230, -1.9, 1.7, 0.25, op=0.5, fid="d4sh30"))
    o.append(person("june", pose, "shock", 600, 1500, 1.1, flip=True, t=t))
    o.append(g(S2.quilt_detailed(0), 560, 1880, 0, 1.1))
    o.append(g(S2.nightstand(), 990, 1820, 0, 0.95))
    o.append(g(P.candle(t, 2), 960, 1550, 0, 0.75))
    o.append(FX(P.darkness([candle_light(t, 950, 1400, 620)], op=(0.52, 0.34))))
    return "".join(o), cam(t, 3.4, 1.0, 1.12, (500, 1180), (420, 1160), drift=0.5)


# ============================================================ end card
@shot(epi.T_TITLE, epi.DUR)
def end_card_door4(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), cam(t, 4.2, 1.0, 1.04,
                                                                                                    (540, 960), (540, 960))
