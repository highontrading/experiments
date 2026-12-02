"""Direction stills for the deep-set + cinematic-light look (not wired into the episode yet).
    EPISODE_DIR=episodes/show01 python3 tools/look_stills.py OUTDIR [which...]
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from PIL import Image
import epi
import deep as DP
import cine
import ksets as KS
import kcast as KC
import detail as D
from shotkit import stand, hold, hand_over, walk, g, ink, shape, ellipse_pts, dot
from palette import OCHRE, BRICK, PAPER, TEAL, INK
import render as R

SH = epi._load("episode_shots_mod", os.path.join(epi.EP_DIR, "shots.py"))
P = DP.plane
HZ = 1150


def caption(img, text, t=5.0):
    R.CAPS[:] = [dict(s=0, e=99, text=text)]
    return R.caption_layer(img, t)


def torch(t, x, y, s=1.0, seed=0):
    o = ink([(x, y), (x + 4 * s, y - 300 * s)], w=12 * s, seed=8000 + seed, color=DP.WOODD)
    o += shape(ellipse_pts(x + 4 * s, y - 304 * s, 18 * s, 12 * s, n=8), BRICK, seed=8010 + seed, w=2 * s, shade=0.2, hi=0)
    return o + KS.flame(t, x + 4 * s, y - 310 * s, 2.2 * s, seed)


# ------------------------------------------------------------------ 1. village at dawn, Chhoti walks to the booth
def still_village(t=2.0):
    cam = (0.7, 560, 1520)
    bg = [P(DP.sky("dawn", HZ, light=(1180, 1080)), 0),
          P(DP.far_hills("dawn", HZ), 0.1, 2.0, 0.35),
          P(DP.village_row("dawn", 3, HZ + 30, 0.3, -600, 1700, 1.3), 0.22, 1.2, 0.22),
          P(DP.village_row("dawn", 5, HZ + 110, 0.5, -700, 1800) +
            DP.smoke(t, -150, HZ - 40, 0.8, 1, "#E8D6B8", 0.4) + DP.smoke(t + 3, 1250, HZ - 10, 0.7, 2, "#E8D6B8", 0.35),
            0.4, 0.8, 0.08)]
    act = [DP.ground("dawn", HZ + 60)]
    act.append(DP.lane("dawn", HZ + 580, 3000, 700, 1020, 60, 1320, 71))
    # a street of houses either side, the banyan clearing between them
    act.append(DP.village_row("dawn", 13, HZ + 300, 0.85, -900, 330, 1.2))
    act.append(DP.village_row("dawn", 17, HZ + 330, 0.85, 1300, 2300, 1.2))
    act.append(g(DP.washing_line(-470, -120, -330, 77), -60, HZ + 330, 0, 1.0))
    for k, (vx, vy, vs, carry) in enumerate(((120, HZ + 380, 0.55, "pot"), (200, HZ + 400, 0.55, None),
                                             (1300, HZ + 420, 0.6, "pot"), (-120, HZ + 470, 0.65, None),
                                             (1480, HZ + 470, 0.62, None))):
        act.append(g(DP.villager(300 + k * 7, "dawn", carry, k * 1.3), vx, vy, 0, vs if k % 2 else -vs, vs))
    act.append(g(DP.goat(93, PAPER), 1260, HZ + 620, 0, 0.9) + g(DP.goat(94, DP.WOODD_HI), 1380, HZ + 660, 0, -0.85, 0.85))
    act.append(D.cast_shadow(g(DP.banyan("dawn"), 0, 0, 0, 0.8), 860, HZ + 420, 1.0, -0.35, 1.6, 0.35, "tsh"))
    act.append(D.cast_shadow(g(KS.booth_static(0.0, "well"), 0, 0, 0, 0.72), 860, HZ + 520, 1.0, -0.4, 1.4, 0.4, "bsh"))
    act.append(g(DP.banyan("dawn"), 860, HZ + 420, 0, 0.8))
    act.append(g(KS.booth(t, 0.0, "well", 0.0, True, False), 860, HZ + 520, 0, 0.72))
    act.append(KS.op(shape(ellipse_pts(860, HZ + 540, 330, 70, n=20), KS.SAND_HI, seed=1800, w=0, outline=False, shade=0,
                           hi=0), KS.SAND_HI, 0.45))
    for k, (x0, y0) in enumerate(((-200, 2400), (240, 2500), (520, 2600), (60, 2200))):
        act.append(KS.footprints(x0, y0, 520 + k * 40, 1800 + k * 30, 8, seed=k))
    rng = np.random.default_rng(5)
    for k in range(26):
        x, y = rng.uniform(-300, 1500), rng.uniform(HZ + 450, 2900)
        sc = 0.5 + (y - HZ) / 1500
        act.append(g(DP.scrub(700 + k) if k % 2 else DP.stones(800 + k), x, y, 0, sc))
    act.append(g(DP.pots(95, 3), 1130, 2300, 0, 1.4) + g(DP.charpai(96), -150, 2350, 0, 1.4))
    bg.append(P("".join(act), 1.0))
    bg.append(P(DP.fg_grass("dawn", 2880, 31, -300, 1400), 1.4, 7, 0))
    ch, _ = stand("chhoti", dict(walk(t * 6, 18), head=4), "curious", 330, 2140, 0.85, t=t)
    look = dict(ambient=(0.5, 0.52, 0.68), key=(0.95, 0.66, 0.4), haze=(0.93, 0.74, 0.55), sun=(1180, 1080),
                set_key=0.6, shadow=(-1.1, 0.22), shadow_op=0.5, rays=0.25, ray_thresh=0.8, motes=50, mote_r=700,
                exposure=0.62, glow=0.03, rim=1.4, sat=1.15, fg_shade=0.55)
    img = cine.frame(DP.split_planes("".join(bg)), ch, None, cam, look, t=t, seed=1)
    return caption(img, "ONE MORNING")


# ------------------------------------------------------------------ 2. the booth at night, the village watching
def still_night(t=1.3):
    cam = (0.74, 540, 1640)
    bg = [P(DP.sky("night", HZ, light=(1180, 300)), 0),
          P(DP.far_hills("night", HZ), 0.1, 2.0, 0.3),
          P(DP.village_row("night", 7, HZ + 30, 0.3, -800, 1900, 1.3), 0.22, 1.6, 0.25),
          P(DP.village_row("night", 9, HZ + 120, 0.5, -900, 2000) +
            DP.smoke(t, 1300, HZ - 20, 0.8, 3, "#55607E", 0.4), 0.4, 1.0, 0.12)]
    act = [DP.ground("night", HZ + 60)]
    act.append(g(DP.banyan("night"), 540, HZ + 520, 0, 1.1))
    act.append(g(KS.booth(t, 1.0, "well", 0.0, True, True) +
                 SH.show_puppet(t, x=40), 540, 1670, 0, 1.05))
    for x in (-40, 1120):
        act.append(torch(t, x, 1900, 1.2, int(x)))
    bg.append(P("".join(act), 1.0))
    crowd = []
    for row in range(3):
        for k in range(8 - row):
            x = -160 + k * 190 + row * 95 + 13 * np.sin(k * 3.7)
            y = 2120 + row * 170
            s = 0.9 + row * 0.2
            crowd.append(g(KC.villager_back(k + row * 3, 1900 + k * 13 + row * 101), x, y, 0, s))
            if (k + row) % 5 == 0:
                crowd.append(g(KC.clap(t, k + row), x + 30, y - 330 * s, 0, s))
    lights = [(540, 1380, 520, 1.5), (-35, 1530, 300, 0.8), (1125, 1530, 300, 0.8)]
    look = dict(ambient=(0.22, 0.27, 0.45), key=(1.7, 1.0, 0.45), haze=(0.18, 0.24, 0.4), lights=lights,
                rays=0.35, ray_thresh=0.62, motes=80, mote_r=500, back_rim=0.3, exposure=0.8, glow=0.08, rim=1.6, lz=-160,
                bloom_thresh=0.95)
    img = cine.frame(DP.split_planes("".join(bg)), "".join(crowd), None, cam, look, t=t, seed=2)
    return caption(img, "VILLAGE CLAPPED")


# ------------------------------------------------------------------ 3. dusk at the doorstep, Dadi's lamp
def doorstep_rich(t):
    o = [KS.doorstep(t + 2, lamp=True, door_open=0.0)]
    # things living on the wall
    o.append(ink([(170, 640), (230, 760), (290, 640)], w=2, seed=8101, color=DP.WOODD_DK))     # chilli garland
    for k in range(9):
        a = k / 8
        x, y = 170 + 120 * a, 640 + 120 * np.sin(np.pi * a)
        o.append(shape([(x - 6, y), (x + 6, y), (x, y + 34)], BRICK, seed=8110 + k, w=1.6, shade=0.2, hi=0.2))
    o.append(g(DP.pots(8120, 3), 1080, 1500, 0, 1.3) + g(DP.pots(8130, 2), 1090, 1420, 0, 1.0))   # pot stack
    o.append(g(DP.charpai(8140), -120, 1100, 72, 1.6))       # charpai leaning on the wall
    o.append(D.rect(-480, 820, -300, 1010, "#3A2A1E") + D.rect(-466, 834, -314, 996, "#1C1410"))   # dark window
    for k in range(4):
        o.append(ink([(-466 + k * 50, 834), (-466 + k * 50, 996)], w=4, seed=8150 + k, color=DP.WOODD))
    o.append(g(KS.bell(t, 0, 0, 1.0, 5, 2), 540, 560))
    o.append(g(DP.goat(8160, DP.WOODD_HI), 1260, 1700, 0, -1.25, 1.25))
    return "".join(o)


def still_doorstep(t=1.6):
    cam = (0.78, 560, 1160)
    lane = [P(DP.sky("dawn", 1000, light=(-1200, 1060)), 0),
            P(DP.far_hills("dawn", 1000), 0.12, 2.0, 0.35),
            P(DP.ground("dawn", 1040), 0.3, 1.0, 0.1),
            P(DP.village_row("dawn", 21, 1040, 0.34, -1400, 400, 1.4), 0.25, 2.0, 0.3),
            P(DP.village_row("dawn", 23, 1160, 0.6, -1500, 300) + DP.smoke(t, -100, 900, 0.8, 4, "#C9B8A8", 0.4) +
              g(DP.villager(41, "dawn", "pot", 0.7), 60, 1260, 0, 0.6) + g(DP.villager(43, "dawn", None, 2), 170, 1300, 0, -0.62, 0.62),
              0.5, 1.4, 0.15)]
    # the house wall stops at x=-560: a corner opening onto the lane
    wall = (D.rect(-1400, 1500, 2480, 3200, KS.SAND_SH) +
            f'<clipPath id="wallc"><rect x="230" y="-900" width="3000" height="4000"/></clipPath>'
            f'<g clip-path="url(#wallc)">{doorstep_rich(t)}</g>' +
            shape([(190, -900), (250, -900), (250, 1520), (190, 1560)], DP.MUD_SH, seed=8170, w=5, shade=0, hi=0,
                  smooth=False))
    near = (g(DP.pots(8190, 3), 980, 2000, 0, 2.4) + g(DP.scrub(8191, 1.0), 60, 2010, 0, 3.0) +
            g(DP.charpai(8192), 120, 2050, 0, 2.6))
    bg = lane + [P(wall, 1.0), P(near, 1.3, 6, 0)]
    fl = 1.0
    pose = {"arm_f": -60, "fore_f": -30, "head": -8}
    da, _ = stand("dadi", pose, "stern", 440, 1600, 1.1, t=t)
    ch, _ = stand("chhoti", {"head": 14, "arm_f": 20}, "wary", 750, 1640, 0.78, flip=True, t=t, seed=2)
    mu, _ = stand("munna", {"head": -14, "arm_f": 70}, "scared", 590, 1660, 0.7, flip=True, t=t, seed=3)
    lights = [(930, 1020, 420, 1.3), (-600, 900, 1400, 0.3)]
    look = dict(ambient=(0.34, 0.35, 0.5), key=(1.6, 1.0, 0.5), haze=(0.7, 0.55, 0.52), lights=lights,
                rays=0.25, ray_thresh=0.7, ray_src=160, motes=50, mote_r=380, back_rim=0.45, back_rim_col=(0.6, 0.5, 0.65),
                exposure=0.75, glow=0.03, shadow=(1.2, 0.12), shadow_op=0.35, bloom_thresh=0.95, sat=1.1)
    img = cine.frame(DP.split_planes("".join(bg)), da + mu + ch, None, cam, look, t=t, seed=3)
    return caption(img, "TO STAY INSIDE")


# ------------------------------------------------------------------ 4. close-up: Chhoti under the stage, lit from below
def still_closeup(t=0.8):
    cam = (1.0, 540, 960)
    back = KS.under_stage_static(0.0)
    bg = [P(g(back, 560, 520, 0, 1.0) +
            g(KC.puppet("ganga", 0, 0, 0.6, sway=6, droop=0.3, seed=2, string_top=-500), 1060, 560, 0, 1.0) +
            g(KC.puppet("king", 0, 0, 0.6, sway=-4, droop=0.2, seed=3, string_top=-500), 60, 520, 0, 1.0), 0.6, 6, 0.06)]
    s = 2.2
    x = 520
    feet = 1860
    hip = feet - 132 * s
    lx, ly = x + 70 * s, hip - 120 * s
    pose = hold("chhoti", x, hip, s, {"f": (lx + 40 * s, ly), "b": (lx - 40 * s, ly + 6 * s)})
    pose.update({"head": -4})
    svg, _ = stand("chhoti", pose, "terror", x, feet, s, t=t)
    svg += KS.diya(t, lx - 6 * s, ly - 6 * s, 1.35 * s, seed=7)
    svg += hand_over(pose, "f", lx + 40 * s, ly, s) + hand_over(pose, "b", lx - 40 * s, ly + 6 * s, s, seed=1)
    fx_, fy_ = lx + 40 * s, ly - 60 * s
    look = dict(ambient=(0.16, 0.18, 0.34), key=(2.0, 1.05, 0.48), haze=(0.08, 0.08, 0.14),
                lights=[(fx_, fy_, 650, 1.4), (100, -100, 1100, 0.35)], lz=200, rays=0.3,
                ray_thresh=0.75, ray_src=120, motes=40, mote_r=500, back_rim=0.6, exposure=0.6, glow=0.05, rim=1.1,
                bloom_thresh=0.92, sat=1.05)
    img = cine.frame(DP.split_planes("".join(bg)), svg, None, cam, look, t=t, seed=4)
    return caption(img, "ITS EYES...")


ALL = dict(village=still_village, night=still_night, doorstep=still_doorstep, closeup=still_closeup)

if __name__ == "__main__":
    od = sys.argv[1]
    which = sys.argv[2:] or list(ALL)
    for n in which:
        img = ALL[n]()
        Image.fromarray((img * 255).astype(np.uint8)).save(os.path.join(od, f"look_{n}.jpg"), quality=93)
        print("->", n)
