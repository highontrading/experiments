#!/usr/bin/env python3
"""Build the cast from MakeHuman data: shape, face, clothes, hair strands and a pose.

    python3 people.py kishan tukaram pinu        # writes baked/people/<name>.json|bin

Local space: metres, y up, facing +z, feet on y = 0. The person's left hand is at +x.
"""
import json
import os
import sys

import numpy as np
from scipy.spatial import cKDTree

from bake_figure import BODY, N_BODY, align, quad_normals, rot, split_uv, tris, unit
from cast import CAST, POSES
from packs import load_pack

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "baked", "people")
BASE_META, BASE = load_pack(os.path.join(BODY, "base.pack"))
TARGET_META, TARGETS = load_pack(os.path.join(BODY, "targets.pack"))


def target(name):
    """Vertex ids and offsets of one MakeHuman shape target."""
    start, count, scale = TARGET_META["targets"][name]
    s = slice(start, start + count)
    idx = np.cumsum(TARGETS["idx"][s].astype(np.int64)) & 0xFFFF
    words = [TARGETS[c + "hi"][s].astype(np.int64) << 8 | TARGETS[c + "lo"][s] for c in "xyz"]
    d = np.stack([(np.cumsum(w) & 0xFFFF).astype(np.uint16).astype(np.int16) for w in words], 1)
    return idx, d * scale * 0.1


