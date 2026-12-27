"""4. Little character: a small clay robot drops onto a dark desk, finds the lamp and pulls the chain. Stop motion, on twos."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
C.reset(5); N = 168; ST = 2
# units: 1 = 10 cm. Robot is 0.62 tall, lamp 1.45.
LAND, LOOK, HOP1, HOP2, REACH, PULL, ON = 0.58, 1.25, 1.92, 2.34, 2.75, 3.25, 3.42
body_m = clay('clay_body', hexc('F28C5A'), 2.2, ST, N); limb_m = clay('clay_limb', hexc('4A5FC4'), 3.0, ST, N); face_m = clay('clay_face', hexc('FBF0DC'), 2.4, ST, N)
dark_m = clay('clay_dark', hexc('2A2530'), 3.0); lime_m = clay('clay_lime', LIME, 3.0, ST, N); pink_m = clay('clay_pink', PINK, 3.0)
desk = paintm('desk', hexc('8A5A3C'), 0.42, 0.25, 0.25, 12, coat=0.25); wall = paintm('wall', hexc('5B6FA8'), 0.85, 0.10, 0.4, 10)
lampm = clay('clay_lamp', hexc('E8B93A'), 1.6); shade_m = clay('clay_shade', hexc('F6E3B4'), 1.6); brass = C.metal('brass', (0.9, 0.62, 0.28), 0.25)
rbox('desk', (9, 6.2, 0.3), (0, -1.1, -0.15), desk, 0.03, 4); rbox('wall', (12, 0.2, 8), (0, 2.1, 3), wall, 0, 1)

# --- lamp
LX, LY = 0.36, 0.30; HB = 1.32
lathe('lamp_foot', [(0, 0), (0.27, 0), (0.30, 0.02), (0.30, 0.055), (0.27, 0.085), (0.12, 0.11), (0.065, 0.16), (0.045, 0.24), (0.04, 0.6), (0.038, 0.95), (0.05, 0.97), (0.05, 1.03), (0, 1.03)], lampm, (LX, LY, 0), sub=1)
shp = [(0.40, 0.98), (0.415, 0.985), (0.41, 1.02), (0.36, 1.18), (0.29, 1.36), (0.235, 1.47), (0.22, 1.478), (0.205, 1.47), (0.26, 1.35), (0.335, 1.17), (0.385, 1.01), (0.395, 0.985), (0.40, 0.98)]
sh = lathe('shade', shp, shade_m, (LX, LY, 0), sub=1)
sb = shade_m.node_tree.nodes['Principled BSDF']; sb.inputs['Emission Color'].default_value = (1.0, 0.62, 0.25, 1)
bulb_mat = C.emission_mat('bulb', (1.0, 0.76, 0.42), 1.0); bulb = sphere('bulb', 0.085, (LX, LY, 1.14), bulb_mat); bulb.visible_shadow = False
CX_, CY_ = LX - 0.27, LY - 0.20       # chain hangs from the shade rim, on the robot's side
def on(t):
    if t < ON: return 0.0
    u = t - ON; return 1.0 if u > 0.30 else (0.75 if u < 0.09 else (0.25 if u < 0.17 else 0.9))
def pull(t): return 0.075 * (smooth(seg(t, PULL - 0.12, ON - 0.02)) - ease_out(seg(t, ON + 0.10, ON + 0.22)))  # how far the chain is tugged
def chain_swing(t): return 0.16 * ring(max(0, t - ON - 0.14), 1.5, 1.1)
ch = empty('chain', (CX_, CY_, 1.03))
for i in range(15): sphere('bead', 0.0135, (0, 0, -0.030 * i), brass, seg=16, parent=ch)
sphere('chain_knob', 0.036, (0, 0, -0.030 * 15 - 0.02), pink_m, (1, 1, 1.25), 32, ch)
bake(ch, N, lambda t: dict(loc=(CX_, CY_, 1.03 - pull(t)), rot=(0.4 * chain_swing(t), chain_swing(t), 0)), ST)
KN = 0.47                              # knob is this far under the chain's top

# --- robot rig: root (feet) > body > head
root = empty('root'); bod = empty('bod', (0, 0, 0.13), root); hd = empty('hd', (0, 0, 0.235), bod)
rbox('torso', (0.27, 0.22, 0.24), (0, 0, 0.115), body_m, 0.055, 8, bod)
rbox('panel', (0.15, 0.03, 0.10), (0, -0.103, 0.12), face_m, 0.02, 6, bod)
sphere('btn1', 0.017, (-0.035, -0.122, 0.135), pink_m, (1, .6, 1), 24, bod); sphere('btn2', 0.017, (0.015, -0.122, 0.135), lime_m, (1, .6, 1), 24, bod); rbox('slot', (0.075, 0.012, 0.012), (-0.01, -0.119, 0.098), dark_m, 0.004, 3, bod)
cyl('neck', 0.045, 0.07, (0, 0, 0.0), limb_m, 0.006, 32, hd)
head = rbox('head', (0.36, 0.27, 0.255), (0, 0, 0.145), body_m, 0.075, 10, hd)
rbox('face', (0.285, 0.05, 0.175), (0, -0.118, 0.145), face_m, 0.055, 8, hd)
for x in (-1, 1): cyl('ear', 0.048, 0.045, (x * 0.192, 0, 0.145), limb_m, 0.014, 40, hd, (0, math.pi / 2, 0))
ant = empty('ant', (0, 0, 0.268), hd); cyl('ant_rod', 0.013, 0.11, (0, 0, 0.055), dark_m, 0.004, 24, ant); sphere('ant_ball', 0.036, (0, 0, 0.125), lime_m, seg=32, parent=ant)
eyes = []
for x in (-1, 1):
    e = empty('eye', (x * 0.066, -0.142, 0.152), hd); sphere('pupil', 0.031, (0, 0, 0), dark_m, (1, 0.5, 1.15), 32, e); sphere('glint', 0.0095, (-0.010, -0.015, 0.014), C.mat('glint', (1, 1, 1), 0.2), (1, .5, 1), 16, e); eyes.append(e)
    hp = poly_curve('happy', [(0.034 * math.cos(a), -0.004, 0.030 * math.sin(a) - 0.012) for a in [math.pi * i / 14 for i in range(15)]], 0.0095, dark_m); hh = empty('happy_e', (x * 0.066, -0.143, 0.152), hd); attach(hp, hh); eyes.append(hh)
mouth = empty('mouth', (0, -0.143, 0.098), hd); mo = poly_curve('smile', [(0.032 * math.cos(a), 0, 0.022 * math.sin(a)) for a in [math.pi + math.pi * i / 14 for i in range(15)]], 0.0075, dark_m); attach(mo, mouth)
om = empty('omouth', (0, -0.142, 0.090), hd); sphere('o', 0.017, (0, 0, 0), dark_m, (1, .5, 1.2), 24, om)

def hop(t, a, b, h): u = seg(t, a, b); return 4 * h * u * (1 - u)
XS = [(-0.30, -0.18), (-0.21, -0.10), (-0.10, -0.02)]
def ground(t):
    k1, k2 = seg(t, HOP1, HOP1 + 0.25), seg(t, HOP2, HOP2 + 0.25); k3 = smooth(seg(t, 4.35, 4.6))
    x = lerp(lerp(XS[0][0], XS[1][0], k1), XS[2][0], k2); y = lerp(lerp(XS[0][1], XS[1][1], k1), XS[2][1], k2)
    return lerp(x, -0.22, k3), lerp(y, -0.22, k3)
def squash(t):
    s = 0.0
    if t < LAND: s = -0.16 * seg(t, 0.25, LAND)
    for a, k in ((LAND, 0.42), (HOP1 + 0.25, 0.20), (HOP2 + 0.25, 0.20), (4.60, 0.16), (5.25, 0.18)):
        u = t - a
        if u >= 0: s += k * math.exp(-7.5 * u) * math.cos(2 * math.pi * 2.6 * u)
    for a in (HOP1, HOP2, 4.35, 5.0): s += 0.16 * smooth(seg(t, a - 0.16, a - 0.04)) * (1 - smooth(seg(t, a - 0.02, a + 0.04)))
    s -= 0.17 * smooth(seg(t, REACH, REACH + 0.3)) * (1 - smooth(seg(t, PULL - 0.1, ON)))    # on tiptoe
    return s
def yaw(t):   # 0 faces camera, + turns to the lamp (its right-hand side on screen)
    y = 0.42 * (smooth(seg(t, LAND + 0.45, LAND + 0.6)) * (1 - smooth(seg(t, LAND + 0.65, LAND + 0.8)))) * -1
    return y + 0.95 * smooth(seg(t, LOOK + 0.1, LOOK + 0.38)) * (1 - smooth(seg(t, 4.35, 4.65))) + 0.12 * smooth(seg(t, 4.35, 4.65))
def root_p(t):
    x, y = ground(t); z = fall(t, LAND, 2.3, 0.02) if t < LAND + 0.4 else 0
    z += hop(t, HOP1, HOP1 + 0.25, 0.10) + hop(t, HOP2, HOP2 + 0.25, 0.11) + hop(t, 4.35, 4.60, 0.07) + hop(t, 5.0, 5.25, 0.12)
    return Vector((x, y, z))
def rootpose(t): return dict(loc=root_p(t), rot=(0, 0.10 * (t < LAND), yaw(t)))
def bodpose(t):
    s = squash(t); sc = squash_scale(clamp(s, -0.3, 0.45)); return dict(scale=sc, loc=(0, 0, 0.13 * (1 - 0.9 * max(0, s)) + 0.02 * max(0, -s)), rot=(0, 0.05 * ring(max(0, t - LAND), 3, 5), 0))
def headpose(t):
    up = -0.50 * smooth(seg(t, LOOK + 0.25, LOOK + 0.55)) * (1 - 0.9 * smooth(seg(t, 4.3, 4.6))); s = squash(t)
    dz = 0.45 * ring(max(0, t - LAND), 5, 6) * 0.3; blink = 0
    return dict(rot=(up + 0.35 * max(0, s) + dz, 0.12 * math.sin((t - LAND - 0.4) * 22) * (LAND + 0.4 < t < LAND + 0.75) + 0.12 * smooth(seg(t, 5.3, 5.6)), 0), loc=(0, 0, 0.235))
def antpose(t):
    w = sum(k * ring(max(0, t - a), 3.4, 3.2) for a, k in ((LAND, 1.0), (HOP1 + 0.25, 0.5), (HOP2 + 0.25, 0.5), (ON, 0.35), (4.6, 0.5), (5.25, 0.6))); return dict(rot=(0.7 * w, 0.35 * w, 0))
bake(root, N, rootpose, ST); bake(bod, N, bodpose, ST); bake(hd, N, headpose, ST); bake(ant, N, antpose, ST)
def happy(t): return t > 4.45
def blinkv(t):
    b = max([1 - abs((t - c) / 0.09) for c in (1.05, 1.75, 2.72, 4.0)] + [0]); return 0.12 if b > 0.25 or LAND <= t < LAND + 0.22 else (1.22 if ON <= t < 4.2 else 1.0)
for i, e in enumerate(eyes):
    if i % 2 == 0: bake(e, N, lambda t: dict(scale=(0.0001,) * 3 if happy(t) else (1, 1, blinkv(t))), ST)
    else: bake(e, N, lambda t: dict(scale=(1, 1, 1) if happy(t) else (0.0001,) * 3), ST)
def ooh(t): return t < LAND + 0.3 or ON <= t < 4.3
bake(om, N, lambda t: dict(scale=(1.2,) * 3 if ooh(t) else (0.0001,) * 3), ST); bake(mouth, N, lambda t: dict(scale=(0.0001,) * 3 if ooh(t) else ((1.5, 1, 1.5) if happy(t) else (0.8, 1, 0.45))), ST)

# legs, arms: limbs re-aimed every pose between two points
def limb(nm, r, m): return capsule(nm, r, 1.0, m, 24)
def aim(o, fa, fb, r=1.0):
    def p(t):
        a, b = Vector(fa(t)), Vector(fb(t)); d = b - a; L = max(d.length, 0.01); q = d.to_track_quat('Z', 'Y').to_euler(); return dict(loc=a, rot=q, scale=(1, 1, L))
    bake(o, N, p, ST)
def RB(t): return Matrix.Translation(root_p(t)) @ Matrix.Rotation(yaw(t), 4, 'Z') @ Matrix.Rotation(0.10 * (t < LAND), 4, 'Y')
def bw(t, v):   # point in body space -> world
    b = bodpose(t); s = b['scale']; return RB(t) @ (Vector(b['loc']) + Vector((v[0] * s[0], v[1] * s[1], v[2] * s[2])))
def foot(t, x):
    lift = 0.03 * (t < LAND); return RB(t) @ Vector((x, -0.015, 0.028 - lift))
for x in (-0.07, 0.07):
    aim(limb('leg', 0.034, limb_m), lambda t, x=x: bw(t, (x, 0, 0.03)), lambda t, x=x: foot(t, x) + Vector((0, 0, 0.015)))
    f = sphere('foot', 0.058, (0, 0, 0), limb_m, (0.95, 1.25, 0.6), 32); bake(f, N, lambda t, x=x: dict(loc=foot(t, x), rot=(0, 0, yaw(t))), ST)
def knob(t):
    s = chain_swing(t); return Vector((CX_, CY_, 1.03 - pull(t))) + Vector((-math.sin(s) * KN, 0, -math.cos(s) * KN))
def hand(t, sd):
    # default: arms hang; fling up while falling; happy cheer
    rest = Vector((sd * 0.205, -0.03, 0.03)); fl = Vector((sd * 0.27, -0.02, 0.34)); out = Vector((sd * 0.27, -0.06, 0.10))
    p = rest.lerp(fl, 1 - smooth(seg(t, LAND, LAND + 0.15))); u = t - LAND
    if u > 0: p = p.lerp(out, math.exp(-4 * u))
    for a, b in ((HOP1, HOP1 + 0.25), (HOP2, HOP2 + 0.25), (4.35, 4.6)): p = p.lerp(fl, 0.5 * math.sin(math.pi * seg(t, a, b)))
    p = p.lerp(Vector((sd * 0.24, -0.05, 0.38)), smooth(seg(t, 4.95, 5.1)) * (1 - 0.0 * t)); p.z += 0.025 * math.sin(t * 20) * smooth(seg(t, 5.1, 5.2)) * (1 if sd > 0 else -1)
    w = bw(t, p)
    if sd > 0:
        k = smooth(seg(t, REACH, REACH + 0.30)) * (1 - smooth(seg(t, ON + 0.10, ON + 0.32))); w = w.lerp(knob(t), k)
    return w
for sd in (-1, 1):
    aim(limb('arm', 0.030, limb_m), lambda t, sd=sd: bw(t, (sd * 0.135, 0, 0.18)), lambda t, sd=sd: hand(t, sd))
    h = sphere('hand', 0.048, (0, 0, 0), limb_m, (1, 1, 1), 32); bake(h, N, lambda t, sd=sd: dict(loc=hand(t, sd)), ST)

# desk clutter for scale
pc = clay('clay_pencil', hexc('E2574C'), 2.5); p1 = cyl('pencil', 0.032, 0.80, (-0.62, 0.42, 0.034), pc, 0.004, 6, rot=(math.pi / 2, 0, 1.0)); p1.rotation_euler = (0, math.pi / 2, 0.55)
bk = [('book1', (0.95, 0.66, 0.13), hexc('3E7C74'), 0.10), ('book2', (0.86, 0.60, 0.10), hexc('C9584E'), -0.08)]; z = 0
for nm, s, c, r in bk: rbox(nm, s, (-0.78, 0.98, z + s[2] / 2), clay(nm, c, 1.2), 0.025, 5, rot=(0, 0, r)); rbox(nm + 'p', (s[0] - 0.03, s[1] - 0.02, s[2] - 0.045), (-0.765, 0.972, z + s[2] / 2), clay(nm + 'pp', hexc('EFE3C8'), 3), 0.008, 2, rot=(0, 0, r)); z += s[2]
mg = lathe('mug', [(0, 0), (0.13, 0), (0.145, 0.015), (0.15, 0.27), (0.143, 0.285), (0.132, 0.27), (0.128, 0.05), (0, 0.045)], clay('clay_mug', PINK, 2), (-0.80, 0.95, z), sub=1)
bpy.ops.mesh.primitive_torus_add(major_radius=0.075, minor_radius=0.021); hn = bpy.context.object; smooth_all(hn); hn.data.materials.append(bpy.data.materials['clay_mug']); hn.location = (-0.97, 0.95, z + 0.14); hn.rotation_euler = (math.pi / 2, 0, 0)

# --- light: blue night from a window, then the lamp
C.world((0.07, 0.11, 0.26), 0.75)
moon = C.spot((-4.0, -2.6, 4.2), (-0.1, 0.4, 0.45), 2600, (0.45, 0.60, 1.0), 40, 0.05, 0.010, name='moon', reflect=False)
for dx in (0.0,):   # window bars in front of the moon spot make the panes on the wall
    dirv = (Vector((-0.1, 0.4, 0.45)) - Vector((-4.0, -2.6, 4.2))).normalized(); c0 = Vector((-4.0, -2.6, 4.2)) + dirv * 1.3; sd = dirv.cross(Vector((0, 0, 1))).normalized(); uv = sd.cross(dirv)
    for a, b, w, h in ((0, 0, 0.030, 0.9), (0, 0.02, 0.9, 0.030), (0.62, 0, 0.90, 1.6), (-0.62, 0, 0.90, 1.6), (0, 0.67, 1.6, 0.90), (0, -0.67, 1.6, 0.90)):
        o = rbox('bar', (w, h, 0.004), c0 + sd * a + uv * b, desk, 0); o.rotation_euler = dirv.to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
lp = C.point((LX, LY, 1.12), 0, (1.0, 0.62, 0.30), 0.07, reflect=False); bake_value(lp.data, 'energy', N, lambda t: 62 * on(t), ST)
em = next(n for n in bulb_mat.node_tree.nodes if n.type == 'EMISSION'); bake_value(em.inputs['Strength'], 'default_value', N, lambda t: 0.02 + 14 * on(t), ST)
bake_value(sb.inputs['Emission Strength'], 'default_value', N, lambda t: 0.55 * on(t), ST)
warm = C.area((1.9, -2.2, 2.1), (-0.15, 0, 0.4), 0, 1.6, (1.0, 0.70, 0.42), name='bounce', reflect=False); bake_value(warm.data, 'energy', N, lambda t: 20 * on(t), ST)
C.area((-2.2, -2.4, 1.2), (-0.2, 0, 0.4), 34, 1.2, (0.50, 0.62, 1.0), name='coolfill', reflect=False)

def cam(t):
    k = smoother(seg(t, 0.8, 3.2)); k2 = smoother(seg(t, 4.2, 6.6)); a = lerp(-0.16, 0.10, k) - 0.10 * k2; r = lerp(3.9, 3.45, k) - 0.22 * k2; s = 0.02 * ring(max(0, t - LAND), 8, 9)
    return Vector((0.05 + math.sin(a) * r, -math.cos(a) * r, lerp(0.95, 0.72, k) + s)), Vector((lerp(0.03, 0.08, k) + 0.03 * k2, 0.1, lerp(0.60, 0.68, k) - 0.05 * k2 + s)), 50, 0, root_p(t if t > LAND else LAND) + Vector((0, -0.12, 0.4))
cam_bake(N, cam, ST, fstop=1.7)
finish(N, samples=40, blur=False)
