"""6. Food: a burger builds itself, every layer dropping with its own weight and squashing the ones below."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
import numpy as np
C.reset(6); N = 132; R = random.Random(9)
def fbm(p, s, o=3): return sum(noise.noise(Vector(p) * s * 2**i) / 2**i for i in range(o))

yel = paintm('yellow', hexc('FFC52B'), 0.55, 0.03, 0.05); sweep(yel, 40, 4.5, 14, 2.4, 10)
plate_m = paintm('plate', hexc('F3F0E8'), 0.16, 0.03, 0.02, coat=0.9)
lathe('plate', [(0, 0.03), (0.55, 0.03), (0.60, 0.035), (0.86, 0.085), (0.90, 0.098), (0.915, 0.092), (0.905, 0.075), (0.62, 0.0), (0, 0)], plate_m, sub=1, seg=128); PZ = 0.031

def food(name, col, rough, sss=0.25, bump=0.3, bs=20, coat=0.0, col2=None, detail=6):
    m = C.mat(name, col, rough, **{'Subsurface Weight': sss, 'Subsurface Radius': Vector((0.05, 0.025, 0.012)), 'Subsurface Scale': 0.35, 'Coat Weight': coat, 'Coat Roughness': 0.15})
    n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = bs; a.inputs['Detail'].default_value = detail
    l.new(tc.outputs['Object'], a.inputs['Vector']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.012; l.new(a.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal'])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.35; r.color_ramp.elements[1].position = 0.65; r.color_ramp.elements[0].color = (*(col2 or [c * 0.75 for c in col]), 1); r.color_ramp.elements[1].color = (*col, 1)
    l.new(a.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], b.inputs['Base Color']); return m
def height_tint(m, stops, z0, z1):
    """Multiply the base colour by a ramp along object Z (baked crust: pale waist, dark crown)."""
    n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); sx = n.new('ShaderNodeSeparateXYZ'); mr = n.new('ShaderNodeMapRange'); r = n.new('ShaderNodeValToRGB'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; ad = n.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 0.08
    l.new(tc.outputs['Object'], sx.inputs[0]); l.new(tc.outputs['Object'], nz.inputs['Vector']); l.new(nz.outputs['Fac'], ad.inputs[0]); l.new(sx.outputs['Z'], ad.inputs[2]); mr.inputs['From Min'].default_value = z0; mr.inputs['From Max'].default_value = z1; l.new(ad.outputs[0], mr.inputs['Value']); l.new(mr.outputs[0], r.inputs['Fac'])
    e = r.color_ramp.elements
    while len(e) < len(stops): e.new(0.5)
    for k, (p, c) in enumerate(stops): e[k].position = p; e[k].color = (*c, 1)
    l.new(r.outputs['Color'], b.inputs['Base Color']); return m
crust = height_tint(food('crust', hexc('C97A34'), 0.30, 0.2, 0.10, 30, 0.35), [(0.0, hexc('F0CF95')), (0.22, hexc('E0A05A')), (0.5, hexc('C6742F')), (1.0, hexc('A9561F'))], 0.0, 0.42)
crustb = height_tint(food('crustb', hexc('D08A45'), 0.42, 0.2, 0.15, 30, 0.1), [(0.0, hexc('B9692E')), (0.45, hexc('D59450')), (0.85, hexc('EBC58A')), (1.0, hexc('F3DCAF'))], 0.03, 0.20)
crumb = food('crumb', hexc('F5DDAF'), 0.8, 0.3, 0.9, 34, col2=hexc('DDA662')); seedm = food('seed', hexc('F6E6BE'), 0.35, 0.3, 0.1, 40)
meat = food('meat', hexc('7A4222'), 0.42, 0.08, 1.0, 26, 0.12, hexc('32160B'), 9); cheesem = food('cheese', hexc('FFC21A'), 0.30, 0.12, 0.05, 12, 0.2, hexc('FBB412'))
greens = food('lettuce', hexc('8CCB3F'), 0.35, 0.25, 0.35, 16, 0.2, hexc('4F9A22')); skin = food('tomskin', hexc('D92E1C'), 0.15, 0.2, 0.03, 10, 0.6); onionm = food('onion', hexc('F1E3EE'), 0.22, 0.45, 0.05, 20, 0.4, hexc('D9A9D0')); onions = food('onionskin', hexc('9A3F86'), 0.25, 0.2, 0.05, 20, 0.4); picklem = food('pickle', hexc('8FA63A'), 0.22, 0.35, 0.5, 30, 0.5, hexc('5E7A22'))

# --- layers. every layer hangs under an empty whose origin is its underside
L = []
def layer(name, objs, rest, land, h, amp, spin=0.0, tilt=0.0, xy=(0, 0)):
    e = empty(name)
    for o in objs: attach(o, e)
    L.append(dict(e=e, rest=rest, land=land, h=h, amp=amp, spin=spin, tilt=tilt, xy=xy)); return e
def wobble(o, amp, s, seedv=0.0, zk=0.5):
    for v in o.data.vertices:
        d = fbm((v.co.x + seedv, v.co.y, v.co.z), s); v.co += Vector((v.co.x, v.co.y, 0)).normalized() * d * amp + Vector((0, 0, d * amp * zk))
    return o

bb = lathe('bun_b', [(0, 0), (0.40, 0), (0.50, 0.02), (0.56, 0.07), (0.575, 0.12), (0.555, 0.165), (0.54, 0.175), (0.0, 0.176)], crustb, sub=2); wobble(bb, 0.012, 2.2, 3)
bc = lathe('bun_b_cut', [(0, 0.176), (0.3, 0.1775), (0.532, 0.176), (0.545, 0.168)], crumb, sub=1)
layer('L_bunb', [bb, bc], PZ, 0.42, 2.6, 0.05, 0.0, 0.10)

def leaf(name, r0, seedv, lift):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); nr, na = 26, 260; rows = []
    for i in range(nr + 1):
        u = i / nr; row = []
        for j in range(na):
            a = 2 * math.pi * j / na; ca, sa = math.cos(a), math.sin(a); e = u ** 3
            rr = r0 * u * (1 + 0.09 * noise.noise(Vector((ca * 1.6 + seedv, sa * 1.6, 1))) + 0.05 * e * math.sin(a * 23 + seedv))
            ruf = e * (0.055 * math.sin(a * 17 + 3 * noise.noise(Vector((ca * 2, sa * 2, seedv)))) + 0.028 * math.sin(a * 41 + 5 * noise.noise(Vector((ca * 3, sa * 3, seedv + 5)))))
            row.append(bm.verts.new((rr * ca, rr * sa, lift * u + ruf - 0.10 * max(0, u - 0.72) ** 1.3 * 2.2 + 0.012 * noise.noise(Vector((rr * ca * 5, rr * sa * 5, seedv))))))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(na):
            k = (j + 1) % na
            try: bm.faces.new((a[j], b[j], b[k], a[k]))
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=rows[0], dist=1e-5); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); C.sc.collection.objects.link(o); me.materials.append(greens); smooth_all(o)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 0.008; return o
layer('L_leaf', [leaf('leaf1', 0.70, 1.0, 0.02), ], PZ + 0.195, 0.86, 2.3, 0.012, 0.9, 0.25)
def patty():
    o = lathe('patty', [(0, 0), (0.3, 0.0), (0.48, 0.008), (0.555, 0.04), (0.575, 0.08), (0.56, 0.125), (0.49, 0.158), (0.3, 0.165), (0, 0.166)], meat, sub=0, seg=220); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co).length) > 0.03], cuts=9, use_grid_fill=True); bm.to_mesh(o.data); bm.free(); smooth_all(o)
    for v in o.data.vertices:
        d = fbm(v.co, 7, 4) * 0.028 + 0.016 * abs(noise.noise(v.co * 19)); v.co += Vector((v.co.x * 1.2, v.co.y * 1.2, (v.co.z - 0.08) * 3)).normalized() * d
    return o
layer('L_patty', [patty()], PZ + 0.225, 1.28, 2.8, 0.085, 0.0, 0.12)

def cheese():
    n_, s = 56, 1.02; me = bpy.data.meshes.new('cheese'); bm = bmesh.new(); g = [[bm.verts.new((s * (i / n_ - .5), s * (j / n_ - .5), 0)) for j in range(n_ + 1)] for i in range(n_ + 1)]
    for i in range(n_):
        for j in range(n_): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]))
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('cheese', me); C.sc.collection.objects.link(o); me.materials.append(cheesem); smooth_all(o); o.shape_key_add(name='Basis'); k = o.shape_key_add(name='drape'); r0 = 0.545
    for i, v in enumerate(me.vertices):
        d = v.co.xy.length; ov = max(0, d - r0)
        if ov > 0:
            u = v.co.xy.normalized(); bend = 0.07; th = min(ov / bend, 1.45); x = r0 + bend * math.sin(th) + max(0, ov - bend * 1.45) * math.cos(1.45); z = -bend * (1 - math.cos(th)) - max(0, ov - bend * 1.45) * math.sin(1.45); k.data[i].co = (u.x * x, u.y * x, z)
        k.data[i].co.z += 0.004 * noise.noise(v.co * 6)
    sd = o.modifiers.new('s', 'SOLIDIFY'); sd.thickness = 0.024; sd.offset = 1; bv = o.modifiers.new('b', 'BEVEL'); bv.width = 0.008; bv.segments = 3; return o
ch = cheese(); CL = 1.66; layer('L_cheese', [ch], PZ + 0.402, CL, 2.4, 0.012, 0.35, 0.18)
bake_value(ch.data.shape_keys.key_blocks['drape'], 'value', N, lambda t: 0.10 * seg(t, 0.8, CL) * -1 + 1.10 * back_out(seg(t, CL - 0.03, CL + 0.30), 2.2) if t > CL - 0.03 else -0.15 * seg(t, 1.0, CL))
ch.data.shape_keys.key_blocks['drape'].slider_min = -1; ch.data.shape_keys.key_blocks['drape'].slider_max = 1.5

tomf = C.image_mat('tomface', TEX + '/tomato.png', 0.18, coat=0.6)
def tomato(i):
    a = lathe('tom', [(0.0, 0), (0.262, 0), (0.285, 0.012), (0.292, 0.03), (0.285, 0.048), (0.262, 0.06), (0.0, 0.06)], skin); f = C.panel('tf', (0.53, 0.53), (0, 0, 0.0612), (0, 0, 0), tomf)
    bm = bmesh.new(); bm.from_mesh(f.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.length > 0.264], context='VERTS'); bm.to_mesh(f.data); bm.free(); return [a, f]
for i, (x, y) in enumerate([(-0.27, -0.24), (0.29, -0.22), (0.02, 0.27)]): layer(f'L_tom{i}', tomato(i), PZ + 0.428, 2.02 + 0.10 * i, 2.4, 0.012, 1.2 * (i - 1), 0.35, (x, y))
def oring(r, w):
    a = lathe('on', [(r - w, 0), (r, 0), (r + 0.004, 0.022), (r, 0.045), (r - w, 0.045), (r - w - 0.004, 0.022), (r - w, 0)], onionm, sub=1); b = lathe('ons', [(r + 0.0015, 0.004), (r + 0.0075, 0.022), (r + 0.0015, 0.041)], onions, sub=1); return [a, b]
layer('L_on1', oring(0.40, 0.035), PZ + 0.492, 2.46, 2.2, 0.006, 0, 0.4, (-0.10, -0.12)); layer('L_on2', oring(0.31, 0.03), PZ + 0.492, 2.54, 2.2, 0.006, 0, -0.4, (0.23, -0.05))
for i, a in enumerate([-2.5, -1.75, -0.95, 0.4, 2.0]):
    p = lathe('pk', [(0, 0), (0.125, 0), (0.135, 0.015), (0.125, 0.03), (0, 0.032)], picklem, seg=72)
    for v in p.data.vertices: v.co *= 1 + 0.045 * math.cos(12 * math.atan2(v.co.y, v.co.x)) * (v.co.xy.length > 0.1)
    layer(f'L_pk{i}', [p], PZ + 0.536, 2.66 + 0.05 * i, 2.0, 0.004, 1.0, 0.5, (0.42 * math.cos(a), 0.42 * math.sin(a)))

prof = [(0, 0.0), (0.50, 0.0), (0.56, 0.012), (0.60, 0.06), (0.605, 0.12), (0.575, 0.21), (0.50, 0.295), (0.38, 0.36), (0.22, 0.402), (0.08, 0.416), (0, 0.417)]
tb = lathe('bun_t', prof, crust, sub=2); wobble(tb, 0.014, 2.0, 8)
bpy.context.view_layer.update(); from mathutils.bvhtree import BVHTree
bv = BVHTree.FromObject(tb, bpy.context.evaluated_depsgraph_get()); sm = sphere('seed', 0.0235, (0, 0, 0), seedm, (0.62, 1.0, 0.42), 16); me = sm.data
for v in me.vertices: v.co.x *= 1 - 0.35 * clamp(v.co.y / 0.0235)
bpy.data.objects.remove(sm); pts = []; seeds = []
while len(pts) < 135:
    a, u = R.uniform(0, 2 * math.pi), R.random() ** 0.62; r = 0.50 * u; h, nrm, *_ = bv.ray_cast(Vector((r * math.cos(a), r * math.sin(a), 2)), Vector((0, 0, -1)))
    if h is None or any((h - q).length < 0.052 for q in pts): continue
    pts.append(h); o = bpy.data.objects.new('seed', me); C.sc.collection.objects.link(o); o.location = h + nrm * 0.003; o.rotation_euler = (nrm.to_track_quat('Z', 'Y') @ Euler((R.uniform(-.2, .2), R.uniform(-.2, .2), R.uniform(0, 6.3))).to_quaternion()).to_euler(); seeds.append(o)
TOP, PICK = 3.22, 3.95
layer('L_bunt', [tb] + seeds, PZ + 0.560, TOP, 3.2, 0.13, 0, 0.12)

def S(t):   # compression of the whole stack
    s = 0
    for l in L:
        u = t - l['land']
        if u > 0: s += l['amp'] * math.exp(-7.0 * u) * math.cos(2 * math.pi * 2.7 * u)
    u = t - PICK
    if u > 0: s += 0.035 * math.exp(-8 * u) * math.cos(2 * math.pi * 3 * u)
    return 1 - s
for l in L:
    def pose(t, l=l):
        h = fall(t, l['land'], l['h'], 0.012, 9.8 * 1.15); s = S(t) if t >= l['land'] - 0.02 else 1.0; k = 1 / math.sqrt(s); u = t - l['land']; f = 1 - seg(t, l['land'] - 0.62, l['land'])
        wb = 0.10 * l['tilt'] * ring(max(0, u), 4.2, 8); rest = PZ + (l['rest'] - PZ) * S(t)
        return dict(loc=(l['xy'][0] * k, l['xy'][1] * k, rest + h), rot=(l['tilt'] * f * 0.8 + wb, l['tilt'] * f - wb, l['spin'] * f + hash(l['e'].name) % 1 * 0), scale=(k, k, s), hide=h > l['h'] - 0.01)
    bake(l['e'], N, pose)

# toothpick flag
fl = empty('flag'); wood = food('pick', hexc('E5C48E'), 0.6, 0, 0.2, 40); cyl('pick', 0.011, 0.78, (0, 0, 0.39), wood, 0.004, 16, fl); fm = C.image_mat('flagm', TEX + '/flag.png', 0.7)
fg = C.panel('paper', (0.40, 0.25), (0.205, 0, 0.64), m=fm, res=30); attach(fg, fl); fg.shape_key_add(name='Basis')
def wave(t):
    a = 0.030 + 0.09 * math.exp(-3.0 * max(0, t - PICK)); return [(v.co.x, v.co.y, a * ((v.co.x + .2) / .4) * math.sin(9 * v.co.x - 9 * t)) for v in fg.data.vertices]
fg.shape_key_clear(); frame_shapes(fg, N, wave); 
def pick(t):
    if t < PICK: z = 2.4 - 0.5 * 26 * max(0, t - (PICK - math.sqrt(2 * 2.0 / 26))) ** 2; z = max(z, 0.40)
    else: z = 0.40
    s = S(t); return dict(loc=(0.02, 0, PZ + (0.56 + z) * (s if t >= PICK else 1)), rot=(0.05 + 0.10 * ring(max(0, t - PICK), 6, 6), 0.06 + 0.16 * ring(max(0, t - PICK), 7, 6), -0.10), hide=t < PICK - 0.40)
bake(fl, N, pick)
# seeds shaken loose by the top bun
for i in range(16):
    a = R.uniform(-2.9, 0.1); o = bpy.data.objects.new('loose', me); C.sc.collection.objects.link(o); v = R.uniform(0.55, 1.15); vz = R.uniform(0.9, 1.9); p0 = Vector((0.52 * math.cos(a), 0.52 * math.sin(a), 0.82)); d = Vector((math.cos(a), math.sin(a), 0)); spin = Vector([R.uniform(-14, 14) for _ in range(3)])
    def lo(t, p0=p0, d=d, v=v, vz=vz, spin=spin):
        u = t - TOP; 
        if u <= 0: return dict(loc=p0, rot=(0, 0, 0), hide=True)
        fl_ = 0.012; T = (vz + math.sqrt(vz * vz + 2 * 9.8 * (p0.z - fl_))) / 9.8; r1 = p0 + d * v * min(u, T)
        if u < T: return dict(loc=(r1.x, r1.y, p0.z + vz * u - 4.9 * u * u), rot=spin * u, hide=False)
        w = u - T; T2 = 0.16; k = min(w, T2); q = r1 + d * v * 0.4 * k; r = q.xy.length; zf = 0.012 if r > 0.93 else 0.045 + max(0, (r - 0.62)) * 0.2
        return dict(loc=(q.x, q.y, zf + 4.9 * k * (T2 - k)), rot=(0.1 * spin.x / 14, 0.1, spin.z * (T + k * 0.3)), hide=False)
    bake(o, N, lo)

C.world((0.55, 0.45, 0.32), 0.45)
C.area((-2.4, -1.6, 3.2), (0, 0, 0.4), 230, 0.9, (1.0, 0.95, 0.88), name='key'); C.area((2.6, 1.6, 2.0), (0, 0, 0.5), 110, (0.5, 1.6), (1.0, 0.88, 0.72), 'RECTANGLE', name='rim')
C.area((1.2, -3.4, 0.9), (0, 0, 0.45), 26, 1.5, (1, 0.95, 0.9), name='fill', reflect=False)
def cam(t):
    k = smoother(seg(t, 0.0, 4.6)); a = lerp(-0.42, 0.24, smoother(seg(t, -0.6, 6.8))); r = lerp(3.25, 4.35, k); s = 0.012 * sum(l['amp'] * 9 * ring(max(0, t - l['land']), 9, 10) for l in L)
    return Vector((math.sin(a) * r, -math.cos(a) * r, lerp(0.62, 0.95, k) + s)) + drift(t, 0.006), Vector((0, 0, lerp(0.24, 0.60, k) + s)), 52, 0, Vector((0, -0.52, 0.4))
cam_bake(N, cam, fstop=1.4)
finish(N, samples=36)
