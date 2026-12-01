"""look-dev stills for door 7's local sets (not used by the render)."""
from shotkit import *
import local as L


def t_attic():
    t = 1.0
    o = [BG(L.attic(t))]
    o.append(g(L.phonograph(t, 30, 0.2), 560, 1700, 0, 0.8))
    o.append(g(L.cylinder_box(), 220, 1760, 0, 0.7))
    o.append(stand("june", {"arm_f": -40, "fore_f": -60}, "curious", 850, 1800, 0.7, t=t)[0])
    o.append(g(P.candle(t, 1), 900, 1820, 0, 0.6))
    o.append(FX(P.darkness([(540, 760, 320), candle_light(t, 900, 1700, 520)], op=(0.5, 0.32))))
    return "".join(o), (0.9, 540, 1200)


def t_device():
    return L.device(3.0, lambda q: 0.8, 0.3, label="") , (1.0, 540, 960)


def t_corridor():
    t = 1.0
    o = [BG(L.corridor(t))]
    o.append(stand("dad", walk(1.0, 14), "worried", 700, 1700, 0.6, flip=True, t=t)[0])
    return "".join(o), (1.0, 540, 1000)


def t_rules():
    o = [BG(S2.hall(1.0, night=True))]
    o.append(g(L.rules_scrap(), 540, 900, 3, 1.2))
    return "".join(o), (1.0, 540, 960)


def t_photo():
    o = [BG(D.rect(-900, -400, 1980, 2400, "#3B2A1E") + D.floor(1200, 2100, 540, seed=4))]
    o.append(g(L.old_photo(), 540, 900, -4, 1.1))
    return "".join(o), (1.0, 540, 960)
