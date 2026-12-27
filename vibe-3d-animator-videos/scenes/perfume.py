"""2. Product shot: a glass perfume bottle in late sun, leaf shadows moving, one slow camera move."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
C.reset(11); N = 144
# units: 1 = 10 cm. bottle body 0.62 x 0.30 x 0.80
wallm = paintm('plaster', hexc('DDA48C'), 0.8, 0.10, 0.55, 14); stone = paintm('stone', hexc('EBD9C4'), 0.7, 0.18, 0.45, 22)
stone2 = paintm('stone2', hexc('D98E72'), 0.75, 0.12, 0.45, 18)
gold = C.metal('gold', (0.95, 0.68, 0.36), 0.16, 0.04); lacquer = C.mat('lacquer', (0.012, 0.010, 0.011), 0.09, 0.0, **{'Coat Weight': 1.0, 'Coat Roughness': 0.02})

def clear_shadow(m, tint):
    """Glass that lets the sun through (tinted) instead of casting a black shadow."""
    n = m.node_tree.nodes; l = m.node_tree.links; out = n['Material Output']; b = n['Principled BSDF']
    lp = n.new('ShaderNodeLightPath'); tr = n.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*tint, 1); mx = n.new('ShaderNodeMixShader')
    l.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); l.new(b.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs['Surface']); return m
glass = clear_shadow(C.mat('glass', (1, 1, 1), 0.0, 0, **{'Transmission Weight': 1, 'IOR': 1.48}), (0.93, 0.90, 0.88))
juice = clear_shadow(C.mat('juice', hexc('F7A24B'), 0.0, 0, **{'Transmission Weight': 1, 'IOR': 1.34}), (1.0, 0.70, 0.42))
airm = clear_shadow(C.mat('inner', (1, 1, 1), 0.0, 0, **{'Transmission Weight': 1, 'IOR': 1 / 1.48}), (1, 1, 1))

W, D, H = 0.62, 0.30, 0.80; Z0 = 0.30
def solid(nm, size, z, m, bev):
    return rbox(nm, size, (0, 0, z + size[2] / 2), m, bev, 8)
body = solid('bottle', (W, D, H), Z0 + 0.002, glass, 0.062)
FILL = 0.56; BT = 0.085; T = 0.038
solid('juice', (W - 2 * T, D - 2 * T, FILL), Z0 + BT, juice, 0.036)
solid('air', (W - 2 * T, D - 2 * T, H - BT - 0.045 - FILL), Z0 + BT + FILL + 0.0006, airm, 0.012)
lab = C.panel('label', (0.50, 0.50), (0, -D / 2 - 0.0012, Z0 + 0.40), m=None)
lm = bpy.data.materials.new('label'); lm.use_nodes = True; n = lm.node_tree.nodes; l = lm.node_tree.links; b = n['Principled BSDF']
b.inputs['Base Color'].default_value = (0.95, 0.90, 0.80, 1); b.inputs['Roughness'].default_value = 0.4; b.inputs['Emission Color'].default_value = (1, 0.93, 0.82, 1); b.inputs['Emission Strength'].default_value = 0.35
im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(TEX + '/label_mask.png'); im.image.colorspace_settings.name = 'Non-Color'
tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); l.new(im.outputs['Color'], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(b.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['Material Output'].inputs['Surface']); lab.data.materials.append(lm)
top = Z0 + H
lathe('collar', [(0.0, 0), (0.098, 0), (0.104, 0.006), (0.104, 0.05), (0.098, 0.056), (0.088, 0.058), (0.088, 0.075), (0, 0.075)], gold, (0, 0, top))
rbox('cap', (0.27, 0.235, 0.27), (0, 0, top + 0.075 + 0.135), lacquer, 0.03, 8); rbox('capring', (0.274, 0.239, 0.016), (0, 0, top + 0.098), gold, 0.004, 3)
poly_curve('dip', [(0.0 + 0.05 * (i / 20)**2, 0, top - 0.02 - (H - BT - 0.05) * i / 20) for i in range(21)], 0.009, C.mat('tube', (0.95, 0.93, 0.9), 0.2, 0, **{'Transmission Weight': 0.7}))
cyl('pump', 0.035, 0.08, (0, 0, top - 0.055), gold, 0.004, 48)

# set: round plinth on a slab, arch niche behind, a stone ball
cyl('plinth', 0.62, Z0, (0, 0.02, Z0 / 2), stone, 0.02, 128); rbox('slab', (9, 6, 0.4), (0, 0, -0.2), stone2, 0.02, 3)
ow, oh = 0.95, 1.55; aw = [(-6, 0), (-ow, 0), (-ow, oh)] + [(ow * math.cos(a), oh + ow * math.sin(a)) for a in [math.pi - math.pi * i / 48 for i in range(1, 48)]] + [(ow, oh), (ow, 0), (6, 0), (6, 7), (-6, 7)]
wall = prism('arch_wall', aw, 0.35, wallm, 0.02, 4); wall.location = (0, 1.35, 0); rbox('niche', (12, 0.1, 7), (0, 1.95, 3.5), wallm, 0, 1)
sphere('ball', 0.17, (0.60, -0.42, 0.17), stone); sphere('ball2', 0.085, (0.86, -0.18, 0.085), gold, seg=64)
cyl('step', 0.42, 0.16, (-0.78, 0.35, 0.08), stone, 0.015, 96)

# sun through a palm frond that sways off camera
sund = Vector((0.92, 0.80, -0.62)).normalized(); C.sun(sund, 5.2, (1.0, 0.80, 0.58), 0.7)
leafm = paintm('leaf', (0.05, 0.12, 0.03), 0.5); pv = empty('frond', Vector((-0.1, 0.0, 0.75)) - sund * 5.2)
def frond(name, base, ang, L, k):
    root = empty(name, base, pv); up = Vector((0, 0, 1)); side = sund.cross(up).normalized(); upv = side.cross(sund)
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    def pt(u, v): return side * u + upv * v
    for i in range(k):
        s = (i + 1) / k; c = pt(math.cos(ang) * L * s, math.sin(ang) * L * s - 0.35 * L * s * s)
        for sg in (-1, 1):
            a = ang - 0.7 * s + sg * (1.15 - 0.45 * s); ln = L * 0.42 * math.sin(math.pi * (0.12 + 0.82 * s)) + 0.05; w = 0.036
            d = pt(math.cos(a), math.sin(a)); q = pt(-math.sin(a), math.cos(a)); vs = [bm.verts.new(c + d * ln * x + q * w * y) for x, y in ((0, -.5), (0.4, -1), (1, 0), (0.4, 1), (0, .5))]; bm.faces.new(vs)
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); C.sc.collection.objects.link(o); me.materials.append(leafm); attach(o, root); o.visible_camera = False; o.visible_glossy = False; o.visible_transmission = False
    return root
side = sund.cross(Vector((0, 0, 1))).normalized(); upv = side.cross(sund)
for i, (u, v, a, L) in enumerate([(-1.75, 0.95, -0.15, 1.75), (-1.6, 0.0, 0.35, 1.35), (1.7, 1.35, math.pi + 0.35, 1.5)]):
    r = frond(f'fr{i}', side * u + upv * v, a, L, 15)
    ax = sund
    def sway(t, i=i): 
        q = Matrix.Rotation(0.055 * math.sin(2 * math.pi * t / 3.4 + i * 1.9) + 0.03 * math.sin(2 * math.pi * t / 1.7 + i), 3, ax).to_euler(); return dict(rot=q)
    bake(r, N, sway)

C.world((0.95, 0.72, 0.62), 0.28)
C.area((2.6, -2.2, 2.2), (0, 0, 0.7), 26, (0.6, 2.2), (1.0, 0.86, 0.78), 'RECTANGLE', name='strip')      # long highlight down the glass
C.area((-1.6, 1.0, 1.7), (0, 0, 0.75), 10, (0.35, 1.3), (1.0, 0.85, 0.7), 'RECTANGLE', name='back')     # lights the juice from behind
def cam(t):
    k = smoother(seg(t, -0.4, 6.4)); a = lerp(0.60, -0.20, k); r = lerp(2.0, 3.2, k)
    return Vector((math.sin(a) * r, -math.cos(a) * r, lerp(0.62, 1.00, k))) + drift(t, 0.004), Vector((0, 0, lerp(0.64, 0.80, k))), 52, 0, Vector((0.0, -0.15, 0.68))
cam_bake(N, cam, fstop=4.0 / 2.2)
for m in (glass, juice, airm): pass
finish(N, samples=40, trans=12)
