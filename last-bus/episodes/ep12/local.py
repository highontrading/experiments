"""Night 12 local: Tukaram bareheaded (after he gives Kishan his cap), and Pinu's faint shape in the fog."""
import numpy as np
import cast as CA
import passengers  # noqa: F401  (registers the 1979 cast first)
from kit import fill, outline
from ink import f1
from cast import _shade_mass, _strands
from palette import GREY_HAIR
from palette import dark


def bare_front(spec, rig, L):
    """Tukaram's head without the cap: thin grey hair combed back over a high forehead"""
    hc = GREY_HAIR
    out = [fill(rig.P([(-170, -120), (-156, -150), (-120, -146), (-150, -110)]), hc, seed=spec["seed"] + 340)]
    out.append(fill(rig.P([(132, -100), (152, -96), (150, -30), (140, 0), (134, -40)]), hc, seed=spec["seed"] + 341))
    top = [(-150, -150), (-120, -196), (-40, -222), (60, -224), (140, -200), (176, -150), (150, -110), (60, -170), (-40, -176),
           (-120, -150)]
    out.append(_shade_mass(rig.P(top), hc, L, rig, off=-rig.w(3), seed=spec["seed"] + 343))
    out.append(_strands(rig, [[(-120 + k * 34, -170 - k % 2 * 8), (-60 + k * 34, -205), (40 + k * 30, -200)] for k in range(7)],
                        dark(hc), 1.3, spec["seed"] + 344, op=0.55))
    out.append(outline(rig.P(top), w=rig.w(3.2), seed=spec["seed"] + 345, breaks=2))
    return "".join(out)


CA.CAST["tukaram_bare"] = dict(CA.CAST["tukaram"], hair_front=bare_front)
for tbl in (CA.TORSO, CA.SLEEVE, CA.ARM_LEN, CA.HEAD_SCALE):
    if "tukaram" in tbl:
        tbl["tukaram_bare"] = tbl["tukaram"]


def child_in_fog(op=0.35, x=640, y=1130, s=1.0):
    """Prop: the faint shape of a small girl with two plaits, standing in the fog beyond the gap"""
    def fn(t, lt):
        a = min(op * 1.5, 0.85) * min(lt / 0.5, 1.0) * (0.85 + 0.15 * np.sin(t * 2.1))
        P = lambda pts: [(x + px * s, y + py * s) for px, py in pts]
        o = [f'<g opacity="{a:.2f}">',
             f'<circle cx="{f1(x)}" cy="{f1(y - 150 * s)}" r="{f1(22 * s)}" fill="#1A2228"/>',
             fill(P([(-16, -168), (-30, -130), (-24, -126), (-12, -150)]), "#1A2228", smooth=False),
             fill(P([(16, -168), (30, -130), (24, -126), (12, -150)]), "#1A2228", smooth=False),
             fill(P([(-24, -128), (24, -128), (40, -40), (-40, -40)]), "#1A2228", smooth=False),
             fill(P([(-16, -40), (-6, -40), (-6, 0), (-16, 0)]), "#1A2228", smooth=False),
             fill(P([(6, -40), (16, -40), (16, 0), (6, 0)]), "#1A2228", smooth=False),
             '</g>']
        return "".join(o)
    return fn
