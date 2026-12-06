"""Local pictures for The Last Bus, episodes 2-4 (render thread A). Shared engine files are not touched.

milestone_stone(n)    a roadside stone 'GHATMALI n' (for the countdown Ten / Eleven / Twelve), big, for the road insert
door_overlay()        screen-space folding door of the bus, opened onto the night (the stop "by itself")
cane_tiffin           extra= for masterji: a bamboo cane in the near hand, a tin lunch box in the far hand
trunk_letter          extra= for the soldier: a tin trunk on the shoulder and a letter in the far hand
letter_only           extra= : just the letter in the far hand
mirror_face(name)     Prop for the mirror insert: a face reflected in the round mirror, clipped to the glass
mop_bucket            Prop: a mop on a wet floor (the depot)
radio()               Prop: a small transistor radio on the dash
"""
import numpy as np
from ink import ink, f1
from kit import fill, outline, rng
from palette import INK, ACCENT

STONE = "#D8D2C0"


def _t(x, y, s, size, col=INK, font="DejaVu Sans", weight="bold"):
    return (f'<text x="{f1(x)}" y="{f1(y)}" font-family="{font}" font-weight="{weight}" font-size="{f1(size)}" '
            f'fill="{col}" text-anchor="middle">{s}</text>')


def milestone_stone(n, x=540, y=1500, s=4.2):
    """a white milestone with a red dome top reading GHATMALI / n, wet, in the headlights"""
    w, h = 56 * s, 190 * s
    dome = [(x + w * np.cos(a), y - h + w - w * np.sin(a) * 0.9) for a in np.linspace(0, np.pi, 16)]
    body = [(x + w, y)] + dome + [(x - w, y)]
    red = [(x + w, y - h * 0.62)] + dome + [(x - w, y - h * 0.62)]
    o = [f'<ellipse cx="{f1(x + 10 * s)}" cy="{f1(y)}" rx="{f1(w * 1.7)}" ry="{f1(14 * s)}" fill="#000" fill-opacity="0.5"/>']
    o.append(fill(body, STONE, seed=7300 + n, wob=0.8))
    o.append(fill(red, ACCENT, seed=7320 + n, wob=0.8))
    o.append(fill([(x + w * 0.45, y), (x + w * 0.45, y - h * 0.7), (x + w, y - h * 0.66), (x + w, y)], "#A8A290",
                  smooth=False, op=0.6))
    o.append(_t(x - 2 * s, y - h * 0.47, "GHATMALI", 15 * s))
    o.append(_t(x - 2 * s, y - h * 0.13, str(n), 56 * s))
    o.append(outline(body, w=3.0 * s, seed=7340 + n))
    r = rng(7360 + n)
    for k in range(40):
        px, py = x + r.uniform(-w, w) * 0.9, y - r.uniform(0.05, 0.6) * h
        o.append(f'<circle cx="{f1(px)}" cy="{f1(py)}" r="{f1(r.uniform(1, 3) * s / 2)}" fill="#7A7464" fill-opacity="0.6"/>')
    o.append(ink([(x - w * 0.75, y - h * 0.58), (x - w * 0.78, y - h * 0.2)], w=3 * s, seed=7380, color="#FFFFFF",
                 opacity=0.5, taper=(0.3, 0.3)))
    return "".join(o)


def stone_prop(n, **kw):
    return lambda t, lt: milestone_stone(n, **kw)


