"""The 1979 passengers, Shinde Saheb, Dattu (Kishan's father), Bhosle, and young Tukaram. Registered into cast.CAST,
cast.TORSO, cast.SLEEVE, cast.ARM_LEN so figure() works for every one of them.

The passengers look ordinary at first. The wrongness is in a detail: wet hair stuck to the skin, a drip from the chin,
lips a little too pale, pupils that do not move. `wet=True` in their spec adds drips and wet strands.
"""
import numpy as np
from kit import fill, gfill, outline, line, fine, clip, ticks, dots, smooth_pts, rng, dash_row, florals
from ink import ink, f1
from face import Rig, _poly, _halfplane
from body import shade_poly, folds
import garments as G
import cast as CA
from cast import _shade_mass, _strands, _tufts
from palette import (INK, HAIR, GREY_HAIR, SKIN, SKIN_OLD, SKIN_PALE, SKIN_DEAD, WHITE, KHAKI, OLIVE, SAREE_G, SAREE_R,
                     GOLD, ACCENT, BONE, NAVY, LEATHER, TIN, tone, dark, light)

PALE_LIP = "#8A6A62"


# ------------------------------------------------------------------ shared hair / headwear builders
def short_hair(col, top=-262, front=-112, quiff=0.0, sideburn=True, seed_off=0, grey=0.0):
    def hb(spec, rig, L):
        back = [(-120, -186), (-60, -236), (40, -250), (130, -214), (180, -140), (190, -60), (176, -6), (150, -10),
                (160, -90), (140, -160), (60, -206), (-40, -214)]
        return _shade_mass(rig.P(back), col, L, rig, off=-rig.w(10), seed=spec["seed"] + 200 + seed_off) + \
            outline(rig.P(back), w=rig.w(4.0), seed=spec["seed"] + 201, breaks=2)

    def hf(spec, rig, L):
        sd = spec["seed"] + 210 + seed_off
        mass = [(-162, front), (-178 - quiff * 10, -166 - quiff * 20), (-150, -222 - quiff * 20), (-90, top + 8 - quiff * 10),
                (0, top), (90, top + 16), (160, -200), (188, -120), (178, -60), (156, -30), (146, -96), (120, -146),
                (50, -166), (-30, -168), (-100, -156), (-142, -134)]
        o = [_shade_mass(rig.P(mass), col, L, rig, off=-rig.w(6), seed=sd, wav=rig.w(10))]
        curves = [[(-150 + 300 * t - 30, -140 - 40 * (1 - abs(t - 0.4))), (-150 + 300 * t + 10, top + 40 + 30 * t * t),
                   (-150 + 300 * t + 60, -196 + 70 * t)] for t in np.linspace(0, 1, 24)]
        o.append(clip(rig.P(mass), _strands(rig, curves, dark(col), 1.6, sd + 10, op=0.6)
                      + _strands(rig, curves[::3], light(col), 1.3, sd + 40, op=0.5)))
        if grey:
            o.append(clip(rig.P(mass), _strands(rig, curves[1::2], "#B8B4AA", 1.4, sd + 70, op=grey)))
        o.append(outline(rig.P(mass), w=rig.w(4.2), seed=sd + 6, breaks=3))
        o.append(_tufts(rig, mass[1:8], sd + 7, every=10))
        if sideburn:
            o.append(fill(rig.P([(132, -70), (154, -60), (150, -6), (140, 22), (134, -20)]), col, seed=sd + 8))
        return "".join(o)
    return hb, hf


def bald(col):
    def hb(spec, rig, L):
        back = [(110, -150), (176, -120), (194, -40), (180, 10), (150, 0), (150, -90)]
        return _shade_mass(rig.P(back), col, L, rig, seed=spec["seed"] + 220) + \
            outline(rig.P(back), w=rig.w(3.4), seed=spec["seed"] + 221)

    def hf(spec, rig, L):
        o = [fill(rig.P([(128, -110), (156, -104), (152, -10), (138, 20), (130, -40)]), col, seed=spec["seed"] + 222)]
        # shine on the scalp
        o.append(ink(rig.P([(-80, -200), (-20, -214), (40, -206)]), w=rig.w(8), seed=spec["seed"] + 223, color="#F2D8B8",
                     opacity=0.45, taper=(0.3, 0.3)))
        return "".join(o)
    return hb, hf


