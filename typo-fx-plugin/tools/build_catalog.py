"""Build the Typo FX catalog (skills/edit/library/catalog.json) from the style files.

    node skills/edit/engine/render.js meta --out /tmp/meta.json
    python3 tools/build_catalog.py /tmp/meta.json [path/to/vibe-fx-captions/site/catalog.json]

The style metadata (id, name, family, fonts, desc, use, needs) comes from each style's VFX.style()
call. On top of that this script adds the browse tags (mood, niche, energy, language), whether the
style works on any footage ("portable"), the free/pro tier and where its preview clip lives.
Tags are rule-based from the background, the family and the words in desc/use, so re-run it after
adding styles; hand-edit overrides go in tools/tag_overrides.json.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PLUG = os.path.join(HERE, "..")
LIB = os.path.join(PLUG, "skills", "edit", "library")

meta = json.load(open(sys.argv[1]))
src_cat = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {"styles": [], "reels": []}
src_by_id = {s["id"]: s for s in src_cat.get("styles", [])}
overrides = json.load(open(os.path.join(HERE, "tag_overrides.json"))) if os.path.exists(os.path.join(HERE, "tag_overrides.json")) else {}

# where each style file lives
files = {}
for sub in sorted(os.listdir(os.path.join(LIB, "styles"))):
    d = os.path.join(LIB, "styles", sub)
    for f in os.listdir(d):
        if f.endswith(".js") and not f.startswith("_"):
            files[f[:-3]] = (sub, os.path.join(d, f))

SCENE = {
    "living-room": "warm lamp-lit living room",
    "chair-studio": "airy Scandinavian studio",
    "blush-pink": "soft pink beauty set",
    "rouge-red": "bold red cinema set",
    "violet": "violet neon creative set",
    "kinetic": "any footage (made for real talking-head video)",
}
MOOD_BG = {
    ("captions", "living-room"): ["warm", "editorial", "cozy"],
    ("captions", "chair-studio"): ["minimal", "calm", "clean"],
    ("captions", "blush-pink"): ["soft", "luxury", "feminine"],
    ("captions", "rouge-red"): ["bold", "dramatic", "cinematic"],
    ("captions", "violet"): ["futuristic", "neon", "techy"],
    ("captions", "kinetic"): ["kinetic", "smooth", "bold"],
    ("poster", "living-room"): ["handmade", "warm", "playful"],
    ("poster", "chair-studio"): ["minimal", "artsy", "clean"],
    ("poster", "blush-pink"): ["playful", "cute", "soft"],
    ("poster", "rouge-red"): ["bold", "gritty", "loud"],
    ("poster", "violet"): ["surreal", "dreamy", "psychedelic"],
}
MOOD_KW = [
    (r"luxur|gold|pearl|silk|satin|champagne|lacquer|foil", "luxury"),
    (r"glitch|neon|chrome|terminal|hologra|holo|crt|led|pixel|ascii|laser|scan", "techy"),
    (r"chalk|paper|tape|sticker|collage|doodle|hand-?drawn|scrap|crayon|pastel|stitch|embroider|marker", "handmade"),
    (r"film|cinema|noir|movie|credits|clapper|marquee|subtitle", "cinematic"),
    (r"funny|comic|meme|cartoon|jelly|wobble|bubble|candy|gummy|squash", "fun"),
    (r"elegant|serif|italic|editorial|magazine|bodoni|letterpress", "elegant"),
    (r"retro|vintage|synthwave|typewriter|record|mixtape|riso|xerox|70s|80s|groovy", "retro"),
    (r"street|graffiti|spray|stencil|wheatpaste|protest|tag\b", "street"),
    (r"dream|cloud|sky|aura|soft focus|halo|cosmic|planet", "dreamy"),
]
FAMILY_ENERGY = {"kinetic": 3.0, "emphasis": 2.6, "inverse": 2.6, "voice": 2.6, "material": 2.0, "person": 2.0,
                 "reveal": 1.6, "layout": 1.5, "format": 1.6}
HIGH = r"slam|punch|explo|burst|shake|glitch|bounce|flash|smash|pops?\b|strobe|rapid|stomp|crash|fight|loud|shout|impact|jump|spin|whip|blast|scream|hype|throw|race|speed|chant|megaphone"
LOW = r"soft|calm|gentle|slow|quiet|drift|airy|whisper|fades?\b|elegant|serene|minimal|still|breath|float|delicate|subtle|hush|calm"
NICHE_KW = [
    ("finance", r"money|\bprices?\b|\bcosts?\b|\bstats?\b|statistic|numbers?\b|\bdata\b|\bcharts?\b|percent|revenue|invest|financ|budget|receipt|\bsales\b|profit|\bearn"),
    ("business", r"business|startup|founder|brand|pitch|launch|product|keynote|strategy|career|corporate|client"),
    ("tech", r"\btech|\bai\b|code|terminal|app\b|software|digital|gadget|futur|hologra|computer|internet"),
    ("beauty", r"beauty|makeup|skincare|lipstick|nail|parfum|perfume|glow ?up|cosmetic"),
    ("fashion", r"fashion|outfit|style tip|garment|wardrobe|lookbook|clothing|designer"),
    ("education", r"tips?\b|lesson|explain|steps?\b|tutorial|how[- ]to|lists?\b|learn|facts?\b|teach|guide|breakdown|definition"),
    ("podcast", r"podcast|interview|conversation|guest|q&a|talk show|clip"),
    ("motivation", r"motivat|mindset|hustle|discipline|inspir|affirmation|manifest|\bgoals?\b|grind|\bwin\b|\bwins\b"),
    ("lifestyle", r"vlog|day in|routine|home|cozy|coffee|travel|morning|diary|journal|\blife\b"),
    ("food", r"food|recipe|menu|chef|bread|cook|bake|kitchen|dessert|cafe"),
    ("fitness", r"fitness|gym|workout|sport|athlet|training|race|match|team"),
    ("entertainment", r"funny|joke|meme|comic|drama|story|plot|movie|film|music|gig|concert|party|celebrit"),
    ("marketing", r"offer|sale\b|announce|promo|\bad\b|ads\b|cta|call to action|giveaway|drop\b|discount"),
    ("design", r"design|architect|interior|grid|typograph|art direction|creative|portfolio|studio"),
    ("relationships", r"love|dating|relationship|heart|crush|valentine"),
]
NICHE_BG = {"living-room": ["lifestyle", "education"], "chair-studio": ["design", "business"], "blush-pink": ["beauty", "lifestyle"],
            "rouge-red": ["motivation", "entertainment"], "violet": ["tech", "entertainment"],
            "kinetic": ["entertainment", "lifestyle"]}
MOMENT = {   # the edit moments a style suits best (used by the edit skill to pick per line)
    "hook": r"hook|announce|big idea|title|cover|scroll|opening|headline|first line|stop",
    "key-point": r"key (word|point)|the one|important|punchline|highlight|emphasis|screenshot",
    "list": r"lists?\b|steps?\b|tips?\b|breakdown|number|ingredients|specs?",
    "quote": r"quote|said|interview|q&a|speech|conversation",
    "stat": r"\bstats?\b|statistic|number|\bprices?\b|\bdata\b|percent|\bcount|measure|dimension",
    "cta": r"cta|call to action|follow|comment|offer|launch|link",
    "story": r"story|narrat|chapter|diary|letter|novel|memory",
    "body": r"subtitle|captions?\b|every line|long|running|talking|whole video|base",
}

# Scene-locked: anchored to objects in the demo footage (lamps, picture frames, chair, floor line).
def scene_locked(path, sub):
    src = open(path).read()
    if re.search(r"\.SCENE\b", src):
        return True
    for m in re.finditer(r"S\.map\(([^)]*)\)", src):
        a = m.group(1).replace(" ", "")
        if re.match(r"^-?\d", a) and a not in ("0,0",):
            return True
    return False

def tags_for(m, coll, bg, text):
    t = text.lower()
    mood = list(MOOD_BG[(coll, bg)])
    for rx, tag in MOOD_KW:
        if re.search(rx, t) and tag not in mood:
            mood.append(tag)
    e = FAMILY_ENERGY.get(m.get("family"), 2.0)
    e += 0.7 * min(2, len(re.findall(HIGH, t))) - 0.6 * min(2, len(re.findall(LOW, t)))
    if coll == "poster":
        e += 0.3
    energy = "low" if e <= 1.7 else ("medium" if e <= 2.6 else "high")
    niche = [n for n, rx in NICHE_KW if re.search(rx, t)]
    for n in NICHE_BG[bg]:
        if n not in niche:
            niche.append(n)
    moments = [k for k, rx in MOMENT.items() if re.search(rx, t)]
    if coll == "poster" and "hook" not in moments:
        moments.insert(0, "hook")
    if not moments:
        moments = ["key-point"]
    return mood[:6], energy, niche[:5], moments

out = []
for m in sorted(meta, key=lambda x: x["id"]):
    sid = m["id"]
    if sid not in files:
        continue
    sub, path = files[sid]
    coll = "poster" if sub.startswith("poster-") else "captions"
    bg = m.get("bg") or sub.replace("poster-", "")
    text = " ".join([m.get("name", ""), m.get("desc", ""), m.get("use", "")])
    mood, energy, niche, moments = tags_for(m, coll, bg, text)
    locked = scene_locked(path, sub)
    s = src_by_id.get(sid, {})
    e = {
        "id": sid, "name": m["name"], "collection": coll, "family": m.get("family"), "scene": bg,
        "desc": m.get("desc", ""), "use": m.get("use", ""),
        "mood": mood, "energy": energy, "niche": niche, "moments": moments,
        "language": ["en", "hinglish-roman"],
        "cutout": "cut" in (m.get("needs") or []),
        "portable": not locked,
        "fonts": m.get("fonts", []),
        "file": f"styles/{sub}/{sid}.js",
        "tier": "pro",
    }
    if s.get("reel"):
        e["preview"] = {"reel": s["reel"], "t0": s.get("t0"), "t1": s.get("t1")}
    e.update(overrides.get(sid, {}))
    out.append(e)

# Free tier: 3 per folder, taken from each reel's hook style (the strongest of every ten), portable only.
picked = {}
hooks = [x for x in src_cat.get("styles", []) if x.get("pos") == 1]
by_id = {e["id"]: e for e in out}
for h in hooks:
    e = by_id.get(h["id"])
    if not e or not e["portable"]:
        continue
    key = (e["collection"], e["scene"])
    if len(picked.setdefault(key, [])) < 3:
        picked[key].append(e["id"])
for key, ids in picked.items():   # top up from the same folder if hooks were scene-locked
    if len(ids) < 3:
        for e in out:
            if (e["collection"], e["scene"]) == key and e["portable"] and e["id"] not in ids and "hook" in e["moments"]:
                ids.append(e["id"])
                if len(ids) == 3:
                    break
for ids in picked.values():
    for i in ids:
        by_id[i]["tier"] = "free"

cat = {
    "name": "Typo FX",
    "version": 1,
    "count": len(out),
    "free_count": sum(1 for e in out if e["tier"] == "free"),
    "preview_base": "https://github.com/highontrading/experiments/raw/claude/bold-newton-d3hxcm/vibe-fx-captions/out/reels/",
    "fields": {
        "collection": "captions = subtitle-style typography that runs with the speech; poster = big typography that builds a full poster frame",
        "family": "reveal, emphasis, inverse, kinetic, layout, person, material, format, voice",
        "scene": "the demo set it was designed on; sets its default palette",
        "energy": "low / medium / high",
        "moments": "hook, key-point, list, quote, stat, cta, story, body",
        "cutout": "true = puts text behind the person (needs the AI cut-out)",
        "portable": "false = anchored to objects in the demo room; only use on similar framing",
        "preview": "reel file name (+ .mp4 under preview_base) and the seconds where this style plays",
    },
    "styles": out,
}
json.dump(cat, open(os.path.join(LIB, "catalog.json"), "w"), indent=1, ensure_ascii=False)
from collections import Counter
print(len(out), "styles;", cat["free_count"], "free;", sum(not e["portable"] for e in out), "scene-locked")
print("energy", Counter(e["energy"] for e in out))
print("niche", Counter(n for e in out for n in e["niche"]).most_common())
print("mood", Counter(n for e in out for n in e["mood"]).most_common())
print("moments", Counter(n for e in out for n in e["moments"]).most_common())
