"""Night 5 local art: the newlyweds as they first look (fresh garlands), henna hands, a two-coin insert,
and an animated clock that creeps from 11:47 to 11:52."""
import cast as CA
import passengers as PS
import set_insert as INS
from cine import Hand, Prop

# the couple before the reveal: the same people with fresh marigold garlands (the engine default is dry)
for _n, _base in (("bride", lambda r, L, s: PS.saree(PS.SAREE_R, PS.GOLD, "#7A1E18")(r, L, s)),
                  ("groom", lambda r, L, s: PS.kurta(PS.WHITE)(r, L, s))):
    _f = _n + "_fresh"
    CA.CAST[_f] = dict(CA.CAST[_n])
    CA.TORSO[_f] = (lambda b: lambda r, L, s: b(r, L, s) + PS.garland(False)(r, L, s + 90))(_base)
    CA.SLEEVE[_f] = CA.SLEEVE[_n]
    CA.ARM_LEN[_f] = CA.ARM_LEN[_n]
    CA.HEAD_SCALE[_f] = CA.HEAD_SCALE.get(_n, 1.12)

HENNA = "#A4482C"


def henna_hand():
    return Hand(who="bride", wrist=(560, 1560), ang=-95, pose="open", view="palm", s=3.4)


def henna_pattern():
    """mehndi drawn over the open palm of henna_hand(): a mandala in the palm, bands on the fingers, red bangles"""
    import numpy as np
    c = HENNA_D = "#7A2414"
    cx, cy = 552, 1470
    o = [f'<circle cx="{cx}" cy="{cy}" r="52" fill="none" stroke="{c}" stroke-width="7"/>',
         f'<circle cx="{cx}" cy="{cy}" r="20" fill="{c}"/>']
    for a in np.linspace(0, 2 * np.pi, 12, endpoint=False):
        o.append(f'<circle cx="{cx + 74 * np.cos(a):.0f}" cy="{cy + 74 * np.sin(a):.0f}" r="8" fill="{c}"/>')
        o.append(f'<path d="M{cx + 30 * np.cos(a):.0f},{cy + 30 * np.sin(a):.0f} L{cx + 50 * np.cos(a):.0f},'
                 f'{cy + 50 * np.sin(a):.0f}" stroke="{c}" stroke-width="5"/>')
    for fx_ in (412, 488, 574, 646):
        for k, fy in enumerate((1190, 1250, 1310)):
            o.append(f'<path d="M{fx_ - 22},{fy} q22,-12 44,0" fill="none" stroke="{c}" stroke-width="6"/>')
        o.append(f'<rect x="{fx_ - 18}" y="1140" width="36" height="34" rx="12" fill="{c}" fill-opacity="0.9"/>')
    for k in range(5):     # wedding bangles at the wrist
        col = ["#B3362C", "#D9A441", "#B3362C", "#8E1E18", "#D9A441"][k]
        y = 1600 + k * 22
        o.append(f'<path d="M{480},{y} q80,24 160,0" fill="none" stroke="{col}" stroke-width="16" stroke-linecap="round"/>')
    return Prop(lambda t, lt: "".join(o))


def clock_at(hm):
    return Prop(lambda t, lt: INS.clock_hands(hm))


def clock_creep(m0=47, m1=52, rate=2.2):
    return Prop(lambda t, lt: INS.clock_hands(f"11:{min(m1, m0 + int(lt * rate)):02d}"))


def clock_switch(hm0, hm1, t_switch):
    from shotlib import when
    return Prop(lambda t, lt: INS.clock_hands(hm1 if t >= when(t_switch) else hm0))


def second_coin(x=800, y=930, r=150):
    return Prop(lambda t, lt: INS.coin(dict(year="1979"), x, y, r))


