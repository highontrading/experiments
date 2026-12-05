"""Builds the Vibe Editor edit plans (edit.json) for the man / woman showcase reels.

Style (from the reference study):
  * small lowercase lead-in line + one huge ice-blue italic-serif keyword BEHIND the head
  * one glass UI mockup per beat, blue arcs + light-dot trails, orbit ring for the feature list
  * slow push-in on every piece of footage (the cut resets it: hides jump cuts)
  * white background blink at the hook, zoom-through + flash on the product name
  * no engine sounds: the sound design is mixed separately (tools/sound.py)
"""
import json
import math
import os
import sys

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1920
ICE = ["#FFFFFF", "#EEF6FF", "#D2E6FF", "#B0D2FF", "#8DBDFF", "#6CA8FF", "#5296FC", "#4386F2"]
BLUE = "#5AA2FF"
SERIF = "instrument-serif-italic"
SANS = "poppins-semibold"


def c(hexs):
    h = hexs.lstrip("#")
    return f"&H{h[4:6]}{h[2:4]}{h[0:2]}&"


def word_size(word, cap=330):
    # Instrument Serif italic: ~0.40 em per char (lowercase); keep within ~900px
    return min(cap, int(900 / (0.40 * max(len(word), 3))))


def big_word(at, dur, word, cy, size=None, behind=True):
    """Huge ice-blue gradient italic serif word with a streak-in and blur-out."""
    s = size or word_size(word)
    d = int(dur * 1000)
    cx = W // 2
    ent = "\\fscy165\\fscx94\\blur16\\alpha&HFF&\\t(0,240,0.55,\\fscy100\\fscx100\\blur0\\alpha&H00&)"
    ext = f"\\t({d - 200},{d},1.6,\\blur12\\alpha&HFF&\\fscx104\\fscy104)"
    def eg(a):  # entrance for glow layers (keeps their blur)
        return f"\\fscy165\\fscx94\\alpha&HFF&\\t(0,240,0.55,\\fscy100\\fscx100\\alpha{a})"
    layers = []
    # dark navy halo for separation on bright skies
    layers.append({"start": 0, "end": dur, "layer": 4, "font": SERIF, "size": s, "color": "#06142E",
                   "text": f"{{\\an5\\pos({cx},{cy + 6})\\bord6\\3c&H2E1406&\\shad0\\blur26{eg('&H78&')}{ext}}}{word}"})
    # soft blue glow underneath
    layers.append({"start": 0, "end": dur, "layer": 5, "font": SERIF, "size": s, "color": "#3B82FF",
                   "text": f"{{\\an5\\pos({cx},{cy})\\bord0\\shad0\\blur22{eg('&H70&')}{ext}}}{word}"})
    # vertical streak ghost that collapses into the word
    layers.append({"start": 0, "end": min(0.35, dur), "layer": 6, "font": SERIF, "size": s, "color": "#CFE4FF",
                   "text": f"{{\\an5\\pos({cx},{cy})\\bord0\\shad0\\fscy320\\blur8\\alpha&H60&"
                           f"\\t(0,300,0.6,\\fscy100\\alpha&HFF&\\blur2)}}{word}"})
    # gradient fill: horizontal bands, white at the top -> ice blue at the bottom
    top, bot = cy - s * 0.52, cy + s * 0.40
    n = len(ICE)
    for i, col in enumerate(ICE):
        y0 = top + (bot - top) * i / n
        y1 = top + (bot - top) * (i + 1) / n
        if i == 0:
            y0 = cy - s
        if i == n - 1:
            y1 = cy + s
        layers.append({"start": 0, "end": dur, "layer": 7, "font": SERIF, "size": s, "color": col,
                       "text": f"{{\\an5\\pos({cx},{cy})\\bord0\\shad0\\clip(0,{y0:.0f},{W},{y1:.0f}){ent}{ext}}}{word}"})
    box = [0.04, (cy - s * 0.55) / H, 0.96, (cy + s * 0.45) / H]
    return {"type": "ass", "tag": "word", "word": word, "at": at, "dur": dur, "behind": behind, "layers": layers, "box": box}


