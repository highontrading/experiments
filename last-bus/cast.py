"""The cast of THE LAST BUS: character specs (face shape, hair, facial hair, colours) built on face.py.

    head_svg(name, expr_name_or_dict, x, y, s, facing, L)
"""
import numpy as np
from shapely.geometry import Polygon
from kit import fill, gfill, outline, line, fine, clip, ticks, dots, smooth_pts, rng
from ink import ink, f1
from face import Rig, head, expr, _poly, _halfplane, deform, FACE0
from palette import (INK, HAIR, GREY_HAIR, SKIN, SKIN_OLD, SKIN_GIRL, SKIN_PALE, SKIN_DEAD, WHITE, tone, dark, light,
                     ACCENT, GOLD, LIP)
from shapely import affinity


def _shade_mass(pts_s, col, L, rig, off=0.0, seed=0, wav=0.0):
    """a solid mass (hair, cap) with one hard shadow shape on the side away from the light"""
    P = _poly(pts_s)
    c = np.array(P.centroid.coords[0])
    S = P.intersection(_halfplane(c, L, off, wav=wav, seed=seed))
    return fill(pts_s, col, seed=seed) + gfill(S, dark(col))


def _strands(rig, curves, col, w, seed, op=0.7):
    out = []
    for k, c in enumerate(curves):
        out.append(line(rig.P(c), w=rig.w(w), seed=seed + k, col=col, op=op, taper=(0.4, 0.4)))
    return "".join(out)


def _tufts(rig, pts_l, seed, every=9, skip=None, col=INK):
    C = smooth_pts([tuple(p) for p in rig.P(pts_l)], closed=False)
    r = rng(seed)
    out = []
    for i in range(0, len(C) - 3, every):
        p, q = C[i], C[i + 3]
        if skip is not None and skip(i / len(C)):
            continue
        d = q - p
        n = np.array([d[1], -d[0]]) / (np.linalg.norm(d) + 1e-9)
        tip = p + n * r.uniform(4, 10) * rig.s + d * 0.6
        out.append(ink([p, tip, q], w=rig.w(2.3), seed=seed + i, taper=(0.3, 0.6), wobble=0.2, smooth=False, color=col))
    return "".join(out)


# ============================================================ KISHAN (34): oiled side-parted hair, thin moustache
def kishan_hair_back(spec, rig, L):
    hc = spec["hair_col"]
    back = [(-120, -186), (-60, -236), (40, -250), (130, -214), (180, -140), (190, -60), (176, -6), (150, -10), (160, -90),
            (140, -160), (60, -206), (-40, -214)]
    out = [_shade_mass(rig.P(back), hc, L, rig, off=-rig.w(10), seed=spec["seed"] + 200)]
    out.append(outline(rig.P(back), w=rig.w(4.0), seed=spec["seed"] + 201, breaks=2))
    return "".join(out)


