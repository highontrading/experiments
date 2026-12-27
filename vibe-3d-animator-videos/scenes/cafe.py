"""5. Looping scene: a tiny cafe at dusk. A toy coffee train does exactly one lap, so the last frame meets the first."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
C.reset(8); N = 144; T = N / FPS; TAU = 2 * math.pi; R = random.Random(3)
def loopbake(o, fn): bake(o, N + 1, fn)      # key frame N+1 too, so motion blur wraps cleanly
bgm = paintm('bg', hexc('EE9CCB'), 0.6, 0.03, 0.04); sweep(bgm, 40, 6.5, 16, 3.0, 12)
wood = paintm('basewood', hexc('A8683C'), 0.4, 0.25, 0.2, 14, coat=0.3); pave = paintm('pave', hexc('E9DCC6'), 0.75, 0.10, 0.4, 40); grass = paintm('grass', hexc('9CC75A'), 0.9, 0.25, 1.0, 90)
cream = paintm('cream', hexc('F7EFDD'), 0.7, 0.06, 0.35, 45); teal = paintm('teal', hexc('2F6F73'), 0.4, 0.08, 0.1, coat=0.3); inkm = paintm('inkm', INK, 0.45, coat=0.2); whitem = paintm('whitem', (0.88, 0.86, 0.82), 0.35, 0.03, 0.05, coat=0.3)
yel = paintm('yel', hexc('FFC93A'), 0.35, 0.04, 0.05, coat=0.4); red = paintm('red', hexc('E5533D'), 0.32, 0.05, 0.05, coat=0.5); blue = paintm('blue', BLUE, 0.32, 0.05, 0.05, coat=0.5); coffee = C.mat('coffee', hexc('4A2412'), 0.12, 0, **{'Coat Weight': 1}); steel = C.metal('steel', (0.75, 0.75, 0.78), 0.25); brassm = C.metal('brassm', (0.9, 0.65, 0.3), 0.25)
floorw = paintm('floorw', hexc('C08A55'), 0.5, 0.2, 0.2, 20); pinkm = paintm('pinkm', hexc('E873BB'), 0.5, 0.05, 0.1)
leaf1 = paintm('leaf1', hexc('6FB04A'), 0.75, 0.2, 0.8, 50); leaf2 = paintm('leaf2', hexc('A9D05E'), 0.75, 0.2, 0.8, 50)
puffm = C.mat('puff', (0.95, 0.94, 0.93), 0.9, 0, **{'Subsurface Weight': 0.4, 'Subsurface Radius': Vector((0.1, 0.1, 0.1))})

# base: turned wood, grass ring, paved middle
RB, RT = 1.62, 1.33
lathe('base', [(0, -0.26), (RB - 0.10, -0.26), (RB - 0.03, -0.24), (RB, -0.19), (RB, -0.05), (RB - 0.02, -0.02), (RB - 0.05, -0.01), (0, -0.01)], wood, seg=180)
lathe('grass', [(0, 0.0), (RB - 0.07, 0.0), (RB - 0.055, -0.012)], grass, seg=180); lathe('pave', [(0, 0.014), (1.05, 0.014), (1.06, 0.0)], pave, seg=120)
FLOOR = -0.26; bpy.data.objects['floor_sweep'].location.z = FLOOR
# track
rail = [lathe('rail', [(r - 0.008, 0.02), (r - 0.008, 0.045), (r + 0.008, 0.045), (r + 0.008, 0.02)], steel, seg=180) for r in (RT - 0.055, RT + 0.055)]
sl = rbox('sleeper', (0.19, 0.045, 0.022), (0, 0, 0), wood, 0.005, 2); C.instances(sl, [((RT * math.cos(TAU * i / 64), RT * math.sin(TAU * i / 64), 0.012), (0, 0, TAU * i / 64 + R.uniform(-.04, .04))) for i in range(64)])

# --- the cafe
W, D, H, YB = 1.24, 0.82, 0.86, 0.42; F = YB - D / 2; t_ = 0.05      # front face at y=F
G = 0.014
rbox('c_floor', (W, D, 0.03), (0, YB, G + 0.015), floorw, 0.004, 2); rbox('c_back', (W, t_, H), (0, YB + D / 2 - t_ / 2, G + H / 2), cream, 0.006, 2)
for x in (-1, 1): rbox('c_side', (t_ - 0.004, D - 2 * t_ + 0.012, H - 0.01), (x * (W / 2 - t_ / 2), YB, G + H / 2), cream, 0.006, 2)
rbox('c_roof', (W + 0.06, D + 0.06, 0.05), (0, YB, G + H + 0.02), teal, 0.01, 3); rbox('c_para', (W + 0.06, 0.05, 0.17), (0, F - 0.005, G + H + 0.12), teal, 0.01, 3)
for x in (-1, 1): rbox('c_para2', (0.05, D + 0.06, 0.10), (x * (W / 2 + 0.005), YB, G + H + 0.085), teal, 0.01, 3)
# front wall with a big window (left) and a door (right)
wx0, wx1, wz0, wz1 = -0.52, 0.16, 0.26, 0.66; dx0, dx1, dz1 = 0.27, 0.53, 0.64
def fw(x0, x1, z0, z1, m=cream, dy=0, th=t_): return rbox('c_front', (x1 - x0, th, z1 - z0), ((x0 + x1) / 2, F + t_ / 2 + dy, G + (z0 + z1) / 2), m, 0.004, 2)
fw(-W / 2, wx0, 0, H); fw(wx0, wx1, 0, wz0); fw(wx0, wx1, wz1, H); fw(wx1, dx0, 0, H); fw(dx0, dx1, dz1, H); fw(dx1, W / 2, 0, H)
for x in (wx0, (wx0 + wx1) / 2, wx1): fw(x - 0.012, x + 0.012, wz0, wz1, teal, -0.03, 0.03)
for z in (wz0, wz1): fw(wx0 - 0.02, wx1 + 0.02, z - 0.012, z + 0.012, teal, -0.035, 0.04)
fw(wx0 - 0.03, wx1 + 0.03, wz0 - 0.035, wz0 - 0.012, whitem, -0.05, 0.09)
for x in (dx0, dx1): fw(x - 0.014, x + 0.014, 0.0, dz1, teal, -0.03, 0.04)
fw(dx0, dx1, dz1 - 0.014, dz1 + 0.014, teal, -0.03, 0.04)
hg = empty('door_h', (dx0 + 0.012, F - 0.01, G)); dw = dx1 - dx0 - 0.024            # door stands open a little
for a in ((0.0, dw, 0.0, 0.20), (0.0, 0.03, 0.2, 0.62), (dw - 0.03, dw, 0.2, 0.62), (0, dw, 0.59, 0.62)): rbox('door', (a[1] - a[0], 0.024, a[3] - a[2]), ((a[0] + a[1]) / 2, 0, (a[2] + a[3]) / 2 + 0.01), yel, 0.004, 2, hg)
sphere('dknob', 0.013, (dw - 0.02, -0.022, 0.3), brassm, seg=20, parent=hg); hg.rotation_euler = (0, 0, -0.75)
fl_ = rbox('mat', (0.24, 0.12, 0.008), ((dx0 + dx1) / 2, F - 0.12, G + 0.005), red, 0.003, 2)
# awning
def awning(x0, x1, z, out, drop, n=9):
    me = bpy.data.meshes.new('awn'); bm = bmesh.new(); uv = bm.loops.layers.uv.new(); cols = n * 8; prof = [(0, 0), (0.33, -0.10), (0.66, -0.28), (0.95, -0.55), (1.0, -0.62)]
    rows = [[bm.verts.new((lerp(x0, x1, i / cols), F - 0.02 - out * u, z + drop * v)) for i in range(cols + 1)] for u, v in prof]
    rows.append([bm.verts.new((lerp(x0, x1, i / cols), F - 0.02 - out, z - 0.62 * drop - 0.035 - 0.030 * abs(math.sin(math.pi * i / 8)))) for i in range(cols + 1)])
    for j in range(len(rows) - 1):
        for i in range(cols):
            fc = bm.faces.new((rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1])); fc.smooth = True
            fc.material_index = (i // 8) % 2
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('awning', me); C.sc.collection.objects.link(o); me.materials.append(pinkm); me.materials.append(whitem); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 0.008
awning(-0.60, 0.60, G + 0.80, 0.25, 0.16, 13)
text('sign', 'CAFÉ', 0.155, whitem, extrude=0.012, bevel=0.003, loc=(-0.0, F - 0.045, G + H + 0.125), spacing=1.08)
# inside
rbox('counter', (0.62, 0.15, 0.24), (-0.17, YB + 0.05, G + 0.14), teal, 0.008, 3); rbox('ctop', (0.66, 0.19, 0.02), (-0.17, YB + 0.05, G + 0.27), wood, 0.005, 2)
rbox('machine', (0.20, 0.12, 0.13), (-0.30, YB + 0.05, G + 0.35), steel, 0.015, 4); rbox('machine2', (0.21, 0.13, 0.02), (-0.30, YB + 0.05, G + 0.42), red, 0.006, 2); cyl('grinder', 0.032, 0.12, (-0.11, YB + 0.05, G + 0.34), inkm, 0.006, 32); lathe('hopper', [(0.02, 0), (0.042, 0.06), (0, 0.062)], coffee, (-0.11, YB + 0.05, G + 0.40), seg=32)
for k, z in enumerate((0.46, 0.60)):
    rbox('shelf', (0.66, 0.08, 0.015), (-0.16, YB + D / 2 - 0.09, G + z), wood, 0.003, 2)
    for i in range(8): lathe('cup', [(0, 0), (0.016, 0), (0.024, 0.04), (0.021, 0.04), (0.014, 0.006), (0, 0.006)], R.choice([whitem, pinkm, yel, blue]), (-0.44 + 0.08 * i, YB + D / 2 - 0.09, G + z + 0.008), 24)
menu = C.panel('menu', (0.20, 0.25), (0.40, YB + D / 2 - t_ - 0.005, G + 0.52), m=C.image_mat('menu', TEX + '/menu.png', 0.8))
for x in (-0.36, -0.02, 0.36):
    cyl('cord', 0.003, 0.14, (x, YB - 0.12, G + 0.79), inkm, 0, 8); lathe('pend', [(0.012, 0.05), (0.05, 0.0), (0.046, 0.0), (0.008, 0.045)], yel, (x, YB - 0.12, G + 0.67), 32); b = sphere('pb', 0.02, (x, YB - 0.12, G + 0.675), C.emission_mat('pbm', (1.0, 0.72, 0.36), 14), seg=16); b.visible_shadow = False
C.point((-0.2, YB - 0.08, G + 0.60), 20, (1.0, 0.66, 0.33), 0.05, reflect=False); C.point((0.36, YB - 0.08, G + 0.58), 11, (1.0, 0.66, 0.33), 0.05, reflect=False)

# giant cup on the roof, steaming
CX, CY, CZ = 0.26, YB + 0.05, G + H + 0.045
lathe('saucer', [(0, 0.0), (0.12, 0), (0.25, 0.03), (0.255, 0.04), (0.12, 0.018), (0, 0.018)], whitem, (CX, CY, CZ), sub=1); lathe('bigcup', [(0, 0.018), (0.09, 0.018), (0.10, 0.03), (0.155, 0.10), (0.18, 0.20), (0.183, 0.26), (0.175, 0.268), (0.167, 0.26), (0.163, 0.20), (0.10, 0.06), (0, 0.05)], whitem, (CX, CY, CZ), sub=1); lathe('bigcoffee', [(0, 0.232), (0.166, 0.232)], coffee, (CX, CY, CZ))
bpy.ops.mesh.primitive_torus_add(major_radius=0.062, minor_radius=0.018, major_segments=48); hd = bpy.context.object; smooth_all(hd); hd.data.materials.append(whitem); hd.location = (CX - 0.205, CY, CZ + 0.165); hd.rotation_euler = (math.pi / 2, 0, 0); hd.scale = (1, 1.15, 1)
def puffs(n, src, life, rise, r0, drift_, seedv, cond=None):
    """Cloud puffs born evenly round the loop, so frame N+1 is frame 1."""
    for i in range(n):
        born = T * i / n; rr = random.Random(seedv + i); jx, jy, ph = rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(0, TAU); s0 = Vector(src(born)); sz = rr.uniform(0.8, 1.2)
        o = blob_puff(seedv + i)
        def p(t, born=born, jx=jx, jy=jy, ph=ph, s0=s0, sz=sz):
            u = ((t - born) % T) / life
            if u >= 1: return dict(loc=s0, scale=(0.0001,) * 3, rot=(0, 0, ph))
            g = back_out(min(1, u * 3.2), 1.0) * (1 - smooth(seg(u, 0.55, 1.0))); s = max(0.0001, r0 * sz * (0.55 + 0.75 * u) * g)
            return dict(loc=s0 + Vector((jx * 0.03 + drift_[0] * u + 0.025 * math.sin(u * 5 + ph), jy * 0.03 + drift_[1] * u, rise * (1 - (1 - u) ** 1.6))), scale=(s,) * 3, rot=(0.6 * u, 0, ph + u))
        loopbake(o, p)
_pm = {}
def blob_puff(k):
    k %= 4
    if k not in _pm:
        rr = random.Random(k); o = blob('puffmesh', [sphere('p', 0.62, (0, 0, 0), None, seg=20)] + [sphere('p', rr.uniform(0.34, 0.5), (0.55 * math.cos(a), 0.55 * math.sin(a), rr.uniform(-.25, .3)), None, seg=20) for a in [TAU * j / 5 + rr.random() for j in range(5)]] + [sphere('p', 0.45, (0.05, 0, 0.5), None, seg=20)], puffm, 0.09, 5); _pm[k] = o.data; bpy.data.objects.remove(o)
    q = bpy.data.objects.new('puff', _pm[k]); C.sc.collection.objects.link(q); return q
puffs(9, lambda t: (CX, CY, CZ + 0.25), 2.6, 0.62, 0.105, (0.10, 0.0), 10)

# --- train
def tr(ang, r=RT, z=0.045): return Vector((r * math.cos(ang), r * math.sin(ang), z))
def angle(t): return -1.95 + TAU * t / T
def vehicle(name, lag):
    e = empty(name); loopbake(e, lambda t: dict(loc=tr(angle(t) - lag) + Vector((0, 0, 0.003 * abs(math.sin(TAU * t * 32 / T + lag * 9)))), rot=(0.012 * math.sin(TAU * t * 16 / T + lag * 5), 0, angle(t) - lag + math.pi / 2))); return e
def wheels(e, xs, r=0.036):
    for x in xs:
        for y in (-1, 1): 
            w = cyl('wheel', r, 0.016, (x, y * 0.062, r), inkm, 0.004, 32, e, (math.pi / 2, 0, 0)); cyl('hub', r * 0.45, 0.02, (x, y * 0.062, r), brassm, 0.003, 20, e, (math.pi / 2, 0, 0))
lo = vehicle('loco', 0.0); wheels(lo, (-0.09, 0.0, 0.09)); rbox('chassis', (0.30, 0.12, 0.03), (0, 0, 0.055), inkm, 0.006, 3, lo); b = cyl('boiler', 0.056, 0.19, (0.045, 0, 0.125), red, 0.012, 48, lo, (0, math.pi / 2, 0)); cyl('face', 0.047, 0.02, (0.145, 0, 0.125), whitem, 0.006, 40, lo, (0, math.pi / 2, 0)); cyl('ringb', 0.058, 0.014, (0.02, 0, 0.125), brassm, 0.003, 48, lo, (0, math.pi / 2, 0))
rbox('cab', (0.105, 0.13, 0.15), (-0.085, 0, 0.145), blue, 0.012, 4, lo); rbox('cabroof', (0.135, 0.155, 0.018), (-0.085, 0, 0.228), yel, 0.006, 3, lo); rbox('cabwin', (0.055, 0.134, 0.05), (-0.085, 0, 0.175), C.emission_mat('cabw', (1.0, 0.75, 0.4), 2.2), 0.004, 2, lo)
lathe('chim', [(0, 0), (0.017, 0), (0.017, 0.05), (0.030, 0.075), (0.030, 0.085), (0.02, 0.085), (0, 0.07)], inkm, (0.10, 0, 0.172), 32, lo); sphere('dome', 0.024, (0.03, 0, 0.182), brassm, seg=24, parent=lo); sphere('lamp', 0.016, (0.155, 0, 0.172), C.emission_mat('hl', (1, 0.85, 0.55), 9), seg=20, parent=lo)
for k, m in enumerate((pinkm, yel)):
    w = vehicle(f'wagon{k}', 0.262 + 0.225 * k); wheels(w, (-0.07, 0.07)); rbox('wch', (0.22, 0.12, 0.022), (0, 0, 0.055), inkm, 0.005, 3, w); rbox('tray', (0.225, 0.135, 0.045), (0, 0, 0.09), m, 0.01, 4, w)
    cyl('link', 0.006, 0.09, (0.145, 0, 0.055), steel, 0, 12, w, (0, math.pi / 2, 0))
    cp = lathe('wcup', [(0, 0), (0.036, 0), (0.042, 0.008), (0.060, 0.085), (0.054, 0.085), (0.036, 0.015), (0, 0.012)], whitem, (0, 0, 0.112), 48, w); lathe('wcof', [(0, 0.072), (0.0515, 0.072)], coffee, (0, 0, 0.112), 48, w)
    band = lathe('band', [(0.0465, 0.022), (0.0575, 0.062), (0.0560, 0.063), (0.0450, 0.022)], (blue, red)[k], (0, 0, 0.1125), 48, w)
def chim(t): a = angle(t); return tr(a) + Vector((-math.sin(a), math.cos(a), 0)) * 0.10 + Vector((0, 0, 0.27))
puffs(28, chim, 1.25, 0.24, 0.052, (0.03, 0.02), 40)

# --- garden: tables, umbrella, tree, planters, lamp post, cat on the roof edge
def table(x, y, umb):
    cyl('ttop', 0.115, 0.014, (x, y, G + 0.185), whitem, 0.004, 64); cyl('tleg', 0.010, 0.18, (x, y, G + 0.09), inkm, 0.002, 20); cyl('tfoot', 0.06, 0.012, (x, y, G + 0.006), inkm, 0.004, 40)
    for a in (0.5, 2.7) if umb else (3.6, 0.2):
        sx, sy = x + 0.185 * math.cos(a), y + 0.185 * math.sin(a); cyl('seat', 0.052, 0.022, (sx, sy, G + 0.115), yel, 0.007, 40); cyl('sleg', 0.008, 0.11, (sx, sy, G + 0.055), inkm, 0, 16); cyl('sfoot', 0.036, 0.008, (sx, sy, G + 0.004), inkm, 0.002, 32)
    for a, m in ((1.0, pinkm), (3.9, blue)): lathe('tcup', [(0, 0), (0.017, 0), (0.026, 0.036), (0.023, 0.036), (0.015, 0.005), (0, 0.005)], m, (x + 0.06 * math.cos(a), y + 0.06 * math.sin(a), G + 0.193), 24)
    if umb:
        cyl('upole', 0.009, 0.50, (x, y, G + 0.30), brassm, 0.002, 20); me = bpy.data.meshes.new('umb'); bm = bmesh.new(); k = 64; top = bm.verts.new((0, 0, 0.15)); pr = None
        for rr_, z in ((0.10, 0.118), (0.19, 0.065), (0.265, 0.0), (0.270, -0.03)):
            ring_ = [bm.verts.new((rr_ * (1 - 0.05 * abs(math.sin(4 * TAU * i / k)) ** 0.7) * math.cos(TAU * i / k), rr_ * (1 - 0.05 * abs(math.sin(4 * TAU * i / k)) ** 0.7) * math.sin(TAU * i / k), z)) for i in range(k)]
            for i in range(k):
                j = (i + 1) % k; f = bm.faces.new((top, ring_[i], ring_[j]) if pr is None else (pr[i], ring_[i], ring_[j], pr[j])); f.material_index = (i // 8) % 2; f.smooth = True
            pr = ring_
        bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('umbrella', me); C.sc.collection.objects.link(o); me.materials.append(red); me.materials.append(whitem); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 0.006; o.location = (x, y, G + 0.42); sphere('utip', 0.014, (x, y, G + 0.578), brassm, seg=20)
        loopbake(o, lambda t: dict(rot=(0.02 * math.sin(TAU * 2 * t / T), 0.02 * math.cos(TAU * 2 * t / T), 0.2)))
table(-0.42, -0.56, True); table(0.22, -0.66, False)
def bush(x, y, z, r, m, k):
    rr = random.Random(k); o = blob('bush', [sphere('p', r, (0, 0, 0), None, seg=20)] + [sphere('p', r * rr.uniform(.5, .7), (r * .75 * math.cos(a), r * .75 * math.sin(a), r * rr.uniform(-.3, .5)), None, seg=20) for a in [TAU * j / 6 + rr.random() for j in range(6)]] + [sphere('p', r * .6, (0, 0, r * .7), None, seg=20)], m, r * 0.12, 3); o.location = (x, y, z); return o
for x, m in ((-0.56, leaf2), (0.20, leaf1), (0.60, leaf2)): lathe('pot', [(0, 0), (0.04, 0), (0.055, 0.075), (0.05, 0.08), (0.045, 0.07), (0, 0.068)], red, (x, F - 0.085, G), 32); bush(x, F - 0.085, G + 0.115, 0.055, m, int(x * 100))
tx, ty = -0.86, 0.30; lathe('trunk', [(0.045, 0), (0.032, 0.08), (0.026, 0.35), (0.02, 0.5), (0, 0.5)], wood, (tx, ty, G), 24); tp = empty('treetop', (tx, ty, G + 0.42))
for (x, y, z, r, m) in ((0, 0, 0.12, 0.20, leaf1), (-0.10, -0.08, 0.02, 0.14, leaf2), (0.10, -0.06, 0.05, 0.13, leaf1), (0.02, 0.02, 0.30, 0.13, leaf2)): attach(bush(x, y, z, r, m, int(x * 90 + z * 77)), tp)
loopbake(tp, lambda t: dict(rot=(0.03 * math.sin(TAU * 2 * t / T), 0.035 * math.sin(TAU * t / T + 1), 0)))
lx, ly = 0.84, -0.30; lathe('post', [(0.045, 0), (0.045, 0.02), (0.02, 0.05), (0.012, 0.09), (0.011, 0.62), (0, 0.62)], inkm, (lx, ly, G), 24); gl = sphere('globe', 0.058, (lx, ly, G + 0.67), C.emission_mat('globe', (1.0, 0.80, 0.50), 5), seg=32); gl.visible_shadow = False; lathe('gcap', [(0.03, 0), (0.062, 0.0), (0.02, 0.035), (0, 0.045)], inkm, (lx, ly, G + 0.715), 32); C.point((lx, ly, G + 0.67), 7, (1.0, 0.70, 0.38), 0.05, reflect=False)
catm = paintm('cat', hexc('F08A3C'), 0.7, 0.1, 0.3, 60); cx, cy, cz = -0.38, YB + 0.02, G + H + 0.045
kb = blob('catb', [sphere('p', 0.075, (0, 0, 0.065), None, (0.85, 1.0, 1.0), 24), sphere('p', 0.055, (0, -0.03, 0.14), None, seg=24), sphere('p', 0.03, (-0.03, -0.07, 0.02), None, seg=16), sphere('p', 0.03, (0.03, -0.07, 0.02), None, seg=16)], catm, 0.009, 3); kb.location = (cx, cy, cz)
ch_ = empty('cath', (cx, cy - 0.035, cz + 0.175)); hb = blob('cathead', [sphere('p', 0.060, (0, 0, 0), None, (1.1, .95, .9), 24)] + [C.cylinder('p', 0.001, 0.001, (0, 0, 0))] + [lathe('ear', [(0.026, 0), (0.0, 0.052)], None, (x, 0, 0.032), 16) for x in (-0.036, 0.036)], catm, 0.007, 2); attach(hb, ch_)
for x in (-1, 1): sphere('ce', 0.0085, (x * 0.024, -0.054, 0.008), inkm, (1, .5, 1.3), 16, ch_)
sphere('cn', 0.006, (0, -0.060, -0.008), pinkm, seg=12, parent=ch_)
# the cat follows the train with its head
def cathead(t):
    a = angle(t); p = tr(a); d = p - Vector((cx, cy, 0)); y = math.atan2(d.x, -d.y); return dict(rot=(0.16, 0, 0.85 * math.sin(y) * (1 if abs(y) < math.pi / 2 else abs(math.sin(y)))))
loopbake(ch_, cathead)
def tail(t):
    out = []
    for i in range(17):
        u = i / 16; b = 0.9 * math.sin(TAU * 3 * t / T - 2.2 * u) * u; out.append((cx + 0.05 + 0.10 * u + 0.03 * b, cy + 0.05, cz + 0.03 + 0.13 * u * u + 0.045 * b * u, 1))
    return out
tl = poly_curve('tail', [p[:3] for p in tail(0)], 0.0135, catm, 5); frame_shapes(tl, N + 1, tail)
# bunting from the lamp post to the roof
A, B_ = Vector((lx, ly, G + 0.62)), Vector((W / 2, F - 0.02, G + H + 0.05)); pts = [A.lerp(B_, i / 24) - Vector((0, 0, 0.10 * 4 * (i / 24) * (1 - i / 24))) for i in range(25)]; poly_curve('string', pts, 0.0025, inkm, 2)
for i in range(2, 24, 3):
    b = sphere('fairy', 0.014, pts[i] - Vector((0, 0, 0.016)), C.emission_mat('fairy', (1.0, 0.74, 0.40), 10), seg=16)

# --- light: low warm sun, cool dusk fill
C.world((0.58, 0.44, 0.84), 0.24)
C.sun((0.75, 0.62, -0.62), 1.75, (1.0, 0.72, 0.48), 1.6)
C.area((-3.0, -4.5, 4.0), (0, 0, 0.4), 85, 2.6, (0.95, 0.82, 1.0), name='soft', reflect=False)
def cam(t):
    w = TAU * t / T; a = -0.30 + 0.17 * math.sin(w); r = 8.7 - 0.25 * math.cos(w); el = 0.47 + 0.035 * math.cos(w)
    return Vector((math.sin(a) * r * math.cos(el), -math.cos(a) * r * math.cos(el), 0.45 + r * math.sin(el))), Vector((0.0, 0.08, 0.33)), 62, 0, Vector((0, -0.35, 0.35))
cam_bake(N + 1, cam, fstop=0.55)
finish(N, samples=36, look='neutral')