def lead_in(at, dur, text, cy, size=50):
    d = int(dur * 1000)
    cx = W // 2
    return {"type": "ass", "tag": "lead", "at": at, "dur": dur, "layers": [
        {"start": 0, "end": dur, "layer": 9, "font": SANS, "size": size, "color": "#FFFFFF", "shad": 0,
         "text": f"{{\\an5\\move({cx},{cy + 16},{cx},{cy},0,320)\\bord0\\shad0\\blur8\\alpha&HFF&"
                 f"\\t(0,260,0.6,\\blur0.6\\alpha&H10&)\\t({d - 180},{d},\\blur8\\alpha&HFF&)\\4a&HB0&}}{text}"},
        {"start": 0, "end": dur, "layer": 8, "font": SANS, "size": size, "color": "#0B1830",
         "text": f"{{\\an5\\move({cx},{cy + 16},{cx},{cy},0,320)\\bord0\\shad0\\blur14\\alpha&HFF&"
                 f"\\t(0,260,\\alpha&H90&)\\t({d - 180},{d},\\alpha&HFF&)}}{text}"},
    ], "box": [0.12, (cy - 40) / H, 0.88, (cy + 40) / H]}


def _arc_path(cx, cy, r, th, a0, a1, steps=48):
    pts_o, pts_i = [], []
    for k in range(steps + 1):
        a = math.radians(a0 + (a1 - a0) * k / steps)
        pts_o.append((cx + r * math.cos(a), cy - r * math.sin(a)))
        pts_i.append((cx + (r - th) * math.cos(a), cy - (r - th) * math.sin(a)))
    pts = pts_o + pts_i[::-1]
    return "m " + " l ".join(f"{x:.0f} {y:.0f}" for x, y in pts)


def _dot(x, y, r):
    k = 0.5523 * r
    return (f"m {x:.0f} {y - r:.0f} b {x + k:.0f} {y - r:.0f} {x + r:.0f} {y - k:.0f} {x + r:.0f} {y:.0f} "
            f"b {x + r:.0f} {y + k:.0f} {x + k:.0f} {y + r:.0f} {x:.0f} {y + r:.0f} "
            f"b {x - k:.0f} {y + r:.0f} {x - r:.0f} {y + k:.0f} {x - r:.0f} {y:.0f} "
            f"b {x - r:.0f} {y - k:.0f} {x - k:.0f} {y - r:.0f} {x:.0f} {y - r:.0f}")


def arcs(at, dur, cy, r=330, behind=True):
    """Thin glowing ice-blue ∩ arc behind the body with bright dot ends, drawn on from both ends."""
    cx = W // 2
    d = int(dur * 1000)
    path = _arc_path(0, 0, r, 9, 0, 180)
    glow = _arc_path(0, 0, r + 8, 26, 0, 180)
    # reveal from the outside in: clip grows from the centre line outwards
    rev = f"\\clip({cx - 2},{cy - r - 40},{cx + 2},{cy + 40})\\t(0,420,0.5,\\clip({cx - r - 40},{cy - r - 40},{cx + r + 40},{cy + 40}))"
    out = f"\\t({d - 240},{d},\\alpha&HFF&)"
    L = [
        {"start": 0, "end": dur, "layer": 4, "shape": True, "color": "#2F7BFF",
         "text": f"{{\\an7\\pos({cx},{cy})\\bord0\\shad0\\blur10\\alpha&H70&{rev}{out}\\p1}}{glow}"},
        {"start": 0, "end": dur, "layer": 5, "shape": True, "color": "#BFDCFF",
         "text": f"{{\\an7\\pos({cx},{cy})\\bord0\\shad0\\blur1.2{rev}{out}\\p1}}{path}"},
    ]
    for sx in (-1, 1):
        x = cx + sx * (r - 4)
        L.append({"start": 0.12, "end": dur, "layer": 6, "shape": True, "color": "#FFFFFF",
                  "text": f"{{\\an7\\pos(0,0)\\bord0\\shad0\\blur2\\fscx0\\fscy0\\org({x},{cy})"
                          f"\\t(0,260,0.5,\\fscx100\\fscy100){out}\\p1}}{_dot(x, cy, 13)}"})
        L.append({"start": 0.12, "end": dur, "layer": 5, "shape": True, "color": "#4C93FF",
                  "text": f"{{\\an7\\pos(0,0)\\bord0\\shad0\\blur14\\alpha&H40&\\fscx0\\fscy0\\org({x},{cy})"
                          f"\\t(0,300,0.5,\\fscx100\\fscy100){out}\\p1}}{_dot(x, cy, 34)}"})
    return {"type": "ass", "tag": "arcs", "at": at, "dur": dur, "behind": behind, "layers": L}