def kishan_hair_front(spec, rig, L):
    hc = spec["hair_col"]
    sd = spec["seed"] + 210
    # a swept mass from the side part (at local x=-40) back over the crown, a soft quiff at the front
    mass = [(-162, -112), (-178, -166), (-150, -222), (-90, -254), (0, -264), (90, -248), (160, -200), (188, -120),
            (178, -60), (156, -30), (146, -96), (120, -146), (50, -166), (-30, -168), (-100, -156), (-142, -134)]
    out = [_shade_mass(rig.P(mass), hc, L, rig, off=-rig.w(6), seed=sd, wav=rig.w(10))]
    # lit underside band of the quiff and a broken oily sheen riding the tube
    out.append(fill(rig.P([(-162, -112), (-142, -134), (-100, -156), (-30, -168), (-36, -158), (-104, -146), (-150, -120)]),
                    light(hc), seed=sd + 1, op=0.9))
    out.append(line(rig.P([(-150, -190), (-100, -230), (-20, -246), (60, -236), (120, -206)]), w=rig.w(6), seed=sd + 2,
                    col="#7A6A5E", op=0.55, taper=(0.3, 0.4), wobble=1.4))
    out.append(line(rig.P([(-120, -214), (-70, -238), (-10, -244)]), w=rig.w(3), seed=sd + 3, col="#A89A8C", op=0.5,
                    taper=(0.3, 0.4)))
    curves = []
    for k in range(26):
        t = k / 25
        x0 = -150 + 300 * t
        curves.append([(x0 - 30, -140 - 40 * (1 - abs(t - 0.4))), (x0 + 10, -222 + 30 * t * t), (x0 + 60, -196 + 70 * t)])
    out.append(clip(rig.P(mass), _strands(rig, curves, dark(hc), 1.6, sd + 10, op=0.6)
                    + _strands(rig, curves[::3], light(hc), 1.3, sd + 40, op=0.5)))
    out.append(line(rig.P([(-40, -200), (-10, -236), (40, -254)]), w=rig.w(2.4), seed=sd + 5, col=INK, op=0.8))   # part
    out.append(outline(rig.P(mass), w=rig.w(4.2), seed=sd + 6, breaks=3))
    out.append(_tufts(rig, mass[1:8], sd + 7, every=10))
    # sideburn: tapered down in front of the ear
    out.append(fill(rig.P([(132, -70), (154, -60), (150, -6), (140, 22), (134, -20)]), hc, seed=sd + 8))
    # one stray lock on the forehead
    out.append(line(rig.P([(-150, -140), (-164, -112), (-152, -92), (-140, -100)]), w=rig.w(2.4), seed=sd + 9, col=hc))
    return "".join(out)


def kishan_moustache(spec, rig, L, ex):
    hc = spec["hair_col"]
    mc = np.array((-118, 118)) + np.array(spec["face"].get("mouth_off", (0, 0)))
    m = [mc + (-42, -6), mc + (-30, -15), mc + (-8, -19), mc + (14, -19), mc + (38, -13), mc + (46, -5), mc + (26, -10),
         mc + (2, -12), mc + (-26, -9)]
    out = [fill(rig.P(m), hc, seed=spec["seed"] + 230, wob=0.3)]
    for k in range(8):
        a = mc + (-38 + k * 10, -14 - (k % 2) * 3)
        out.append(fine(rig.P([a, a + (4, 8)]), w=rig.w(1.5), seed=spec["seed"] + 231 + k, op=0.6))
    return "".join(out)


KISHAN = dict(name="kishan", seed=1000, skin=SKIN, hair_col=HAIR, scar=True,
              face=dict(fw=0.96, jaw=0.94, chin=4, fh=1.0, clen=1.06, nose=dict(len=0.9, drop=2, bulb=1.25, hook=0.2),
                        stubble=0.8, age=0.25, mole=(-20, 96), adam=True, blush=0.5, eye_s=0.96, brow_th=1.25, mouth_w=1.15, neckw=1.6),
              hair_back=kishan_hair_back, hair_front=kishan_hair_front, facial_hair=kishan_moustache,
              lip="#7E4636")


# ============================================================ TUKARAM (61): Gandhi cap, grey handlebar moustache
def gandhi_cap(spec, rig, L):
    sd = spec["seed"] + 300
    col = WHITE
    cap = [(-180, -126), (-186, -168), (-162, -220), (-96, -248), (0, -262), (100, -262), (178, -244), (204, -204),
           (200, -148), (120, -158), (20, -164), (-80, -152)]
    out = [_shade_mass(rig.P(cap), col, L, rig, off=-rig.w(4), seed=sd)]
    # the band: a darker folded strip along the bottom edge
    band = [(-182, -150), (-80, -176), (20, -186), (120, -180), (202, -172), (200, -148), (120, -158), (20, -164), (-80, -152),
            (-180, -126)]
    out.append(fill(rig.P(band), dark(col), seed=sd + 1))
    # the crease running front-to-back along the top
    out.append(line(rig.P([(-166, -214), (-60, -246), (60, -256), (176, -238)]), w=rig.w(2.6), seed=sd + 2, op=0.8))
    for k in range(5):
        x = -130 + k * 66
        out.append(fine(rig.P([(x, -184), (x + 18, -224 + k * 2)]), w=rig.w(1.6), seed=sd + 3 + k, op=0.4))
    out.append(outline(rig.P(cap), w=rig.w(4.0), seed=sd + 9, breaks=2))
    out.append(outline(rig.P(band), w=rig.w(2.6), seed=sd + 10, breaks=2))
    return "".join(out)