def pallu_hood(col, border=GOLD, wet=True):
    """a saree pallu drawn over the head like a hood, wet strands of hair stuck to the forehead under it"""
    def hb(spec, rig, L):
        hood = [(-150, -150), (-120, -230), (-20, -282), (100, -270), (196, -190), (230, -40), (240, 160), (180, 300),
                (100, 270), (150, 120), (160, -60), (120, -170), (20, -214), (-80, -196)]
        o = [_shade_mass(rig.P(hood), col, L, rig, off=-rig.w(10), seed=spec["seed"] + 240, wav=rig.w(14))]
        o.append(outline(rig.P(hood), w=rig.w(4.0), seed=spec["seed"] + 241, breaks=2))
        return "".join(o)

    def hf(spec, rig, L):
        sd = spec["seed"] + 250
        o = []
        # hair parting under the hood, wet strands across the forehead
        hair = [(-150, -146), (-90, -186), (0, -200), (60, -190), (40, -170), (-40, -170), (-110, -150)]
        o.append(fill(rig.P(hair), HAIR, seed=sd))
        if wet:
            for k in range(6):
                x = -130 + k * 26
                o.append(ink(rig.P([(x, -170), (x - 8, -140), (x - 4, -110 + (k % 3) * 10)]), w=rig.w(2.6), seed=sd + 10 + k,
                             color=HAIR, taper=(0.1, 0.6)))
        # the front edge of the hood with its border
        edge = [(-152, -150), (-120, -232), (-20, -284), (100, -272), (196, -192)]
        o.append(ink(rig.P(edge), w=rig.w(18), seed=sd + 20, color=border, taper=(0.05, 0.05)))
        o.append(ink(rig.P(edge), w=rig.w(3), seed=sd + 21, color=dark(border), taper=(0.05, 0.05)))
        # the bindi
        b = rig.p((-112, -70))
        o.append(f'<circle cx="{f1(b[0])}" cy="{f1(b[1])}" r="{f1(rig.w(6))}" fill="{ACCENT}"/>')
        return "".join(o)
    return hb, hf


def bun_gajra(col=HAIR):
    """bride: hair in a low bun with white jasmine gajra, pearl strings of the mundavalya across the forehead"""
    def hb(spec, rig, L):
        back = [(-130, -190), (-60, -244), (50, -252), (150, -206), (196, -120), (196, -20), (176, 40), (150, 30), (160, -100),
                (120, -170), (40, -206), (-60, -210)]
        o = [_shade_mass(rig.P(back), col, L, rig, seed=spec["seed"] + 260)]
        bun = [(150, 0), (220, -20), (260, 30), (250, 100), (190, 120), (150, 80)]
        o.append(_shade_mass(rig.P(bun), col, L, rig, seed=spec["seed"] + 261))
        r = rng(spec["seed"] + 262)
        for k in range(14):
            a = k / 14 * np.pi * 1.6 - 0.4
            c = rig.p((205 + np.cos(a) * 60, 50 + np.sin(a) * 60))
            o.append(f'<circle cx="{f1(c[0])}" cy="{f1(c[1])}" r="{f1(rig.w(r.uniform(7, 10)))}" fill="#C8C0A8"/>'
                     f'<circle cx="{f1(c[0] - 1)}" cy="{f1(c[1] - 1)}" r="{f1(rig.w(3))}" fill="#7A7460"/>')
        o.append(outline(rig.P(back), w=rig.w(4.0), seed=spec["seed"] + 263, breaks=2))
        return "".join(o)

    def hf(spec, rig, L):
        o = [CA.pinu_hair_front(dict(spec, hair_col=col), rig, L)]
        # mundavalya: two strings of pearls across the forehead, hanging down by the near cheek
        for j in range(2):
            pts = [(-170, -130 + j * 14), (-80, -150 + j * 14), (20, -150 + j * 14), (120, -120 + j * 14), (140, -40 + j * 10),
                   (146, 60 + j * 20)]
            C = smooth_pts(list(map(tuple, rig.P(pts))), closed=False)
            for i in range(0, len(C), 4):
                o.append(f'<circle cx="{f1(C[i][0])}" cy="{f1(C[i][1])}" r="{f1(rig.w(4.5))}" fill="#D8D0BC"/>')
        return "".join(o)
    return hb, hf


