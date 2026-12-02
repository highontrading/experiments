"""Shot toolkit (ENGINE - shared by every episode; do not edit per episode).

Episodes build `shots.py` from these helpers:
    from shotkit import *
    @shot(t0, t1)                 # final-timeline seconds; use epi.at("phrase") for anchors
    def s01_name(t):              # t = seconds since the shot started
        o = [BG(S2.hall(t))]      # painted backdrop layer (exactly one BG per shot)
        o.append(person(...))     # characters, props (crisp cel layer)
        o.append(FX(P.darkness([...])))   # light/darkness layer, composited on top
        return "".join(o), cam(t, dur, z0, z1, (cx0, cy0), (cx1, cy1))

Rules that keep all 13 episodes consistent:
  * frame is 1080x1920; captions sit at y~1385-1495 on screen - keep faces out of that band
    (person()/stand() register faces automatically and the checker flags overlaps)
  * one BG per shot, darkness/light only through FX(...)
  * transitions: "dip" (film burn, default) between scenes, "zoom" (whip) only into a close-up/scare
"""
import numpy as np
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
from rig import pose_track, spring, ease, ease_out, lerp, place
import chars as C
import cast as K
import props as P
import detail as D
import sets2 as S2
import kcast as KC
import kcast2 as K2
import epi
import looks
import deep as DP

W, H = 1080, 1920
BOOT = 32
SHOTS = []
FACES = []          # (x, y, r) world positions/sizes of faces drawn this frame (for the caption check).
                    # If you draw a head yourself (close-ups, profiles), call face(...) or add_face(x, y, r) too.


def add_face(x, y, r):
    """register a hand-placed head (centre x, y and radius r in world units)"""
    FACES.append((x, y, r))

__all__ = ["np", "ink", "shape", "ellipse_pts", "dot", "g", "f1", "INK", "PAPER", "OCHRE", "BRICK", "TEAL", "SKIN",
           "UMBER", "tone", "pose_track", "spring", "ease", "ease_out", "lerp", "place", "C", "K", "P", "D", "S2", "epi",
           "KC", "K2", "DP", "light", "SHOTS", "FACES", "shot", "BG", "FX", "cam", "pop", "antic", "breathe", "stand", "person", "hold",
           "hand_over", "walk", "candle_light", "face", "add_face", "previously", "end_card", "RIGS", "W", "H"]

RIGS = {"chhoti": (KC.chhoti_rig, 100), "dadi": (KC.dadi_rig, 120), "munna": (KC.munna_rig, 78),
        "ganga": (KC.ganga_rig, 116), "sutradhar": (KC.sutradhar_rig, 170),
        "bapu": (K2.bapu_rig, 150), "thanedar": (K2.thanedar_rig, 150), "vikram": (K2.vikram_rig, 140),
        "ramkishan": (K2.ramkishan_rig, 146), "charred": (lambda: K2.ramkishan_rig(True), 146),
        "gauri": (K2.gauri_rig, 98), "potter": (K2.potter_rig, 136)}


def shot(start, end, trans="dip", fx=None, look="night"):
    """look: a preset from looks.LOOKS ("dawn", "day", "night", "dusk", "lamp", "paper", "fire", "sky") or a dict"""
    def deco(fn):
        def wrapped(t):
            FACES.clear()
            looks.LIGHTS.clear()
            return fn(t)
        SHOTS.append(dict(start=start, end=end, draw=wrapped, trans=trans, fx=fx, name=fn.__name__, look=look))
        SHOTS.sort(key=lambda s: s["start"])
        return fn
    return deco


def BG(svg):
    return "<!--BG-->" + svg + "<!--/BG-->"


def FX(svg):
    return "<!--FX-->" + svg + "<!--/FX-->"


def cam(t, dur, z0, z1, c0, c1, drift=1.0):
    """slow push/drift between two framings over `dur` seconds (horror: keep it slow)"""
    p = ease(min(1.0, t / max(dur, 1e-3)))
    z = lerp(z0, z1, p)
    cx = lerp(c0[0], c1[0], p) + drift * (6 * np.sin(t * 0.7 + 1) + 3 * np.sin(t * 1.9))
    cy = lerp(c0[1], c1[1], p) + drift * (5 * np.sin(t * 0.9) + 2 * np.sin(t * 2.3 + 2))
    return z, cx, cy


def pop(t, t0, k=11, w=19):
    return spring(t - t0, k, w) if t >= t0 else 0.0


def antic(t, t0, amt=0.09, pre=0.16):
    """anticipation squash before t0, stretch + settle after -> (sx, sy) multipliers"""
    if t < t0 - pre:
        return 1.0, 1.0
    if t < t0:
        p = ease((t - (t0 - pre)) / pre)
        return 1 + amt * 0.55 * p, 1 - amt * p
    x = t - t0
    k = np.exp(-x * 9) * np.cos(x * 22)
    return 1 - amt * 0.45 * k, 1 + amt * 1.3 * k


def breathe(t, seed=0, amt=0.012):
    return 1 + amt * np.sin(t * 2.6 + seed)


def face(x, hip, s, H, flip=False):
    """register where a face is (world coords) so the checker can keep captions off it"""
    FACES.append((x + (-20 if flip else 20) * s, hip - s * (0.98 * H + 110), 135 * s))   # (x, y, head radius)


