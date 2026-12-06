"""HERO FRAME 1: the cab. Night 1, the moment Kishan pulls the bell: the woman waves at milestone 13 in the
headlights; Tukaram says 'Don't'; on the wall by the notice, a second shadow stands beside Kishan's."""
import sys, os, time
import numpy as np
from raster import rasterize, save
import set_cab as C
from cast import figure
from body import coin_prop, punch_prop
import light as LT

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(OUT, exist_ok=True)


def unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def scene(st, kpose="pull", kex="uneasy", tex="warning"):
    KF = (486, 790)
    TF = (850, 1110)
    Lk = unit(np.subtract(C.BULB, KF))
    Lt = unit(np.subtract(C.BULB, TF))
    kis = figure("kishan", kex, KF[0], KF[1], 0.80, +1, Lk,
                 pose={"arm_f": dict(t=(-250, -400), bend=-1, hand="grip", view="palm", ang=-80),
                       "arm_n": dict(t=(-40, 820), bend=1, hand="pinch", prop=punch_prop(), ang=-20)})
    tuk = figure("tukaram", tex, TF[0], TF[1], 0.72, +1, Lt, head_rot=-6,
                 pose={"arm_n": dict(t=(-128, 400), bend=1, hand="grip", view="back", ang=-80),
                       "arm_f": dict(t=(-150, 600), bend=-1, hand="grip", view="back", ang=-70)})
    return kis, tuk


def build(st, kis, tuk):
    R = {}
    R["bg"] = rasterize(C.bg(st) + C.pull_cord(680, 432), "cab_bg")
    R["_glass"] = rasterize(C.glass_mask(st), "cab_glass")[..., 3]
    R["_story"] = rasterize(C.story_woman(), "cab_story")[..., 3]
    R["wheel"] = rasterize(C.wheel(st), "cab_wheel")
    R["hump"] = rasterize(C.hump(st), "cab_hump")
    R["items"] = rasterize(C.items(st), "cab_items")
    R["pole"] = rasterize(C.pole(st), "cab_pole")
    R["lamp"] = rasterize(C.lamp(st), "cab_lamp")
    m = rasterize(C.lamp_inner(st), "cab_lampin")
    R["lampin"] = np.concatenate([np.ones_like(m[..., :3]) * np.array([0.95, 0.74, 0.42], np.float32) * 0.9, m[..., 3:]], 2)
    spill = rasterize(C.window_spill(st), "cab_spill")[..., 3]
    door = rasterize(C.door_spill(st), "cab_doorspill")[..., 3]
    dyn = {"tuk": rasterize(tuk["far"] + tuk["char"], "cab_tuk"), "tukh": rasterize(tuk["hands"], "cab_tukh"),
           "kisf": rasterize(kis["far"], "cab_kisf"), "kis": rasterize(kis["char"], "cab_kis"),
           "kish": rasterize(kis["hands"], "cab_kish")}
    return R, spill, door, dyn


def rig(spill, door, st):
    key = dict(pos=C.BULB, col=(1.02, 0.74, 0.42), gain=1.25, r=520, floor=0.20, cone=(62, 170), soft=1.1, spill=0.42)
    accent = [dict(pos=C.STOP, col=(1.0, 0.16, 0.10), r=150, gain=0.55 if st.get("stop_lamp") else 0.0)]
    return LT.Rig(key, amb=(0.28, 0.36, 0.50),
                  cool=[dict(mask=spill, col=(0.10, 0.17, 0.24), blur=40, gain=1.6),
                        dict(mask=door, col=(0.06, 0.10, 0.15), blur=50, gain=1.0)],
                  accent=accent, shadow=dict(scale=1.38, casters=["kis", "kisf", "tuk"], halo=0.32,
                                             drop={"kish": (-10, 12, 0.45, 6), "tukh": (-8, 10, 0.4, 5)}, contact=(-6, 12)),
                  outside_gain=1.55, motes=70, shaft_origin=(1500, 1400),
                  rims={"kis": [((-0.46, -0.89), -5, (1.0, 0.72, 0.4), 0.55), ((1.0, 0.1), -4, (0.55, 0.75, 0.9), 0.55)],
                        "kish": [((-0.4, -0.9), -4, (1.0, 0.75, 0.45), 0.6)],
                        "tuk": [((0.15, -1.0), -5, (1.0, 0.72, 0.4), 0.5), ((1.0, -0.2), -5, (0.55, 0.75, 0.9), 0.6)],
                        "tukh": [((1.0, -0.2), -4, (0.55, 0.75, 0.9), 0.5)]},
                  bounce=dict(layers=["kish", "kis"], y=1560, col=(0.9, 0.6, 0.32), gain=0.35, reach=500),
                  layer_gain={"kis": {"key": 1.05}, "kish": {"key": 1.15, "accent": 1.6}, "tuk": {"key": 0.95},
                              "wheel": {"key": 0.6}})


ORDER = [("bg", "bg"), ("tuk", "dyn"), ("wheel", "mid"), ("tukh", "dyn"), ("kisf", "dyn"), ("kis", "dyn"),
         ("hump", "front"), ("items", "items"), ("kish", "dyn"), ("pole", "mid"), ("lamp", "fixture"), ("lampin", "emissive")]


def render(st, name="hero_cab", cap=("I", "PULLED", "THE", "BELL."), red=("BELL.",), **kw):
    t0 = time.time()
    kis, tuk = scene(st, **kw)
    R, spill, door, dyn = build(st, kis, tuk)
    r = rig(spill, door, st)
    S = LT.Static(r, R, ORDER, paint_cfg={"kis": None})
    t1 = time.time()
    img = S.frame(dyn)
    if st.get("stop_lamp"):
        img = LT.glow(img, C.STOP, (1.0, 0.16, 0.10))
    bx, by = C._shade_pts()[1]
    img = LT.glow(img, (bx + 6, by - 5), (1.0, 0.85, 0.6), core=16, mid=60, far=200, gains=(0.9, 0.12, 0.04),
                  mask=R["lamp"][..., 3])
    t2 = time.time()
    fin = LT.finish(LT.camera(img, (1.0, 540, 960)))
    save(fin, os.path.join(OUT, f"{name}_clean.png"))
    if cap:
        fin = LT.caption(fin, list(cap), red=red)
    save(fin, os.path.join(OUT, f"{name}.png"))
    save(fin, os.path.join(OUT, f"{name}_phone.jpg"), (540, 960))
    print(f"static {t1 - t0:.1f}s frame {t2 - t1:.1f}s total {time.time() - t0:.1f}s")
    return S


if __name__ == "__main__":
    st = C.S(dict(waver="woman", stop_lamp=True, mirror="woman"))
    render(st)