def turban(col):
    def hb(spec, rig, L):
        return ""

    def hf(spec, rig, L):
        sd = spec["seed"] + 280
        tb = [(-176, -110), (-190, -190), (-130, -270), (0, -300), (130, -280), (200, -200), (200, -110), (160, -80), (0, -120),
              (-120, -110)]
        o = [_shade_mass(rig.P(tb), col, L, rig, off=-rig.w(8), seed=sd, wav=rig.w(12))]
        for k in range(5):   # wrapped folds
            y = -130 - k * 30
            o.append(line(rig.P([(-180 + k * 8, y + 10), (0, y - 20 - k * 4), (190 - k * 6, y + 20)]), w=rig.w(3), seed=sd + k,
                          op=0.7))
        o.append(ink(rig.P([(150, -150), (220, -60), (250, 80), (230, 200)]), w=rig.w(26), seed=sd + 10, color=dark(col),
                     taper=(0.1, 0.5)))   # the tail hanging behind
        o.append(outline(rig.P(tb), w=rig.w(4.0), seed=sd + 11, breaks=2))
        # mundavalya pearls
        C = smooth_pts(list(map(tuple, rig.P([(-176, -112), (-60, -124), (60, -124), (150, -100), (160, 0), (156, 70)]))),
                       closed=False)
        for i in range(0, len(C), 4):
            o.append(f'<circle cx="{f1(C[i][0])}" cy="{f1(C[i][1])}" r="{f1(rig.w(4.5))}" fill="#D8D0BC"/>')
        return "".join(o)
    return hb, hf


def thin_moustache(col):
    def m(spec, rig, L, ex):
        return CA.kishan_moustache(dict(spec, hair_col=col), rig, L, ex)
    return m


def thick_moustache(col):
    def m(spec, rig, L, ex):
        mc = np.array((-118, 118)) + np.array(spec["face"].get("mouth_off", (0, 0)))
        pts = [mc + (-50, -2), mc + (-36, -20), mc + (-6, -26), mc + (24, -26), mc + (52, -18), mc + (62, -2), mc + (34, -8),
               mc + (0, -8), mc + (-30, -2)]
        o = [_shade_mass(rig.P(pts), col, L, rig, seed=spec["seed"] + 290)]
        for k in range(10):
            a = mc + (-44 + k * 10, -18)
            o.append(fine(rig.P([a, a + (4, 12)]), w=rig.w(1.5), seed=spec["seed"] + 291 + k, op=0.6))
        return "".join(o)
    return m


def round_glasses(col="#B89A4A"):
    def gl(spec, rig, L):
        o = []
        for k, (cx, cy, rx) in enumerate([(-48, -16, 42), (-136, -14, 30)]):
            pts = [(cx + np.cos(a) * rx, cy + np.sin(a) * 34) for a in np.linspace(0, 2 * np.pi, 24, endpoint=False)]
            o.append(fill(rig.P(pts), "#DDE6E6", seed=spec["seed"] + 300 + k, op=0.18))
            o.append(ink(rig.P(pts + [pts[0]]), w=rig.w(4), seed=spec["seed"] + 302 + k, color=col, taper=(0.02, 0.02)))
            g = rig.p((cx - rx * 0.4, cy - 16))
            o.append(f'<circle cx="{f1(g[0])}" cy="{f1(g[1])}" r="{f1(rig.w(4))}" fill="#F4F8F0" fill-opacity="0.8"/>')
        o.append(ink(rig.P([(-90, -20), (-106, -26)]), w=rig.w(3.5), seed=spec["seed"] + 305, color=col))
        o.append(ink(rig.P([(-6, -20), (130, -30), (150, -10)]), w=rig.w(3.5), seed=spec["seed"] + 306, color=col))
        return "".join(o)
    return gl


