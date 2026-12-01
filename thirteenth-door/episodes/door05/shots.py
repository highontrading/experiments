"""THE THIRTEENTH DOOR - Door 5 ("The Drawings"). Storytelling device: Pip's crayon drawings."""
import os, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from shotkit import *
import local as L

_spec = importlib.util.spec_from_file_location("door04_local", os.path.join(HERE, "..", "door04", "local.py"))
L4 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(L4)          # the typed rules + table top from Door 4

A = epi.at
E = epi.end

import sets_shared as SS
import cast_extra as KX


def kitchen(t, night=False, newest=None, taken=0.0, man=1.0):
    """the shared kitchen with Pip's drawings pinned under the shelves (its own default sheets left out)"""
    return SS.kitchen(t, night=night, drawings=[]) + L.kitchen_wall(t, newest=night if newest is None else newest,
                                                                       taken=taken, man=man)


def KFX(t, night=False, extra=""):
    return FX(SS.kitchen_fx(t, night) + extra)


def wall_close(t, kind, dur, z=(6.0, 6.6), dy=(0, -40)):
    """push in on one pinned drawing on the kitchen wall"""
    x, y, r = L.slot(kind)
    o = [BG(kitchen(t))]
    return "".join(o), cam(t, dur, z[0], z[1], (x, y + 20 + dy[0] * L.KW_S), (x, y + 20 + dy[1] * L.KW_S), drift=0.15)


def reveal(svg, p, w=700, h=900):
    """a drawing appearing stroke by stroke (left to right wipe, like a crayon working across the page)"""
    cid = f"rv{int(p * 1000)}"
    x = -w / 2 + w * p
    return (f'<clipPath id="{cid}"><rect x="{-w / 2 - 20}" y="{-h / 2 - 40}" width="{f1(max(0, x + w / 2 + 20))}" '
            f'height="{h + 80}"/></clipPath><g clip-path="url(#{cid})">{svg}</g>')


def oil_lamp(t, lit=True):
    """a tabletop oil lamp: brass base, glass chimney, a living flame. Origin = base"""
    fl = 1 + 0.06 * np.sin(t * 23) + 0.04 * np.sin(t * 37)
    o = [shape([(-70, 0), (70, 0), (46, -50), (-46, -50)], OCHRE, seed=9100, w=3.5, shade=0.25, hi=0.3, hi_col="#EDB65C"),
         shape(ellipse_pts(0, -100, 58, 52, n=12), "#6E8A6A", seed=9101, w=3.5, shade=0.2, hi=0.3, hi_col="#F7EFDC"),
         shape([(-26, -150), (26, -150), (34, -300), (-34, -300)], PAPER, seed=9102, w=3, shade=0.12, hi=0.35,
               hi_col="#FFFFFF")]
    if lit:
        o.append(g(shape([(0, -60), (16, -20), (0, 0), (-16, -20)], "#FFE7A8", seed=9103, w=0, outline=False, shade=0, hi=0),
                   0, -170, 0, 1, fl))
    return "".join(o)


# ============================================================ 1. recap: the hammering stopped before dawn
@shot(0.0, A("before dawn."), fx="replay")
def s01_recap_hall(t):
    o = [BG(S2.hall(t, night=True, door=True))]
    o.append(g(D.rect(-180, -780, 180, 0, "#0B0806") + g(P.the_door(), -180 + 180 * 0.7, 0, 0, 0.7, 1), 540, 1450))
    o.append(previously(t))
    o.append(FX(P.darkness([(-180, 1550, 330), (540, 1100, 180)], op=(0.6, 0.44))))
    return "".join(o), cam(t, 2.9, 1.4, 1.55, (540, 1090), (540, 1060), drift=0.3)


# ============================================================ 2. ...before dawn: June bolt upright
@shot(A("before dawn."), A("Rule three."))
def s02_upright(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.bed_detailed(0), 560, 1880, 0, 1.1))
    pose = {"arm_f": -40, "fore_f": -40, "arm_b": -30, "fore_b": -40, "head": -6 + 4 * np.sin(t * 2)}
    june = C.person(K.june_rig(), pose, "shock")
    o.append(D.cast_shadow(june, 560, 1230, -1.9, 1.7, 0.25, op=0.5, fid="d5sh2"))
    o.append(person("june", pose, "shock", 600, 1500, 1.1, flip=True, t=t))
    o.append(g(S2.quilt_detailed(0), 560, 1880, 0, 1.1))
    o.append(g(S2.nightstand(), 990, 1820, 0, 0.95))
    o.append(g(P.candle(t, 2), 960, 1550, 0, 0.75))
    o.append(FX(P.darkness([candle_light(t, 950, 1400, 620)], op=(0.52, 0.34))))
    return "".join(o), cam(t, 1.8, 1.1, 1.2, (520, 1160), (560, 1120))


