"""Shared studio kit for the Vibe 3D Animator website videos: brand colours, animation baking,
weighty drops, spring wobble, seamless backdrops, soft shapes and render settings."""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Euler, Matrix, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cine as C

FPS = 24
FONT_BLACK = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
FONT_SEMI = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'


def hexc(h):
    """sRGB hex -> linear RGB tuple."""
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v)


BLUE, PINK, LIME, YELLOW = hexc('3F6EEF'), hexc('E892CF'), hexc('DDF6A0'), hexc('F6D65B')
PAPER, INK = hexc('F2F1EC'), hexc('141414')


# ---------------------------------------------------------------- maths
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def lerp(a, b, t): return a + (b - a) * t
def smooth(t): t = clamp(t); return t * t * (3 - 2 * t)
def smoother(t): t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10)
def ease_out(t, p=3): return 1 - (1 - clamp(t)) ** p
def ease_in(t, p=2): return clamp(t) ** p
def seg(t, a, b): return clamp((t - a) / (b - a))


def ring(t, freq=5.0, decay=6.0):
    """Damped sine that starts at 0 with a kick: secondary wobble after an impact at t=0."""
    return 0.0 if t <= 0 else math.exp(-decay * t) * math.sin(2 * math.pi * freq * t)


def back_out(t, s=1.6):
    t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1


def fall(t, land, height, bounce=0.06, g=9.8 * 1.0, rest=0.32):
    """Height above the resting spot of something that hits at `land`: accelerating fall, then small
    physical bounces (first apex = bounce*height)."""
    if t <= land:
        T = math.sqrt(2 * height / g); u = (t - (land - T))
        return height if u <= 0 else height - 0.5 * g * u * u
    h = bounce * height; t0 = land
    for _ in range(4):
        if h < 1e-5: return 0.0
        T = 2 * math.sqrt(2 * h / g)
        if t < t0 + T:
            u = t - t0; v = math.sqrt(2 * g * h); return max(0.0, v * u - 0.5 * g * u * u)
        t0 += T; h *= rest * rest * 2
    return 0.0


def squash_scale(s):
    """Volume-preserving squash: s>0 = squashed flat, s<0 = stretched."""
    z = 1 - s; k = 1 / math.sqrt(max(z, 0.2)); return (k, k, z)


# ---------------------------------------------------------------- baking
def bake(o, n, fn, step=1, start=1):
    """Key an object on every frame from fn(t seconds) -> dict(loc, rot, scale, hide). step=2 holds
    each pose for two frames (stop motion)."""
    o.rotation_mode = 'XYZ'
    for f in range(start, start + n):
        k = (f - start) // step * step
        if step > 1 and (f - start) % step: continue
        d = fn(k / FPS)
        if 'loc' in d: o.location = d['loc']; o.keyframe_insert('location', frame=f)
        if 'rot' in d: o.rotation_euler = d['rot']; o.keyframe_insert('rotation_euler', frame=f)
        if 'scale' in d: o.scale = d['scale']; o.keyframe_insert('scale', frame=f)
        if 'hide' in d:      # hiding an empty does not hide its children, so key those too
            for c in [o] + list(o.children_recursive):
                c.hide_render = d['hide']; c.keyframe_insert('hide_render', frame=f)
    for c in [o] + list(o.children_recursive): fix_interp(c, 'CONSTANT' if step > 1 or c is not o else 'LINEAR')


def fix_interp(idb, mode):
    ad = idb.animation_data
    if ad and ad.action:
        for fc in ad.action.fcurves:
            for k in fc.keyframe_points: k.interpolation = 'CONSTANT' if fc.data_path == 'hide_render' else mode


def bake_value(owner, path, n, fn, step=1, start=1, index=-1):
    """Key any property (light energy, node socket default_value, shape key value)."""
    for f in range(start, start + n):
        if (f - start) % step: continue
        setattr(owner, path, fn((f - start) / FPS)); owner.keyframe_insert(path, frame=f)
    ad = owner.id_data.animation_data
    if ad and ad.action:
        for fc in ad.action.fcurves:
            for k in fc.keyframe_points: k.interpolation = 'CONSTANT' if step > 1 else 'LINEAR'