def person(who, pose, expr, x, hip, s, flip=False, t=0, seed=0, sq=(1.0, 1.0), extra="", rot=0.0):
    """place a cast member by their HIP position. who in RIGS ('june','dad','mom','pip')."""
    rig = RIGS[who][0]()
    sy = sq[1] * breathe(t, seed)
    leg = RIGS[who][1]
    face(x, hip, s, rig.meta["H"], flip)
    return place(C.person(rig, pose, expr) + extra, x, hip + (leg + BOOT) * s * (1 - sy), s * sq[0], flip=flip,
                 sy=s * sy, rot=rot)


def stand(who, pose, expr, x, feet, s, flip=False, t=0, seed=0, sq=(1.0, 1.0), extra=""):
    """place a cast member by where their FEET are. Returns (svg, hip_y)."""
    leg = RIGS[who][1]
    hip = feet - (leg + BOOT) * s
    return person(who, pose, expr, x, hip, s, flip, t, seed, sq, extra), hip


def hold(who, mx, my, s, targets, flip=False, bend=1.0):
    """IK: pose so each hand lands on a world target. targets = {'f': (x, y), 'b': (x, y)}; my = hip y"""
    rig = RIGS[who][0]()
    pose = {}
    for side, (wx, wy) in targets.items():
        pose.update(C.reach(rig, side, C.world_to_local(wx, wy, mx, my, s, flip), bend))
    return pose


def hand_over(pose, side, wx, wy, s, flip=False, seed=0):
    """redraw a hand on top of a prop it grips (props are drawn after the body)"""
    a = pose["arm_" + side] + pose["fore_" + side]
    return g(g(C.mitten(300 + seed), 0, -10), wx, wy, -a if flip else a, -s if flip else s, s)


def walk(phase, amp=20, base=None):
    p = dict(base or {})
    p["leg_f"] = amp * np.sin(phase)
    p["leg_b"] = -amp * np.sin(phase)
    p["arm_f"] = p.get("arm_f", 0) - amp * 0.6 * np.sin(phase)
    p["arm_b"] = p.get("arm_b", 0) + amp * 0.6 * np.sin(phase)
    return p


def light(x, y, r, gain=1.0):
    """register a point light (world coords) for the cinematic renderer"""
    looks.LIGHTS.append((x, y, r, gain))
    return ""


def candle_light(t, x, y, r=360):
    return (x, y, r * (1 + 0.03 * np.sin(t * 23) + 0.02 * np.sin(t * 41)))


# ------------------------------------------------------------------ standard series cards
def previously(t, label="PREVIOUSLY"):
    """small 'previously' tag for the recap shot (Doors 2-13 open with a 2-3 s recap of the last cliffhanger,
    drawn as a sepia flashback: use @shot(..., fx="replay") and put this in the shot)."""
    a = min(1, t / 0.3)
    # screen-locked: the recap camera pushes in hard, and a world-space tag drifted off the top of frame
    # a soft dark tag behind the word keeps it readable over pale paper and busy sets alike
    pill = '<rect x="-215" y="-50" width="430" height="88" rx="44" fill="#0B0806" fill-opacity="0.55"/>'
    return "<!--HUD-->" + g(pill + P.text(label, 0, 0, 44, PAPER, family="Liberation Serif", weight=700, spacing=8) +
                            ink([(-170, 18), (170, 16)], w=3, seed=11, color=BRICK), 540, 260, 0, a) + "<!--/HUD-->"


def end_card(t, number, title, next_line, question, door_stain=True):
    """the end card every show closes on (series title, show number, cliffhanger tease, comment question)"""
    o = ['<rect x="-900" y="-900" width="2880" height="3800" fill="#0B0806"/>']
    a = min(1, t / 0.5)
    sway = 5 * np.sin(t * 1.6)
    o.append(KC.puppet("chhoti", 540, 760, 0.95 * (0.9 + 0.1 * a), sway=sway, arm_l=-8 + sway, arm_r=8 + sway,
                       string_top=-600, seed=3))
    o.append(P.text("THE FEAR STORIES", 540, 300, 34, tone(PAPER)[1], family="Liberation Serif", weight=700, spacing=10))
    o.append(P.text("KATHPUTLI", 540, 1270, 92, PAPER, family="Liberation Serif", weight=700, spacing=10))
    o.append(ink([(200, 1310), (880, 1306)], w=4, seed=7800, color=BRICK))
    sub = f"SHOW {number} OF 13  -  {title.upper()}"
    size = 38 if len(sub) <= 30 else max(26, int(38 * 30 / len(sub)))
    o.append(P.text(sub, 540, 1380, size, tone(PAPER)[1], family="Liberation Serif", weight=700,
                    spacing=5 if size == 38 else 3))
    if t > 1.0:
        o.append(P.text(next_line, 540, 1560, 66, PAPER))
    if t > 1.7 and number < 13:
        o.append(P.text(f"SHOW {number + 1} →", 540, 1660, 58, "#C0392B", family="Liberation Serif", weight=700,
                        spacing=6))
    if t > 2.3:
        o.append(P.text(question, 540, 1800, 46, tone(PAPER)[1]))
    return "".join(o)
