"""7. Reel opener: a boxing glove on a spring punches out of a box and fills the screen, then hangs there wobbling."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
C.reset(7); N = 132
T0, T1, T2 = 0.29, 0.42, 0.92            # burst out, hit the lens, let go
ZC = 0.62

blue = paintm('wall_blue', BLUE, 0.55, 0.04, 0.05); sweep(blue, 40, 4.2, 12, 2.0, 9)
yel = paintm('box_yellow', hexc('FFCB2E'), 0.32, 0.04, 0.05, coat=0.5); dark = paintm('box_inside', (0.02, 0.03, 0.09), 0.6)
pink = paintm('leather', hexc('F0509E'), 0.24, 0.10, 0.22, 26, coat=0.7); white = paintm('white', (0.86, 0.85, 0.82), 0.4, 0.04, 0.1)
chrome = C.mat('chrome', (0.9, 0.9, 0.92), 0.12, 1.0); ink = paintm('ink', INK, 0.4)
pink2 = paintm('leather2', hexc('F0509E'), 0.24, 0.10, 0.22, 26, coat=0.7)
decal(pink, TEX + '/hey_mask.png', 0.60, (0, 0.075), 'XZ', (0.93, 0.92, 0.89), facing=('Y', -1))

# --- box, opening towards the camera
box = empty('box', (0, 0, 0)); S, W = 1.06, 0.05
def plate(nm, size, loc, par=box):
    o = rbox(nm, size, loc, yel, 0.014, 4, par); return o
plate('b_floor', (S, S, W), (0, 0, W / 2)); plate('b_top', (S, S, W), (0, 0, S - W / 2))
plate('b_l', (W, S, S - 2 * W), (-S / 2 + W / 2, 0, S / 2)); plate('b_r', (W, S, S - 2 * W), (S / 2 - W / 2, 0, S / 2))
rbox('b_back', (S - 2 * W, W, S - 2 * W), (0, S / 2 - W / 2, S / 2), dark, 0, 1, box)
rbox('b_in', (S - 2.02 * W, 0.01, S - 2.02 * W), (0, S / 2 - W - 0.01, S / 2), dark, 0, 1, box)
for x in (-1, 1): rbox('b_li', (0.006, S - W, S - 2 * W), (x * (S / 2 - W - 0.004), 0.02, S / 2), dark, 0, 1, box)
hinge = empty('hinge', (0, -S / 2 - 0.004, 0.02), box)
door = rbox('door', (S, W, S - 0.02), (0, -W / 2, S / 2), yel, 0.014, 4, hinge)
for x in (-0.33, 0.33): cyl('hinge_pin', 0.022, 0.16, (x, -0.008, 0.01), chrome, 0.004, 32, hinge, (0, math.pi / 2, 0))
knob = sphere('knob', 0.05, (0, -W - 0.03, S - 0.16), ink, parent=hinge)

def box_pose(t):
    tr = seg(t, 0.0, T0) * (t < T0); j = 0.012 * tr
    kick = 0.22 * ease_out(seg(t, T0, T0 + 0.35), 3)
    tip = -0.10 * ring(max(0, t - T0), 2.2, 5)
    return dict(loc=(j * math.sin(t * 95), kick + j * math.sin(t * 73), 0.008 * tr * abs(math.sin(t * 60))), rot=(tip, 0.02 * tr * math.sin(t * 80), 0.02 * tr * math.sin(t * 101)))
bake(box, N, box_pose)
def door_pose(t):
    if t < T0: return dict(rot=(0.05 * seg(t, 0, T0) * abs(math.sin(t * 47)), 0, 0))
    a = math.radians(90); T = 0.10; u = t - T0
    if u < T: return dict(rot=(a * ease_in(u / T, 1.5), 0, 0))
    return dict(rot=(a - 0.35 * abs(math.sin((u - T) * 15)) * math.exp(-9 * (u - T)), 0, 0))
bake(hinge, N, door_pose)

# --- glove (knuckles point to -Y, wrist end at local y=+0.40)
def ell(r, loc, sc, rot=(0, 0, 0)): return sphere('p', r, loc, None, sc, 32, rot=rot)
fist = blob('fist', [ell(1, (0, -0.02, 0.0), (0.335, 0.335, 0.31)), ell(1, (0.01, -0.10, 0.07), (0.34, 0.27, 0.27)), ell(1, (0.0, -0.08, -0.09), (0.315, 0.235, 0.235)),
                     ell(1, (0.0, 0.20, -0.02), (0.235, 0.24, 0.215))], pink, 0.017, 10)
tp = [Vector((-0.17, 0.30, -0.03)), Vector((-0.40, 0.20, -0.03)), Vector((-0.44, -0.10, -0.06)), Vector((-0.27, -0.27, -0.09))]
thumb = blob('thumb', [ell(lerp(0.125, 0.108, i / 14), tuple(tp[0] * (1 - s)**3 + tp[1] * 3 * (1 - s)**2 * s + tp[2] * 3 * (1 - s) * s * s + tp[3] * s**3), (1, 1, 1.05)) for i, s in [(i, i / 14) for i in range(15)]], pink2, 0.012, 14)
glove = empty('glove')
for o in (fist, thumb): attach(o, glove)
cuff = lathe('cuff', [(0.0, 0.0), (0.205, 0.0), (0.232, 0.012), (0.245, 0.05), (0.25, 0.13), (0.245, 0.21), (0.232, 0.245), (0.205, 0.255), (0.15, 0.25), (0.0, 0.25)], white, parent=glove)
cuff.location = (0, 0.32, -0.02); cuff.rotation_euler = (-math.pi / 2, 0, 0)
strap = lathe('strap', [(0.235, 0.0), (0.268, 0.004), (0.274, 0.02), (0.274, 0.07), (0.268, 0.086), (0.235, 0.09)], pink2, parent=glove); strap.location = (0, 0.40, -0.02); strap.rotation_euler = (-math.pi / 2, 0, 0)
# raised white piping where the knuckle pad meets the palm, traced on the real surface
from mathutils.bvhtree import BVHTree
bv = BVHTree.FromPolygons([v.co.copy() for v in fist.data.vertices], [tuple(q.vertices) for q in fist.data.polygons]); pp = []
for i in range(97):
    a = math.pi * (1.30 - 1.60 * i / 96) + math.pi; d = Vector((math.cos(a), math.sin(a), 0)); h = bv.ray_cast(Vector((0, 0.0, -0.165)) + d * 2, -d)[0]
    if h: pp.append(h + d * 0.002)
attach(poly_curve('piping', pp, 0.0105, white), glove)
cap = cyl('cap', 0.10, 0.03, (0, 0.585, -0.02), chrome, 0.006, 48, glove, (math.pi / 2, 0, 0))

CAMY = -3.62
PEAK, HOLD, REST = CAMY + 0.56, CAMY + 1.02, -1.52   # glove origin y at the lens, readable, and at rest
def glove_state(t):
    """-> position, pitch, yaw, roll, squash"""
    if t < T0: return Vector((0, 0.12 + 0.02 * math.sin(t * 90), ZC - 0.08)), 0, 0, 0, 0.12
    if t < T1:
        k = ease_in(seg(t, T0, T1), 1.3); return Vector((0, lerp(0.12, PEAK, k), lerp(ZC - 0.08, 0.80, k))), 0.05, 0, 0, -0.12 * math.sin(math.pi * k)
    if t < T2:
        u = t - T1; k = back_out(seg(t, T1, T1 + 0.17), 1.2); y = lerp(PEAK, HOLD, k) + 0.05 * ring(max(0, u - 0.17), 5.5, 7)
        return Vector((0.02 * ring(u, 6, 5), y, 0.80 + 0.03 * ring(u, 7, 5))), 0.05 + 0.10 * ring(u, 6, 6), 0.06 * ring(u, 5, 5), 0.10 * ring(u, 4.5, 4), 0.16 * math.exp(-9 * u) * math.cos(u * 40)
    u = t - T2; e = math.exp(-0.85 * u); w = 2 * math.pi * 1.25 * u; inn = smooth(u / 0.10)
    y = REST + (HOLD - REST) * math.exp(-0.95 * u) * math.cos(w)
    x = 0.26 * e * math.sin(w * 0.62) * inn; z = 0.80 - 0.16 * smooth(u / 0.9) + 0.13 * e * math.sin(w * 0.95) * inn
    return Vector((x, y, z)), 0.05 + 0.20 * smooth(u / 0.9) + 0.30 * e * math.sin(w * 0.95 + 0.5) * inn, 0.30 * smooth(u / 1.5) + 0.36 * e * math.sin(w * 0.62 - 0.5) * inn, 0.25 * e * math.sin(w * 0.5) * inn, 0.07 * e * math.sin(w)
def glove_pose(t):
    p, pi, ya, ro, sq = glove_state(t); k = 1 - sq; r = 1 / math.sqrt(k)
    return dict(loc=p, rot=(pi, ro, ya), scale=(r, k, r))
bake(glove, N, glove_pose)

# --- the spring: a helix rebuilt every frame between the box and the wrist
TURNS, PER = 13, 22; NP = TURNS * PER + 1
def helix(t):
    p, pi, ya, ro, sq = glove_state(t); b = box_pose(t)['loc']
    R = Euler((pi, ro, ya)).to_matrix(); W1 = p + R @ Vector((0, 0.60, -0.02)); D = R @ Vector((0, 1, 0))
    A = Vector((b[0], b[1] + S / 2 - W - 0.03, ZC - 0.08)); L = max(0.25, (W1 - A).length); B0, B1 = A + Vector((0, -L * 0.38, 0.02)), W1 + D * L * 0.38
    out = []
    for i in range(NP):
        s = i / (NP - 1); q = 1 - s
        c = A * q**3 + B0 * 3 * q * q * s + B1 * 3 * q * s * s + W1 * s**3
        d = ((B0 - A) * 3 * q * q + (B1 - B0) * 6 * q * s + (W1 - B1) * 3 * s * s).normalized()
        sd = d.cross(Vector((0, 0, 1))).normalized(); up = sd.cross(d); a = 2 * math.pi * TURNS * s
        r = 0.135 * (0.55 + 0.45 * min(1, s * 12, (1 - s) * 12)); out.append(c + (sd * math.cos(a) + up * math.sin(a)) * r)
    return out
spr = poly_curve('spring', helix(0), 0.017, chrome, 5)
def helix4(t): return [(*p,) for p in helix(t)]
frame_shapes(spr, N, helix4)

# --- light: one big soft key from the upper left, hard rim from the right, soft top
C.world((0.10, 0.14, 0.30), 0.40)
C.area((-3.4, -3.0, 5.2), (0, -1.0, 0.6), 620, 1.0, (1.0, 0.96, 0.90), name='key')
C.area((3.6, -0.6, 2.6), (0, -1.2, 0.7), 150, (0.5, 2.4), (0.75, 0.86, 1.0), 'RECTANGLE', name='rim', reflect=True)
C.area((0.6, -5.6, 1.6), (0, -2.5, 0.8), 40, 1.6, (1, 0.93, 0.95), name='face')

def cam(t):
    k = smoother(seg(t, T2 - 0.12, 4.6)); a = lerp(0.0, 0.50, k); r = lerp(-CAMY, 4.45, k)
    c = Vector((0, lerp(0, -0.75, k), 0)); loc = c + Vector((math.sin(a) * r, -math.cos(a) * r, lerp(0.86, 1.62, k)))
    sh = 0.03 * ring(max(0, t - T1), 9, 8); tgt = Vector((0, lerp(-1.2, -0.72, k), lerp(0.74, 0.50, k)))
    foc = glove_state(t)[0] + Vector((0, -0.28, 0)) if t > T0 else Vector((0, -0.55, 0.6))
    if t < T1: foc = lerp(Vector((0, -0.55, 0.6)), Vector((0, PEAK, 0.8)), seg(t, T0, T1))
    return loc + Vector((sh, 0, sh * 0.7)) + drift(t, 0.012), tgt, lerp(27, 40, k), 0.4 * sh, foc
cam_bake(N, cam, fstop=5.6)
finish(N, samples=32)
