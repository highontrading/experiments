"""Smoke-test the deep sets: EPISODE_DIR=episodes/show01 python3 tools/set_test.py OUT name..."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from PIL import Image
import epi, looks, cine, deep as DP
import ksets2 as K
from shotkit import stand
import render as R

SH = epi._load("episode_shots_mod", os.path.join(epi.EP_DIR, "shots.py"))


def run(svg, fg, cam, look, t=1.0):
    planes = DP.split_planes(svg)
    lk = looks.get(look, list(looks.LIGHTS))
    return cine.frame(planes, fg, None, cam, lk, t=t, seed=1)


def T(name):
    looks.LIGHTS.clear()
    t = 1.3
    if name == "clear_dawn":
        return run(K.clearing(t, "dawn", "closed"), None, (0.7, 560, 1520), "dawn")
    if name == "clear_night":
        svg = K.clearing(t, "night", "show", show=lambda tt: SH.show_puppet(tt, x=40), torches=[(200, 2000), (1500, 2000)])
        return run(svg, K.crowd(t, t), (0.72, 760, 1700), "night")
    if name == "stage":
        return run(K.stage_front(t, 1.0, "well", True, lambda tt: SH.show_puppet(tt, x=40)), None, (1.05, 520, 940), "night")
    if name == "well":
        return run(K.well(t, "dawn"), None, (0.85, 520, 1450), "day")
    if name == "door":
        da, _ = stand("dadi", {"head": -6}, "stern", 440, 1600, 1.1, t=t)
        return run(K.doorstep(t, "dusk"), da, (0.78, 560, 1160), "dusk")
    if name == "room":
        return run(K.room(t, True, drawings=3, tinbox=True, gramophone=True, record_spin=t), None, (0.7, 540, 1400), "lamp")
    if name == "inside":
        return run(K.booth_inside(t, lamp=(540, 1500)), None, (0.9, 540, 1150), "lamp")
    if name == "under":
        return run(K.under_stage(t, 0.6, 1.0, lamp=(900, 1700)), None, (0.85, 640, 1500), "lamp")


def T2(name):
    looks.LIGHTS.clear()
    if name == "well_dawn":
        return run(K.well(1.3, "dawn"), None, (0.85, 520, 1450), "dawn")


if __name__ == "__main__":
    od = sys.argv[1]
    for n in sys.argv[2:]:
        t0 = time.time()
        try:
            img = T(n) if n in ("clear_dawn","clear_night","stage","well","door","room","inside","under") else T2(n)
            Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(os.path.join(od, n + ".jpg"), quality=88)
            print("ok", n, round(time.time() - t0, 1))
        except Exception as e:
            import traceback; traceback.print_exc(); print("FAIL", n)

