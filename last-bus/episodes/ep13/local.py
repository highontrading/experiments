"""Night 13 local: bareheaded Tukaram (shared with ep12), Kishan's torch beam, and bus 4417 seen from behind going
through the gap into the fog."""
import os, importlib.util
import numpy as np
from kit import fill, outline, ink
from ink import f1
from set_cab import text
from palette import INK, BONE, BUSRED, STEEL

_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ep12", "local.py")
_s = importlib.util.spec_from_file_location("ep12_local_shared", _p)
EP12 = importlib.util.module_from_spec(_s); _s.loader.exec_module(EP12)     # registers "tukaram_bare"


def torch_beam(x0, y0, x1, y1, width=160, op=0.55):
    """Prop(slot='glow'): a torch beam from (x0, y0) (Kishan's hand) to a pool of light at (x1, y1)"""
    def fn(t, lt):
        a = op * (0.92 + 0.08 * np.sin(t * 7.3))
        dx, dy = x1 - x0, y1 - y0
        n = np.hypot(dx, dy) + 1e-6
        px, py = -dy / n, dx / n
        w = width * (0.9 + 0.05 * np.sin(t * 3))
        pts = [(x0 + px * 8, y0 + py * 8), (x1 + px * w, y1 + py * w), (x1 - px * w, y1 - py * w), (x0 - px * 8, y0 - py * 8)]
        d = "M" + " L".join(f"{f1(x)},{f1(y)}" for x, y in pts) + "Z"
        return (f'<path d="{d}" fill="#FFF0C8" fill-opacity="{a * 0.35:.2f}"/>'
                f'<ellipse cx="{f1(x1)}" cy="{f1(y1)}" rx="{f1(w * 1.1)}" ry="{f1(w * 0.8)}" fill="#FFF0C8" '
                f'fill-opacity="{a * 0.3:.2f}"/>'
                f'<circle cx="{f1(x0)}" cy="{f1(y0)}" r="10" fill="#FFF8E0" fill-opacity="{a:.2f}"/>')
    return fn


def bus_rear(x, y, s, seed=0):
    """bus 4417 from behind: red body, a lit rear window full of heads, the back door step, tail lights"""
    W, H = 300 * s, 420 * s
    o, g = [], []
    o.append(f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(W * 0.6)}" ry="{f1(16 * s)}" fill="#000" fill-opacity="0.5"/>')
    body = [(x - W / 2, y - 26 * s), (x - W / 2 - 4 * s, y - H + 30 * s), (x - W / 2 + 18 * s, y - H), (x + W / 2 - 18 * s, y - H),
            (x + W / 2 + 4 * s, y - H + 30 * s), (x + W / 2, y - 26 * s)]
    o.append(fill(body, BUSRED, smooth=False))
    o.append(fill([(x - W / 2 - 2 * s, y - H * 0.34), (x + W / 2 + 2 * s, y - H * 0.34), (x + W / 2 + 2 * s, y - H * 0.26),
                   (x - W / 2 - 2 * s, y - H * 0.26)], BONE, smooth=False))
    win = [(x - W / 2 + 22 * s, y - H + 50 * s), (x + W / 2 - 22 * s, y - H + 50 * s), (x + W / 2 - 22 * s, y - H * 0.46),
           (x - W / 2 + 22 * s, y - H * 0.46)]
    o.append(fill(win, "#2A2018", smooth=False))
    g.append(fill(win, "#D8A85A", smooth=False, op=0.55))
    # the heads of the passengers in the lit back window (dark silhouettes against the glow)
    for k in range(5):
        hx = x - W / 2 + 52 * s + k * (W - 104 * s) / 4
        hy = y - H * 0.52 - (k % 2) * 6 * s
        g.append(f'<ellipse cx="{f1(hx)}" cy="{f1(hy)}" rx="{f1(17 * s)}" ry="{f1(20 * s)}" fill="#1A120C"/>')
        g.append(fill([(hx - 30 * s, y - H * 0.46), (hx - 22 * s, hy + 16 * s), (hx + 22 * s, hy + 16 * s),
                       (hx + 30 * s, y - H * 0.46)], "#1A120C", smooth=False))
    o.append(ink([(x, y - H + 50 * s), (x, y - H * 0.46)], w=5 * s, seed=8101, color=INK))
    o.append(fill([(x - 50 * s, y - 64 * s), (x + 50 * s, y - 64 * s), (x + 50 * s, y - 40 * s), (x - 50 * s, y - 40 * s)], BONE,
                  smooth=False))
    o.append(text(x, y - 45 * s, "MH 4417", 18 * s, INK, "DejaVu Sans"))
    o.append(fill([(x - W / 2 - 6 * s, y - 34 * s), (x + W / 2 + 6 * s, y - 34 * s), (x + W / 2 + 6 * s, y - 18 * s),
                   (x - W / 2 - 6 * s, y - 18 * s)], STEEL, smooth=False))
    for sx in (-1, 1):
        tx = x + sx * (W / 2 - 26 * s)
        o.append(fill([(tx - 16 * s, y - 120 * s), (tx + 16 * s, y - 120 * s), (tx + 16 * s, y - 80 * s), (tx - 16 * s, y - 80 * s)],
                      "#3A0A08", smooth=False))
        g.append(fill([(tx - 13 * s, y - 117 * s), (tx + 13 * s, y - 117 * s), (tx + 13 * s, y - 83 * s), (tx - 13 * s, y - 83 * s)],
                      "#FF3A20", smooth=False))
    o.append(outline(body, w=max(1.5, 4 * s), seed=8102 + seed, smooth=False))
    return "".join(o), "".join(g)


class BusThroughGap:
    """the bus from behind, driving away from us and through the gap: shrinks toward (x1, y1) and fades into fog"""
    slot = "c2"
    pos = (540, 1300)

    def __init__(self, x0=560, y0=1900, s0=1.5, x1=700, y1=1140, s1=0.22, dur=2.4):
        self.a, self.b, self.dur = (x0, y0, s0), (x1, y1, s1), dur

    def at_time(self, t, start, spec):
        u = min(max((t - start) / self.dur, 0), 1)
        e = u * u * (3 - 2 * u)
        x, y, s = [self.a[i] + (self.b[i] - self.a[i]) * e for i in range(3)]
        body, glow = bus_rear(x, y, s)
        fade = 1.0 - max(0.0, (u - 0.7) / 0.3)
        return {"c2": f'<g opacity="{fade:.2f}">{body}</g>', "glow": f'<g opacity="{fade:.2f}">{glow}</g>'}
