"""3. Logo reveal: the Ideabro Studio mark is stacked from three heavy white blocks, then the name drops in."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
C.reset(3); N = 132
# The mark, traced 1:1 from logo_mark.png (732 x 723 px). U = metres per pixel.
U = 1 / 360.0; CX, BASE = 366, 719
def P(x, y): return ((x - CX) * U, (BASE - y) * U)
def arc(cx, cy, rx, ry, a0, a1, k=40): return [P(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / k)), cy - ry * math.sin(math.radians(a0 + (a1 - a0) * i / k))) for i in range(k + 1)]
I_ = [P(4, 3), P(122, 122), P(122, 601), P(4, 719)]
YS, XN = 361, 666                                              # the notch where the two bowls meet
na = math.degrees(math.asin((YS - 212.5) / 208.0))
top_out = arc(518, 212.5, 210, 208.5, 90, -45, 60); top_out = [p for p in top_out if p[1] > P(0, YS)[1]] + [P(XN, YS)]
bot_out = arc(518, 510.5, 210, 208.5, 45, -90, 60); bot_out = [P(XN, YS)] + [p for p in bot_out if p[1] < P(0, YS)[1]]
top_in, bot_in = arc(518, 213, 92, 91, -90, 90, 40), arc(518, 510.5, 92, 91, -90, 90, 40)
TOP = [P(134, 4)] + top_out + [P(131, YS), P(131, 304)] + top_in + [P(250, 122)]
BOT = [P(131, YS)] + bot_out + [P(250, 719), P(250, 601)] + bot_in + [P(131, 420)]
FULL = [P(134, 4)] + top_out + bot_out[1:] + [P(250, 719), P(250, 601)] + bot_in + [P(131, 420), P(131, 304)] + top_in + [P(250, 122)]
DEP, BV = 0.46, 0.016

blue = paintm('floor_blue', tuple(c * 0.72 for c in BLUE), 0.5, 0.04, 0.05); sweep(blue, 40, 4.5, 14, 2.4, 10)
white = paintm('block', (0.90, 0.89, 0.86), 0.28, 0.03, 0.05, coat=0.35)
black = paintm('ink', INK, 0.35, coat=0.3)
iB, bT, bB, bF = (prism(n, o, DEP, white, BV) for n, o in (('I', I_), ('B_top', TOP), ('B_bot', BOT), ('B_full', FULL)))
L1, L2, L3 = 0.42, 1.00, 1.86          # lower bowl lands, upper bowl lands, the I tips up and shuts
WELD = L2 + 0.10
def shake(t): return sum(a * ring(max(0, t - k), 11, 9) for k, a in ((L1, 0.035), (L2, 0.030), (L3, 0.045)))
def low(t):
    h = fall(t, L1, 3.2, 0.012); r = 0.05 * ring(max(0, t - L1), 3.2, 7) - 0.05 * (1 - seg(t, 0, L1))
    return dict(loc=(0, 0, h + abs(r) * 0.3), rot=(0, r, 0), hide=t >= WELD)
bake(bB, N, low)
def up(t):
    h = fall(t, L2, 3.0, 0.010); r = 0.09 * (1 - seg(t, L2 - 0.5, L2)); return dict(loc=(0, 0, h), rot=(0, r, 0), hide=t >= WELD)
bake(bT, N, up); bake(bF, N, lambda t: dict(loc=(0.012 * ring(max(0, t - L3), 5, 7), 0, 0), hide=t < WELD))
# the I slides in lying back, rocks upright on its heel and closes the gap with a clunk
piv = empty('I_pivot'); X0 = P(4, 719)[0]; iB.location = (-X0, 0, 0); attach(iB, piv)
def eye(t):
    s = seg(t, L3 - 0.62, L3); k = ease_in(s, 2.4); a = -math.radians(62) * (1 - k); slide = ease_out(seg(t, L3 - 1.05, L3 - 0.35), 3)
    b = 0.022 * abs(ring(max(0, t - L3), 3.6, 9)); return dict(loc=(X0 - 2.6 * (1 - slide) - 0.0, 0, 0), rot=(0, a - b, 0))
bake(piv, N, eye)

# name: each letter drops, one after another, in front of the mark
word = 'Ideabro Studio'; SZ = 0.36; f = bpy.data.fonts.load(FONT_BLACK)
probe = text('probe', '', SZ, None, spacing=1.0); xs = []
def width(s):
    probe.data.body = s; bpy.context.view_layer.update(); return probe.dimensions.x
probe.data.align_x = 'LEFT'; full = width(word); mk_w = 725 * U; SZ *= mk_w * 0.94 / full; probe.data.size = SZ; full = width(word)
for i, ch in enumerate(word):
    if ch == ' ': continue
    x1 = width(word[:i + 1]); xs.append((ch, x1 - width(ch)))
bpy.data.objects.remove(probe)
for j, (ch, x) in enumerate(xs):
    o = text('L_' + ch, ch, SZ, white, extrude=0.05, bevel=0.006, spacing=1.0); o.data.align_x = 'LEFT'; o.data.align_y = 'BOTTOM_BASELINE'
    land = 2.55 + 0.055 * j; pv = empty('lp', (x - full / 2 - 0.10, -1.42, 0)); attach(o, pv); o.location = (0, 0, 0.006); o.rotation_euler = (math.pi / 2, 0, 0)
    def lp(t, land=land, x=x - full / 2 - 0.10, j=j):
        h = fall(t, land, 2.6, 0.03); q = 0.35 * ring(max(0, t - land), 4, 9)
        return dict(loc=(x, -1.42, h), rot=(0.10 * (1 - seg(t, land - 0.4, land)) + 0.10 * ring(max(0, t - land), 4, 9), 0, 0), scale=(1 + 0.3 * q, 1, 1 - q), hide=h > 2.59)
    bake(pv, N, lp)

C.world((0.16, 0.18, 0.28), 0.40)
C.area((-4.2, -4.6, 6.0), (0, 0, 0.9), 1050, 1.1, (1.0, 0.96, 0.90), name='key')
C.area((4.6, 0.8, 3.4), (0, 0, 1.0), 260, (0.7, 3.2), (0.72, 0.84, 1.0), 'RECTANGLE', name='rim')
C.area((1.5, -7, 1.4), (0, 0, 0.8), 300, 2.5, (1, 0.95, 0.96), name='fill', reflect=False)

def cam(t):
    k = smoother(seg(t, 0.2, 4.4)); a = lerp(-0.62, -0.20, k); r = lerp(5.7, 7.7, smoother(seg(t, 0.5, 3.4))) - 0.18 * seg(t, 4.2, 6)
    s = shake(t); return Vector((math.sin(a) * r, -math.cos(a) * r, lerp(0.75, 1.95, k) + s)) + drift(t, 0.012), Vector((0.0, -0.2, lerp(0.85, 0.70, k) + s * 0.4)), 50, 0.12 * s, Vector((0, -0.25, 0.9))
cam_bake(N, cam, fstop=5.0)
finish(N, samples=32, exposure=-0.15)