def cam_bake(n, fn, step=1, fstop=2.8, blades=0, start=1, name='cam'):
    """Camera baked per frame: fn(t) -> (cam_loc, target, lens[, roll]). Focus sits on the target
    unless fn returns a 5th item (focus point)."""
    cd = bpy.data.cameras.new(name); cam = bpy.data.objects.new(name, cd); C.sc.collection.objects.link(cam)
    cd.sensor_width = 36; cd.dof.use_dof = fstop is not None
    if fstop: cd.dof.aperture_fstop = fstop
    cd.dof.aperture_blades = blades; cd.clip_start = 0.002; cam.rotation_mode = 'QUATERNION'
    prev = None
    for f in range(start, start + n):
        if (f - start) % step: continue
        r = fn((f - start) / FPS); loc, tgt, lens = Vector(r[0]), Vector(r[1]), r[2]
        roll = r[3] if len(r) > 3 else 0.0; focus = Vector(r[4]) if len(r) > 4 else tgt
        q = (tgt - loc).to_track_quat('-Z', 'Y') @ Euler((0, 0, roll)).to_quaternion()
        if prev and q.dot(prev) < 0: q.negate()
        prev = q.copy()
        cam.location = loc; cam.rotation_quaternion = q; cd.lens = lens
        cd.dof.focus_distance = max(0.01, (focus - loc).dot((tgt - loc).normalized()))
        cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f)
        cd.keyframe_insert('lens', frame=f); cd.dof.keyframe_insert('focus_distance', frame=f)
    for idb in (cam, cd): fix_interp(idb, 'CONSTANT' if step > 1 else 'LINEAR')
    C.sc.camera = cam; return cam


def drift(t, amp=0.003, seed=0.0, speed=0.7):
    """Tiny handheld offset."""
    return Vector([amp * noise.noise(Vector((t * speed, seed + i * 7.3, 1.7))) for i in range(3)])


# ---------------------------------------------------------------- geometry
def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); C.sc.collection.objects.link(o); o.location = loc
    if parent: o.parent = parent
    return o


def attach(child, parent):
    """Parent keeping the child's local transform relative to the parent's origin."""
    child.parent = parent; child.matrix_parent_inverse = Matrix.Identity(4); return child


def smooth_all(o):
    for p in o.data.polygons: p.use_smooth = True
    return o


def sphere(name, r, loc, m=None, scale=(1, 1, 1), seg=48, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2)
    o = bpy.context.object; o.name = name
    for v in o.data.vertices: v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
    o.location = loc; o.rotation_euler = rot; smooth_all(o)
    if m: o.data.materials.append(m)
    if parent: attach(o, parent)
    return o


def lathe(name, profile, m=None, loc=(0, 0, 0), seg=96, parent=None, sub=0):
    """Revolve (radius, z) points around Z."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for r, z in profile:
        if r < 1e-6: rings.append([bm.verts.new((0, 0, z))])
        else: rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: bm.faces.new((a[0], b[j], b[i]))
            elif len(b) == 1: bm.faces.new((a[i], a[j], b[0]))
            else: bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); C.sc.collection.objects.link(o); o.location = loc; smooth_all(o)
    if sub: md = o.modifiers.new('ss', 'SUBSURF'); md.levels = md.render_levels = sub
    if m: me.materials.append(m)
    if parent: attach(o, parent)
    return o


def rbox(name, size, loc=(0, 0, 0), m=None, bevel=0.01, seg=5, parent=None, rot=(0, 0, 0)):
    o = C.box(name, size, (0, 0, 0), m, bevel=bevel, seg=seg); o.location = loc; o.rotation_euler = rot
    if parent: attach(o, parent)
    return o


def cyl(name, r, h, loc=(0, 0, 0), m=None, bevel=0.003, verts=64, parent=None, rot=(0, 0, 0)):
    """Cylinder centred on loc."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h)
    o = bpy.context.object; o.name = name
    if bevel: C._smooth_bevel(o, bevel, 4)
    else: smooth_all(o)
    if m: o.data.materials.append(m)
    o.location = loc; o.rotation_euler = rot
    if parent: attach(o, parent)
    return o


def capsule(name, r, length, m=None, seg=32):
    """Unit limb: from origin up +Z for `length` with round ends."""
    pr = [(r * math.sin(a), -r * math.cos(a)) for a in [math.pi / 2 * i / 8 for i in range(9)]]
    pr += [(r * math.sin(a), length + r * math.cos(a)) for a in [math.pi / 2 * (1 - i / 8) for i in range(9)]]
    return lathe(name, pr, m, seg=seg)


def text(name, body, size, m, font=FONT_BLACK, extrude=0.0, bevel=0.0, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0), spacing=0.95, parent=None, mesh=True):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body; cu.size = size; cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = extrude; cu.bevel_depth = bevel; cu.bevel_resolution = 3; cu.space_character = spacing
    cu.resolution_u = 8
    o = bpy.data.objects.new(name, cu); C.sc.collection.objects.link(o)
    if m: cu.materials.append(m)
    o.location = loc; o.rotation_euler = rot
    if parent: attach(o, parent)
    return o