def light_dot(at, x0, y0, x1, y1, ms=520):
    """Glowing dot that travels and leaves a short trail (opens the next card)."""
    L = []
    durs = ms / 1000 + 0.35
    for k, (r, a, lag) in enumerate([(30, "&H50&", 0), (11, "&H00&", 0), (9, "&H70&", 50), (7, "&HA0&", 100), (5, "&HC8&", 150)]):
        col = "#3E8BFF" if k == 0 else "#FFFFFF"
        blur = 16 if k == 0 else 3
        L.append({"start": 0, "end": durs, "layer": 10, "shape": True, "color": col,
                  "text": f"{{\\an7\\move({x0},{y0},{x1},{y1},{lag},{ms + lag})\\bord0\\shad0\\blur{blur}\\alpha{a}"
                          f"\\t({ms + lag},{ms + lag + 300},\\alpha&HFF&\\fscx250\\fscy250)\\p1}}{_dot(0, 0, r)}"})
    return {"type": "ass", "tag": "dot", "at": at, "dur": durs, "layers": L}


def strike_pills(at, dur, items, cy, times):
    """Glass pills that get struck through one by one (\"no editor, no timeline\")."""
    L = []
    gap = 28
    widths = [60 + 34 * len(t) for t in items]
    total = sum(widths) + gap * (len(items) - 1)
    x = W / 2 - total / 2
    d = int(dur * 1000)
    out = f"\\t({d - 220},{d},\\alpha&HFF&)"
    for i, (t, w) in enumerate(zip(items, widths)):
        t0 = int((times[i] - at) * 1000)
        h = 96
        r = h / 2
        pill = (f"m {r:.0f} 0 l {w - r:.0f} 0 b {w - r / 2:.0f} 0 {w:.0f} {r / 2:.0f} {w:.0f} {r:.0f} "
                f"b {w:.0f} {h - r / 2:.0f} {w - r / 2:.0f} {h:.0f} {w - r:.0f} {h:.0f} l {r:.0f} {h:.0f} "
                f"b {r / 2:.0f} {h:.0f} 0 {h - r / 2:.0f} 0 {r:.0f} b 0 {r / 2:.0f} {r / 2:.0f} 0 {r:.0f} 0")
        y = cy - h / 2
        ent = f"\\alpha&HFF&\\t({t0},{t0 + 260},0.5,\\alpha&H00&)"
        mv = f"\\move({x:.0f},{y + 30:.0f},{x:.0f},{y:.0f},{t0},{t0 + 320})"
        L.append({"start": 0, "end": dur, "layer": 8, "shape": True, "color": "#0E1A2E",
                  "text": f"{{\\an7{mv}\\bord0\\shad0\\blur0.6\\alpha&HFF&\\t({t0},{t0 + 260},0.5,\\alpha&H38&){out}\\p1}}{pill}"})
        L.append({"start": 0, "end": dur, "layer": 8, "shape": True, "color": "#9CC8FF",
                  "text": f"{{\\an7{mv}\\bord2.5\\3c{c('#8DBEFF')}\\shad0\\1a&HFF&\\3a&HFF&\\t({t0},{t0 + 260},0.5,\\3a&H50&){out}\\p1}}{pill}"})
        L.append({"start": 0, "end": dur, "layer": 9, "font": SANS, "size": 50, "color": "#FFFFFF",
                  "text": f"{{\\an5\\move({x + w / 2:.0f},{cy + 30:.0f},{x + w / 2:.0f},{cy:.0f},{t0},{t0 + 320})\\bord0\\shad0{ent}{out}}}{t}"})
        # strike line draws on 0.42 s after the pill lands; text dims
        s0 = t0 + 380
        L.append({"start": 0, "end": dur, "layer": 10, "shape": True, "color": "#7FB6FF",
                  "text": f"{{\\an7\\pos({x + 26:.0f},{cy - 3:.0f})\\bord0\\shad0\\blur0.8\\alpha&HFF&\\t({s0},{s0 + 1},\\alpha&H00&)"
                          f"\\clip({x + 20:.0f},{cy - 20:.0f},{x + 21:.0f},{cy + 20:.0f})\\t({s0},{s0 + 240},0.6,\\clip({x + 20:.0f},{cy - 20:.0f},{x + w - 20:.0f},{cy + 20:.0f})){out}\\p1}}"
                          f"m 0 0 l {w - 52:.0f} 0 {w - 52:.0f} 7 0 7"})
        x += w + gap
    return {"type": "ass", "tag": "pills", "times": times, "at": at, "dur": dur, "layers": L,
            "box": [0.05, (cy - 60) / H, 0.95, (cy + 60) / H]}