def crowd(n=12, wave=True, seed=77, near=1.0):
    """ep5's 'others': people standing along both sides of the road behind the bus in the rain, waving. Dark
    silhouettes lit from below by the headlights, pale wet faces, fading into the fog with distance. Slot c3 of the
    road set, so the barrier and the milestone stay in front of them."""
    import numpy as np
    r = np.random.default_rng(seed)
    figs = []
    for k in range(n):
        d = (k + 0.5) / n * near
        side = -1 if k % 2 == 0 else 1
        dd = d ** 1.4
        y = 950 + 560 * dd
        h = 46 + 300 * dd
        x = (560 - 400 * dd) if side < 0 else (690 + 300 * dd)
        x += r.uniform(-20, 20) * dd
        if side > 0 and 1050 < y < 1330:
            x += 150
        kind = r.choice(["dhoti", "saree", "shirt", "shawl"])
        col = r.choice(["#1E2328", "#24262A", "#2A2420", "#1E2620", "#2C2628"])
        figs.append((x, y, h, r.uniform(0, 6.28), col, kind, r.random() < 0.75))
    figs.sort(key=lambda f: f[1])

    def draw(t, lt):
        o = []
        for (x, y, h, ph, col, kind, waves) in figs:
            hr = h * 0.068
            top = y - h
            fog = max(0.0, min(1.0, (1450 - y) / 500))
            op = 0.95 - 0.5 * fog
            sw = h * 0.12        # half shoulder width
            hip = h * 0.09
            sy = top + hr * 2.3
            hy = top + h * 0.52
            lw = h * 0.05
            o.append(f'<g opacity="{op:.2f}">')
            if kind == "saree":
                body = (f'M{x - sw * 0.85:.1f},{sy:.1f} Q{x:.1f},{sy - hr * 0.6:.1f} {x + sw * 0.85:.1f},{sy:.1f} '
                        f'L{x + hip * 1.5:.1f},{y:.1f} L{x - hip * 1.5:.1f},{y:.1f} Z')
            else:
                body = (f'M{x - sw:.1f},{sy:.1f} Q{x:.1f},{sy - hr * 0.6:.1f} {x + sw:.1f},{sy:.1f} '
                        f'L{x + hip:.1f},{hy:.1f} L{x + hip * 0.9:.1f},{y:.1f} L{x + lw * 0.3:.1f},{y:.1f} '
                        f'L{x:.1f},{hy + h * 0.08:.1f} L{x - lw * 0.3:.1f},{y:.1f} L{x - hip * 0.9:.1f},{y:.1f} '
                        f'L{x - hip:.1f},{hy:.1f} Z')
            o.append(f'<path d="{body}" fill="{col}"/>')
            if kind == "dhoti":
                o.append(f'<path d="M{x - hip:.1f},{hy:.1f} L{x + hip:.1f},{hy:.1f} L{x + hip * 1.1:.1f},'
                         f'{y - h * 0.12:.1f} L{x - hip * 1.1:.1f},{y - h * 0.12:.1f} Z" fill="#7A766A"/>')
            # arms: one waving (slowly), one hanging
            for sgn in (-1, 1):
                ax, ay = x + sgn * sw * 0.9, sy + hr * 0.3
                if waves and sgn == 1:
                    a = np.radians(-105 + 18 * np.sin(lt * 2.6 + ph))
                    ex_, ey = ax + np.cos(a + 0.6) * h * 0.17, ay + np.sin(a + 0.6) * h * 0.17
                    hx, hy2 = ex_ + np.cos(a) * h * 0.16, ey + np.sin(a) * h * 0.16
                else:
                    ex_, ey = ax + sgn * h * 0.02, ay + h * 0.17
                    hx, hy2 = ex_ + sgn * h * 0.01, ey + h * 0.16
                o.append(f'<path d="M{ax:.1f},{ay:.1f} L{ex_:.1f},{ey:.1f} L{hx:.1f},{hy2:.1f}" stroke="{col}" '
                         f'stroke-width="{h * 0.045:.1f}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
                o.append(f'<circle cx="{hx:.1f}" cy="{hy2:.1f}" r="{h * 0.022:.1f}" fill="#6E6A60"/>')
            # neck, head: a pale wet face with shadowed eyes, dark hair (a pallu over it for the women)
            o.append(f'<rect x="{x - hr * 0.35:.1f}" y="{top + hr * 1.6:.1f}" width="{hr * 0.7:.1f}" height="{hr:.1f}" fill="#5A564C"/>')
            o.append(f'<ellipse cx="{x:.1f}" cy="{top + hr:.1f}" rx="{hr * 0.8:.1f}" ry="{hr:.1f}" fill="#8E8A7E"/>')
            hair = "#3A4A3A" if kind == "saree" else "#121212"
            if kind in ("saree", "shawl"):
                o.append(f'<path d="M{x - hr * 1.05:.1f},{top + hr * 2.4:.1f} Q{x - hr * 1.1:.1f},{top - hr * 0.3:.1f} '
                         f'{x:.1f},{top - hr * 0.25:.1f} Q{x + hr * 1.1:.1f},{top - hr * 0.3:.1f} {x + hr * 1.05:.1f},'
                         f'{top + hr * 2.4:.1f} L{x + hr * 0.75:.1f},{top + hr:.1f} Q{x:.1f},{top + hr * 0.1:.1f} '
                         f'{x - hr * 0.75:.1f},{top + hr:.1f} Z" fill="{hair}"/>')
            else:
                o.append(f'<path d="M{x - hr * 0.85:.1f},{top + hr * 0.8:.1f} Q{x:.1f},{top - hr * 0.5:.1f} '
                         f'{x + hr * 0.85:.1f},{top + hr * 0.8:.1f} Q{x:.1f},{top + hr * 0.2:.1f} Z" fill="{hair}"/>')
            for ex in (-0.3, 0.3):
                o.append(f'<ellipse cx="{x + ex * hr:.1f}" cy="{top + hr * 1.05:.1f}" rx="{hr * 0.2:.1f}" '
                         f'ry="{hr * 0.14:.1f}" fill="#1A1614" fill-opacity="0.85"/>')
            # cold rim from the headlights on the wet shoulders, and a puddle reflection at the feet
            o.append(f'<path d="M{x - sw:.1f},{sy + 2:.1f} Q{x:.1f},{sy - hr * 0.6:.1f} {x + sw:.1f},{sy + 2:.1f}" '
                     f'stroke="#C8D6DC" stroke-opacity="0.45" stroke-width="{max(1.2, h * 0.008):.1f}" fill="none"/>')
            o.append(f'<ellipse cx="{x:.1f}" cy="{y + h * 0.01:.1f}" rx="{sw * 1.3:.1f}" ry="{h * 0.02:.1f}" '
                     f'fill="#000" fill-opacity="0.35"/></g>')
        return "".join(o)
    return Prop(draw, slot="c3")


def fees_fix():
    """the fee notice reads 'in 9 days' on night one; by night five it is 5 days: the date is corrected in pen"""
    return Prop(lambda t, lt: '<rect x="405" y="968" width="480" height="66" fill="#E6DCC4"/>'
                '<text x="420" y="1015" font-family="Caveat" font-size="50" fill="#1E2A4E">Rs 340  in 5 days</text>'
                '<path d="M560,1030 q120,14 250,-4" stroke="#B3362C" stroke-width="5" fill="none"/>')