def wet_overlay(spec, rig, L):
    """drips running down from the hairline and one hanging at the chin"""
    o = []
    for k, (x, y0, y1) in enumerate([(-130, -130, -40), (-20, -150, -70), (60, -120, 10)]):
        o.append(ink(rig.P([(x, y0), (x - 2, (y0 + y1) / 2), (x + 1, y1)]), w=rig.w(3.2), seed=spec["seed"] + 320 + k,
                     color="#C8D8D8", opacity=0.55, taper=(0.2, 0.05)))
        c = rig.p((x + 1, y1 + 4))
        o.append(f'<circle cx="{f1(c[0])}" cy="{f1(c[1])}" r="{f1(rig.w(4.2))}" fill="#C8D8D8" fill-opacity="0.65"/>'
                 f'<circle cx="{f1(c[0] - rig.w(1))}" cy="{f1(c[1] - rig.w(1.5))}" r="{f1(rig.w(1.5))}" fill="#FFFFFF"/>')
    c = rig.p((-150, 214))
    o.append(f'<ellipse cx="{f1(c[0])}" cy="{f1(c[1])}" rx="{f1(rig.w(4))}" ry="{f1(rig.w(7))}" fill="#C8D8D8" fill-opacity="0.7"/>')
    return "".join(o)


def _combine(*fns):
    def f(spec, rig, L, *a):
        return "".join(fn(spec, rig, L, *a) if fn.__code__.co_argcount > 3 else fn(spec, rig, L) for fn in fns)
    return f


# ------------------------------------------------------------------ garments
def saree(col, border, blouse):
    def t(rig, L, sd):
        o = []
        bl = [(-60, 250), (-140, 290), (-186, 352), (-190, 520), (200, 520), (226, 390), (200, 318), (60, 256)]
        o.append(shade_poly(rig.P(bl), blouse, L, off=-rig.w(30), seed=sd))
        body = [(-190, 500), (200, 500), (210, 760), (190, 1010), (-180, 1010), (-190, 760)]
        o.append(shade_poly(rig.P(body), col, L, off=-rig.w(30), seed=sd + 1, wav=rig.w(14)))
        # the pallu: over the near shoulder and diagonally across the chest
        pal = [(60, 256), (210, 300), (240, 420), (220, 700), (160, 880), (-120, 620), (-170, 420), (-60, 320)]
        o.append(shade_poly(rig.P(pal), col, L, off=-rig.w(20), seed=sd + 2, wav=rig.w(10)))
        o.append(clip(rig.P(pal), florals(_poly(rig.P(pal)), rig.w(46), sd + 3, light(col), border, dark(col), scale=rig.s * 1.3)))
        o.append(ink(rig.P([(-170, 420), (-120, 620), (160, 880)]), w=rig.w(20), seed=sd + 4, color=border, taper=(0.02, 0.02)))
        o.append(folds(rig, [[(-100, 400), (0, 520), (80, 640), (66, 650), (-10, 540), (-110, 420)],
                             [(150, 360), (180, 520), (170, 660), (156, 660), (162, 520), (136, 380)]], col, sd + 10, L))
        o.append(outline(rig.P(pal), w=rig.w(4.0), seed=sd + 20, breaks=3))
        o.append(outline(rig.P(body), w=rig.w(4.0), seed=sd + 21, breaks=2))
        return "".join(o)
    return t