# ============================================================ 3. Rule three. Hide.
@shot(A("Rule three."), A("We hid."), trans="zoom")
def s03_rule3(t):
    sx, sy = 80, 300
    o = [BG(L4.table_top()), g(L4.rules_sheet(None, 1.0, highlight=2 if t > 0.5 else None), sx, sy, -2, 1.0)]
    y = sy + [y for (k, x, y, _) in L4.rule_lines()[0] if k == 2][0]
    o.append(FX(P.darkness([candle_light(t, 520, y, 560)], op=(0.55, 0.36))))
    return "".join(o), cam(t, 2.3, 1.7, 2.1, (440, y + 160), (330, y + 120))


# ============================================================ 4. We hid. All four of us
@shot(A("We hid."), A("under Mom"))
def s04_feet(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(L.parents_bed(), 540, 1700, 0, 1.0))
    slide = ease(np.clip(t / 1.2, 0, 1))
    o.append(g(L.feet_row(t), 540, 1700 + 60 * (1 - slide), 0, 1, 0.4 + 0.6 * slide))
    o.append(FX(P.darkness([(700, 1300, 520), (1050, 700, 240)], op=(0.52, 0.34))))
    return "".join(o), cam(t, 2.4, 1.05, 1.15, (560, 1300), (560, 1340))


# ============================================================ 5. under Mom and Dad's bed, until the sun came up
@shot(A("under Mom"), A("Nothing came."))
def s05_under(t):
    o = [BG(L.under_bed(t))]
    look = 6 * np.sin(t * 0.8)
    o.append(L.face_down("dad", "worried", 130, 1180, 0.85, look))
    o.append(L.face_down("mom", "hiding", 400, 1200, 0.8, -look))
    o.append(L.face_down("june", "scared", 680, 1240, 0.9, look))
    o.append(L.face_down("pip", "calm", 920, 1250, 0.85))
    for x, y, sc in ((130, 1180, 0.85), (400, 1200, 0.8), (680, 1240, 0.9), (920, 1250, 0.85)):
        add_face(x, y - 120 * sc, 135 * sc)
    o.append(L.under_bed_front())
    dawn = ease(np.clip((t - 1.2) / 2.0, 0, 1))
    o.append(FX(P.darkness([(560, 1050, 520 + 120 * dawn)], op=(0.52 - 0.08 * dawn, 0.34 - 0.06 * dawn)) +
                P.glow(560, 900, 600, "#F7EFDC", 0.05 + 0.08 * dawn)))
    return "".join(o), cam(t, 3.2, 1.0, 1.08, (540, 1080), (540, 1060))


# ============================================================ 6. Nothing came. Nothing we could see.
@shot(A("Nothing came."), A("But in the"))
def s06_nothing(t):
    o = [BG(L.under_bed(t + 3))]
    # in the strip of dawn light on the far floor: one old square nail that wasn't there before (the clue)
    o.append(g(L4.nail(1.0, 3, 20), 700, 950, 80, 0.9))
    o.append(L.under_bed_front())
    o.append(FX(P.darkness([(620, 920, 520)], op=(0.42, 0.26)) + P.glow(620, 900, 400, "#F7EFDC", 0.12)))
    return "".join(o), cam(t, 3.0, 1.5, 1.75, (560, 860), (600, 880), drift=0.4)