def sky_burn(total, depth=0.52, max_a=0.40):
    """Dark gradient over the sky, behind the person. Seamless: adjacent integer bands, no overlap."""
    L = []
    n = 64
    edges = [round(H * depth * i / n) for i in range(n + 1)]
    for i in range(n):
        y0, y1 = edges[i], edges[i + 1]
        a = max_a * (1 - (i + 0.5) / n) ** 1.6
        al = f"&H{int(round(255 * (1 - a))):02X}&"
        L.append({"start": 0, "end": total, "layer": 1, "shape": True, "color": "#030B1C",
                  "text": f"{{\\an7\\pos(0,0)\\bord0\\shad0\\alpha{al}\\p1}}m 0 {y0} l {W} {y0} {W} {y1} 0 {y1}"})
    return {"type": "ass", "tag": "sky", "at": 0, "dur": total, "behind": True, "layers": L}


def push_zooms(segs_out, focus):
    ev = []
    amts = [1.055, 1.075, 1.05, 1.07]
    for k, (a, b) in enumerate(segs_out):
        if b - a < 0.5:
            continue
        ev.append({"type": "zoom", "style": "push", "at": round(a, 3), "dur": round(b - a - 0.02, 3),
                   "amount": amts[k % len(amts)], "focus": focus, "sfx": False})
    return ev


def seg_bounds(job):
    sys.path.insert(0, "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/scripts")
    from vibe_engine.core import build_segments, TimeMap
    jd = os.path.join(WS, ".vibe/jobs", job)
    words = json.load(open(os.path.join(jd, "words.json")))
    jj = json.load(open(os.path.join(jd, "job.json")))
    e = json.load(open(os.path.join(jd, "edit.json")))
    tm = TimeMap(build_segments(words, jj["probe"]["duration"], e["cuts"]))
    out = []
    for (a, b), o in zip(tm.segs, tm.offs):
        out.append((o, o + (b - a)))
    return out, tm.duration


LOOK = {"filter": "eq=contrast=1.06:saturation=0.96:gamma=0.985,"
                  "colorbalance=rs=-0.05:gs=-0.01:bs=0.07:rm=-0.02:gm=0.0:bm=0.025:rh=-0.015:bh=0.02,"
                  "curves=all='0/0.012 0.5/0.49 1/0.985',vignette=angle=0.42"}


def base(job, cuts):
    return {"format": "9:16", "reframe": {"mode": "crop", "x": 0.5, "y": 0.5}, "look": LOOK,
            "cuts": cuts, "captions": {"enabled": False}, "auto_sfx": False,
            "audio": {"denoise": False, "loudness": -14},
            "brand_override": {"colors": {"accent": BLUE}}, "output": {"name": job + "-edited"}}