def coat(col):
    def t(rig, L, sd):
        o = [G.shirt(rig, L, col, sd, pockets=True, epaulettes=False, open_neck=False)]
        # band collar + lapel line, three buttons
        o.append(fill(rig.P([(-70, 246), (70, 252), (66, 290), (-66, 286)]), dark(col), seed=sd + 50))
        o.append(outline(rig.P([(-70, 246), (70, 252), (66, 290), (-66, 286)]), w=rig.w(2.6), seed=sd + 51))
        return "".join(o)
    return t


def kurta(col):
    def t(rig, L, sd):
        o = [G.shirt(rig, L, col, sd, pockets=False, epaulettes=False, collar=False, placket=False, vest=col)]
        o.append(line(rig.P([(-20, 270), (-24, 470)]), w=rig.w(2.4), seed=sd + 60, op=0.8))
        for k, y in enumerate((320, 380, 440)):
            c = rig.p((-22, y))
            o.append(f'<circle cx="{f1(c[0])}" cy="{f1(c[1])}" r="{f1(rig.w(6))}" fill="{GOLD}"/>')
        return "".join(o)
    return t


def garland(dry=True):
    def t(rig, L, sd):
        o = []
        C = smooth_pts(list(map(tuple, rig.P([(-150, 300), (-170, 520), (-60, 760), (60, 780), (170, 560), (180, 320)]))),
                       closed=False)
        r = rng(sd)
        for i in range(0, len(C), 3):
            col = ["#6A5A3A", "#7A6A48", "#5A4A30"][i % 3] if dry else ["#E8A030", "#F2C040", "#D84A30"][i % 3]
            o.append(f'<circle cx="{f1(C[i][0])}" cy="{f1(C[i][1])}" r="{f1(rig.w(r.uniform(13, 18)))}" fill="{col}"/>')
            if dry:
                o.append(ink([C[i], C[i] + np.array([r.uniform(-12, 12), r.uniform(4, 16)]) * rig.s], w=rig.w(2), seed=sd + i,
                             color="#3A2A1A", taper=(0.1, 0.7)))
        return "".join(o)
    return t


def dhol(rig, L, sd):
    """the wedding drum hanging at the waist on a strap"""
    o = []
    c = rig.p((0, 820))
    rx, ry = rig.w(240), rig.w(130)
    body = [(c[0] - rx, c[1] - ry * 0.7), (c[0] + rx, c[1] - ry * 0.7), (c[0] + rx, c[1] + ry * 0.7), (c[0] - rx, c[1] + ry * 0.7)]
    o.append(shade_poly(body, "#8A2A20", L, off=-rig.w(20), seed=sd))
    for k in range(6):
        x = c[0] - rx + 2 * rx * (k + 0.5) / 6
        o.append(ink([(x, c[1] - ry * 0.7), (x + rig.w(30), c[1] + ry * 0.7)], w=rig.w(3), seed=sd + k, color=GOLD,
                     taper=(0.05, 0.05)))
    for side in (-1, 1):
        o.append(f'<ellipse cx="{f1(c[0] + side * rx)}" cy="{f1(c[1])}" rx="{f1(rig.w(40))}" ry="{f1(ry * 0.72)}" '
                 f'fill="#D8C8A0"/>')
    o.append(outline(body, w=rig.w(4), seed=sd + 10, smooth=False))
    o.append(ink(rig.P([(-180, 300), (0, 600), (180, 720)]), w=rig.w(10), seed=sd + 11, color=LEATHER, taper=(0.02, 0.02)))
    return "".join(o)


# ------------------------------------------------------------------ specs
def spec(name, seed, skin, face, hb, hf, fh=None, extra=None, **kw):
    s = dict(name=name, seed=seed, skin=skin, face=face, hair_back=hb, hair_front=hf, facial_hair=fh or (lambda *a: ""))
    s.update(kw)
    if extra:
        base = s["hair_front"]
        s["hair_front"] = lambda sp, rig, L: base(sp, rig, L) + extra(sp, rig, L)
    return s


