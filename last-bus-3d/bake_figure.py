#!/usr/bin/env python3
"""Pose the waving passenger, simulate her wet saree, and bake every frame.

Writes baked/figure.json + baked/figure.bin (int16 vertex positions per frame).
Local space: metres, y up, facing +z, feet on y = 0. Her right hand is at -x.

    python3 bake_figure.py            # full performance
    python3 bake_figure.py --obj 120  # also dump one frame as OBJ
"""
import argparse
import json
import math
import os

import numba as nb
import numpy as np
from scipy.spatial import cKDTree

from packs import load_pack

HERE = os.path.dirname(os.path.abspath(__file__))
BODY = os.path.join(HERE, "assets", "body")
OUT = os.path.join(HERE, "baked")

FPS = 24
SECONDS = 10.0
SETTLE = 2.0          # simulated seconds before frame 0 so the cloth hangs
SUBSTEPS = 16
N_BODY = 13380        # vertices of the actual body; the rest are helpers

SHAPES = {
    "macrodetails/asian-female-young": 0.6,
    "macrodetails/african-female-young": 0.4,
    "macrodetails/universal-female-young-averagemuscle-averageweight": 1.0,
}

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)

def rot(axis, angle):
    x, y, z = unit(axis)
    c, s = math.cos(angle), math.sin(angle)
    k = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + s * k + (1 - c) * k @ k

def align(a, b):
    """Shortest rotation taking direction a to direction b."""
    a, b = unit(a), unit(b)
    axis = np.cross(a, b)
    s = np.linalg.norm(axis)
    if s < 1e-8:
        return np.eye(3)
    return rot(axis, math.atan2(s, float(a @ b)))

# ---------------------------------------------------------------- performance

def performance(t):
    """Pose controls at time t (seconds). She waits, raises her hand, waves, stops."""
    lift = smooth(3.9, 5.3, t)
    freeze = smooth(8.7, 9.0, t)
    swing = math.sin((t - 5.0) * 2 * math.pi * 0.62) * smooth(4.9, 5.8, t) * (1 - freeze)
    lag = math.sin((t - 5.12) * 2 * math.pi * 0.62) * smooth(4.9, 5.8, t) * (1 - freeze)
    sway = 0.012 * math.sin(t * 1.3) + 0.006 * math.sin(t * 2.9 + 1)
    return dict(lift=lift, swing=swing, lag=lag, sway=sway,
                nod=0.62 - 0.16 * smooth(8.8, 9.6, t),
                tilt=0.06 + 0.30 * smooth(8.9, 9.7, t),
                breath=math.sin(t * 2 * math.pi * 0.28))