def tukaram_hair_back(spec, rig, L):
    hc = GREY_HAIR
    back = [(100, -160), (170, -150), (192, -80), (182, -6), (152, -10), (156, -100)]
    out = [_shade_mass(rig.P(back), hc, L, rig, seed=spec["seed"] + 320)]
    out.append(_strands(rig, [[(110 + k * 12, -150), (150 + k * 6, -90), (150 + k * 4, -20)] for k in range(5)],
                        dark(hc), 1.4, spec["seed"] + 321, op=0.6))
    out.append(outline(rig.P(back), w=rig.w(3.6), seed=spec["seed"] + 330))
    return "".join(out)


def tukaram_front(spec, rig, L):
    hc = GREY_HAIR
    out = [fill(rig.P([(-170, -120), (-156, -150), (-120, -146), (-150, -110)]), hc, seed=spec["seed"] + 340)]
    out.append(fill(rig.P([(132, -100), (152, -96), (150, -30), (140, 0), (134, -40)]), hc, seed=spec["seed"] + 341))
    out.append(_strands(rig, [[(134 + k * 4, -100), (140 + k * 3, -50), (138 + k * 2, 0)] for k in range(4)], dark(hc), 1.3,
                        spec["seed"] + 342, op=0.6))
    out.append(gandhi_cap(spec, rig, L))
    return "".join(out)


def handlebar(spec, rig, L, ex):
    hc = GREY_HAIR
    sd = spec["seed"] + 360
    mc = np.array((-118, 118)) + np.array(spec["face"].get("mouth_off", (0, 0)))
    m = [mc + (-10, -32), mc + (20, -30), mc + (50, -22), mc + (76, -16), mc + (94, -30), mc + (102, -46), mc + (98, -22),
         mc + (78, -2), mc + (44, 6), mc + (12, 2), mc + (-12, 2), mc + (-36, 8), mc + (-58, 6), mc + (-70, -14), mc + (-60, -8),
         mc + (-42, -18), mc + (-26, -30)]
    out = [_shade_mass(rig.P(m), hc, L, rig, off=-rig.w(2), seed=sd)]
    for k in range(14):
        a = mc + (-56 + k * 10, -20 + abs(k - 6) * 1.5)
        out.append(fine(rig.P([a, a + (6, 14)]), w=rig.w(1.6), seed=sd + 1 + k, op=0.55))
    out.append(outline(rig.P(m), w=rig.w(3.0), seed=sd + 20, breaks=2))
    return "".join(out)


TUKARAM = dict(name="tukaram", seed=2000, skin=SKIN_OLD, hair_col=GREY_HAIR, brow_col="#8A857A",
               face=dict(fw=1.06, jaw=1.12, chin=-2, fh=0.94, clen=1.0, nose=dict(len=1.12, drop=10, bulb=1.35, hook=0.1),
                         stubble=1.0, age=1.0, brow_th=1.45, blush=0.6, mouth_off=(4, 6), eye_s=0.9, mouth_w=1.2, neckw=1.75),
               stubble_col="#8A857A", hair_back=tukaram_hair_back, hair_front=tukaram_front, facial_hair=handlebar,
               lip="#7A4234")