hb, hf = pallu_hood(SAREE_G, GOLD)
SAKHU = spec("sakhu", 5000, SKIN_PALE, dict(fw=0.94, jaw=0.86, chin=-2, fh=1.04, clen=0.94, eye_s=1.04, blush=0.4,
                                              nose=dict(len=0.86, drop=0, bulb=1.0, hook=0.0), mouth_w=0.92, neckw=1.2),
             hb, hf, lip=PALE_LIP, earring=True, extra=wet_overlay, hair_col=HAIR)
hb, hf = short_hair(GREY_HAIR, top=-250, quiff=0.2, grey=0.0)
MASTERJI = spec("masterji", 5100, SKIN_PALE, dict(fw=0.92, jaw=0.84, chin=6, fh=1.1, clen=1.1, eye_s=0.9, age=0.8,
                                                   nose=dict(len=1.0, drop=6, bulb=0.9, hook=0.5), brow_th=0.9, neckw=1.3,
                                                   adam=True),
                hb, hf, extra=_combine(round_glasses(), wet_overlay), lip=PALE_LIP, hair_col=GREY_HAIR, brow_col="#7A766C")
hb, hf = short_hair(HAIR, top=-236, quiff=0.0, sideburn=True)
SOLDIER = spec("soldier", 5200, SKIN, dict(fw=1.0, jaw=1.08, chin=2, fh=0.96, clen=1.0, eye_s=0.95, stubble=0.4,
                                           nose=dict(len=0.95, drop=4, bulb=1.1, hook=0.1), brow_th=1.3, neckw=1.7, adam=True),
               hb, hf, fh=thick_moustache(HAIR), extra=wet_overlay, lip=PALE_LIP, hair_col=HAIR)
hb, hf = bun_gajra()
BRIDE = spec("bride", 5300, SKIN_PALE, dict(fw=0.96, jaw=0.86, chin=-4, fh=1.06, clen=0.9, eye_s=1.1, blush=1.0,
                                            nose=dict(len=0.84, drop=0, bulb=0.95, hook=0.0), mouth_w=0.9, neckw=1.2),
             hb, hf, extra=wet_overlay, lip="#8A4A44", earring=True, hair_col=HAIR)
hb, hf = turban("#C8786A")
GROOM = spec("groom", 5400, SKIN, dict(fw=1.0, jaw=1.0, chin=2, fh=1.0, clen=1.0, eye_s=1.0,
                                       nose=dict(len=0.95, drop=2, bulb=1.0, hook=0.2), neckw=1.5, adam=True),
             hb, hf, fh=thin_moustache(HAIR), extra=wet_overlay, lip=PALE_LIP, hair_col=HAIR)
hb, hf = short_hair(HAIR, top=-276, quiff=1.0, sideburn=True)
DRUMMER = spec("drummer", 5500, SKIN_OLD, dict(fw=1.06, jaw=1.12, chin=0, fh=0.96, clen=1.0, eye_s=0.95, stubble=0.7,
                                               nose=dict(len=1.0, drop=8, bulb=1.4, hook=0.0), brow_th=1.4, neckw=1.8),
               hb, hf, fh=thick_moustache(HAIR), extra=wet_overlay, lip=PALE_LIP, hair_col=HAIR)
hb, hf = short_hair(WHITE, top=-244, quiff=0.3, sideburn=False)
PHOTOG = spec("photographer", 5600, SKIN_OLD, dict(fw=1.0, jaw=0.96, chin=4, fh=1.0, clen=1.04, eye_s=0.88, age=1.0,
                                                   stubble=0.6, nose=dict(len=1.05, drop=10, bulb=1.2, hook=0.3), brow_th=1.2,
                                                   neckw=1.5),
              hb, hf, extra=round_glasses("#6A6A60"), stubble_col="#D8D4C8", hair_col=WHITE, brow_col="#D8D4C8", lip="#7A4A3C")
hb, hf = short_hair(HAIR, top=-282, quiff=1.2, sideburn=True)
DATTU = spec("dattu", 5700, SKIN, dict(CA.KISHAN["face"], age=0.0, stubble=0.2, mole=None), hb, hf,
             fh=CA.kishan_moustache, scar=True, lip=PALE_LIP, hair_col=HAIR)
