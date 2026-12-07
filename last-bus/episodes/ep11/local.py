"""Night 11 local drawings: the torn ticket, Bhosle's jeep head-on, Tukaram's tea tumbler, Pinu's shape in the fog."""
import numpy as np
from ink import f1
from kit import fill, outline, ink
import set_insert as INS
from set_cab import text
from palette import INK, BONE, STEEL

TICKET = dict(name="POOJA MORE", age="age 10", single=True, punched=1)


def torn_ticket(t, lt):
    """the ticket in four pieces, drifting apart and down onto the wet road"""
    body = INS.ticket(TICKET, x=540, y=820, s=1.4, rot=-6)
    o = ['<defs>']
    cuts = [[(0, 0), (560, 0), (520, 700), (0, 760)], [(560, 0), (1080, 0), (1080, 680), (520, 700)],
            [(0, 760), (520, 700), (500, 1920), (0, 1920)], [(520, 700), (1080, 680), (1080, 1920), (500, 1920)]]
    for k, c in enumerate(cuts):
        d = "M" + " L".join(f"{x},{y}" for x, y in c) + "Z"
        o.append(f'<clipPath id="tt{k}"><path d="{d}"/></clipPath>')
    o.append('</defs>')
    u = min(lt / 2.6, 1.0)
    e = u * u * (3 - 2 * u)
    moves = [(-170, -60, -22), (190, -90, 18), (-150, 260, 14), (170, 230, -26)]
    for k, (dx, dy, dr) in enumerate(moves):
        x, y, r = dx * e, dy * e + 260 * e * e, dr * e
        o.append(f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(r)} 540 820)"><g clip-path="url(#tt{k})">{body}</g></g>')
    return "".join(o)


def ticket_whole(t, lt):
    return INS.ticket(TICKET, x=540, y=900, s=1.6, rot=-6)


class Jeep:
    """Bhosle's jeep head-on, coming down the road at us: canvas top, round headlights, a horn-blaring glare"""
    slot = "c2"
    pos = (540, 1000)

    def __init__(self, s0=0.5, s1=1.4, dur=2.0, x=520, y0=1080, y1=1500):
        self.s0, self.s1, self.dur, self.x, self.y0, self.y1 = s0, s1, dur, x, y0, y1

    def at_time(self, t, start, spec):
        u = min(max((t - start) / self.dur, 0), 1)
        e = u * u * (3 - 2 * u)
        s = self.s0 + (self.s1 - self.s0) * e
        y = self.y0 + (self.y1 - self.y0) * e
        x = self.x + 6 * np.sin(t * 17) * s          # bouncing down the broken road
        return {"c2": jeep_body(x, y, s), "glow": jeep_glow(x, y, s, t)}


def jeep_body(x, y, s):
    W, H = 260 * s, 300 * s
    o = [f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(W * 0.66)}" ry="{f1(16 * s)}" fill="#000" fill-opacity="0.6"/>']
    top = [(x - W / 2 + 10 * s, y - H * 0.55), (x - W / 2 + 26 * s, y - H), (x + W / 2 - 26 * s, y - H),
           (x + W / 2 - 10 * s, y - H * 0.55)]
    o.append(fill(top, "#4A4C3A", smooth=False))                                    # canvas hood
    ws = [(x - W / 2 + 30 * s, y - H * 0.92), (x + W / 2 - 30 * s, y - H * 0.92), (x + W / 2 - 24 * s, y - H * 0.6),
          (x - W / 2 + 24 * s, y - H * 0.6)]
    o.append(fill(ws, "#1C2A2E", smooth=False))
    # Bhosle's dark shape behind the glass, one arm out of the side
    o.append(f'<ellipse cx="{f1(x - 50 * s)}" cy="{f1(y - H * 0.74)}" rx="{f1(22 * s)}" ry="{f1(26 * s)}" fill="#0E0C0A"/>')
    o.append(fill([(x - 90 * s, y - H * 0.6), (x - 80 * s, y - H * 0.68), (x - 20 * s, y - H * 0.68), (x - 10 * s, y - H * 0.6)],
                  "#0E0C0A", smooth=False))
    o.append(ink([(x, y - H * 0.92), (x, y - H * 0.6)], w=4 * s, seed=7101, color=INK))
    bod = [(x - W / 2, y - 30 * s), (x - W / 2, y - H * 0.56), (x + W / 2, y - H * 0.56), (x + W / 2, y - 30 * s)]
    o.append(fill(bod, "#3E4A34", smooth=False))                                    # olive body
    for k in range(7):                                                              # vertical grille slots
        gx = x - 54 * s + k * 18 * s
        o.append(fill([(gx - 5 * s, y - H * 0.5), (gx + 5 * s, y - H * 0.5), (gx + 5 * s, y - 80 * s), (gx - 5 * s, y - 80 * s)],
                      "#141612", smooth=False))
    o.append(fill([(x - W / 2 - 10 * s, y - 70 * s), (x + W / 2 + 10 * s, y - 70 * s), (x + W / 2 + 10 * s, y - 46 * s),
                   (x - W / 2 - 10 * s, y - 46 * s)], STEEL, smooth=False))
    for sx in (-1, 1):
        hx = x + sx * (W / 2 - 34 * s)
        o.append(f'<circle cx="{f1(hx)}" cy="{f1(y - H * 0.4)}" r="{f1(24 * s)}" fill="#2A2420"/>')
        o.append(fill([(x + sx * W / 2, y - 30 * s), (x + sx * W / 2, y + 4), (x + sx * (W / 2 - 46 * s), y + 4),
                       (x + sx * (W / 2 - 46 * s), y - 30 * s)], "#121010", smooth=False))
    o.append(outline(bod, w=max(1.5, 4 * s), seed=7102, smooth=False))
    o.append(outline(top, w=max(1.5, 3 * s), seed=7103, smooth=False))
    return "".join(o)


def jeep_glow(x, y, s, t):
    H, W = 300 * s, 260 * s
    g = []
    for sx in (-1, 1):
        hx = x + sx * (W / 2 - 34 * s)
        g.append(f'<circle cx="{f1(hx)}" cy="{f1(y - H * 0.4)}" r="{f1(20 * s)}" fill="#FFF6DA"/>')
    return "".join(g)


def tumbler(t, anchors):
    """extra=: Tukaram's steel tea tumbler in the near hand"""
    a = anchors.get("arm_n")
    if a is None:
        return ""
    x, y = a["wrist"]
    s = max(np.linalg.norm(np.subtract(anchors["eyes"], anchors["face"])) / 90.0, 0.2)
    pts = [(x - 26 * s, y - 70 * s), (x + 26 * s, y - 70 * s), (x + 20 * s, y + 10 * s), (x - 20 * s, y + 10 * s)]
    o = [fill(pts, "#A8ACA8", smooth=False),
         fill([(x - 26 * s, y - 70 * s), (x - 10 * s, y - 70 * s), (x - 8 * s, y + 10 * s), (x - 20 * s, y + 10 * s)], "#E8ECE8",
              smooth=False, op=0.6),
         f'<ellipse cx="{f1(x)}" cy="{f1(y - 70 * s)}" rx="{f1(26 * s)}" ry="{f1(7 * s)}" fill="#6A4A2A"/>',
         outline(pts, w=2.5 * s, seed=7110, smooth=False)]
    # steam
    for k in range(2):
        xx = x - 8 * s + k * 16 * s
        o.append(f'<path d="M{f1(xx)},{f1(y - 80 * s)} q{f1(10 * s)},{f1(-20 * s)} 0,{f1(-40 * s)} q{f1(-10 * s)},{f1(-20 * s)} '
                 f'0,{f1(-40 * s)}" fill="none" stroke="#E8E2D0" stroke-opacity="0.35" stroke-width="{f1(4 * s)}"/>')
    return "".join(o)


def child_in_fog(op=0.35, x=640, y=1120, s=1.0):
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