# ============================================================ PINU (10): two oiled plaits with red ribbons
def pinu_hair_back(spec, rig, L):
    hc = spec["hair_col"]
    sd = spec["seed"] + 400
    back = [(-130, -190), (-60, -244), (50, -252), (150, -206), (196, -120), (196, -20), (176, 40), (150, 30), (160, -100),
            (120, -170), (40, -206), (-60, -210)]
    out = [_shade_mass(rig.P(back), hc, L, rig, seed=sd)]
    # the plait behind the near ear, falling down the back
    pl = []
    for k in range(9):
        y = 30 + k * 34
        x = 176 - k * 4 + (8 if k % 2 else -8)
        pl.append((x, y))
    for k, (x, y) in enumerate(pl):
        seg = [(x - 20, y - 12), (x + 4, y - 22), (x + 22, y - 4), (x + 2, y + 18), (x - 18, y + 8)]
        out.append(_shade_mass(rig.P(seg), hc, L, rig, seed=sd + 10 + k))
        out.append(outline(rig.P(seg), w=rig.w(2.6), seed=sd + 30 + k, breaks=1))
    x, y = pl[-1]
    rib = [(x - 26, y + 24), (x - 2, y + 14), (x + 22, y + 26), (x + 30, y + 56), (x + 4, y + 36), (x - 20, y + 60)]
    out.append(fill(rig.P(rib), ACCENT, seed=sd + 50))
    out.append(outline(rig.P(rib), w=rig.w(2.6), seed=sd + 51))
    out.append(outline(rig.P(back), w=rig.w(4.0), seed=sd + 52, breaks=2))
    return "".join(out)


def pinu_hair_front(spec, rig, L):
    hc = spec["hair_col"]
    sd = spec["seed"] + 460
    mass = [(-164, -110), (-176, -160), (-150, -214), (-70, -254), (30, -262), (120, -234), (176, -170), (186, -90),
            (170, -30), (150, -60), (140, -140), (80, -196), (-6, -206), (-40, -196), (-90, -176), (-140, -140)]
    out = [_shade_mass(rig.P(mass), hc, L, rig, off=-rig.w(6), seed=sd, wav=rig.w(8))]
    out.append(line(rig.P([(-6, -206), (10, -240), (40, -262)]), w=rig.w(2.4), seed=sd + 1, op=0.85))   # centre parting
    curves = [[(-6 - k * 12, -206 + k * 3), (-60 - k * 10, -200 + k * 6), (-150 + k * 2, -150 + k * 6)] for k in range(8)]
    curves += [[(-6 + k * 14, -206), (80 + k * 6, -200 + k * 6), (150 + k * 2, -120 + k * 10)] for k in range(10)]
    out.append(clip(rig.P(mass), _strands(rig, curves, dark(hc), 1.5, sd + 10, op=0.65)
                    + line(rig.P([(-140, -200), (-60, -240), (20, -250)]), w=rig.w(5), seed=sd + 30, col="#6A5A50", op=0.5)))
    out.append(outline(rig.P(mass), w=rig.w(4.0), seed=sd + 31, breaks=3))
    out.append(_tufts(rig, mass[1:8], sd + 32, every=11))
    # a red ribbon tie at the near side, a stray wisp
    rib = [(150, -40), (176, -62), (196, -40), (176, -20)]
    out.append(fill(rig.P(rib), ACCENT, seed=sd + 40))
    out.append(outline(rig.P(rib), w=rig.w(2.4), seed=sd + 41))
    out.append(line(rig.P([(-158, -120), (-176, -96), (-164, -76)]), w=rig.w(2.0), seed=sd + 42, col=hc))
    return "".join(out)


PINU = dict(name="pinu", seed=3000, skin=SKIN_GIRL, hair_col=HAIR,
            face=dict(fw=1.0, jaw=0.86, chin=-6, fh=1.12, clen=0.88, nose=dict(len=0.82, drop=-4, bulb=0.9, hook=0.0),
                      eye_s=1.14, blush=1.3, freckles=True, brow_th=0.85, mouth_w=0.85, neckw=1.2),
            hair_back=pinu_hair_back, hair_front=pinu_hair_front, lip="#9A5244", earring=True)


CAST = {"kishan": KISHAN, "tukaram": TUKARAM, "pinu": PINU}