class Person:
    def __init__(self, spec):
        self.spec = spec
        rest = BASE["positions"].reshape(-1, 3).astype(float) * 0.1
        for name, w in {**spec["shape"], **spec.get("face", {})}.items():
            for n in self.sides(name):
                i, d = target(n)
                np.add.at(rest, i, d * w)
        rest *= spec.get("scale", 1)
        rest[:, 1] -= rest[:N_BODY, 1].min()
        self.rest = rest
        self.bones = BASE_META["bones"]
        self.index = {b["name"]: i for i, b in enumerate(self.bones)}
        joints = BASE_META["joints"]
        self.head = np.array([rest[joints[b["head"]]].mean(0) for b in self.bones])
        self.tail = np.array([rest[joints[b["tail"]]].mean(0) for b in self.bones])
        self.parent = [self.index[b["parent"]] if b["parent"] else -1 for b in self.bones]
        off, n = BASE["wOff"].astype(int), len(rest)
        self.weights = np.zeros((n, len(self.bones)), np.float32)
        owner = np.repeat(np.arange(n), np.diff(off))
        np.add.at(self.weights, (owner, BASE["wBone"].astype(int)), BASE["wVal"].astype(np.float32))
        self.weights /= np.maximum(self.weights.sum(1, keepdims=True), 1e-9)
        fv = BASE["faceVerts"].reshape(-1, 4).astype(int)
        keep = (fv < N_BODY).all(1)
        self.quads, self.quad_uv = fv[keep], BASE["faceUVs"].reshape(-1, 4).astype(int)[keep]
        self.uv = BASE["uvs"].reshape(-1, 2)

    @staticmethod
    def sides(name):
        """'eyes/*-eye-bag-incr' stands for both sides; 'expression/x-*-y' too."""
        if "*" not in name:
            return [name]
        long_form = name.startswith("expression")
        return [name.replace("*", s) for s in (("left", "right") if long_form else ("l", "r"))]

    def express(self, face):
        for name, w in face.items():
            for n in self.sides("expression/units/caucasian/" + name):
                i, d = target(n)
                np.add.at(self.rest, i, d * w * self.spec.get("scale", 1))

    def set_pose(self, pose):
        """pose: {bone: direction} aims a bone; {bone: (rx, ry, rz)} turns it, in radians."""
        n = len(self.bones)
        R, T = np.tile(np.eye(3), (n, 1, 1)), np.zeros((n, 3))
        done, order = set(), []
        while len(order) < n:
            for i, p in enumerate(self.parent):
                if i not in done and (p == -1 or p in done):
                    done.add(i)
                    order.append(i)
        for i in order:
            p, name = self.parent[i], self.bones[i]["name"]
            Rp = R[p] if p >= 0 else np.eye(3)
            head = Rp @ self.head[i] + T[p] if p >= 0 else self.head[i] + np.array(pose.get("move", (0, 0, 0)))
            Ri, act = Rp, pose.get(name)
            if isinstance(act, list):                       # aim, with an optional roll about the bone
                Ri = align(Rp @ (self.tail[i] - self.head[i]), act[:3]) @ Rp
                if len(act) > 3:
                    Ri = rot(act[:3], act[3]) @ Ri
            elif isinstance(act, tuple):
                Ri = Rp @ rot([0, 1, 0], act[1]) @ rot([1, 0, 0], act[0]) @ rot([0, 0, 1], act[2])
            elif name.startswith("finger") and name[-1] in "LR":
                side = name[-1]
                amount = pose.get(("curl", side), 0.25)
                if name[6] != "1" and name[8] in "123":
                    palm = self.head[self.index[f"finger2-1.{side}"]] - self.head[self.index[f"finger5-1.{side}"]]
                    axis = palm * (1 if side == "L" else -1)
                    Ri = Rp @ rot(axis, amount * (1.1 if name[8] == "2" else 0.8))
                elif name[6] == "1":
                    Ri = Rp @ rot([0, 1, 0], (-0.3 if side == "L" else 0.3) * amount)
            R[i], T[i] = Ri, head - Ri @ self.head[i]
        self.R, self.T = R, T

    def skin(self, p, w):
        out = np.zeros_like(p)
        for b in range(len(self.bones)):
            m = w[:, b] > 1e-4
            if m.any():
                out[m] += w[m, b:b + 1] * (p[m] @ self.R[b].T + self.T[b])
        return out

    def proxy(self, name):
        """A garment, hairstyle or eye mesh fitted to this body, in rest and in pose."""
        meta, a = load_pack(os.path.join(BODY, "proxies", name + ".pack"))
        refs, w = a["refs"].reshape(-1, 3).astype(int), a["weights"].reshape(-1, 3)
        span = [0.1 if s is None else abs(self.rest[s[0], k] - self.rest[s[1], k]) / s[2] for k, s in enumerate(meta["scale"])]
        rest = np.einsum("nk,nkj->nj", w, self.rest[refs]) + a["offsets"].reshape(-1, 3) * np.array(span)
        weights = np.einsum("nk,nkb->nb", np.clip(w, 0, 1), self.weights[refs])
        weights /= np.maximum(weights.sum(1, keepdims=True), 1e-9)
        sizes = a["faceSizes"].astype(int)
        start = np.cumsum(sizes) - sizes
        corner = start[:, None] + np.minimum(np.arange(4)[None], sizes[:, None] - 1)     # a triangle repeats its last corner
        quads, uvs = a["faceVerts"].astype(int)[corner], a["faceUVs"].astype(int)[corner]
        return dict(rest=rest, weights=weights, quads=quads, quad_uv=uvs, uv=a["uvs"].reshape(-1, 2),
                    hides=a["deleteVerts"].astype(int))


def exact_roots(p, n, q, where, count, rng):
    """Roots that follow `where` itself rather than its value at the middle of each face."""
    corner = np.max([where(p[q[:, k]], n[q[:, k]]) for k in range(4)] + [where(p[q].mean(1), n[q].mean(1))], 0).astype(float)
    grid = [((i + .5) / 4, (j + .5) / 4) for i in range(4) for j in range(4)]
    blend = lambda v, c, a, b: (v[c[:, 0]] * (1 - a) + v[c[:, 1]] * a) * (1 - b) + (v[c[:, 3]] * (1 - a) + v[c[:, 2]] * a) * b
    top = np.maximum(corner, np.max([where(blend(p, q, a, b), blend(n, q, a, b)) for a, b in grid], 0))
    area = np.linalg.norm(np.cross(p[q[:, 2]] - p[q[:, 0]], p[q[:, 3]] - p[q[:, 1]]), axis=1) / 2
    chance = area * (top > 0)
    picks, have = [], 0
    while have < count:
        pick = rng.choice(len(q), count * 2, p=chance / chance.sum())
        a, b = rng.random((2, len(pick), 1))
        keep = rng.random(len(pick)) * top.max() < where(blend(p, q[pick], a, b), blend(n, q[pick], a, b))
        picks.append((pick[keep], a[keep], b[keep]))
        have += keep.sum()
    return [np.concatenate(v)[:count] for v in zip(*picks)]


