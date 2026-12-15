"""Editing FX v2: a compact way to write editing styles as VIBE FX engine plans.

A style = grade + captions + music + an ordered list of events (VIBE FX hero moments, engine titles,
zooms, transitions, decor). Each style is written for ONE raw clip and anchored to that clip's spoken
phrases (or seconds on the silent studio clip).
"""
from looks import LOOKS

STYLES = []

# Clip facts (output timeline after the clean cut). Phrases are matched by the engine.
CLIPS = {
    "walk":    {"title": "Marina walk", "dur": 10.9, "emph": ["Dubai", "Marina", "phone", "editor", "timeline", "raw", "Claude", "want"]},
    "terrace": {"title": "Terrace talk", "dur": 9.8, "emph": ["lie", "basics", "explain", "entire", "video", "Claude"]},
    "lounge":  {"title": "Lounge slow-down", "dur": 12.8, "emph": ["moment", "step", "bigger", "picture", "rush", "appreciate", "easy", "breathe"]},
    "studio":  {"title": "Studio lookbook (no speech)", "dur": 14.9, "emph": []},
}

FAMILIES = {
    "film": "Film & analog",
    "editorial": "Editorial & magazine",
    "luxury": "Quiet luxury",
    "soft": "Soft & dreamy",
    "cinema": "Cinematic",
    "digital": "Y2K & digital",
    "craft": "Scrapbook & craft",
    "cosy": "Cosy & mindful",
    "street": "Street & hype",
    "art": "Art & gallery",
    "creator": "Creator & social",
}


def fx(effect, at, dur=1.4, sfx=None, **params):
    e = {"type": "fx", "effect": effect, "at": at, "dur": dur}
    if params:
        e["params"] = params
    if sfx is not None:
        e["sfx_volume" if isinstance(sfx, (int, float)) and not isinstance(sfx, bool) else "sfx"] = sfx
    return e


def title(text, at, dur=1.4, style="fade", font=None, pos=0.22, size="xl", **kw):
    e = {"type": "title", "text": text, "at": at, "dur": dur, "style": style, "position": pos, "size": size, "hide_captions": True}
    if font:
        e["font"] = font
    e.update(kw)
    return e


def text(t, at, dur=1.4, style="fade", font=None, pos=0.2, size="m", **kw):
    e = title(t, at, dur, style, font, pos, size, **kw)
    e["type"] = "text"
    e.pop("hide_captions", None)
    return e


def zoom(at, style="push", amount=1.1, dur=None, **kw):
    e = {"type": "zoom", "style": style, "at": at, "amount": amount}
    if dur:
        e["dur"] = dur
    e.update(kw)
    return e


def ev(kind, at, **kw):
    e = {"type": kind, "at": at}
    e.update(kw)
    return e


def cap(style, **kw):
    c = {"enabled": True, "style": style}
    alias = {"hl": "highlight", "pos": "position", "up": "uppercase", "ec": "emphasis_color", "ef": "emphasis_font"}
    for k, v in kw.items():
        c[alias.get(k, k)] = v
    return c


NOCAP = {"enabled": False}


def S(id, name, clip, fam, desc, look, captions, music, events, vol=None, use="", accent=None, title_font=None,
      cuts=None, zoom_frame=None, sfx=0.85, auto_sfx=True, tags=()):
    STYLES.append(dict(id=id, name=name, clip=clip, fam=fam, desc=desc, look=look, captions=captions, music=music,
                       vol=vol, events=events, use=use, accent=accent, title_font=title_font, cuts=cuts,
                       zoom_frame=zoom_frame, sfx=sfx, auto_sfx=auto_sfx, tags=list(tags)))


def plan(s):
    clip = s["clip"]
    silent = clip == "studio"
    look = s["look"]
    p = {"format": "9:16", "look": {"filter": LOOKS[look]} if look in LOOKS else look}
    if s["zoom_frame"]:
        p["reframe"] = {"mode": "crop", "x": 0.5, "y": 0.5, "zoom": s["zoom_frame"]}
    if silent:
        p["cuts"] = {"remove_pauses": False, "remove_fillers": False, "trim_ends": False}
        p["captions"] = {"enabled": False}
    else:
        cuts = {"remove_pauses": True, "max_pause": 0.4, "remove_fillers": True, "hold_end": clip in ("terrace", "walk", "lounge")}
        cuts.update(s["cuts"] or {})
        p["cuts"] = cuts
        c = dict(s["captions"])
        if c.get("enabled", True):
            c.setdefault("emphasis", CLIPS[clip]["emph"])
        p["captions"] = c
    vol = s["vol"] if s["vol"] is not None else (0.85 if silent else 0.11)
    p["audio"] = {"loudness": -14, "music": {"file": s["music"] + ".mp3", "volume": vol, "duck": not silent}}
    p["fx"] = {"accent": s["accent"] or "match", "sfx_volume": s["sfx"]}
    bo = {}
    if s["accent"]:
        bo["colors"] = {"accent": s["accent"]}
    if s["title_font"]:
        bo["fonts"] = {"title": s["title_font"]}
    if bo:
        p["brand_override"] = bo
    if not s["auto_sfx"]:
        p["auto_sfx"] = False
    p["events"] = s["events"]
    p["output"] = {"name": s["id"]}
    return p