def prism(name, outline, depth, m, bevel=0.01, seg=4):
    """Extrude a 2D outline (x, z) along Y, centred on y=0, with rounded edges."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    a = [bm.verts.new((x, -depth / 2, z)) for x, z in outline]; b = [bm.verts.new((x, depth / 2, z)) for x, z in outline]
    bm.faces.new(a); bm.faces.new(list(reversed(b)))
    n = len(outline)
    for i in range(n): bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); C.sc.collection.objects.link(o)
    if bevel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = seg; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(35)
        for p in me.polygons: p.use_smooth = True
        wn = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); wn.keep_sharp = True
    me.materials.append(m); return o


def blob(name, parts, m, voxel=0.01, smooth_iter=6, sub=1):
    """Fuse several primitive objects into one soft clay-like mesh (voxel remesh + smoothing)."""
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join()
    o = bpy.context.object; o.name = name; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.data.materials.clear(); o.data.materials.append(m)
    r = o.modifiers.new('rm', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('sm', 'SMOOTH'); s.iterations = smooth_iter; s.factor = 0.5
    if sub: q = o.modifiers.new('ss', 'SUBSURF'); q.levels = q.render_levels = sub
    bpy.ops.object.convert(target='MESH'); smooth_all(o); return o


def sweep(m, width=8, back=3.0, height=5, radius=1.2, front=4.0):
    """Seamless studio backdrop: floor curving up into a wall behind the subject (+Y)."""
    pts = [(-front, 0.0), (back - radius, 0.0)]
    pts += [(back - radius + radius * math.sin(a), radius - radius * math.cos(a)) for a in [math.pi / 2 * i / 24 for i in range(1, 25)]]
    pts += [(back, height)]
    me = bpy.data.meshes.new('sweep'); bm = bmesh.new()
    rows = [[bm.verts.new((x, y, z)) for x in (-width / 2, width / 2)] for y, z in pts]
    for a, b in zip(rows, rows[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('floor_sweep', me); C.sc.collection.objects.link(o); smooth_all(o); me.materials.append(m)
    return o


# ---------------------------------------------------------------- materials
def paintm(name, color, rough=0.45, var=0.06, bump=0.12, scale=60, coat=0.0, sss=0.0, **kw):
    """Painted / plaster / plastic surface with subtle tone and roughness variation, never flat."""
    p = {'Coat Weight': coat, 'Coat Roughness': 0.08}
    if sss: p.update({'Subsurface Weight': sss, 'Subsurface Radius': Vector((0.03, 0.012, 0.008)), 'Subsurface Scale': 0.3})
    p.update(kw); m = C.mat(name, color, rough, **p)
    n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord')
    a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = scale * 0.06; a.inputs['Detail'].default_value = 4
    l.new(tc.outputs['Object'], a.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.3; r.color_ramp.elements[1].position = 0.7
    r.color_ramp.elements[0].color = (*[c * (1 - var) for c in color], 1); r.color_ramp.elements[1].color = (*[min(1, c * (1 + var * 0.4)) for c in color], 1)
    l.new(a.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], b.inputs['Base Color'])
    if bump:
        c = n.new('ShaderNodeTexNoise'); c.inputs['Scale'].default_value = scale; c.inputs['Detail'].default_value = 5; c.name = 'bumpnoise'
        l.new(tc.outputs['Object'], c.inputs['Vector'])
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.004
        l.new(c.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def clay(name, color, scale=1.0, boil=None, n=0):
    """Modelling clay: soft subsurface, thumb dents, fine finger-print grain. `boil` re-seeds the dents
    every `boil` frames, the small surface flicker you get when an animator touches a puppet."""
    m = C.mat(name, color, 0.55, **{'Subsurface Weight': 0.12, 'Subsurface Radius': Vector((0.02, 0.01, 0.006)), 'Subsurface Scale': 0.2, 'Sheen Weight': 0.15})
    nn = m.node_tree.nodes; l = m.node_tree.links; b = nn['Principled BSDF']; tc = nn.new('ShaderNodeTexCoord')
    big = nn.new('ShaderNodeTexNoise'); big.noise_dimensions = '4D'; big.inputs['Scale'].default_value = 9 * scale; big.inputs['Detail'].default_value = 2
    fine = nn.new('ShaderNodeTexWave'); fine.inputs['Scale'].default_value = 38 * scale; fine.inputs['Distortion'].default_value = 9; fine.inputs['Detail'].default_value = 2; fine.inputs['Detail Scale'].default_value = 0.6
    for x in (big, fine): l.new(tc.outputs['Object'], x.inputs['Vector'])
    b1 = nn.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = 0.35; b1.inputs['Distance'].default_value = 0.012 / scale
    b2 = nn.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = 0.10; b2.inputs['Distance'].default_value = 0.0025 / scale
    l.new(big.outputs['Fac'], b1.inputs['Height']); l.new(fine.outputs['Fac'], b2.inputs['Height']); l.new(b1.outputs['Normal'], b2.inputs['Normal']); l.new(b2.outputs['Normal'], b.inputs['Normal'])
    r = nn.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*[c * 0.86 for c in color], 1); r.color_ramp.elements[1].color = (*color, 1)
    r.color_ramp.elements[0].position = 0.3; r.color_ramp.elements[1].position = 0.6
    l.new(big.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], b.inputs['Base Color'])
    if boil:
        s = big.inputs['W']
        for f in range(1, n + 1, boil): s.default_value = random.Random(f).random() * 0.35; s.keyframe_insert('default_value', frame=f)
        for fc in m.node_tree.animation_data.action.fcurves:
            for k in fc.keyframe_points: k.interpolation = 'CONSTANT'
    return m


# ---------------------------------------------------------------- render
def finish(n, look='neutral', samples=40, exposure=0.0, res=(1080, 1920), blur=True, trans=6, bloom=True):
    C.render_settings((1, n), res=res, fps=FPS, samples=samples, adaptive=0.025, exposure=exposure, motion_blur=blur, bounces=(6, 3, 4))
    sc = C.sc; sc.cycles.transmission_bounces = trans; sc.cycles.transparent_max_bounces = 12
    sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
    sc.render.film_transparent = False
    if look == 'neutral': sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.look = 'None'
    else: sc.view_settings.look = 'AgX - ' + look
    if bloom: C.compositor(bloom_mix=-0.86, bloom_threshold=1.1, bloom_size=8, distortion=-0.006, dispersion=0.006)
    C.save()


def frame_shapes(o, n, fn, step=1):
    """Exact per-frame deformation: one shape key per frame. fn(t) -> list of Vectors for every point."""
    o.shape_key_add(name='Basis'); is_curve = o.type == 'CURVE'
    for f in range(1, n + 1, step):
        pts = fn((f - 1) / FPS); kb = o.shape_key_add(name=f'f{f}', from_mix=False)
        flat = []
        if is_curve:
            for i, p in enumerate(pts): kb.data[i].co = p[:3]
        else:
            for p in pts: flat += [p[0], p[1], p[2]]
            kb.data.foreach_set('co', flat)
        for ff, v in ((f - step, 0.0), (f, 1.0), (f + step, 0.0)):
            if ff < 1 and v == 0: continue
            kb.value = v; kb.keyframe_insert('value', frame=ff)
        kb.value = 0
    for fc in o.data.shape_keys.animation_data.action.fcurves:
        for k in fc.keyframe_points: k.interpolation = 'CONSTANT' if step > 1 else 'LINEAR'


def poly_curve(name, pts, radius, m, res=6, cyclic=False):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = radius; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = cyclic; sp.use_smooth = True
    for p, co in zip(sp.points, pts): p.co = (*co, 1)
    o = bpy.data.objects.new(name, cu); C.sc.collection.objects.link(o); cu.materials.append(m); return o


def decal(m, png, size, center=(0, 0), axes='XZ', color=(1, 1, 1), rough=None, facing=None, emboss=0.0):
    """Print a black/white mask on a material by projecting it along one object axis."""
    n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); sx = n.new('ShaderNodeSeparateXYZ'); cx = n.new('ShaderNodeCombineXYZ'); l.new(tc.outputs['Object'], sx.inputs[0])
    for k, ax in enumerate(axes):
        mr = n.new('ShaderNodeMapRange'); mr.clamp = False
        mr.inputs['From Min'].default_value = center[k] - size / 2; mr.inputs['From Max'].default_value = center[k] + size / 2
        l.new(sx.outputs[ax], mr.inputs['Value']); l.new(mr.outputs['Result'], cx.inputs[k])
    im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(png, check_existing=True); im.image.colorspace_settings.name = 'Non-Color'; im.extension = 'CLIP'
    l.new(cx.outputs[0], im.inputs['Vector']); fac = im.outputs['Color']
    if facing:   # keep it on one side only: (axis, sign)
        ltm = n.new('ShaderNodeMath'); ltm.operation = 'LESS_THAN' if facing[1] < 0 else 'GREATER_THAN'; ltm.inputs[1].default_value = 0
        l.new(sx.outputs[facing[0]], ltm.inputs[0]); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(fac, mu.inputs[0]); l.new(ltm.outputs[0], mu.inputs[1]); fac = mu.outputs[0]
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (*color, 1); l.new(fac, mx.inputs[0])
    src = next((k for k in l if k.to_socket == b.inputs['Base Color']), None)
    if src: l.new(src.from_socket, mx.inputs[6])
    else: mx.inputs[6].default_value = b.inputs['Base Color'].default_value
    l.new(mx.outputs[2], b.inputs['Base Color']); return m
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'textures')