def strands(person, spec, rng):
    """Real hairs as thin ribbons: moustache, stubble, eyebrows or cropped hair."""
    p, q = person.rest[:N_BODY], person.quads
    centre = {k: person.head[person.index[k]] for k in ("jaw", "head", "oris05", "oris01", "eye.L", "eye.R", "special04")}
    n = quad_normals(p, q)
    mid = p[q].mean(1)
    density = spec["where"](mid, n[q].mean(1), centre)
    area = np.linalg.norm(np.cross(p[q[:, 2]] - p[q[:, 0]], p[q[:, 3]] - p[q[:, 1]]), axis=1) / 2
    chance = density * area
    pick = rng.choice(len(q), spec["count"], p=chance / chance.sum())
    a, b = rng.random((2, spec["count"], 1))
    if spec.get("exact"):
        pick, a, b = exact_roots(p, n, q, lambda x, m: spec["where"](x, m, centre), spec["count"], rng)
        density = np.ones(len(q))
    c = q[pick]
    mix = lambda v: (v[c[:, 0]] * (1 - a) + v[c[:, 1]] * a) * (1 - b) + (v[c[:, 3]] * (1 - a) + v[c[:, 2]] * a) * b
    root, normal, w = mix(p), mix(n), mix(person.weights)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True)
    lengths = spec["length"] * (0.55 + 0.6 * rng.random(len(root)))[:, None] * mix_density(density[pick])
    flow = spec["flow"](root, normal, centre) + rng.normal(0, spec.get("mess", .25), root.shape)
    flow /= np.linalg.norm(flow, axis=1, keepdims=True)
    steps, seg = [], 4
    here = root - normal * 0.0008
    for k in range(seg + 1):
        steps.append(here)
        lay = min(1, k / 2)
        direction = normal * (1 - lay) * spec.get("lift", .8) + flow
        direction /= np.linalg.norm(direction, axis=1, keepdims=True)
        here = here + direction * lengths / seg
    return ribbons(np.stack(steps, 1), w, normal, spec.get("width", .00011), rng)


def groom(person, spec, rng):
    """Combed hair: every strand walks over the scalp along a flow field, stacked at its own height."""
    p, q = person.rest[:N_BODY], person.quads
    n = quad_normals(p, q)
    eyes = (person.head[person.index["eye.L"]] + person.head[person.index["eye.R"]]) / 2
    k = person.spec.get("scale", 1) * spec.get("size", 1)
    local = lambda v: (v - eyes) / k                       # face-centred coordinates shared by every head
    mid = p[q].mean(1)
    density = spec["where"](local(mid), n[q].mean(1)).astype(float)
    area = np.linalg.norm(np.cross(p[q[:, 2]] - p[q[:, 0]], p[q[:, 3]] - p[q[:, 1]]), axis=1) / 2
    pick = rng.choice(len(q), spec["count"], p=density * area / (density * area).sum())
    a, b = rng.random((2, spec["count"], 1))
    if spec.get("exact"):
        head = (np.abs(p[q].mean(1) - eyes) < .25).all(1)
        ids = np.nonzero(head)[0]
        pick, a, b = exact_roots(local(p), n, q[ids], spec["where"], spec["count"], rng)
        pick = ids[pick]
    c = q[pick]
    at = lambda v: (v[c[:, 0]] * (1 - a) + v[c[:, 1]] * a) * (1 - b) + (v[c[:, 3]] * (1 - a) + v[c[:, 2]] * a) * b
    here, up = at(p), at(n)
    up /= np.linalg.norm(up, axis=1, keepdims=True)
    near = np.nonzero(np.linalg.norm(p - eyes, axis=1) < 0.30)[0]
    tree = cKDTree(p[near])
    length = spec["length"](local(here)) * k * rng.uniform(.75, 1.1, len(here))
    layer = rng.random(len(here)) ** .8
    rise = spec["lift"] * k * (spec["flat"](local(here)) if "flat" in spec else np.ones(len(here)))
    clump = np.sin(local(here) @ rng.normal(0, 90, (3, 3)))       # neighbours lean the same way
    seg = spec.get("segments", 7)
    steps, stray = [here - up * .001], rng.normal(0, spec.get("mess", .12), here.shape)
    for i in range(1, seg + 1):
        flow = spec["flow"](local(here), up) + stray + clump * spec.get("clump", .18)
        flow -= (flow * up).sum(1, keepdims=True) * up * spec.get("cling", 1)
        flow /= np.maximum(np.linalg.norm(flow, axis=1, keepdims=True), 1e-9)
        here = here + flow * (length / seg)[:, None]
        j = near[tree.query(here)[1]]
        up = n[j]
        height = ((here - p[j]) * up).sum(1)
        want = rise * (.15 + .85 * layer) * np.sin(min(1, i / seg * 1.6) * np.pi / 2)
        gain = np.clip(want - height, -spec.get("press", .004), .02)
        here = here + up * gain[:, None]
        steps.append(here)
    steps = np.stack(steps, 1)
    return ribbons(steps, at(person.weights), at(n), spec.get("width", .00009), rng)