def head_svg(name, ex, x, y, s=1.0, facing=-1, L=(-0.5, -0.6), rot=0.0, **kw):
    spec = CAST[name] if isinstance(name, str) else name
    e = expr(ex) if isinstance(ex, str) else ex
    return head(spec, e, Rig(x, y, s, facing, rot), np.asarray(L, float), **kw)


# ============================================================ full figures
import body as B
import garments as G
from palette import KHAKI, NAVY as _NAVY

SHOULDER_N = (196, 360)     # near shoulder (local)
SHOULDER_F = (-166, 350)    # far shoulder (local)

TORSO = {
    "kishan": lambda rig, L, sd: G.shirt(rig, L, KHAKI, sd) + G.conductor_kit(rig, L, sd + 500),
    "tukaram": lambda rig, L, sd: G.shirt(rig, L, KHAKI, sd, pockets=True, epaulettes=True) + G.towel(rig, L, sd + 600),
    "pinu": lambda rig, L, sd: G.pinafore(rig, L, sd),
}
SLEEVE = {"kishan": (KHAKI, "short"), "tukaram": (KHAKI, "short"), "pinu": ("#DCD4C2", "short")}
ARM_LEN = {"kishan": (300, 270), "tukaram": (290, 260), "pinu": (250, 220)}


HEAD_SCALE = {"kishan": 1.14, "tukaram": 1.12, "pinu": 1.12}


def figure(name, ex, x, y, s=1.0, facing=-1, L=(-0.5, -0.6), pose=None, torso_rot=0.0, head_rot=0.0, head_off=(0, 0)):
    """Returns dict(char=svg, hands=svg, far=svg (far arm, behind the torso), anchors) for one character.
    pose: {"arm_n": dict(t=(lx, ly), bend=1, hand="grip", view="back", prop=None, ang=None),
           "arm_f": {...}}   targets in LOCAL units (relative to the face centre), facing-left convention."""
    spec = CAST[name]
    pose = pose or {}
    L = np.asarray(L, float)
    L = L / (np.linalg.norm(L) + 1e-9)
    rig = Rig(x, y, s, facing, torso_rot)
    hrig = Rig(*rig.p(head_off), s * HEAD_SCALE.get(name, 1.1), facing, torso_rot + head_rot)
    e = expr(ex) if isinstance(ex, str) else ex
    sd = spec["seed"]
    out = {"far": "", "char": "", "hands": "", "anchors": {}}
    col, sl = SLEEVE[name]
    l1, l2 = ARM_LEN[name]

    def do_arm(key, shoulder_l, seed):
        a = pose.get(key)
        if not a:
            return "", ""
        sh = np.array(rig.p(shoulder_l))
        tgt = np.array(rig.p(a["t"]))
        bend = a.get("bend", 1) * (1 if facing < 0 else -1)
        svg, el, wr, ang = B.arm(sh, tgt, l1 * s, l2 * s, bend, s, col, spec["skin"], L, seed, sleeve=sl)
        if a.get("ang") is not None:
            ang = np.radians(a["ang"]) if facing < 0 else np.pi - np.radians(a["ang"])
        side = a.get("side", 1) * (1 if facing < 0 else -1)
        hsvg, tips, P = B.hand(wr, ang, a.get("hand", "relax"), s * 1.3, spec["skin"], L, side=side, view=a.get("view", "back"),
                               seed=seed + 100, prop=a.get("prop"))
        out["anchors"][key] = dict(shoulder=sh, elbow=el, wrist=wr, ang=ang, tips=tips)
        return svg, hsvg

    fa, fh = do_arm("arm_f", SHOULDER_F, sd + 700)
    out["far"] = fa + fh
    torso = TORSO[name](rig, L, sd + 400)
    hd = head(spec, e, hrig, L)
    na, nh = do_arm("arm_n", SHOULDER_N, sd + 800)
    out["char"] = torso + hd + na
    out["hands"] = nh
    out["anchors"]["eyes"] = hrig.p((-90, -16))
    out["anchors"]["face"] = hrig.p((0, 0))
    return out
