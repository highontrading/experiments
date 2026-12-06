"""Set registry: every location exposes make(st) -> SetSpec with its static layers, masks, draw order (with dynamic
character slots), and light rig. Shots fill the slots:

    c1 / c1f / c1h : the lead character in the shot (body, far arm, near hand)      (lit as the main subject)
    c2 / c2f / c2h : the second character
    c3             : a third character / extra (no separate hand slot)
    fx             : free dynamic layer (props that move: a coin, a ticket, a drum stick), lit like hands

Key light position for each set: SetSpec.key (design px). Use sets.L_for(spec, (x, y)) for a character's light vector.
"""
import numpy as np
import set_cab as CAB
import set_aisle as AIS
import light as LT

WARM_KEY = (1.02, 0.74, 0.42)
AMB_NIGHT = (0.28, 0.36, 0.50)


class SetSpec:
    def __init__(self, name, layers, masks, order, rig_fn, key, glows=(), story=None):
        self.name, self.layers, self.masks, self.order, self.rig_fn, self.key = name, layers, masks, order, rig_fn, key
        self.glows = list(glows)
        self.story = story


def L_for(spec, pos):
    v = np.subtract(spec.key, pos).astype(float)
    return v / (np.linalg.norm(v) + 1e-9)


def _rims(key_dir_slots, cool_dir, warm=(1.0, 0.72, 0.4), cool=(0.55, 0.75, 0.9)):
    """standard rims for the character slots: warm toward the key (per-slot direction filled at runtime) + cool"""
    out = {}
    for slot in ("c1", "c2", "c3"):
        out[slot] = [("KEY", -5, warm, 0.55), (cool_dir, -4, cool, 0.5)]
        out[slot + "h"] = [("KEY", -4, warm, 0.6)]
        out[slot + "f"] = [("KEY", -4, warm, 0.4)]
    out["fx"] = [("KEY", -3, warm, 0.5)]
    return out


def _resolve_rims(rims, key, slot_pos):
    """replace the 'KEY' placeholder by the direction from each slot's position toward the key light"""
    res = {}
    for slot, lst in rims.items():
        p = slot_pos.get(slot[:2], (540, 960))
        v = np.subtract(key, p).astype(float)
        v = v / (np.linalg.norm(v) + 1e-9)
        res[slot] = [((v[0], v[1]) if d == "KEY" else d, w, c, a) for (d, w, c, a) in lst]
    return res


# ================================================================== CAB
def cab(st=None):
    st = CAB.S(st)
    layers = {"bg": CAB.bg(st) + CAB.pull_cord(680, 432), "wheel": CAB.wheel(st), "hump": CAB.hump(st),
              "items": CAB.items(st), "pole": CAB.pole(st), "lamp": CAB.lamp(st)}
    masks = {"_glass": CAB.glass_mask(st), "_story": CAB.story_woman() if st.get("story") else None,
             "spill": CAB.window_spill(st), "door": CAB.door_spill(st), "lampin": CAB.lamp_inner(st)}
    order = [("bg", "bg"), ("c2f", "dyn"), ("c2", "dyn"), ("wheel", "mid"), ("c2h", "dyn"), ("c1f", "dyn"), ("c1", "dyn"),
             ("c3", "dyn"), ("hump", "front"), ("items", "items"), ("c1h", "dyn"), ("fx", "dyn"), ("pole", "mid"),
             ("lamp", "fixture"), ("lampin", "emissive")]

    def rig(M, slot_pos):
        key = dict(pos=CAB.BULB, col=WARM_KEY, gain=1.25, r=520, floor=0.20, cone=(62, 170), soft=1.1, spill=0.42)
        rims = _resolve_rims(_rims(None, (1.0, 0.1)), CAB.BULB, slot_pos)
        return LT.Rig(key, amb=AMB_NIGHT,
                      cool=[dict(mask=M["spill"], col=(0.10, 0.17, 0.24), blur=40, gain=1.6),
                            dict(mask=M["door"], col=(0.06, 0.10, 0.15), blur=50, gain=1.0)],
                      accent=[dict(pos=CAB.STOP, col=(1.0, 0.16, 0.10), r=150, gain=0.55 if st.get("stop_lamp") else 0.0)],
                      shadow=dict(scale=1.38, casters=["c1", "c1f", "c2", "c2f", "c3"], halo=0.32,
                                  drop={"c1h": (-10, 12, 0.45, 6), "c2h": (-8, 10, 0.4, 5), "fx": (-8, 10, 0.4, 4)},
                                  contact=(-6, 12)),
                      outside_gain=1.55, motes=70, shaft_origin=(1500, 1400), rims=rims,
                      bounce=dict(layers=["c1h", "c1"], y=1560, col=(0.9, 0.6, 0.32), gain=0.35, reach=500),
                      layer_gain={"c1": {"key": 1.05}, "c1h": {"key": 1.15, "accent": 1.6}, "c2": {"key": 0.95},
                                  "wheel": {"key": 0.6}})
    glows = [dict(pos=(CAB._shade_pts()[1][0] + 6, CAB._shade_pts()[1][1] - 5), col=(1.0, 0.85, 0.6), core=16, mid=60, far=200,
                  gains=(0.9, 0.12, 0.04), mask="lamp")]
    if st.get("stop_lamp"):
        glows.append(dict(pos=CAB.STOP, col=(1.0, 0.16, 0.10)))
    return SetSpec("cab", layers, masks, order, rig, CAB.BULB, glows)


