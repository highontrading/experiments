"""Four look-test stills for the detailed v2 style."""
import numpy as np
from PIL import Image
from ink import g, shape, ellipse_pts, dot
from palette import PAPER, OCHRE, BRICK, TEAL, INK
from rig import place
import chars as C
import cast as K
import props as P
import detail as D
import sets2 as S2
import render as R
from svgout import doc

W, H = 1080, 1920
BOOT = 32


def BG(s):
    return "<!--BG-->" + s + "<!--/BG-->"


def FX(s):
    return "<!--FX-->" + s + "<!--/FX-->"


def stand(rig, leg, pose, expr, x, feet, s, flip=False, extra=""):
    hip = feet - (leg + BOOT) * s
    return place(C.person(rig, pose, expr) + extra, x, hip, s, flip=flip), hip


def frame(svg, z, cx, cy, caption=None, red=False, fi=0):
    tr = f"translate({W / 2},{H / 2}) scale({z}) translate({-cx},{-cy})"
    svg, fx = R.split_fx(svg)
    bg, fg = R.split_layers(svg)
    docs = dict(bg=doc(f'<g transform="{tr}">{bg}</g>'), fg=doc(f'<g transform="{tr}">{fg}</g>', bg=None),
                fx=doc(f'<g transform="{tr}">{fx}</g>', bg=None) if fx else None)
    img = R.layered(docs)
    img = R.finish(img, dict(blur=0, kind=None, fx=None, shot=0, lt=0, z=z, dip=0, t=-1), fi)
    img = R.badge(img, 0)
    if caption:
        R.CAPS[:] = [dict(text=caption, s=0, e=9, red=red)]
        img = R.caption_layer(img, 1.0)
    return Image.fromarray((img * 255).astype(np.uint8))


def still_farm():
    t = 1.0
    o = [BG(S2.dusk(t))]
    o.append(g(S2.moving_car(), 300, 1640, -1, 0.95))
    svg, _ = stand(K.mom_rig(), 150, {"arm_f": -60, "fore_f": -90}, "worried", 470, 1372, 0.22, extra=K.shawl())
    o.append(svg)
    svg, _ = stand(K.dad_rig(), 190, {"arm_f": -60, "fore_f": -30}, "grin", 660, 1660, 0.42)
    o.append(svg)
    svg, _ = stand(K.june_rig(), 104, {"arm_f": -20, "arm_b": 10}, "curious", 760, 1700, 0.48)
    o.append(svg)
    o.append(S2.foreground_fence(-300, 1400, 2080, 9700))
    o.append(S2.foreground_grass(-300, 1400, 2140, 9800))
    o.append(FX(P.darkness([(740, 980, 240), (230, 380, 260), (540, 1450, 600)], op=(0.26, 0.16))))
    return frame("".join(o), 1.08, 560, 1300, "AT THE END OF CROWE LANE")


def still_hall_day():
    t = 2.0
    o = [BG(S2.hall(t, night=False))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    svg, _ = stand(K.mom_rig(), 150, {"arm_f": -60, "fore_f": -95, "arm_b": -40, "fore_b": -80}, "scared", 250, 1700,
                   0.74, extra=K.shawl())
    o.append(svg)
    svg, _ = stand(K.pip_rig(), 80, {"arm_f": -40, "fore_f": -70}, "scared", 120, 1680, 0.64,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))
    o.append(svg)
    svg, _ = stand(K.dad_rig(), 190, {"arm_f": -35, "fore_f": 90, "arm_b": 35, "fore_b": -90}, "smug", 840, 1740, 0.82,
                   flip=True)
    o.append(svg)
    svg, _ = stand(K.june_rig(), 104, {"arm_f": -20, "arm_b": 10, "head": -6}, "curious", 430, 2430, 1.08)
    o.append(svg)
    return frame("".join(o), 0.98, 540, 1330, "ONLY A KEYHOLE")


def still_bedroom():
    t = 3.0
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.bed_detailed(1), 60, 1560, 0, 0.62))                 # Pip's bed, far left
    o.append(g(P.pillow(2), -110, 1460, 0, 0.62))
    o.append(place(C.person(K.pip_rig(), {}, "sleep"), -10, 1540, 0.42, rot=-80))
    o.append(g(S2.quilt_detailed(1, (TEAL, OCHRE, "#C9BD9C", BRICK)), 60, 1560, 0, 0.62))
    rig = K.june_rig()
    pose = {"arm_f": -40, "fore_f": -40, "arm_b": -30, "fore_b": -40, "head": -6}
    june = C.person(rig, pose, "shock")
    # her shadow, thrown huge across the wall by the candle on the right
    o.append(D.cast_shadow(june, 300, 1250, -1.9, 1.7, 0.25, op=0.5, fid="jsh"))
    o.append(g(S2.bed_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(P.pillow(0), 230, 1650, 0, 1.1))
    o.append(place(june, 440, 1700, 1.1))
    o.append(g(S2.quilt_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(S2.nightstand(), 960, 1820, 0, 0.95))
    o.append(g(P.candle(t, 2), 930, 1550, 0, 0.75))
    o.append(FX(P.darkness([(930, 1400, 600), (800, 640, 280)], op=(0.48, 0.3))))
    return frame("".join(o), 1.0, 520, 1200, "TO HAMMERING")


def still_keyhole():
    t = 4.0
    o = [BG(S2.hall(t, night=True))]
    door_x, door_y, ds = 440, 1736, 2.0          # keyhole lands at (700, 980)
    o.append(g(P.the_door(), door_x, door_y, 0, ds))
    head = K.june_profile("peer")
    hx, hy, hs = 470, 1200, 1.55                  # her eye sits just left of the keyhole
    o.append(D.cast_shadow(head, hx - 160, hy - 120, 2.3, 2.3, -0.3, op=0.45, fid="psh"))
    hand = g(C.tube((-500, 30), (0, 0), 80, 66, PAPER, 4100) + g(K.pointing_hand(), -4, 2, -8, 1.1), 0, 0)
    o.append(g(head, hx, hy, 6, hs))
    o.append(g(P.candle(t, 3), 300, 1700, 0, 0.9))
    o.append(FX(P.darkness([(380, 1320, 520), (700, 980, 120)], op=(0.55, 0.36)) +
                P.glow(560, 1200, 300, "#EDB65C", 0.14)))
    return frame("".join(o), 1.0, 560, 1080, "AND KNELT AT THE KEYHOLE")


if __name__ == "__main__":
    from multiprocessing import Pool
    fns = [still_farm, still_hall_day, still_bedroom, still_keyhole]
    with Pool(4) as p:
        ims = p.map(_run := (lambda f: f()), fns) if False else [f() for f in fns]
    for k, im in enumerate(ims):
        im.save(f"build/look_{k + 1}.jpg", quality=92)
    sheet = Image.new("RGB", (4 * 540 + 30, 960), (20, 14, 10))
    for k, im in enumerate(ims):
        sheet.paste(im.resize((540, 960), Image.LANCZOS), (k * 550, 0))
    sheet.save("build/look_sheet.jpg", quality=92)
    print("ok")