def man():
    cuts = {"remove_pauses": True, "max_pause": 0.32, "remove_fillers": True, "drop_words": [[45, 48]], "drop": []}
    plan = base("man", cuts)
    segs, total = seg_bounds("man")
    HY = 0.35            # head centre (fraction of H)
    WY = int(H * 0.315)  # keyword centre
    LY = WY - 215        # lead-in line
    ev = push_zooms(segs, [0.5, 0.33]) + [sky_burn(total)]
    ev += [
        # hook: background blinks white twice, camera eases back from a tight frame
        {"type": "zoom", "style": "pull", "at": 0, "dur": 1.1, "amount": 1.16, "focus": [0.5, 0.33], "sfx": False},
        {"type": "background", "at": 0.067, "dur": 0.067, "bg": "#F4F8FF", "sfx": False},
        {"type": "background", "at": 0.234, "dur": 0.067, "bg": "#F4F8FF", "sfx": False},
        {"type": "search", "at": 0.35, "dur": 2.35, "text": "dubai marina", "suggestions": ["dubai marina walk", "dubai marina at sunset"],
         "select": False, "theme": "dark", "position": 0.74, "accent": BLUE, "sfx": False},
        lead_in(1.42, 1.72, "just walking around", LY),
        big_word(2.40, 0.86, "marina", WY),
        arcs(2.40, 0.9, int(H * 0.56)),
        lead_in(3.28, 1.55, "shooting this on my", LY),
        big_word(4.30, 0.62, "phone", WY),
        {"type": "tag", "at": 3.4, "dur": 1.45, "text": "● REC  00:04", "position": 0.74, "fill": "#0E1A2E", "color": "#FFFFFF", "sfx": False},
        strike_pills(4.92, 1.78, ["editor", "timeline"], int(H * 0.72), [4.95, 5.98]),
        lead_in(4.95, 1.75, "no editor. no timeline.", LY),
        {"type": "prompt", "at": 6.72, "dur": 4.15, "text": "edit my raw clip like a pro reel", "label": "Claude",
         "theme": "dark", "position": 0.75, "accent": BLUE, "sfx": False},
        lead_in(7.45, 1.72, "give this raw clip to", LY),
        big_word(9.08, 0.55, "claude", WY),
        lead_in(9.62, 1.25, "just tell it what i", LY),
        big_word(10.40, 0.58, "want", WY),
        light_dot(10.55, 880, int(H * 0.75), 540, int(H * 0.60)),
        {"type": "orbit_text", "at": 11.0, "dur": 3.05, "text": "cuts  captions  zooms  music  color grade",
         "separator": "  •  ", "x": 0.5, "y": 0.33, "radius": 0.40, "tilt": 16, "speed": 0.22, "size": 46,
         "font": SANS, "color": "#DCEBFF", "wrap": True, "sfx": False},
        {"type": "checklist", "at": 11.0, "dur": 3.1, "items": ["cuts", "captions", "zooms", "music", "color grade"],
         "times": [11.1, 11.8, 12.27, 12.85, 13.5], "style": "dark", "position": 0.74, "accent": BLUE, "sfx": False},
        lead_in(14.15, 1.38, "all of it, just by", LY),
        big_word(14.98, 0.55, "chatting", WY),
        {"type": "chat", "at": 14.15, "dur": 1.42, "messages": [{"from": "me", "text": "make it premium ✨"}, {"from": "them", "text": "done. 21s reel ready"}],
         "theme": "dark", "position": 0.74, "me_color": "#3B82FF", "sfx": False},
        # product name: zoom-through + soft flash + blink
        {"type": "zoom", "style": "through", "at": 15.38, "dur": 0.24, "amount": 1.6, "focus": [0.5, 0.33], "sfx": False},
        {"type": "flash", "at": 15.58, "dur": 0.22, "color": "#EAF3FF", "sfx": False},
        lead_in(15.62, 1.15, "it's called", LY),
        big_word(15.92, 0.86, "vibe editor", WY, size=205),
        arcs(15.98, 0.86, int(H * 0.56), r=360),
        lead_in(16.84, 1.38, "a plugin for", LY),
        big_word(17.55, 0.68, "claude", WY),
        {"type": "card", "at": 16.95, "dur": 1.32, "style": "dark-glass", "label": "PLUGIN", "text": "Vibe Editor  ×  Claude",
         "position": 0.75, "anim": "rise", "sfx": False},
        {"type": "bw", "at": 18.36, "dur": 1.4},
        lead_in(18.36, 1.4, "so this is the", LY),
        big_word(18.95, 0.8, "raw", WY, size=330),
        lead_in(19.78, 1.6, "watch what it", LY),
        big_word(20.70, 0.77, "turns into", WY, size=220),
        light_dot(19.9, 180, int(H * 0.8), 540, int(H * 0.58), ms=700),
        {"type": "flash", "at": total - 0.12, "dur": 0.12, "color": "#FFFFFF", "sfx": False},
    ]
    plan["events"] = ev
    return plan