# ================================================================== AISLE (looking back)
def aisle(st=None):
    st = dict(st or {})
    k_from = st.get("row", 3)
    layers = {"bg": AIS.bg(st), "front": AIS.front_rows(k_from, st)}
    masks = {"_glass": AIS.glass_mask(st), "_story": st.get("story_svg"), "bulbs": AIS.bulb_cores(st),
             "spillL": '<path d="M0,0 L300,0 L540,760 L0,1920Z" fill="#fff"/>',
             "spillR": '<path d="M1080,0 L780,0 L540,760 L1080,1920Z" fill="#fff"/>'}
    order = [("bg", "bg"), ("c2", "dyn"), ("c3", "dyn"), ("front", "front"), ("c1f", "dyn"), ("c1", "dyn"), ("c1h", "dyn"),
             ("fx", "dyn"), ("bulbs", "emissive")]

    def rig(M, slot_pos):
        key = dict(pos=AIS.BULB, col=WARM_KEY, gain=1.2, r=430, floor=0.18, cone=(8, 172), soft=1.5, spill=0.25,
                   flicker=0.04)
        rims = _resolve_rims(_rims(None, (-1.0, 0.0)), AIS.BULB, slot_pos)
        return LT.Rig(key, amb=AMB_NIGHT,
                      cool=[dict(mask=M["spillL"], col=(0.08, 0.13, 0.19), blur=60, gain=1.2),
                            dict(mask=M["spillR"], col=(0.08, 0.13, 0.19), blur=60, gain=1.2)],
                      accent=[dict(pos=AIS.EXIT, col=(1.0, 0.16, 0.10), r=110, gain=0.35)],
                      shadow=dict(scale=1.25, casters=["c1", "c1f", "c2", "c3"], halo=0.3,
                                  drop={"c1h": (-6, 14, 0.4, 6), "fx": (-6, 12, 0.4, 4)}),
                      outside_gain=1.4, motes=50, rims=rims, haze=0.12, haze_col=(0.18, 0.22, 0.26),
                      layer_gain={"c2": {"key": 0.8, "cool": 1.2}, "c3": {"key": 0.8, "cool": 1.2}})
    glows = [dict(pos=EXITP, col=(1.0, 0.16, 0.10), core=20, mid=50, far=160, gains=(0.5, 0.15, 0.04))
             for EXITP in [AIS.EXIT]]
    return SetSpec("aisle", layers, masks, order, rig, AIS.BULB, glows)


# ================================================================== SEAT close-up by the window
def seat(st=None):
    st = dict(st or {})
    layers = {"bg": AIS.seat_bg(st), "front": AIS.seat_front(st)}
    masks = {"_glass": AIS.seat_glass(st), "_story": st.get("story_svg"), "spill": AIS.seat_spill(st)}
    order = [("bg", "bg"), ("c2", "dyn"), ("c1f", "dyn"), ("c1", "dyn"), ("c1h", "dyn"), ("fx", "dyn"), ("front", "front")]

    def rig(M, slot_pos):
        key = dict(pos=AIS.SEAT_BULB, col=WARM_KEY, gain=1.15, r=600, floor=0.2, cone=(95, 200), soft=1.2, spill=0.3)
        rims = _resolve_rims(_rims(None, (-1.0, 0.1)), AIS.SEAT_BULB, slot_pos)
        return LT.Rig(key, amb=AMB_NIGHT, cool=[dict(mask=M["spill"], col=(0.10, 0.17, 0.24), blur=50, gain=1.7)],
                      shadow=dict(scale=1.15, casters=["c1", "c1f", "c2"], halo=0.34, drop={"c1h": (-6, 12, 0.45, 6)}),
                      outside_gain=1.5, motes=40, rims=rims, shaft_origin=(-600, 300),
                      layer_gain={"c1": {"cool": 1.3}})
    return SetSpec("seat", layers, masks, order, rig, AIS.SEAT_BULB)


REGISTRY = {"cab": cab, "aisle": aisle, "seat": seat}
