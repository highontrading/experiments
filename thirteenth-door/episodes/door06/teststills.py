"""look-dev stills for door 6's local sets (not used by the render)."""
from shotkit import *
import local as L


def t_crayon():
    o = [BG(D.rect(-900, -400, 1980, 2400, "#3B2A1E") + D.floor(1200, 2100, 540, seed=4))]
    o.append(g(L.crayon_drawing(), 540, 900, -3, 1.2))
    return "".join(o), (1.0, 540, 960)


def t_dad_lantern():
    t = 1.0
    o = [BG(S2.hall(t, night=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    o.append(L.light_line(540, 1450, 340, 1.0))
    x, feet, s = 760, 1780, 0.8
    hip = feet - (190 + 32) * s
    lx, ly = 920, 1250
    pose = hold("dad", x, hip, s, {"f": (lx, ly), "b": (620, 1290)}, flip=True)
    o.append(person("dad", pose, "stern", x, hip, s, flip=True, t=t))
    o.append(g(L.lantern(t), lx, ly, 0, 0.8))
    o.append(g(L.hammer(), 620, 1300, -20, 0.8))
    o.append(FX(P.darkness([candle_light(t, lx, ly + 180, 520), (540, 1470, 200)], op=(0.5, 0.32)) + P.glow(lx, ly + 180, 300, "#EDB65C", 0.14)))
    return "".join(o), (1.0, 600, 1200)


def t_vanish():
    t = 1.0
    o = [BG(S2.hall(t, night=False) + L.wall_patch(300, 590, 780, 1450, 0.6))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0).replace("<g", '<g opacity="0.4"', 1))
    return "".join(o), (0.9, 540, 1100)


def t_doors():
    t = 1.0
    o = [BG(L.doors_hall(t))]
    for x, who, e in ((300, "mom", "stern"), (700, "dad", "stern")):
        o.append(stand(who, {}, e, x, 1800, 0.7, t=t, extra=K.shawl() if who == "mom" else "")[0])
    return "".join(o), (0.75, 700, 1150)


def t_car():
    t = 1.0
    o = [BG(S2.dusk(t))]
    o.append(L.dust_cloud(t, 200, 1640, 3))
    o.append(g(L.sheriff_car(), 400, 1660, 0, 0.9))
    o.append(S2.foreground_fence(-300, 1400, 2080, 9700))
    return "".join(o), (1.05, 560, 1300)


def t_report():
    o = [BG(D.rect(-900, -400, 1980, 2400, "#4A3526") + D.floor(1300, 2100, 540, seed=40))]
    o.append(g(L.report_paper(), 540, 960, -2, 1.2))
    o.append(g(L.typed(L.REPORT_LINES, 200, 30), 540, 960, -2, 1.2))
    o.append(g(L.stamp_missing(1.0), 640, 960 + 300, -2, 1.2))
    return "".join(o), (1.0, 540, 960)


def t_typewriter():
    t = 1
    o = [BG(D.rect(-900, -400, 1980, 2400, "#4A3526"))]
    o.append(g(L.type_sheet(L.REPORT_LINES[:2], 30, size=28), 540, 1100, 0, 1.0))
    o.append(g(L.typewriter_carriage(), 540, 1110))
    o.append(g(L.typewriter_body(), 540, 1500, 0, 1.2))
    return "".join(o), (1.0, 540, 1100)


def t_section():
    t = 1.0
    o = [BG(L.wall_section(t))]
    o.append(g(L.wall_slice(), 620, 0))
    o.append(stand("june", {"head": -12, "arm_b": -150, "fore_b": -30}, "shock", 760, 1900, 1.0, t=t)[0])
    return "".join(o), (1.0, 540, 1000)