hb, hf = bald("#3A3430")
SHINDE = spec("shinde", 5800, SKIN_PALE, dict(fw=1.1, jaw=1.16, chin=-6, fh=1.08, clen=0.96, eye_s=0.9, age=0.6,
                                              nose=dict(len=0.92, drop=6, bulb=1.4, hook=0.0), brow_th=1.1, neckw=1.9, blush=0.8),
              hb, hf, fh=thin_moustache("#3A3430"), extra=round_glasses("#C8A040"), hair_col="#3A3430", lip="#7E4A3C")
hb, hf = short_hair(HAIR, top=-250, quiff=0.4)
BHOSLE = spec("bhosle", 5900, SKIN_OLD, dict(fw=1.04, jaw=1.1, chin=0, fh=1.0, eye_s=0.95, stubble=0.8, age=0.4,
                                             nose=dict(len=1.0, drop=6, bulb=1.2), neckw=1.7), hb, hf, fh=thick_moustache(HAIR),
              hair_col=HAIR)
hb, hf = short_hair(HAIR, top=-256, quiff=0.6)
YOUNG_TUK = spec("young_tukaram", 6000, SKIN, dict(CA.TUKARAM["face"], age=0.0, stubble=0.3, brow_th=1.2), hb, hf,
                 hair_col=HAIR)

NEW = {"sakhu": SAKHU, "masterji": MASTERJI, "soldier": SOLDIER, "bride": BRIDE, "groom": GROOM, "drummer": DRUMMER,
       "photographer": PHOTOG, "dattu": DATTU, "shinde": SHINDE, "bhosle": BHOSLE, "young_tukaram": YOUNG_TUK}
CA.CAST.update(NEW)

CA.TORSO.update({
    "sakhu": saree(SAREE_G, GOLD, "#3A5A3A"),
    "masterji": coat("#6A6A62"),
    "soldier": lambda rig, L, sd: G.shirt(rig, L, OLIVE, sd, epaulettes=True),
    "bride": lambda rig, L, sd: saree(SAREE_R, GOLD, "#7A1E18")(rig, L, sd) + garland(True)(rig, L, sd + 90),
    "groom": lambda rig, L, sd: kurta(WHITE)(rig, L, sd) + garland(True)(rig, L, sd + 90),
    "drummer": lambda rig, L, sd: G.shirt(rig, L, "#4A6A8A", sd, pockets=True, epaulettes=False,
                                           pattern=lambda P: "".join(line([(x, 0), (x, 4000)], w=6, seed=int(x), col="#2A3A5A",
                                                                          op=0.5, taper=(0.01, 0.01))
                                                                     for x in range(-200, 2400, 40))) + dhol(rig, L, sd + 99),
    "photographer": kurta(WHITE),
    "dattu": lambda rig, L, sd: G.shirt(rig, L, "#9A8250", sd) + G.conductor_kit(rig, L, sd + 500, badge="54"),
    "shinde": lambda rig, L, sd: G.shirt(rig, L, WHITE, sd, epaulettes=False),
    "bhosle": lambda rig, L, sd: G.shirt(rig, L, "#6A5A4A", sd, epaulettes=False),
    "young_tukaram": lambda rig, L, sd: G.shirt(rig, L, KHAKI, sd),
})
CA.SLEEVE.update({"sakhu": ("#3A5A3A", "short"), "masterji": ("#6A6A62", "long"), "soldier": (OLIVE, "short"),
                  "bride": ("#7A1E18", "short"), "groom": (WHITE, "long"), "drummer": ("#4A6A8A", "short"),
                  "photographer": (WHITE, "long"), "dattu": ("#9A8250", "short"), "shinde": (WHITE, "long"),
                  "bhosle": ("#6A5A4A", "long"), "young_tukaram": (KHAKI, "short")})
for n in NEW:
    CA.ARM_LEN.setdefault(n, (290, 260))
    CA.HEAD_SCALE.setdefault(n, 1.12)