class Body:
    def __init__(self):
        meta, a = load_pack(os.path.join(BODY, "base.pack"))
        pos = a["positions"].reshape(-1, 3).astype(float).copy()
        tmeta, t = load_pack(os.path.join(BODY, "targets.pack"))
        for name, weight in SHAPES.items():
            start, count, scale = tmeta["targets"][name]
            s = slice(start, start + count)
            idx = np.cumsum(t["idx"][s].astype(np.int64)) & 0xFFFF
            words = [t[c + "hi"][s].astype(np.int64) << 8 | t[c + "lo"][s] for c in "xyz"]
            d = np.stack([(np.cumsum(w) & 0xFFFF).astype(np.uint16).astype(np.int16) for w in words], 1)
            np.add.at(pos, idx, d * scale * weight)
        pos *= 0.1
        pos[:, 1] -= pos[:N_BODY, 1].min()
        self.rest = pos
        self.bones = meta["bones"]
        self.index = {b["name"]: i for i, b in enumerate(self.bones)}
        self.head = np.array([pos[meta["joints"][b["head"]]].mean(0) for b in self.bones])
        self.tail = np.array([pos[meta["joints"][b["tail"]]].mean(0) for b in self.bones])
        self.parent = [self.index[b["parent"]] if b["parent"] else -1 for b in self.bones]
        self.order = self._order()
        off = a["wOff"].astype(int)
        n = len(pos)
        width = int((off[1:] - off[:-1]).max())
        self.wi = np.zeros((n, width), int)
        self.ww = np.zeros((n, width))
        for v in range(n):
            k = off[v + 1] - off[v]
            self.wi[v, :k] = a["wBone"][off[v]:off[v + 1]]
            self.ww[v, :k] = a["wVal"][off[v]:off[v + 1]]
        self.ww /= np.maximum(self.ww.sum(1, keepdims=True), 1e-9)
        fv = a["faceVerts"].reshape(-1, 4).astype(int)
        fu = a["faceUVs"].reshape(-1, 4).astype(int)
        keep = (fv < N_BODY).all(1)
        self.quads, self.quad_uv = fv[keep], fu[keep]
        self.uv = a["uvs"].reshape(-1, 2)
        self.dominant = self.wi[np.arange(n), self.ww.argmax(1)]

    def _order(self):
        done, order = set(), []
        while len(order) < len(self.bones):
            for i, p in enumerate(self.parent):
                if i not in done and (p == -1 or p in done):
                    done.add(i)
                    order.append(i)
        return order

    def pose(self, t):
        c = performance(t)
        aims, turns = {}, {}
        hang = np.array([-0.17, -0.98, 0.06])
        up = np.array([-0.80, 0.42, 0.30])
        fore_hang = np.array([-0.10, -0.96, 0.24])
        fore_up = np.array([-0.16 + 0.34 * c["swing"], 0.95, 0.20])

        def blend(a, b, w):
            # Swing outwards through the side instead of straight through the torso.
            via = np.array([-0.95, -0.15, 0.35])
            return unit((1 - w) ** 2 * unit(a) + 2 * w * (1 - w) * via + w * w * unit(b))

        w = c["lift"]
        aims["upperarm01.R"] = aims["upperarm02.R"] = blend(hang, up, w)
        aims["lowerarm01.R"] = aims["lowerarm02.R"] = blend(fore_hang, fore_up, w)
        wrist_up = np.array([-0.10 + 0.52 * c["lag"], 0.97, 0.10])
        aims["wrist.R"] = blend(fore_hang, wrist_up, w)
        turns["clavicle.R"] = rot([0, 0, 1], -0.20 * w)
        # Left arm cradles the bundle against her chest.
        aims["upperarm01.L"] = aims["upperarm02.L"] = unit([0.28, -0.93, 0.22])
        aims["lowerarm01.L"] = aims["lowerarm02.L"] = unit([-0.66, 0.16, 0.72])
        aims["wrist.L"] = unit([-0.88, 0.10, 0.42])
        for s in "LR":
            x = 1 if s == "L" else -1
            aims[f"upperleg01.{s}"] = aims[f"upperleg02.{s}"] = unit([0.03 * x, -1, 0.02])
            aims[f"lowerleg01.{s}"] = aims[f"lowerleg02.{s}"] = unit([0.0, -1, -0.03])
        turns["root"] = rot([0, 0, 1], c["sway"])
        turns["spine02"] = rot([1, 0, 0], 0.05 + 0.006 * c["breath"])
        turns["neck01"] = rot([1, 0, 0], c["nod"] * 0.4)
        turns["head"] = rot([1, 0, 0], c["nod"] * 0.6) @ rot([0, 0, 1], c["tilt"])
        # Soft, slightly curled fingers.
        for f in range(2, 6):
            for k in (1, 2, 3):
                turns[f"finger{f}-{k}.R"] = ("curl", 0.10 + 0.05 * (f - 2) + 0.03 * k)

        n = len(self.bones)
        R = np.tile(np.eye(3), (n, 1, 1))
        T = np.zeros((n, 3))
        for i in self.order:
            p, name = self.parent[i], self.bones[i]["name"]
            Rp = R[p] if p >= 0 else np.eye(3)
            head = Rp @ self.head[i] + T[p] if p >= 0 else self.head[i]
            Ri = Rp
            if name in aims:
                Ri = align(Rp @ (self.tail[i] - self.head[i]), aims[name]) @ Rp
            elif name in turns:
                turn = turns[name]
                if isinstance(turn, tuple):
                    axis = np.cross(self.tail[i] - self.head[i],
                                    self.head[self.index["lowerarm01.R"]] - self.head[i])
                    turn = Rp @ rot(axis, turn[1]) @ Rp.T
                Ri = turn @ Rp
            if name == "lowerarm02.R":   # roll the palm towards the road
                Ri = rot(aims[name], 1.15 * w) @ Ri
            R[i], T[i] = Ri, head - Ri @ self.head[i]
        v = self.rest
        out = np.zeros_like(v)
        for k in range(self.wi.shape[1]):
            b = self.wi[:, k]
            out += self.ww[:, k:k + 1] * (np.einsum("nij,nj->ni", R[b], v) + T[b])
        legs = [self.index[f"foot.{s}"] for s in "LR"]
        out[:, 1] -= min((R[j] @ self.head[j] + T[j])[1] for j in legs) - self.head[legs[0]][1]
        return out