def door_overlay(open_u=1.0, start=0.0, dur=0.8):
    """screen-space: the two leaves of the bus's folding door framing the shot, folding open over `dur` s"""
    def ov(t, lt):
        u = min(max((lt - start) / dur, 0.0), 1.0) * open_u
        u = u * u * (3 - 2 * u)
        wl = 540 - 380 * u
        o = []
        for side in (-1, 1):
            x0 = 0 if side < 0 else 1080
            x1 = wl if side < 0 else 1080 - wl
            o.append(f'<path d="M{x0},0 L{f1(x1)},0 L{f1(x1)},1920 L{x0},1920Z" fill="#5A1814"/>')
            # glass panel in each leaf (dark, with a rain sheen)
            gx0 = x0 + (x1 - x0) * 0.18
            gx1 = x0 + (x1 - x0) * 0.82
            o.append(f'<path d="M{f1(gx0)},260 L{f1(gx1)},260 L{f1(gx1)},1100 L{f1(gx0)},1100Z" fill="#0E1418" '
                     f'fill-opacity="0.92"/>')
            o.append(f'<path d="M{f1(x1)},0 L{f1(x1)},1920" stroke="#1E1510" stroke-width="14"/>')
            o.append(f'<path d="M{f1((x0 + x1) / 2)},0 L{f1((x0 + x1) / 2)},1920" stroke="#2A0E0A" stroke-width="6"/>')
        # the step at the bottom
        o.append('<path d="M0,1780 L1080,1780 L1080,1920 L0,1920Z" fill="#2A2420"/>'
                 '<path d="M0,1780 L1080,1780" stroke="#8A8270" stroke-width="8"/>')
        return "".join(o)
    return ov


def _scale(anchors):
    return max(np.linalg.norm(np.subtract(anchors["eyes"], anchors["face"])) / 90.0, 0.2)


def cane_tiffin(t, anchors):
    o = []
    s = _scale(anchors)
    a = anchors.get("arm_n")
    if a is not None:
        x, y = a["wrist"]
        o.append(ink([(x - 10 * s, y - 120 * s), (x + 4 * s, y + 200 * s), (x + 30 * s, y + 900 * s)], w=16 * s, seed=7400,
                     color="#8A6A3A", taper=(0.02, 0.02)))
        o.append(ink([(x - 10 * s, y - 120 * s), (x - 70 * s, y - 160 * s)], w=16 * s, seed=7401, color="#8A6A3A",
                     taper=(0.02, 0.3)))
    b = anchors.get("arm_f")
    if b is not None:
        x, y = b["wrist"]
        w, h = 120 * s, 150 * s
        y0 = y + 20 * s
        pts = [(x - w, y0), (x + w, y0), (x + w, y0 + h), (x - w, y0 + h)]
        o.append(fill(pts, "#9AA0A0", smooth=False))
        o.append(fill([(x - w, y0 + h * 0.48), (x + w, y0 + h * 0.48), (x + w, y0 + h * 0.56), (x - w, y0 + h * 0.56)],
                      "#5A6060", smooth=False))
        o.append(fill([(x + w * 0.4, y0), (x + w, y0), (x + w, y0 + h), (x + w * 0.4, y0 + h)], "#6A7070", smooth=False,
                      op=0.6))
        o.append(ink([(x - w * 0.6, y0), (x - w * 0.5, y - 50 * s), (x + w * 0.5, y - 50 * s), (x + w * 0.6, y0)],
                     w=7 * s, seed=7410, color="#4A5050"))
        o.append(outline(pts, w=4 * s, seed=7411, smooth=False))
    return "".join(o)


def _letter(x, y, s, rot=-12):
    w, h = 150 * s, 96 * s
    pts = [(x - w, y - h), (x + w, y - h), (x + w, y + h), (x - w, y + h)]
    o = [f'<g transform="rotate({rot} {f1(x)} {f1(y)})">', fill(pts, "#E2D6BC", smooth=False),
         ink([(x - w, y - h), (x, y), (x + w, y - h)], w=3 * s, seed=7420, color="#8A7A5A"),
         fill([(x + w * 0.55, y - h * 0.8), (x + w * 0.9, y - h * 0.8), (x + w * 0.9, y - h * 0.25), (x + w * 0.55, y - h * 0.25)],
              "#B04A3A", smooth=False),
         outline(pts, w=3 * s, seed=7421, smooth=False), '</g>']
    return "".join(o)


def letter_only(t, anchors):
    b = anchors.get("arm_f")
    if b is None:
        return ""
    s = _scale(anchors)
    x, y = b["wrist"]
    return _letter(x - 40 * s, y + 40 * s, s)


