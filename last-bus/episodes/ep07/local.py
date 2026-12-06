"""Night 7 local art: strangers from 1979 (faces Kishan has never seen), the convex-mirror frame used when we look at
the aisle through Tukaram's mirror, the drum alone on a seat, a swaying passenger, and the 11:58 clock."""
import numpy as np
import cast as CA
import passengers as PS
import set_insert as INS
from cine import Prop
from shotlib import glide, R

# ---------------------------------------------------------------- strangers: more 1979 passengers
_STRANGERS = {
    "stranger_old": ("photographer", dict(fw=1.08, jaw=0.9, chin=6, age=1.0), "#5A4A3A", "long", 7101),
    "stranger_man": ("bhosle", dict(fw=0.94, jaw=1.0, chin=-2, age=0.2, stubble=0.2), "#3A4A5A", "short", 7202),
    "stranger_boy": ("dattu", dict(fw=0.9, jaw=0.82, chin=-4, age=0.0, stubble=0.0), "#6A3A3A", "short", 7303),
    "stranger_woman": ("sakhu", dict(fw=0.98, jaw=0.9, chin=0, age=0.6), "#5A3A5A", "short", 7404),
}
for _n, (_base, _face, _col, _sl, _seed) in _STRANGERS.items():
    _s = dict(CA.CAST[_base])
    _s["face"] = dict(_s["face"], **_face)
    _s["seed"] = _seed
    _s["name"] = _n
    CA.CAST[_n] = _s
    if _base == "sakhu":
        CA.TORSO[_n] = PS.saree(_col, PS.GOLD, _col)
    else:
        CA.TORSO[_n] = (lambda c: lambda r, L, s: PS.G.shirt(r, L, c, s, epaulettes=False))(_col)
    CA.SLEEVE[_n] = (_col, _sl)
    CA.ARM_LEN[_n] = CA.ARM_LEN[_base]
    CA.HEAD_SCALE[_n] = CA.HEAD_SCALE.get(_base, 1.12)

# every seat full (what the mirror shows): (name, side, row, place, ex)
FULL = [("sakhu", -1, 1, 0.25, "blank"), ("masterji", 1, 1, 0.3, "blank"),
        ("soldier", -1, 2, 0.3, "blank"), ("stranger_old", 1, 2, 0.3, "blank"),
        ("bride", -1, 3, 0.2, "blank"), ("groom", -1, 3, 0.8, "blank"), ("stranger_woman", 1, 3, 0.3, "blank"),
        ("stranger_man", -1, 4, 0.3, "blank"), ("stranger_boy", 1, 4, 0.3, "blank"),
        ("photographer", -1, 5, 0.4, "blank"), ("stranger_old", 1, 5, 0.4, "blank"),
        ("stranger_man", -1, 6, 0.4, "blank"), ("stranger_woman", 1, 6, 0.4, "blank")]


def sway(amp=4.0, period=1.6, n=8):
    """torso_rot keyframes: a slow side-to-side sway to the drum"""
    return glide([(R(k * period / 2), amp * (1 if k % 2 else -1)) for k in range(n)])


# ---------------------------------------------------------------- the mirror frame (screen space overlay)
def mirror_frame(r=500, cx=540, cy=900):
    hole = f"M{cx - r},{cy} a{r},{r} 0 1,0 {2 * r},0 a{r},{r} 0 1,0 {-2 * r},0 Z"

    def ov(t, lt):
        return (f'<path d="M0,0 H1080 V1920 H0 Z {hole}" fill="#0C0A08" fill-rule="evenodd"/>'
                f'<circle cx="{cx}" cy="{cy}" r="{r + 14}" fill="none" stroke="#8A8E8C" stroke-width="30"/>'
                f'<circle cx="{cx}" cy="{cy}" r="{r + 30}" fill="none" stroke="#2A2622" stroke-width="6"/>'
                f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#9AB4BC" fill-opacity="0.07"/>'
                f'<path d="M{cx - r * 0.72},{cy - r * 0.5} A{r},{r} 0 0,1 {cx - r * 0.12},{cy - r * 0.96}" fill="none" '
                f'stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="20"/>'
                f'<rect x="{cx - 18}" y="0" width="36" height="{cy - r - 20}" fill="#6A6E6C"/>')
    return ov


