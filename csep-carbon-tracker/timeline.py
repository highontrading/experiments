"""Single source of truth for timing.
Sentences carry planned narration times. If build/vo_align.json exists (ElevenLabs
with-timestamps alignment), sentence times are taken from the real voice instead.
Scenes are anchored to sentences, so picture follows the voice automatically."""
import json, os, re
FPS, DUR, END_CARD = 30, 60.0, 54.6
VO_OFFSET = 0.4  # voice starts 0.4 s into the film

SENT = [  # id, text, planned start, planned end
 ("hook",  "India's electricity at midnight is not the same as India's electricity at noon.", 0.5, 4.6),
 ("night", "This week, at night, every unit carried about 860 grams of CO2.", 5.0, 8.7),
 ("noon",  "By 1 PM? About 520.", 8.9, 11.0),
 ("same",  "Same grid. Same day. Nearly 40 percent cleaner.", 11.3, 14.6),
 ("why",   "Because at midday, solar pushes renewables past 40 percent of supply.", 15.0, 18.6),
 ("six",   "By 6 PM, just 3.", 18.8, 20.6),
 ("blind", "For years, nobody could see this.", 21.0, 23.0),
 ("daily", "Power data came once a day, as a single total.", 23.1, 26.0),
 ("built", "So CSEP built the Carbon Tracker:", 26.4, 28.6),
 ("first", "India's first near-real-time view of the grid.", 28.7, 31.4),
 ("source","Source by source, it turns power into CO2, every five minutes.", 31.6, 35.6),
 ("green", "Now planners can see exactly when the grid is greenest, and what every source is worth, hour by hour.", 36.0, 42.2),
 ("better","Better data. Smarter policy. A cleaner grid.", 42.6, 46.0),
 ("cta",   "See it live at carbontracker dot in.", 46.4, 49.0),
]

def words_planned(text, t0, t1):
    ws = text.split()
    w = [len(x) + 2 for x in ws]; tot = sum(w); out = []; t = t0
    for x, k in zip(ws, w):
        d = (t1 - t0) * k / tot; out.append({"w": x, "t0": round(t, 3), "t1": round(t + d, 3)}); t += d
    return out

def from_alignment(path):
    a = json.load(open(path)); ch = a["characters"]; st = a["character_start_times_seconds"]; en = a["character_end_times_seconds"]
    full = "".join(ch); out = []; pos = 0
    for sid, text, *_ in SENT:
        i = full.find(text, pos)
        if i < 0: raise SystemExit(f"sentence not found in alignment: {text}")
        words = []
        for m in re.finditer(r"\S+", text):
            a0, a1 = i + m.start(), i + m.end() - 1
            words.append({"w": m.group(), "t0": round(st[a0] + VO_OFFSET, 3), "t1": round(en[a1] + VO_OFFSET, 3)})
        out.append({"id": sid, "text": text, "t0": words[0]["t0"], "t1": words[-1]["t1"], "words": words})
        pos = i + len(text)
    return out

def build():
    ap = "build/vo_align.json"
    if os.path.exists(ap):
        sents = from_alignment(ap); src = "elevenlabs"
    else:
        sents = [{"id": s, "text": x, "t0": a, "t1": b, "words": words_planned(x, a, b)} for s, x, a, b in SENT]; src = "planned"
    S = {s["id"]: s for s in sents}
    def at(sid, edge="t0", off=0.0): return round(S[sid][edge] + off, 3)
    scenes = [  # name, start, end  (cuts land just before the sentence that drives them)
        ("hook",   0.0,               at("night", off=-0.25)),
        ("counter",at("night", off=-0.25), at("same", off=-0.2)),
        ("same",   at("same", off=-0.2),   at("why", off=-0.25)),
        ("share",  at("why", off=-0.25),   at("blind", off=-0.25)),
        ("blind",  at("blind", off=-0.25), at("built", off=-0.3)),
        ("title",  at("built", off=-0.3),  at("source", off=-0.25)),
        ("stack",  at("source", off=-0.25),at("green", off=-0.2)),
        ("green",  at("green", off=-0.2),  at("better", off=-0.25)),
        ("better", at("better", off=-0.25),at("cta", off=-0.3)),
        ("cta",    at("cta", off=-0.3),    END_CARD),
        ("end",    END_CARD,               DUR),
    ]
    tl = {"fps": FPS, "dur": DUR, "source": src, "sentences": sents,
          "scenes": [{"name": n, "t0": a, "t1": b} for n, a, b in scenes]}
    os.makedirs("build", exist_ok=True)
    json.dump(tl, open("build/timeline.json", "w"), indent=1)
    open("build/timeline.js", "w").write("window.TL = " + json.dumps(tl) + ";\n")
    print(f"timeline ({src}):", " | ".join(f"{s['name']} {s['t0']:.1f}-{s['t1']:.1f}" for s in tl["scenes"]))

if __name__ == "__main__":
    build()