def ribbons(steps, weights, normal, width, rng):
    count, points = steps.shape[:2]
    tangent = np.gradient(steps, axis=1)
    side = np.cross(tangent, normal[:, None])
    side /= np.maximum(np.linalg.norm(side, axis=2, keepdims=True), 1e-9)
    taper = np.minimum(1, (1 - np.linspace(0, 1, points)) * 2.5 + .12)[None, :, None]
    ribbon = np.stack([steps - width * taper * side, steps + width * taper * side], 2).reshape(-1, 3)
    base = np.arange(count)[:, None] * (2 * points) + np.arange(points - 1)[None] * 2
    quads = np.stack([base, base + 1, base + 3, base + 2], -1).reshape(-1, 4)
    shade = np.repeat(rng.random(count), 2 * points)
    along = np.tile(np.repeat(np.linspace(0, 1, points), 2), count)
    return dict(rest=ribbon, weights=np.repeat(weights, 2 * points, 0), quads=quads, quad_uv=quads,
                uv=np.stack([shade, along], 1), hides=np.zeros(0, int))


def mix_density(d):
    return (0.5 + 0.5 * np.clip(d, 0, 1))[:, None]


def tuck(person, posed, garments):
    """Pull skin that lies under cloth a little inwards so that it never pokes through."""
    normals = quad_normals(posed, person.quads)
    push = np.zeros(len(posed))
    for g in garments:
        gn = quad_normals(g["posed"], g["quads"])
        d, i = cKDTree(g["posed"]).query(posed, distance_upper_bound=0.03)
        near = d < 0.03
        out = ((posed[near] - g["posed"][i[near]]) * gn[i[near]]).sum(1)
        push[near] = np.maximum(push[near], np.clip(out + 0.004, 0, 0.02))
    q = person.quads                                         # fade out along the arm or neck, so no step shows at the hem
    a, b = np.concatenate([q[:, k] for k in range(4)]), np.concatenate([q[:, (k + 1) % 4] for k in range(4)])
    near = np.maximum(np.bincount(a, minlength=len(posed)), 1)
    for _ in range(7):
        push = np.maximum(push, .93 * np.bincount(a, push[b], len(posed)) / near)
    posed -= normals * push[:, None]