def trunk_letter(t, anchors):
    s = _scale(anchors)
    o = []
    fx, fy = anchors["face"]
    # tin trunk on the shoulder behind the head (near side of the frame); drawn over the shoulder line
    x0, y0 = fx - 560 * s, fy - 20 * s
    w, h = 420 * s, 190 * s
    pts = [(x0, y0), (x0 + w, y0 - 30 * s), (x0 + w, y0 + h - 30 * s), (x0, y0 + h)]
    o.append(fill(pts, "#4E5A4A", smooth=False))
    o.append(fill([(x0, y0 + h * 0.15), (x0 + w, y0 - 30 * s + h * 0.15), (x0 + w, y0 - 30 * s + h * 0.25), (x0, y0 + h * 0.25)],
                  "#3A4436", smooth=False))
    o.append(fill([(x0 + w * 0.45, y0 + h * 0.35), (x0 + w * 0.55, y0 + h * 0.33), (x0 + w * 0.55, y0 + h * 0.5),
                   (x0 + w * 0.45, y0 + h * 0.52)], "#B8A880", smooth=False))
    o.append(_t(x0 + w * 0.5, y0 + h * 0.85, "NK. R. KALE", 30 * s, "#E8DCC0"))
    o.append(outline(pts, w=4 * s, seed=7430, smooth=False))
    for k in range(4):     # drips off the trunk
        dx = x0 + w * (0.15 + 0.23 * k)
        dy = y0 + h - 30 * s * (0.15 + 0.23 * k) + 6 * s
        ln = (30 + 20 * ((t * 3 + k) % 1)) * s
        o.append(ink([(dx, dy), (dx, dy + ln)], w=4 * s, seed=7440 + k, color="#A8C0C8", opacity=0.7, taper=(0.2, 0.6)))
    o.append(letter_only(t, anchors))
    return "".join(o)


def mirror_face(name="tukaram", ex="stern", cx=540, cy=860, rr=430, s=2.3, dx=0, dy=60, facing=1, head_rot=-6):
    """Prop for set=insert obj=mirror view=empty: a face in the round mirror (clipped to the glass)"""
    def fn(t, lt):
        from cast import figure
        import face as FC
        e = FC.expr(ex)
        if (t + 0.4) % 3.1 < 0.12:
            e["open"] = 0.05
        fig = figure(name, e, cx + dx, cy + dy + 260 * s * 0.0, s, facing, (-0.4, -0.7), pose=None, head_rot=head_rot)
        return (f'<defs><clipPath id="mcl"><circle cx="{cx}" cy="{cy}" r="{rr}"/></clipPath></defs>'
                f'<g clip-path="url(#mcl)"><circle cx="{cx}" cy="{cy}" r="{rr}" fill="#2A2018"/>{fig["char"]}'
                f'<circle cx="{cx}" cy="{cy}" r="{rr}" fill="#10141A" fill-opacity="0.18"/></g>'
                f'<path d="M{cx - rr * 0.7},{cy - rr * 0.5} A{rr},{rr} 0 0,1 {cx - rr * 0.1},{cy - rr * 0.95}" fill="none" '
                f'stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="18"/>')
    return fn


def mop_bucket(t, lt):
    o = []
    # wet floor sheen and a muddy puddle
    o.append(fill([(120, 1500), (960, 1460), (1010, 1700), (80, 1760)], "#4A5A52", wob=6, seed=7500, op=0.55))
    o.append(fill([(300, 1560), (760, 1530), (800, 1640), (280, 1660)], "#6A6A4A", wob=8, seed=7501, op=0.5))
    # bucket
    pts = [(700, 1330), (900, 1330), (880, 1560), (720, 1560)]
    o.append(fill(pts, "#8A9090", smooth=False))
    o.append(fill([(700, 1330), (900, 1330), (900, 1350), (700, 1350)], "#5A6060", smooth=False))
    o.append(fill([(712, 1342), (888, 1342), (884, 1372), (716, 1372)], "#4A4A30", smooth=False, op=0.9))
    o.append(outline(pts, w=4, seed=7502, smooth=False))
    # mop: stick and rag head swinging
    sw = 40 * np.sin(lt * 3.0)
    o.append(ink([(560 + sw * 0.2, 300), (440 + sw, 1560)], w=18, seed=7503, color="#8A6A3A", taper=(0.02, 0.02)))
    r = rng(7504)
    for k in range(18):
        a = r.uniform(-0.9, 0.9)
        o.append(ink([(440 + sw, 1560), (440 + sw + np.sin(a) * 140, 1600 + r.uniform(0, 40))], w=12, seed=7505 + k,
                     color="#B8B0A0", taper=(0.1, 0.4)))
    return "".join(o)