def compose(*fns):
    return lambda t, lt: "".join(f(t, lt) for f in fns)


# ---------------------------------------------------------------- the drum alone on the seat, still sounding
def drum_on_seat(x=560, y=1330, s=1.0):
    def d(t, lt):
        beat = (lt % 1.25) < 0.12          # the skin shivers on each beat
        j = 3 * s if beat else 0
        rx, ry = 300 * s, 150 * s
        o = [f'<ellipse cx="{x}" cy="{y + ry + 20 * s}" rx="{rx * 1.1:.0f}" ry="{40 * s:.0f}" fill="#000" fill-opacity="0.4"/>',
             f'<rect x="{x - rx:.0f}" y="{y - ry * 0.8:.0f}" width="{2 * rx:.0f}" height="{ry * 1.6:.0f}" fill="#8A2A20"/>',
             f'<rect x="{x - rx:.0f}" y="{y - ry * 0.8:.0f}" width="{2 * rx:.0f}" height="{ry * 0.35:.0f}" fill="#A8382A" fill-opacity="0.8"/>']
        for k in range(7):
            xx = x - rx + 2 * rx * (k + 0.5) / 7
            o.append(f'<path d="M{xx:.0f},{y - ry * 0.8:.0f} L{xx + 40 * s:.0f},{y + ry * 0.8:.0f}" stroke="#D9A441" '
                     f'stroke-width="{5 * s:.1f}"/>')
        for sd in (-1, 1):
            o.append(f'<ellipse cx="{x + sd * rx + sd * j:.0f}" cy="{y}" rx="{60 * s:.0f}" ry="{ry * 0.85:.0f}" fill="#D8C8A0" '
                     f'stroke="#1E1510" stroke-width="{5 * s:.1f}"/>')
        o.append(f'<rect x="{x - rx:.0f}" y="{y - ry * 0.8:.0f}" width="{2 * rx:.0f}" height="{ry * 1.6:.0f}" fill="none" '
                 f'stroke="#1E1510" stroke-width="{6 * s:.1f}"/>')
        o.append(f'<path d="M{x - rx * 0.8:.0f},{y - ry * 0.8:.0f} Q{x:.0f},{y - ry * 2.4:.0f} {x + rx * 0.8:.0f},'
                 f'{y - ry * 0.8:.0f}" fill="none" stroke="#5A3A22" stroke-width="{14 * s:.0f}"/>')
        # the two sticks lying across the cushion, wet
        o.append(f'<path d="M{x - 260 * s:.0f},{y + 220 * s:.0f} L{x + 60 * s:.0f},{y + 170 * s:.0f}" stroke="#6A4A2A" '
                 f'stroke-width="{16 * s:.0f}" stroke-linecap="round"/>')
        o.append(f'<path d="M{x + 80 * s:.0f},{y + 230 * s:.0f} L{x + 330 * s:.0f},{y + 150 * s:.0f}" stroke="#6A4A2A" '
                 f'stroke-width="{12 * s:.0f}" stroke-linecap="round"/>')
        for k in range(6):
            dx = (k - 2.5) * 90 * s
            o.append(f'<ellipse cx="{x + dx:.0f}" cy="{y + 300 * s:.0f}" rx="{26 * s:.0f}" ry="{9 * s:.0f}" fill="#9AB0B4" fill-opacity="0.45"/>')
        return "".join(o)
    return Prop(d)


def clock_at(hm):
    return Prop(lambda t, lt: INS.clock_hands(hm))


def beat_cam(base, beats, kick=0.05):
    """a camera that jolts in a little on each drum beat (times are absolute seconds)"""
    z, x, y = base

    def cam_t(u):
        return (z, x, y)
    return cam_t
