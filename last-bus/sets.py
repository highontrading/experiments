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
import set_road as RD
import set_ghat as GH
import set_home as HM
import set_insert as INS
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
             "spillL": '<path d="M0,0 L300,0 L540,800 L0,1920Z" fill="#fff"/>',
             "spillR": '<path d="M1080,0 L780,0 L540,800 L1080,1920Z" fill="#fff"/>'}
    order = [("bg", "bg"), ("c2f", "dyn"), ("c2", "dyn"), ("c2h", "dyn"), ("c3", "dyn"), ("front", "front"), ("c1f", "dyn"), ("c1", "dyn"), ("c1h", "dyn"),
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


# ================================================================== ROAD: milestone 13 in the headlights
def road(st=None):
    st = dict(dict(rain=True, fog=0.7), **(st or {}))
    layers = {"bg": RD.bg(st), "front": RD.front(st)}
    masks = {"_glass": RD.glass(st), "_story": st.get("story_svg"), "beam": RD.beam(st)}
    order = [("bg", "bg"), ("c2f", "dyn"), ("c2", "dyn"), ("c2h", "dyn"), ("c3", "dyn"), ("front", "front"),
             ("c1f", "dyn"), ("c1", "dyn"), ("c1h", "dyn"), ("fx", "dyn")]

    def rig(M, slot_pos):
        key = dict(pos=RD.HEAD, col=(1.0, 0.93, 0.78), gain=1.35, r=1250, floor=0.05, cone=(-122, -58), soft=6.0,
                   spill=0.08)
        rims = {}
        for slot in ("c1", "c2", "c3"):
            rims[slot] = [((0.0, -1.0), -4, (0.6, 0.75, 0.85), 0.35), ((1.0, -0.2), -5, (0.7, 0.85, 0.95), 0.45)]
            rims[slot + "h"] = [((1.0, -0.2), -4, (0.7, 0.85, 0.95), 0.4)]
        return LT.Rig(key, amb=(0.20, 0.27, 0.36), cool=[], accent=[],
                      shadow=dict(scale=1.06, casters=["c1", "c1f", "c2", "c3", "fx"], halo=0.25, strength=0.85),
                      outside_gain=1.25, motes=0, rims=rims, haze=0.22, haze_col=(0.26, 0.32, 0.36),
                      beam=dict(mask=LT.gblur(M["beam"], 60), col=(0.30, 0.30, 0.26), gain=0.35),
                      layer_gain={"front": {"key": 1.1}})
    return SetSpec("road", layers, masks, order, rig, RD.HEAD)


# ================================================================== GHAT: wide establishing, bus on the hairpins
def ghat(st=None):
    st = dict(dict(rain=True, fog=0.7), **(st or {}))
    layers = {"bg": GH.bg(st), "front": GH.front(st)}
    masks = {"_glass": None, "_story": None}
    order = [("bg", "bg"), ("c1", "dyn"), ("fx", "dyn"), ("front", "front")]

    def rig(M, slot_pos):
        key = dict(pos=GH.KEYP, col=(0.62, 0.72, 0.82), gain=0.9, r=1500, floor=0.25, cone=None)
        return LT.Rig(key, amb=(0.22, 0.28, 0.36), cool=[], accent=[], shadow=dict(scale=1.02, casters=[], halo=0.1),
                      outside_gain=1.0, motes=0, haze=0.18, haze_col=(0.2, 0.26, 0.3))
    return SetSpec("ghat", layers, masks, order, rig, GH.KEYP)


# ================================================================== HOME: kerosene lamp night
def home(st=None):
    st = dict(st or {})
    layers = {"bg": HM.home_bg(st), "quilt": HM.quilt(st) if st.get("cot") else "", "table": HM.home_table(st)}
    layers = {k: v for k, v in layers.items() if v}
    masks = {"_glass": None, "_story": st.get("story_svg"), "flame": HM.home_flame(st),
             "door": '<path d="M0,420 L250,420 L250,1560 L0,1560Z" fill="#fff"/>'}
    order = [("bg", "bg"), ("c3", "dyn"), ("quilt", "front"), ("c2f", "dyn"), ("c2", "dyn"), ("c2h", "dyn"),
             ("c1f", "dyn"), ("c1", "dyn"), ("table", "front"), ("c1h", "dyn"), ("fx", "dyn"), ("flame", "emissive")]
    dawn = st.get("dawn")

    def rig(M, slot_pos):
        key = dict(pos=HM.LAMP, col=(1.05, 0.70, 0.36), gain=1.3, r=520, floor=0.06 if not dawn else 0.12, cone=None)
        rims = _resolve_rims(_rims(None, (-1.0, 0.0)), HM.LAMP, slot_pos)
        cool = [dict(mask=M["door"], col=(0.20, 0.30, 0.42) if dawn else (0.05, 0.08, 0.12), blur=120, gain=1.4)]
        return LT.Rig(key, amb=(0.16, 0.18, 0.26) if not dawn else (0.26, 0.32, 0.42), cool=cool, accent=[],
                      shadow=dict(scale=1.5, casters=["c1", "c1f", "c2", "c2f", "c3"], halo=0.3, strength=0.9,
                                  drop={"c1h": (-6, 12, 0.45, 6), "fx": (-6, 10, 0.4, 4)}),
                      outside_gain=1.0, motes=30, rims=rims, haze=0.05,
                      layer_gain={"table": {"key": 1.0}})
    return SetSpec("home", layers, masks, order, rig, HM.LAMP,
                   glows=[dict(pos=HM.LAMP, col=(1.0, 0.72, 0.38), core=14, mid=70, far=320, gains=(1.3, 0.3, 0.12))])


# ================================================================== DEPOT: Shinde's office, morning
def depot(st=None):
    st = dict(st or {})
    layers = {"bg": HM.depot_bg(st), "desk": HM.depot_desk(st)}
    x0, y0, x1, y1 = HM.WIN_D
    masks = {"_glass": f'<path d="M{x0},{y0} L{x1},{y0} L{x1},{y1} L{x0},{y1}Z" fill="#fff"/>', "_story": None}
    order = [("bg", "bg"), ("c1f", "dyn"), ("c1", "dyn"), ("c2f", "dyn"), ("c2", "dyn"), ("c3", "dyn"), ("desk", "front"),
             ("c1h", "dyn"), ("c2h", "dyn"), ("fx", "dyn")]

    def rig(M, slot_pos):
        key = dict(pos=HM.DEPOT_KEY, col=(1.0, 0.92, 0.78), gain=1.1, r=900, floor=0.25, cone=None)
        rims = _resolve_rims(_rims(None, (1.0, 0.0)), HM.DEPOT_KEY, slot_pos)
        return LT.Rig(key, amb=(0.40, 0.42, 0.44), cool=[], accent=[],
                      shadow=dict(scale=1.2, casters=["c1", "c1f", "c2", "c2f", "c3"], halo=0.25, strength=0.6,
                                  drop={"c1h": (6, 12, 0.4, 6), "c2h": (6, 12, 0.4, 6), "fx": (6, 10, 0.4, 4)}),
                      outside_gain=1.05, motes=60, rims=rims, shaft_origin=(-300, -200), haze=0.04)
    return SetSpec("depot", layers, masks, order, rig, HM.DEPOT_KEY)


# ================================================================== INSERT: paper and object close-ups
def insert(st=None):
    st = dict(st or {})
    obj = st.get("obj")
    layers = {"bg": INS.surface(st)}
    if obj:
        layers["obj"] = INS.OBJECTS[obj](st)
    masks = {"_glass": None, "_story": st.get("story_svg")}
    order = [("bg", "bg"), ("c1f", "dyn"), ("obj", "mid"), ("c1", "dyn"), ("c1h", "dyn"), ("fx", "dyn")]
    road_ = st.get("surface") == "road"
    kp = (540, 2300) if road_ else tuple(st.get("key", INS.KEY))

    def rig(M, slot_pos):
        warm = (1.0, 0.93, 0.8) if road_ else (1.02, 0.76, 0.46)
        key = dict(pos=kp, col=warm, gain=st.get("gain", 1.15), r=1400 if road_ else 900, floor=0.12, cone=None)
        return LT.Rig(key, amb=(0.30, 0.32, 0.40), cool=[], accent=[],
                      shadow=dict(scale=1.03, casters=["c1", "c1f", "fx"], halo=0.35, strength=0.8,
                                  drop={"c1h": (12, 22, 0.5, 10), "fx": (10, 18, 0.5, 8)}),
                      outside_gain=1.0, motes=20, haze=0.0,
                      layer_gain={"obj": {"key": 1.0, "amb": 1.1}})
    return SetSpec("insert", layers, masks, order, rig, kp)


REGISTRY = {"cab": cab, "aisle": aisle, "seat": seat, "road": road, "ghat": ghat, "home": home, "depot": depot,
            "insert": insert}