def build(name, pose_name=None):
    spec = CAST[name]
    rng = np.random.default_rng(7)
    person = Person(spec)
    person.express(spec.get("expression", {}))
    pose = {**POSES["rest"], **POSES[pose_name or spec["pose"]]}
    person.set_pose(pose)
    parts, garments = {}, []
    posed = person.skin(person.rest[:N_BODY], person.weights[:N_BODY])
    for key, proxy in spec["wear"].items():
        g = person.proxy(proxy)
        if key == "uniform" and "hem" in spec:                # lengthen a skirt: everything below `from` hangs lower
            top, k = spec["hem"]
            g["rest"][:, 1] -= np.clip(top - g["rest"][:, 1], 0, 1) * k * (np.abs(g["rest"][:, 0]) < .20)
        g["posed"] = person.skin(g["rest"], g["weights"])
        if key in spec.get("cloth", ()):
            garments.append(g)
        parts[key] = g
    for key, s in spec.get("strands", {}).items():
        g = (groom if "lift" in s and callable(s["length"]) else strands)(person, s, rng)
        g["posed"] = person.skin(g["rest"], g["weights"])
        parts[key] = g
    for key, make in spec.get("extra", {}).items():
        g = make(person, parts)
        g["posed"] = person.skin(g["rest"], g["weights"])
        parts[key] = g
    hidden = np.zeros(N_BODY, bool)
    for g in garments:
        hidden[g["hides"][g["hides"] < N_BODY]] = True
    if "cap" in parts:                                        # nobody sees the crown of a covered head
        crown = person.rest[:N_BODY].copy()
        up = np.clip((crown[:, 1] - person.head[person.index["eye.L"]][1] - .062) / .02, 0, 1)[:, None]
        middle = parts["cap"]["rest"].mean(0)
        crown += (middle - [0, .04, 0] - crown) * up * .35
        posed = np.where(up > 0, person.skin(crown, person.weights[:N_BODY]), posed)
    tuck(person, posed, garments)
    seen = ~hidden[person.quads].all(1)
    eyes = (person.head[person.index["eye.L"]] + person.head[person.index["eye.R"]]) / 2
    skin_n = quad_normals(person.rest[:N_BODY], person.quads)
    scalp = spec["strands"]["hair"]["where"]((person.rest[:N_BODY] - eyes) / spec.get("scale", 1), skin_n) if "hair" in spec.get("strands", {}) else np.zeros(N_BODY)
    scalp = np.clip(scalp, 0, 1)
    parts["skin"] = dict(rest=person.rest[:N_BODY], posed=posed, quads=person.quads[seen], quad_uv=person.quad_uv[seen], uv=person.uv)

    blob, info = bytearray(), {"meshes": {}, "joints": {}, "eyes": eyes.tolist(), "scale": spec.get("scale", 1)}

    def put(a):
        while len(blob) % 4:
            blob.append(0)
        blob.extend(a.tobytes())
        return len(blob) - a.nbytes

    for key, g in parts.items():
        normals = quad_normals(g["posed"], g["quads"])
        if key == "eyes":                                     # one clean ball, so a lamp makes one clean glint
            for side in "LR":
                i = person.index["eye." + side]
                ball = person.R[i] @ person.head[i] + person.T[i]
                own = np.linalg.norm(g["posed"] - ball, axis=1) < .03 * spec.get("scale", 1)
                normals[own] = unit(g["posed"][own] - g["posed"][own].mean(0))
        vmap, uv, q = split_uv(g["quads"], g["quad_uv"], g["uv"])
        index = tris(q).reshape(2, -1, 3).transpose(1, 0, 2)        # both halves of a face together, so that a run of the index is whole strands
        info["meshes"][key] = dict(count=len(vmap), indices=index.size, position=put(g["posed"][vmap].astype("<f4")),
                                   normal=put(normals[vmap].astype("<f4")), uv=put(uv.astype("<f4")),
                                   rest=put(g["rest"][vmap].astype("<f4")), index=put(index.astype("<u4")))
        if key == "skin":
            info["meshes"][key]["scalp"] = put(scalp[vmap].astype("<f4"))
    for i, b in enumerate(person.bones):
        if b["name"] in ("head", "eye.L", "eye.R", "wrist.L", "wrist.R", "spine02", "jaw", "oris05", "finger2-1.R", "finger2-1.L", "upperleg01.L", "foot.L"):
            info["joints"][b["name"]] = dict(head=(person.R[i] @ person.head[i] + person.T[i]).tolist(),
                                             tail=(person.R[i] @ person.tail[i] + person.T[i]).tolist(),
                                             rest=person.head[i].tolist(), turn=person.R[i].ravel().tolist())
    os.makedirs(OUT, exist_ok=True)
    tag = name if not pose_name else f"{name}-{pose_name}"
    open(os.path.join(OUT, tag + ".bin"), "wb").write(blob)
    json.dump(info, open(os.path.join(OUT, tag + ".json"), "w"))
    print(f"{tag}: {posed[:, 1].max():.2f} m, {len(blob) / 1e6:.1f} MB, {', '.join(f'{k} {len(g['posed'])}' for k, g in parts.items())}")