def quad_normals(p, quads):
    d1, d2 = p[quads[:, 2]] - p[quads[:, 0]], p[quads[:, 3]] - p[quads[:, 1]]
    fn = np.cross(d1, d2)
    n = np.zeros_like(p)
    for k in range(4):
        np.add.at(n, quads[:, k], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

# ---------------------------------------------------------------- cloth

def grid_constraints(rows, cols, wrap, gap):
    """Structural, shear and bending pairs with rest lengths, coloured for parallel solving."""
    pairs = []
    idx = lambda r, c: r * cols + c % cols
    kinds = [(0, 1, 1.0), (1, 0, 1.0), (1, 1, .35), (1, -1, .35), (0, 2, .16), (2, 0, .16)]
    for dr, dc, stiff in kinds:
        batches = {}
        for r in range(rows - dr):
            for c in range(cols):
                if not wrap and not 0 <= c + dc < cols:
                    continue
                period = 2 * max(1, abs(dc)) if dr == 0 else 2 * dr
                key = (c if dr == 0 else r) // (period // 2) % 2
                if dr == 0 and wrap and c + dc >= cols:
                    key = 2 + (c % 2)
                rest = math.hypot(dr * gap[0], dc * gap[1])
                batches.setdefault(key, []).append((idx(r, c), idx(r, c + dc) + dr * cols, rest, stiff))
        pairs += list(batches.values())
    return [np.array(b) for b in pairs]

@nb.njit(cache=True, fastmath=True)
def solve_pairs(p, w, ia, ib, rest, stiff):
    for k in range(len(ia)):
        a, b = ia[k], ib[k]
        wa, wb = w[a], w[b]
        if wa + wb == 0:
            continue
        dx, dy, dz = p[a, 0] - p[b, 0], p[a, 1] - p[b, 1], p[a, 2] - p[b, 2]
        d = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9
        s = stiff[k] * (d - rest[k]) / d / (wa + wb)
        p[a, 0] -= wa * s * dx; p[a, 1] -= wa * s * dy; p[a, 2] -= wa * s * dz
        p[b, 0] += wb * s * dx; p[b, 1] += wb * s * dy; p[b, 2] += wb * s * dz

class Cloth:
    def __init__(self, start, rows, cols, wrap, gap, thickness, pins):
        self.p = start.copy()
        self.v = np.zeros_like(start)
        self.rows, self.cols, self.wrap = rows, cols, wrap
        self.w = np.ones(len(start))
        self.w[pins] = 0
        self.pins = pins
        self.thickness = thickness
        cs = np.concatenate(grid_constraints(rows, cols, wrap, gap))
        self.ia, self.ib = cs[:, 0].astype(np.int64), cs[:, 1].astype(np.int64)
        self.rest, self.stiff = cs[:, 2].copy(), cs[:, 3].copy()
        self.anchor = None

    def attach(self, surface, goal=None, allowed=None):
        """Pins follow the three nearest allowed body vertices, easing from their start to `goal`."""
        goal = self.p[self.pins] if goal is None else goal
        ids = np.arange(len(surface)) if allowed is None else np.nonzero(allowed)[0]
        i = ids[cKDTree(surface[ids]).query(goal, k=3)[1]]
        self.anchor = i
        self.goal_offset = goal - surface[i].mean(1)
        self.start_offset = self.p[self.pins] - surface[i].mean(1)
        self.anchor_offset = self.start_offset

    def ease_pins(self, k):
        self.anchor_offset = self.start_offset + (self.goal_offset - self.start_offset) * smooth(0, 1, k)

    def step(self, dt, surface, normals, use, wind, floor=0.012):
        old = self.p.copy()
        solid, solid_normals = surface[use], normals[use]
        tree = cKDTree(solid)
        rel = wind - self.v
        self.v += dt * (np.array([0, -9.81, 0]) + 1.5 * rel)
        self.v *= 0.9985
        self.p += dt * self.v * self.w[:, None]
        self.p[self.pins] = surface[self.anchor].mean(1) + self.anchor_offset
        for it in range(10):
            solve_pairs(self.p, self.w, self.ia, self.ib, self.rest, self.stiff)
            if it in (4, 9):
                self.collide(solid, solid_normals, tree, old)
        self.p[:, 1] = np.maximum(self.p[:, 1], floor)
        self.v = (self.p - old) / dt
        speed = np.linalg.norm(self.v, axis=1, keepdims=True)
        self.v *= np.minimum(1, 4.0 / np.maximum(speed, 1e-9))

    def collide(self, surface, normals, tree, old):
        d, i = tree.query(self.p, k=1, distance_upper_bound=0.09, workers=4)
        hit = np.nonzero((d < 0.09) & (self.w > 0))[0]
        j = i[hit]
        depth = ((self.p[hit] - surface[j]) * normals[j]).sum(1)
        thick = self.thickness[hit]
        bad = depth < thick
        h, j = hit[bad], j[bad]
        self.p[h] += normals[j] * (thick[bad] - depth[bad])[:, None]
        slide = self.p[h] - old[h]          # wet cloth clings: strong friction
        slide -= (slide * normals[j]).sum(1, keepdims=True) * normals[j]
        self.p[h] -= 0.35 * slide

def make_skirt(surface, torso):

    top = 1.045
    centre = surface[torso & (abs(surface[:, 1] - top) < 0.025)]
    cx, cz = centre[:, 0].mean(), centre[:, 2].mean()
    rows, cols, length = 76, 168, 1.02
    ang = np.linspace(0, 2 * np.pi, cols, endpoint=False)
    front = np.exp(-(((ang - np.pi / 2 + np.pi) % (2 * np.pi) - np.pi) / 0.42) ** 2)
    pleat = np.where(np.arange(cols) % 6 < 3, 1.0, -1.0)
    # The waistband follows the body; the cloth widens to a gathered skirt below it.
    ring = np.arctan2(centre[:, 2] - cz, centre[:, 0] - cx)
    near = np.abs((ang[:, None] - ring[None, :] + np.pi) % (2 * np.pi) - np.pi).argmin(1)
    waist = np.hypot(centre[near, 0] - cx, centre[near, 2] - cz) + 0.008
    waist = np.convolve(np.r_[waist[-6:], waist, waist[:6]], np.ones(13) / 13, "valid")
    pts = np.zeros((rows, cols, 3))
    for r in range(rows):
        k = r / (rows - 1)
        w = smooth(0, .3, k)
        rx, rz = waist * (1 - w) + 0.23 * w, waist * (1 - w) + 0.20 * w
        wob = min(1, k * 12) * (pleat * front * (0.012 + 0.012 * k) + 0.006 * np.sin(ang * 9 + 1))
        pts[r, :, 0] = cx + (rx + wob) * np.cos(ang)
        pts[r, :, 1] = top - length * k
        pts[r, :, 2] = cz + (rz + wob) * np.sin(ang)
    gap = (length / (rows - 1), 2.05 / cols)
    return Cloth(pts.reshape(-1, 3), rows, cols, True, gap,
                 np.full(rows * cols, 0.011), np.arange(cols))

def make_veil(surface):
    """The loose end of the saree: over the head and shoulders, down past the hips."""
    crown = surface[surface[:, 1].argmax()]
    rows, cols, gap = 108, 116, 0.0135
    u = (np.arange(cols) - (cols - 1) / 2) * gap
    v = np.arange(rows) * gap
    pts = np.zeros((rows, cols, 3))
    pts[..., 0] = crown[0] + u[None, :]
    pts[..., 1] = crown[1] + 0.035
    pts[..., 2] = crown[2] + 0.170 - v[:, None]
    over = np.maximum(v - 0.26, 0)          # start already folded down the back
    pts[..., 1] -= over[:, None]
    pts[..., 2] = np.maximum(pts[..., 2], crown[2] - 0.30)
    mid = cols // 2
    flat = pts.reshape(-1, 3)
    crown_pins = [r * cols + c for r in (3, 10) for c in range(mid - 4, mid + 5, 2)]
    goals = [flat[i] for i in crown_pins]
    shoulder_pins = []
    top = surface[:, 1]
    for side in (-1, 1):
        for j, (x, z) in enumerate(((0.120, 0.045), (0.128, 0.015), (0.120, -0.02))):
            near = (abs(surface[:, 0] - crown[0] - side * x) < .02) & (abs(surface[:, 2] - z) < .03) & (top < 1.45)
            i = np.nonzero(near)[0][top[near].argmax()]
            shoulder_pins.append((9 + 2 * j) * cols + mid + side * 26)
            goals.append(surface[i] + np.array([0, 0.024, 0]))
    cloth = Cloth(flat, rows, cols, False, (gap, gap), np.full(rows * cols, 0.022),
                  np.array(crown_pins + shoulder_pins))
    cloth.attach(surface, np.array(goals))
    return cloth

def make_blanket(bundle, normals):
    """A soaked cloth thrown over the baby; it falls in folds across her arm."""
    rows, cols, gap = 46, 58, 0.0135
    centre, axis = bundle.mean(0), unit(bundle[-1] - bundle[0])
    side = unit(np.cross(axis, [0, 1, 0]))
    u = (np.arange(cols) - (cols - 1) / 2) * gap
    v = (np.arange(rows) - rows * 0.42) * gap
    if side[2] < 0:
        side = -side
    pts = centre + u[None, :, None] * axis + v[:, None, None] * side + np.array([0, 0.115, 0])
    pts = pts + 0.006 * np.sin(np.arange(cols) * 0.9)[None, :, None] * np.array([0, 1, 0])
    row = int(rows * 0.42)
    pins = np.array([row * cols + c for c in range(cols // 2 - 12, cols // 2 + 13, 6)])
    cloth = Cloth(pts.reshape(-1, 3), rows, cols, False, (gap, gap), np.full(rows * cols, 0.007), pins)
    top = bundle[normals[:, 1] > 0.9]
    goals = np.array([top[np.linalg.norm((top - p)[:, [0, 2]], axis=1).argmin()] + [0, 0.008, 0] for p in cloth.p[pins]])
    return cloth, goals


def make_bundle():
    """Swaddled baby, relative to its own centre, long axis on x."""
    nu, nv = 110, 72
    u = np.linspace(0, 1, nu)[:, None]
    a = np.linspace(0, 2 * np.pi, nv, endpoint=False)[None, :]
    r = 0.074 * np.power(np.clip(np.sin(np.pi * u), 0, 1), 0.36) * (1 + 0.16 * (0.5 - u))
    # Overlapping turns of cloth: soft on one side, creased on the other.
    turn = (u * 5.2 + a / (2 * np.pi) + 0.07 * np.sin(2 * a + 1)) % 1
    crease = 0.011 * turn ** 1.6 - 0.006 * np.exp(-((turn - 0.03) / 0.03) ** 2)
    wrinkle = 0.0022 * np.sin(60 * u + 4 * np.sin(a * 2)) * np.sin(3 * a + 9 * u)
    r = r + (crease + wrinkle) * np.sin(np.pi * u) ** 0.5
    x = np.repeat((u - 0.5) * 0.42, nv, 1)
    return np.stack([x, r * np.cos(a), r * np.sin(a) * 0.92], -1).reshape(-1, 3), nu, nv

def relax(p, rows, cols, wrap, passes=2):
    """Light smoothing that removes solver sawtooth but keeps the folds."""
    g = p.reshape(rows, cols, 3).copy()
    for _ in range(passes):
        s = g.copy()
        if wrap:
            s += 0.5 * (0.5 * (np.roll(g, 1, 1) + np.roll(g, -1, 1)) - g)
        else:
            s[:, 1:-1] += 0.5 * (0.5 * (g[:, 2:] + g[:, :-2]) - g[:, 1:-1])
        g = s.copy()
        g[1:-1] += 0.5 * (0.5 * (s[2:] + s[:-2]) - s[1:-1])
    return g.reshape(-1, 3)


def grid_quads(rows, cols, wrap):
    q = []
    for r in range(rows - 1):
        for c in range(cols if wrap else cols - 1):
            d = (c + 1) % cols
            q.append((r * cols + c, r * cols + d, (r + 1) * cols + d, (r + 1) * cols + c))
    return np.array(q)

def grid_mesh(rows, cols, wrap):
    """Render mesh with a duplicated seam column so UVs do not wrap."""
    span = cols + 1 if wrap else cols
    vmap = np.array([r * cols + c % cols for r in range(rows) for c in range(span)])
    uv = np.array([(c / (span - 1), r / (rows - 1)) for r in range(rows) for c in range(span)])
    return vmap, uv, grid_quads(rows, span, False)

def tris(q):
    return np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]).astype(np.uint32)

def split_uv(quads, quad_uv, uv):
    keys = np.stack([quads.ravel(), quad_uv.ravel()], 1)
    uniq, inv = np.unique(keys, axis=0, return_inverse=True)
    return uniq[:, 0], uv[uniq[:, 1]], inv.reshape(quads.shape)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--obj", type=int)
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    body = Body()
    frames = int(SECONDS * FPS) + 1

    _, hair = load_pack(os.path.join(BODY, "proxies", "hair_long01.pack"))
    hmeta, _ = load_pack(os.path.join(BODY, "proxies", "hair_long01.pack"))
    refs = hair["refs"].reshape(-1, 3).astype(int)
    hw = hair["weights"].reshape(-1, 3)
    span = [abs(body.rest[a, k] - body.rest[b, k]) / s for k, (a, b, s) in enumerate(hmeta["scale"])]
    hair_off = hair["offsets"].reshape(-1, 3) * np.array(span)
    head = body.index["head"]

    bundle_rest, bnu, bnv = make_bundle()
    bquads = grid_quads(bnu, bnv, True)

    def surface_at(t):
        full = body.pose(t)
        hv = np.einsum("nk,nkj->nj", hw, full[refs]) + hair_off
        skin = full[:N_BODY]
        elbow = full[body.dominant == body.index["lowerarm01.L"]].mean(0)
        hand = full[body.dominant == body.index["wrist.L"]].mean(0)
        axis = unit(elbow - hand)
        side = unit(np.cross([0, 1, 0], axis))
        frame = np.stack([axis, np.cross(side, axis) * -1, side], 1)
        frame[:, 1] = np.cross(frame[:, 2], frame[:, 0])
        b = bundle_rest @ frame.T + (elbow * .5 + hand * .5) + [0.0, 0.115, 0.02]
        return skin, hv, b

    def collider(t):
        skin, hv, b = surface_at(t)
        pts = np.concatenate([skin, b])
        nrm = np.concatenate([quad_normals(skin, body.quads), quad_normals(b, bquads)])
        return pts, nrm, (skin, hv, b)

    pts0, nrm0, _ = collider(0)
    centre_b = pts0[N_BODY:].mean(0)
    if ((pts0[N_BODY:] - centre_b) * nrm0[N_BODY:]).sum() < 0:
        bquads = bquads[:, ::-1]
    # A hanging hand would snag the cloth, so arms do not push the skirt and hands do not push the veil.
    part = np.array([b["name"] for b in body.bones])[body.dominant[:N_BODY]]
    hand = np.array([n.startswith(("wrist", "finger", "metacarpal")) for n in part])
    arm = hand | np.array([n.startswith(("lowerarm", "upperarm")) for n in part])
    for_veil = np.concatenate([~hand, np.ones(len(bundle_rest), bool)])
    for_skirt = np.concatenate([~arm, np.zeros(len(bundle_rest), bool)])
    torso = np.array([n.startswith(("spine", "pelvis", "root", "breast")) for n in part])
    skirt, veil = make_skirt(pts0[:N_BODY], torso), make_veil(pts0[:N_BODY])
    blanket, goals = make_blanket(pts0[N_BODY:], nrm0[N_BODY:])
    on_bundle = np.concatenate([np.zeros(N_BODY, bool), np.ones(len(bundle_rest), bool)])
    blanket.attach(pts0, goals, on_bundle)
    everything = np.ones(len(pts0), bool)
    skirt.attach(pts0, allowed=np.concatenate([torso, np.zeros(len(bundle_rest), bool)]))

    # The veil must also clear the skirt, so inflate the body under it from the waist down.
    dt = 1 / FPS / SUBSTEPS
    pre = int(SETTLE * FPS)
    track = {k: [] for k in ("skin", "hair", "bundle", "skirt", "veil", "blanket")}
    prev, _, _ = collider(0)
    for f in range(-pre, frames):
        t = max(f, 0) / FPS
        cur, _, parts = collider(t)
        for s in range(SUBSTEPS):
            k = (s + 1) / SUBSTEPS
            surf = prev + (cur - prev) * k
            nrm = np.concatenate([quad_normals(surf[:N_BODY], body.quads),
                                  quad_normals(surf[N_BODY:], bquads)])
            veil.ease_pins((f + pre) / (pre * 0.6))
            now = f / FPS + k / FPS
            gust = 0.55 + 0.45 * math.sin(now * 1.7) * math.sin(now * 0.63 + 1)
            wind = np.array([0.55 * gust, 0.0, -0.30 * gust])
            blanket.ease_pins((f + pre) / (pre * 0.4))
            blanket.step(dt, surf, nrm, everything, wind)
            skirt.step(dt, surf, nrm, for_skirt, wind)
            low = skirt.p[skirt.cols * 6:]
            both = np.concatenate([surf, low])
            use = np.concatenate([for_veil, np.ones(len(low), bool)])
            ln = quad_normals(skirt.p, grid_quads(skirt.rows, skirt.cols, True))[skirt.cols * 6:]
            axis = surf[:N_BODY][(surf[:N_BODY, 1] < 1.0)].mean(0)
            flip = np.sign(((low - axis) * [1, 0, 1] * ln).sum(1, keepdims=True))
            veil.step(dt, both, np.concatenate([nrm, ln * np.where(flip == 0, 1, flip)]), use, wind)
        prev = cur
        if f >= 0:
            for k, v in zip(("skin", "hair", "bundle"), parts):
                track[k].append(v.astype(np.float32))
            track["skirt"].append(relax(skirt.p, skirt.rows, skirt.cols, True).astype(np.float32))
            track["veil"].append(relax(veil.p, veil.rows, veil.cols, False).astype(np.float32))
            track["blanket"].append(relax(blanket.p, blanket.rows, blanket.cols, False).astype(np.float32))
        if f % 24 == 0:
            print(f"frame {f}/{frames - 1}", flush=True)

    # Blouse outline as a signed distance in metres: a scooped neck and short sleeves.
    p = body.rest[:N_BODY]
    neck = 0.115 * (np.hypot(p[:, 0] / 0.115, np.minimum(0, p[:, 1] - 1.42) / 0.10) - 1)
    cover = neck
    for side in "LR":
        a, b = body.head[body.index[f"upperarm01.{side}"]], body.tail[body.index[f"upperarm02.{side}"]]
        cover = np.minimum(cover, 0.17 - (p - a) @ unit(b - a))
    vmap, uv, q = split_uv(body.quads, body.quad_uv, body.uv)
    hq = hair["faceVerts"].reshape(-1, 4).astype(int)
    hu = hair["faceUVs"].reshape(-1, 4).astype(int)
    # Under the veil only the front strands show; the rest would poke through the cloth.
    rest_hair = np.einsum("nk,nkj->nj", hw, body.rest[refs]) + hair_off
    middle = rest_hair[hq].mean(1)
    crown = middle[:, 1] > body.head[head][1] + 0.06
    front = middle[:, 2] > body.head[head][2] + np.where(crown, 0.0, 0.045)
    front &= middle[:, 1] > body.head[head][1] - 0.05      # longer locks would lie over the blanket
    hvmap, huv, hq = split_uv(hq[front], hu[front], hair["uvs"].reshape(-1, 2))
    meshes = {
        "skin": (vmap, uv, tris(q)),
        "hair": (hvmap, huv, tris(hq)),
        "bundle": grid_mesh(bnu, bnv, True),
        "skirt": grid_mesh(skirt.rows, skirt.cols, True),
        "veil": grid_mesh(veil.rows, veil.cols, False),
        "blanket": grid_mesh(blanket.rows, blanket.cols, False),
    }
    blob, info = bytearray(), {"fps": FPS, "frames": frames, "tracks": {}, "meshes": {}}

    def put(a):
        while len(blob) % 4:
            blob.append(0)
        off = len(blob)
        blob.extend(a.tobytes())
        return off

    for k, v in track.items():
        a = np.stack(v)
        lo, hi = a.min((0, 1)), a.max((0, 1))
        packed = np.round((a - lo) / (hi - lo) * 65535).astype("<u2")
        info["tracks"][k] = dict(offset=put(packed), verts=a.shape[1], min=lo.tolist(), max=hi.tolist())
    for k, (vm, uv, index) in meshes.items():
        if index.shape[1] == 4:
            index = tris(index)
        info["meshes"][k] = dict(track=k, count=len(vm),
                                 vmap=put(vm.astype("<u4")), uv=put(uv.astype("<f4")),
                                 index=put(index.astype("<u4")), indices=index.size)
    info["cover"] = put(cover[vmap].astype("<f4"))
    with open(os.path.join(OUT, "figure.bin"), "wb") as f:
        f.write(blob)
    with open(os.path.join(OUT, "figure.json"), "w") as f:
        json.dump(info, f)
    print(f"figure.bin {len(blob) / 1e6:.0f} MB")

    if args.obj is not None:
        with open(os.path.join(OUT, "frame.obj"), "w") as f:
            base = 1
            for k, (vm, _, index) in meshes.items():
                if index.shape[1] == 4:
                    index = tris(index)
                p = track[k][args.obj][vm]
                f.write(f"o {k}\n" + "".join("v %.4f %.4f %.4f\n" % tuple(x) for x in p))
                f.write("".join("f %d %d %d\n" % tuple(x + base) for x in index))
                base += len(vm)

if __name__ == "__main__":
    main()
