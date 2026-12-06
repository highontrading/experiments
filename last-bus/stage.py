"""Stage: turn a SetSpec + character SVGs into a finished frame.

    stg = Stage(sets.cab(st), slot_pos={"c1": (x, y), "c2": (x, y)})   # builds + lights the static plate (cached)
    img2x = stg.frame({"c1": svg, "c1h": svg, ...}, flicker=1.0)
    out = stg.finish(img2x, cam=(1.0, 540, 960), grain_seed=frame_no, cap=(words, red))
"""
import hashlib
import numpy as np
from raster import rasterize, rasterize_mem
import light as LT


def _ras(svg, name):
    return rasterize(svg, name)


class Stage:
    def __init__(self, spec, slot_pos=None, tag=""):
        self.spec = spec
        self.slot_pos = slot_pos or {}
        R = {}
        for name, svg in spec.layers.items():
            R[name] = _ras(svg, f"{spec.name}{tag}_{name}")
        M = {}
        for name, svg in spec.masks.items():
            if svg is None:
                continue
            m = _ras(svg, f"{spec.name}{tag}_m_{name}")
            M[name] = m[..., 3]
        if "_glass" in M:
            R["_glass"] = M["_glass"]
        if "_story" in M:
            R["_story"] = M["_story"]
        # emissive masks named in the order become warm light layers
        for name, kind in spec.order:
            if kind == "emissive" and name in M:
                col = np.array(spec.__dict__.get("emissive_col", {}).get(name, (0.95, 0.74, 0.42)), np.float32) * 0.9
                R[name] = np.concatenate([np.ones(M[name].shape + (3,), np.float32) * col, M[name][..., None]], 2)
        self.rig = spec.rig_fn(M, self.slot_pos)
        self.S = LT.Static(self.rig, R, spec.order)
        adds = []
        for g in spec.glows:
            z = np.zeros((LT.HH, LT.WW, 3), np.float32)
            mask = R[g["mask"]][..., 3] if g.get("mask") in R else None
            z = LT.glow(z, g["pos"], g["col"], core=g.get("core", 9.0), mid=g.get("mid", 60.0), far=g.get("far", 220.0),
                        gains=g.get("gains", (1.2, 0.22, 0.05)), mask=mask)
            adds.append(z)
        self.S.prepare(adds)
        self.S.slim()

    def frame(self, dyn_svgs, flicker=1.0, story_shift=(0, 0), story_gain=1.0, extra_add=None, tag=""):
        dyn = {}
        glow = None
        for name, svg in dyn_svgs.items():
            if svg and name == "glow":
                glow = rasterize_mem(svg)
            elif svg:
                dyn[name] = rasterize_mem(svg)
        img = self.S.frame(dyn, flicker=flicker, story_shift=story_shift, story_gain=story_gain, extra_add=extra_add)
        if glow is not None:      # emissive dynamic shapes (lit windows, headlights, torch): added light + a soft halo
            a = glow[..., 3:4]
            em = glow[..., :3] * a
            small = em[::4, ::4]
            halo = LT.gblur(small, 10) * 0.9 + LT.gblur(small, 40) * 0.6
            from PIL import Image as _I
            hh, ww = img.shape[:2]
            halo = np.stack([np.asarray(_I.fromarray(halo[..., c]).resize((ww, hh), _I.BILINEAR)) for c in range(3)], 2)
            img = img * (1 - a) + em * 1.25 + halo
        return img

    @staticmethod
    def finish(img2x, cam=(1.0, 540, 960), grain_seed=0, cap=None):
        out = LT.finish(LT.camera(img2x, cam), grain_seed=grain_seed)
        if cap:
            words, red = cap
            out = LT.caption(out, words, red=red)
        return out