# ============================================================ 7. But in the morning, Pip was smiling.
@shot(A("But in the"), A("He'd been smiling"))
def s07_morning(t):
    o = [BG(kitchen(t))]
    o.append(stand("mom", {"arm_f": -40, "fore_f": -90}, "worried", -150, 1720, 0.8, t=t, extra=K.shawl())[0])
    o.append(stand("dad", {"arm_f": -60, "fore_f": -110, "head": -8}, "worried", 900, 1740, 0.8, flip=True, t=t)[0])
    o.append(stand("pip", {"arm_f": -40, "fore_f": -30, "head": 4 * np.sin(t * 2)}, "calm", 430, 1760, 0.8, t=t,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    o.append(D.dust_motes(t, -200, 500, 1100, 1700, 30, 51))
    o.append(KFX(t))
    return "".join(o), cam(t, 3.2, 0.82, 0.9, (400, 1240), (420, 1240))


# ============================================================ 8. He'd been smiling for days.
@shot(A("He'd been smiling"), A("Pip drew all"))
def s08_smile(t):
    o = [BG(kitchen(t))]
    o.append(person("pip", {"arm_f": -40, "fore_f": -30, "head": 3 * np.sin(t * 2)}, "secret", 430, 1640, 0.95, t=t,
                    extra=g(K.teddy(), 60, -60, 0, 0.9)))
    o.append(KFX(t))
    return "".join(o), cam(t, 2.2, 1.7, 1.9, (430, 1320), (430, 1300))


# ============================================================ 9. Pip drew all the time.
@shot(A("Pip drew all"), A("Crayon pictures"))
def s09_drawing(t):
    o = [BG(L4.table_top())]
    p = ease(np.clip(t / 2.0, 0, 1))
    o.append(g(reveal(L.drawing("house"), p), 540, 940, -4, 1.3))
    cx, cy = 540 - 380 + 760 * p, 940 + 120 * np.sin(t * 14)
    o.append(g(shape([(-12, -90), (12, -90), (14, 40), (0, 64), (-14, 40)], BRICK, seed=9200, w=3, shade=0.3, hi=0.3), cx,
               cy, 20, 1.3))
    o.append(g(C.tube((0, 420), (0, 40), 50, 44, OCHRE, 9201) + g(C.mitten(9202), 0, 30, 180, 1.3), cx + 40, cy + 30,
               -20, 1.0))
    o.append(FX(P.darkness([(540, 940, 760)], op=(0.36, 0.22))))
    return "".join(o), cam(t, 2.2, 1.0, 1.08, (540, 980), (560, 960))


# ============================================================ 10. pinned all over the kitchen wall
@shot(A("Crayon pictures"), A("Our house."))
def s10_wall(t):
    o = [BG(kitchen(t)), KFX(t)]
    return "".join(o), cam(t, 3.2, 1.3, 2.1, (420, 1050), (395, 880))


@shot(A("Our house."), A("Our family."))
def s11_house(t):
    return wall_close(t, "house", 1.2)


@shot(A("Our family."), A("Our doors."))
def s12_family(t):
    return wall_close(t, "family", 1.1)


@shot(A("Our doors."), A("Then I noticed"))
def s13_doors(t):
    return wall_close(t, "doors", 1.5)


# ============================================================ 14. then I noticed...
@shot(A("Then I noticed"), A("Tall."))
def s14_noticed(t):
    o = [BG(kitchen(t))]
    expr = "curious" if t < 1.7 else "shock"
    o.append(stand("june", {"arm_f": -110 if t > 1.7 else -40, "fore_f": -40, "head": -14}, expr, 640, 1720, 0.8,
                   flip=True, t=t, sq=antic(t, 1.7))[0])
    o.append(KFX(t))
    return "".join(o), cam(t, 3.3, 1.45, 1.6, (520, 1250), (500, 1240))


# ============================================================ 15. Tall. Thin. Wearing an apron.
@shot(A("Tall."), A("Always standing"))
def s15_man(t):
    o = [BG(kitchen(t)), KFX(t)]
    x, y, r = L.slot("family_man")
    # tall... thin... the apron: the camera climbs him word by word
    k = 0 if t < 0.9 else (1 if t < 1.7 else 2)
    ox, oy = [(60, -230), (60, -60), (60, 90)][k]
    tgt = (x + ox * L.KW_S, y + oy * L.KW_S)
    z, cx, cy = cam(t, 3.2, 8.5, 9.3, tgt, tgt, drift=0.1)
    return "".join(o), (z, cx, cy)


# ============================================================ 16. always standing just behind one of us
@shot(A("Always standing"), A("Who's that,"))
def s16_behind(t):
    o = [BG(kitchen(t)), KFX(t)]
    xs = [L.slot(k) for k in ("man_dad", "man_pip", "family_man")]
    k = min(2, int(t / 1.0))
    p = ease((t - k * 1.0) / 0.4) if k > 0 else 1
    a, b = xs[max(0, k - 1)], xs[k]
    cx, cy = lerp(a[0], b[0], p), lerp(a[1], b[1], p) + 10
    return "".join(o), (6.2 + 0.2 * t / 3, cx, cy)


# ============================================================ 17. "Who's that, Pip?"
@shot(A("Who's that,"), A("The nice man,"))
def s17_ask(t):
    o = [BG(kitchen(t))]
    o.append(stand("pip", {"arm_f": -20, "head": 6}, "calm", 640, 1740, 0.82, flip=True, t=t,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    hip = 1740 - (104 + 32) * 0.82
    pose = hold("june", 330, hip, 0.82, {"f": (470, 1300)})
    o.append(person("june", pose, "curious", 330, hip, 0.82, t=t))
    o.append(g(L.drawing("family_man"), 480, 1250, 6, 0.16))
    o.append(hand_over(pose, "f", 470, 1300, 0.82))
    o.append(KFX(t))
    return "".join(o), cam(t, 1.5, 1.45, 1.55, (480, 1300), (490, 1300))


# ============================================================ 18. "The nice man," he said.
@shot(A("The nice man,"), A("He lives behind"))
def s18_nice_man(t):
    o = [BG(kitchen(t))]
    o.append(person("pip", {"arm_f": -50, "fore_f": -40, "head": 6 + 3 * np.sin(t * 2)}, "secret", 640, 1630, 0.9,
                    flip=True, t=t, extra=g(K.teddy(), 60, -60, 0, 0.9)))
    o.append(KFX(t))
    return "".join(o), cam(t, 1.9, 1.9, 2.1, (640, 1300), (630, 1290))


# ============================================================ 19. He lives behind door five.
@shot(A("He lives behind"), A("He lets me"))
def s19_door5(t):
    o = [BG(L.pip_room(t, 0.0, 0.3 + 0.2 * np.sin(t * 3)))]
    o.append(FX(P.darkness([(600, 1440, 360)], op=(0.55, 0.38)) + P.glow(600, 1440, 260, "#EDB65C", 0.14)))
    return "".join(o), cam(t, 1.9, 1.3, 1.45, (600, 1040), (600, 1000))


# ============================================================ 20. He lets me watch him work.
@shot(A("He lets me"), A("Door five was"))
def s20_workshop(t):
    return wall_close(t, "workshop", 2.1, (6.0, 6.8), (-100, 40))


# ============================================================ 21. Door five was in Pip's room.
@shot(A("Door five was"), A("It had been"))
def s21_pip_room(t):
    o = [BG(L.pip_room(t, 0.0, 0.3))]
    o.append(stand("june", {"arm_f": -60, "fore_f": -50, "head": 8}, "scared", 900, 1840, 0.92, flip=True, t=t)[0])
    o.append(FX(P.darkness([(600, 1400, 420), (1250, 900, 260)], op=(0.5, 0.34)) + P.glow(600, 1440, 260, "#EDB65C", 0.12)))
    return "".join(o), cam(t, 2.3, 0.95, 1.02, (560, 1160), (580, 1140))


# ============================================================ 22. It had been there for two nights.
@shot(A("It had been"), A("And Pip had"))
def s22_two_nights(t):
    o = [BG(L.pip_room(t, 0.0, 0.5 + 0.3 * np.sin(t * 2.4)))]
    for k in range(2):   # two chalk tally marks on the frame, in Pip's hand
        o.append(L.cray([(760 + k * 22, 640), (754 + k * 22, 720)], PAPER, 6, 9300 + k))
    o.append(FX(P.darkness([(640, 900, 300), (600, 1420, 300)], op=(0.55, 0.38)) + P.glow(600, 1440, 300, "#EDB65C", 0.16)))
    return "".join(o), cam(t, 2.1, 1.5, 1.6, (680, 900), (660, 1000))


# ============================================================ 23. And Pip had been opening it. Alone.
@shot(A("And Pip had"), A("That night,"))
def s23_alone(t):
    op = ease(np.clip((t - 0.6) / 1.8, 0, 1)) * 0.6
    o = [BG(L.pip_room(t, op, 0.8))]
    hip = 1690 - (80 + 32) * 1.0
    pose = hold("pip", 420, hip, 1.0, {"f": (600 + 110 * (1 - op), 1110)})
    o.append(person("pip", pose, "secret", 420, hip, 1.0, t=t, extra=g(K.teddy(), -70, -40, 0, 0.9)))
    o.append(FX(P.darkness([(640, 1100, 340 + 200 * op)], op=(0.56, 0.38)) + P.glow(640, 1100, 300 + 200 * op, "#EDB65C",
                                                                                     0.1 + 0.15 * op)))
    return "".join(o), cam(t, 4.3, 1.05, 1.18, (520, 1120), (560, 1080))


# ============================================================ 24. That night, I took down his newest drawing
@shot(A("That night,"), A("and held it"))
def s24_take_down(t):
    take = ease(np.clip((t - 0.9) / 1.2, 0, 1))
    o = [BG(kitchen(t, night=True, taken=take, man=0.0))]
    x, y, r = L.slot("sink")
    # June's hand comes up into the lamplight and pulls the newest drawing off its tack
    hx, hy = x + 20, y + 40 + 120 * take
    reach = ease(np.clip(t / 0.8, 0, 1))
    hy += 300 * (1 - reach)
    o.append(g(C.tube((0, 260), (0, 30), 52, 46, PAPER, 9410) + g(C.mitten(9411), 0, 24, 180, 1.0), hx, hy, 8, 0.3))
    o.append(KFX(t, True))
    return "".join(o), cam(t, 2.6, 4.2, 4.6, (x - 20, y + 30), (x, y + 70), drift=0.2)


# ============================================================ 25. and held it to the lamp
@shot(A("and held it"), A("It was Mom,"))
def s25_lamp(t):
    o = [BG(kitchen(t, night=True, newest=False))]
    near = ease(np.clip(t / 1.4, 0, 1))
    o.append(g(L.drawing("sink", 0.15 * near), 440, 1070 - 20 * near, 2, 0.32))
    for x in (345, 535):
        o.append(g(C.mitten(9400 + x), x, 950 - 20 * near, 180, 0.6))
    o.append(KFX(t, True, P.glow(440, 1180, 220, "#EDB65C", 0.2 + 0.06 * np.sin(t * 20))))
    return "".join(o), cam(t, 1.7, 2.0, 2.2, (440, 1100), (440, 1080))


def lamp_drawing(t, man, z0, z1, c0, c1, dur):
    o = [BG(kitchen(t, night=True, newest=False))]
    o.append(g(L.drawing("sink", man), 540, 900, 2 + 0.6 * np.sin(t * 2.3), 1.5))
    o.append(FX(P.glow(540, 1100, 620, "#EDB65C", 0.2 + 0.05 * np.sin(t * 19)) +
                P.darkness([candle_light(t, 540, 1050, 880)], op=(0.5, 0.3))))
    return "".join(o), cam(t, dur, z0, z1, c0, c1)


# ============================================================ 26. It was Mom, at the kitchen sink, smiling.
@shot(A("It was Mom,"), A("And right behind"))
def s26_mom_drawing(t):
    return lamp_drawing(t, 0.15, 1.55, 1.7, (480, 820), (520, 760), 3.4)


# ============================================================ 27. And right behind her, so close he could whisper in her ear...
@shot(A("And right behind"), A("stood the nice"))
def s27_behind(t):
    man = 0.15 + 0.85 * ease(np.clip(t / 3.6, 0, 1))
    return lamp_drawing(t, man, 1.7, 1.45, (520, 760), (640, 660), 4.4)


# ============================================================ 28. stood the nice man.
@shot(A("stood the nice"), A("Holding a hammer."))
def s28_nice_man(t):
    return lamp_drawing(t, 1.0, 1.9, 2.2, (700, 660), (720, 620), 1.8)


# ============================================================ 29. Holding a hammer. (SCARE)
@shot(A("Holding a hammer."), E("Holding a hammer.") + 0.4, trans="zoom")
def s29_hammer(t):
    return lamp_drawing(t, 1.0, 2.5, 2.8, (790, 560), (800, 540), 2.0)


# ============================================================ 30. the hold: the real Mom at the sink, and a tall shadow behind her
@shot(E("Holding a hammer.") + 0.4, epi.T_TITLE)
def s30_hold(t):
    """the real Mom at the real sink, smiling at the dark window - and on the wall behind her a tall thin shadow,
    hammer raised, that nobody is casting"""
    o = [BG(kitchen(t, night=True, newest=False))]
    rise = ease(np.clip(t / 2.4, 0, 1))
    sil = KX.silas_silhouette(pose={"arm_f": -150, "fore_f": -30, "head": -8}, op=0.74, fid="d5sil")
    o.append(f'<g transform="translate(60,1180) matrix(0.7,0,-0.06,{0.6 + 0.14 * rise:.3f},0,0)">{sil}</g>')
    o.append(stand("mom", {"arm_f": 6, "fore_f": -20, "arm_b": -10, "fore_b": -30, "head": 6}, "hiding", -170, 1720,
                   0.8, t=t, extra=K.shawl())[0])
    o.append(FX(P.darkness([(-150, 760, 240), (60, 1000, 460), (-170, 1400, 300)], op=(0.56, 0.36)) +
                P.glow(60, 1050, 300, "#EDB65C", 0.1)))
    return "".join(o), cam(t, 3.4, 1.0, 1.42, (-60, 1120), (-40, 1150), drift=0.4)


# ============================================================ end card
@shot(epi.T_TITLE, epi.DUR)
def end_card_door5(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), cam(t, 4.2, 1.0, 1.04,
                                                                                                    (540, 960), (540, 960))