def woman():
    cuts = {"remove_pauses": True, "max_pause": 0.32, "remove_fillers": True, "drop_words": [[46, 50]], "drop": []}
    plan = base("woman", cuts)
    segs, total = seg_bounds("woman")
    WY = int(H * 0.355)
    LY = WY - 215
    ev = push_zooms(segs, [0.5, 0.37]) + [sky_burn(total)]
    ev += [
        {"type": "zoom", "style": "pull", "at": 0, "dur": 1.1, "amount": 1.16, "focus": [0.5, 0.37], "sfx": False},
        {"type": "background", "at": 0.067, "dur": 0.067, "bg": "#F4F8FF", "sfx": False},
        {"type": "background", "at": 0.234, "dur": 0.067, "bg": "#F4F8FF", "sfx": False},
        lead_in(0.78, 1.0, "this is my evening", LY),
        big_word(1.62, 0.82, "walk", WY, size=330),
        {"type": "story_sticker", "at": 1.0, "dur": 2.0, "style": "location", "text": "my society", "position": 0.74,
         "theme": "dark", "tilt": -3, "sfx": False},
        lead_in(1.95, 1.35, "around my", LY),
        big_word(2.44, 0.88, "society", WY),
        arcs(2.44, 0.9, int(H * 0.6)),
        lead_in(3.30, 1.3, "filming it on my", LY),
        big_word(4.16, 0.5, "phone", WY),
        {"type": "tag", "at": 3.35, "dur": 1.25, "text": "● REC  00:04", "position": 0.74, "fill": "#0E1A2E", "color": "#FFFFFF", "sfx": False},
        lead_in(4.72, 1.0, "totally", LY),
        big_word(5.22, 0.6, "raw", WY, size=330),
        strike_pills(5.82, 0.95, ["edits"], int(H * 0.74), [5.88]),
        {"type": "prompt", "at": 6.55, "dur": 4.9, "text": "describe the edit… make it premium", "label": "Claude",
         "theme": "dark", "position": 0.76, "accent": BLUE, "sfx": False},
        lead_in(6.58, 2.25, "i'm about to hand it to", LY),
        big_word(8.35, 0.55, "claude", WY),
        lead_in(9.40, 2.15, "just describe the", LY),
        big_word(10.88, 0.7, "edit", WY, size=330),
        light_dot(11.0, 880, int(H * 0.76), 540, int(H * 0.62)),
        {"type": "orbit_text", "at": 11.75, "dur": 3.0, "text": "captions  b-rolls  zooms  music  color",
         "separator": "  •  ", "x": 0.5, "y": 0.37, "radius": 0.40, "tilt": 16, "speed": 0.22, "size": 46,
         "font": SANS, "color": "#DCEBFF", "wrap": True, "sfx": False},
        {"type": "checklist", "at": 11.75, "dur": 3.05, "items": ["captions", "b-rolls", "zooms", "music", "color"],
         "times": [11.85, 12.55, 13.2, 13.8, 14.38], "style": "dark", "position": 0.76, "accent": BLUE, "sfx": False},
        lead_in(14.80, 0.95, "i just", LY),
        big_word(15.08, 0.7, "type it", WY, size=280),
        {"type": "zoom", "style": "through", "at": 15.56, "dur": 0.24, "amount": 1.6, "focus": [0.5, 0.37], "sfx": False},
        {"type": "flash", "at": 15.77, "dur": 0.22, "color": "#EAF3FF", "sfx": False},
        lead_in(15.80, 1.2, "it's called", LY),
        big_word(16.16, 0.86, "vibe editor", WY, size=205),
        arcs(16.2, 0.86, int(H * 0.6), r=360),
        lead_in(17.05, 1.18, "a plugin for", LY),
        big_word(17.6, 0.62, "claude", WY),
        {"type": "card", "at": 17.08, "dur": 1.15, "style": "dark-glass", "label": "PLUGIN", "text": "Vibe Editor  ×  Claude",
         "position": 0.76, "anim": "rise", "sfx": False},
        {"type": "bw", "at": 18.26, "dur": 0.8},
        lead_in(18.26, 0.8, "this is the", LY),
        big_word(18.52, 0.56, "before", WY, size=300),
        {"type": "flash", "at": 19.04, "dur": 0.16, "color": "#EAF3FF", "sfx": False},
        lead_in(19.07, 1.23, "stick around for the", LY),
        big_word(19.85, 0.45, "after", WY, size=330),
        light_dot(19.1, 900, int(H * 0.8), 540, int(H * 0.6), ms=650),
    ]
    plan["events"] = ev
    return plan


if __name__ == "__main__":
    for name, fn in (("man", man), ("woman", woman)):
        p = os.path.join(WS, ".vibe/jobs", name, "edit.json")
        plan = fn()
        json.dump(plan, open(p, "w"), indent=1, ensure_ascii=False)
        print("wrote", p, len(plan["events"]), "events")