MORPHS = {
    "blink": {"eye-*-closure": 1.0},
    "smile": {"mouth-corner-puller": .75, "mouth-retraction": .25, "eye-*-slit": .35, "eyebrows-*-extern-up": .15},
    "fear": {"eye-*-opened-up": .8, "eyebrows-*-inner-up": .8, "eyebrows-*-up": .5, "mouth-open": .22},
    "sad": {"eyebrows-*-inner-up": 1.0, "mouth-depression": .7, "eye-*-slit": .25, "mouth-elevation": .3},
    "open": {"mouth-open": .6},
}


def rig(name):
    """The same person unposed, with bone weights and face shapes, for src/rig.js to move."""
    spec = CAST[name]
    rng, person = np.random.default_rng(7), Person(spec)
    person.express(spec.get("expression", {}))
    spec = {**spec, "wear": {**spec["wear"], "teeth": "teeth_teeth_base", "tongue": "tongue_tongue01"}}
    parts, garments = {}, []
    person.set_pose({})                                        # nothing moves
    for key, proxy in spec["wear"].items():
        g = person.proxy(proxy)
        if key == "uniform" and "hem" in spec:                # lengthen a skirt: everything below `from` hangs lower
            top, k = spec["hem"]
            g["rest"][:, 1] -= np.clip(top - g["rest"][:, 1], 0, 1) * k * (np.abs(g["rest"][:, 0]) < .20)
        if key in spec.get("cloth", ()):
            garments.append(g)
        parts[key] = g
    if "fit" in spec:                                         # cut, lengthen or widen a garment
        spec["fit"](person, parts)
    bite = parts["teeth"]["rest"]
    bite[:, 2] -= .0035 * spec.get("scale", 1)
    bite[:, 1] -= .0045 * spec.get("scale", 1) * (bite[:, 1] < person.head[person.index["oris05"]][1] + .004)
    for key, s in spec.get("strands", {}).items():
        parts[key] = (groom if "lift" in s and callable(s["length"]) else strands)(person, s, rng)
    for key, make in spec.get("extra", {}).items():
        made = make(person, parts)
        parts[key] = made
    for g in parts.values():
        g["posed"] = g["rest"]
    hidden = np.zeros(N_BODY, bool)
    for g in garments:
        hidden[g["hides"][g["hides"] < N_BODY]] = True
    skin = person.rest[:N_BODY].copy()
    if "cap" in parts:
        up = np.clip((skin[:, 1] - person.head[person.index["eye.L"]][1] - .062) / .02, 0, 1)[:, None]
        skin += (parts["cap"]["rest"].mean(0) - [0, .04, 0] - skin) * up * .35
    tuck(person, skin, garments)
    seen = ~hidden[person.quads].all(1)
    eyes = (person.head[person.index["eye.L"]] + person.head[person.index["eye.R"]]) / 2
    scalp = np.zeros(N_BODY)
    if "hair" in spec.get("strands", {}):
        scalp = np.clip(spec["strands"]["hair"]["where"]((person.rest[:N_BODY] - eyes) / spec.get("scale", 1), quad_normals(person.rest[:N_BODY], person.quads)), 0, 1)
    parts["skin"] = dict(rest=person.rest[:N_BODY], posed=skin, weights=person.weights[:N_BODY], quads=person.quads[seen], quad_uv=person.quad_uv[seen], uv=person.uv)
    shapes = {}
    for m, units in MORPHS.items():
        d = np.zeros_like(person.rest)
        for unit_name, w in units.items():
            for n in person.sides("expression/units/caucasian/" + unit_name):
                i, v = target(n)
                np.add.at(d, i, v * w * spec.get("scale", 1))
        shapes[m] = d

    blob = bytearray()
    info = {"meshes": {}, "eyes": eyes.tolist(), "scale": spec.get("scale", 1), "bones": [b["name"] for b in person.bones], "parent": person.parent,
            "head": person.head.ravel().round(5).tolist(), "tail": person.tail.ravel().round(5).tolist(), "height": float(person.rest[:N_BODY, 1].max())}

    def put(a):
        while len(blob) % 4:
            blob.append(0)
        blob.extend(a.tobytes())
        return len(blob) - a.nbytes

    near = cKDTree(person.rest[:N_BODY])
    for key, g in parts.items():
        normals = quad_normals(g["posed"], g["quads"])
        if key == "eyes":
            for side in "LR":
                own = np.linalg.norm(g["posed"] - person.head[person.index["eye." + side]], axis=1) < .03 * spec.get("scale", 1)
                normals[own] = (lambda v: v / np.linalg.norm(v, axis=1, keepdims=True))(g["posed"][own] - g["posed"][own].mean(0))
        vmap, uv, q = split_uv(g["quads"], g["quad_uv"], g["uv"])
        index = tris(q).reshape(2, -1, 3).transpose(1, 0, 2)
        m = info["meshes"][key] = dict(count=len(vmap), indices=index.size, position=put(g["posed"][vmap].astype("<f4")), normal=put(normals[vmap].astype("<f4")),
                                       uv=put(uv.astype("<f4")), index=put(index.astype("<u4")))
        if key in ("hair", "loose", "brows", "moustache", "stubble"):      # these simply ride on the head
            m["rigid"] = "head"
        else:
            w = g["weights"][vmap]
            top = np.argsort(-w, 1)[:, :4]
            v = np.take_along_axis(w, top, 1)
            m["bones"], m["weights"] = put(top.astype("<u2")), put((v / np.maximum(v.sum(1, keepdims=True), 1e-9)).astype("<f4"))
        if key == "uniform":                                  # which piece of the outfit: shirt, trousers, coat
            from village_cast import pieces
            m["scalp"] = put(pieces(g)[vmap].astype("<f4"))
        if key == "skin":
            m["scalp"] = put(scalp[vmap].astype("<f4"))
        if key == "skin":
            m["shapes"] = {k: put(d[vmap].astype("<f4")) for k, d in shapes.items()}
        elif key in ("lashes", "teeth", "tongue"):               # fitted parts follow the points they are fitted to
            _, a = load_pack(os.path.join(BODY, "proxies", spec["wear"][key] + ".pack"))
            refs, w = a["refs"].reshape(-1, 3).astype(int), a["weights"].reshape(-1, 3)
            m["shapes"] = {k: put(((d[refs] * w[..., None]).sum(1))[vmap].astype("<f4")) for k, d in shapes.items()}
        elif key in ("brows", "moustache", "stubble"):
            dist, i = near.query(g["posed"][vmap], k=4)
            w = 1 / (dist + 1e-4) ** 2
            w /= w.sum(1, keepdims=True)
            m["shapes"] = {k: put((d[i] * w[..., None]).sum(1).astype("<f4")) for k, d in shapes.items()}
    out = os.path.join(os.path.dirname(OUT), "rig")
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, name + ".bin"), "wb").write(blob)
    json.dump(info, open(os.path.join(out, name + ".json"), "w"))
    json.dump({p: {(".".join(k) if isinstance(k, tuple) else k): v for k, v in d.items()} for p, d in POSES.items()}, open(os.path.join(out, "poses.json"), "w"))
    print(f"{name}: {info['height']:.2f} m, {len(blob) / 1e6:.0f} MB, " + ", ".join(f"{k} {v['count']}" for k, v in info["meshes"].items()), flush=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--rig"]:
        for arg in args[1:]:
            rig(arg)
    else:
        for arg in args or CAST:
            build(*arg.split(":"))