def radio(x=560, y=1360, s=1.0):
    def fn(t, lt):
        w, h = 200 * s, 120 * s
        pts = [(x - w / 2, y - h / 2), (x + w / 2, y - h / 2), (x + w / 2, y + h / 2), (x - w / 2, y + h / 2)]
        o = [fill(pts, "#6A3A2A", smooth=False),
             fill([(x - w * 0.45, y - h * 0.35), (x - w * 0.02, y - h * 0.35), (x - w * 0.02, y + h * 0.38),
                   (x - w * 0.45, y + h * 0.38)], "#C8B898", smooth=False, op=0.9)]
        for k in range(6):
            yy = y - h * 0.28 + k * h * 0.12
            o.append(ink([(x - w * 0.42, yy), (x - w * 0.05, yy)], w=3 * s, seed=7600 + k, color="#5A4A3A"))
        o.append(f'<circle cx="{f1(x + w * 0.25)}" cy="{f1(y)}" r="{f1(30 * s)}" fill="#2A1A12"/>')
        o.append(f'<circle cx="{f1(x + w * 0.25)}" cy="{f1(y)}" r="{f1(12 * s)}" fill="#B8A880"/>')
        o.append(ink([(x + w * 0.3, y - h / 2), (x + w * 0.6, y - h * 1.9)], w=4 * s, seed=7610, color="#A8A8A0"))
        o.append(outline(pts, w=3 * s, seed=7611, smooth=False))
        return "".join(o)
    return fn


def open_drawer(t, lt):
    """Prop for set=depot: Shinde's drawer pulled open toward camera with the red logbook inside. (The engine's
    drawer_open draws the closed drawer front over the logbook, so it never shows; this draws it over the desk.)"""
    dx0, dy0 = 560, 1420
    o = [fill([(dx0 - 10, dy0), (dx0 + 350, dy0 - 8), (dx0 + 380, dy0 + 170), (dx0 - 30, dy0 + 180)], "#24160C", smooth=False)]
    o.append(fill([(dx0 + 50, dy0 + 20), (dx0 + 300, dy0 + 14), (dx0 + 316, dy0 + 150), (dx0 + 40, dy0 + 158)], "#8E2222",
                  smooth=False))
    o.append(fill([(dx0 + 56, dy0 + 24), (dx0 + 84, dy0 + 23), (dx0 + 76, dy0 + 154), (dx0 + 48, dy0 + 156)], "#5A1414",
                  smooth=False))
    o.append(_t(dx0 + 190, dy0 + 100, "LOG 1979", 30, "#E8C890", font="DejaVu Serif"))
    o.append(outline([(dx0 + 50, dy0 + 20), (dx0 + 300, dy0 + 14), (dx0 + 316, dy0 + 150), (dx0 + 40, dy0 + 158)], w=3,
                     seed=7701, smooth=False))
    front = [(dx0 - 30, dy0 + 180), (dx0 + 380, dy0 + 170), (dx0 + 380, dy0 + 300), (dx0 - 30, dy0 + 312)]
    o.append(fill(front, "#5A3A22", smooth=False))
    o.append(fill([(dx0 + 160, dy0 + 236), (dx0 + 200, dy0 + 234), (dx0 + 200, dy0 + 248), (dx0 + 160, dy0 + 250)], "#C8A040",
                  smooth=False))
    o.append(outline(front, w=3, seed=7702, smooth=False))
    return "".join(o)
