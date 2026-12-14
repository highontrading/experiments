"""Label every VIBE FX effect with what it MEANS and which shots it FITS, so the edit can place effects by script.

    python3 tools/fxmeta.py            -> tools/qa/fxmeta.json (then tools/build.py merges it into the catalog)

meanings  the ideas an effect expresses on screen, from its own "use" line (first = primary). The edit maps each
          spoken beat to one meaning and picks an effect that carries it; two effects with the same meaning close
          together say the same thing twice, so the check refuses that.
fit       "any"   works on any framing (cards, type, data, transitions that sit over the shot)
          "full"  drawn around a full-body shot (legs, lap, floor, furniture or the whole figure): needs the person
                  in frame head to toe, like the library's base clips
camera    "locked" rebuilds the empty room behind the person (plate): needs a still camera; otherwise "any"
role      "hero"  transforms the whole picture or the person (person, camera, frame categories)
          "accent" a graphic that sits on the shot (text, ui, data, decor)

Corrections go in tools/qa/fxmeta_overrides.json: {"<id>": {"meanings": [...], "fit": "any"}}.
"""
import glob
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# meaning -> (plain label, regex over the effect's "use" line). Order matters only for ties.
MEANINGS = {
    "hook": ("opening hook / intro", r"\b(hooks?|openers?|opening|intros?|first (frame|line|seconds)|cold open|start of (a|the) (video|reel))\b"),
    "number": ("a number, stat or result", r"\b(numbers?|stats?|statistics|percent|%|counts?|scores?|results?|metrics?|data|figures?|followers|views|rankings?|ratings?|measure\w*)\b"),
    "money": ("money, price, sale", r"\b(money|price\w*|cost\w*|budget\w*|cash|pay\w*|salary|income|sales?|sold|deals?|discount\w*|purchases?|buy\w*|invest\w*|savings?|earn\w*|revenue|tip jar|tips? (jar|for))\b"),
    "time": ("time passing, deadline, routine", r"\b(time\w*|deadlines?|routines?|schedules?|hours?|days?|years?|minutes?|clock|countdown|waiting|patience|morning|night|evening|later|fast-forward|time-lapse|calendar)\b"),
    "list": ("a list, steps, tips", r"\b(lists?|steps?|checklists?|tips?|rules?|options?|ingredients|playlists?|recipes?|frameworks?|breakdowns?|line-?ups?|top \d+|favourites?|favorite)\b"),
    "compare": ("before/after, versus, choice", r"\b(before[/ -]after|before and after|versus|vs\.?|compar\w*|contrast\w*|choices?|choos\w*|which one|either|alternatives?|this or that|old vs|transformations?|glow-?ups?)\b"),
    "reveal": ("a reveal or surprise", r"\b(reveal\w*|unveil\w*|surpris\w*|secrets?|plot twists?|twists?|drops?|launch\w*|announce\w*|unbox\w*|big news|teas\w*)\b"),
    "emphasis": ("one key word or claim", r"\b(emphasis|key (word|point|line|claims?)|single word|one word|big (word|claim|statement)|statements?|punchlines?|bold claims?|hot takes?|headlines?|mantras?|slogans?|the point)\b"),
    "quote": ("a quote or saying", r"\b(quotes?|quotations?|sayings?|lines? (he|she|they) (says|said)|words? of|definitions?|terms?|concepts?|asides?|footnotes?|disclaimers?|sources?)\b"),
    "question": ("a question or poll", r"\b(questions?|polls?|asks?|asking|what if|why|curious|quiz|guess\w*|votes?|would you)\b"),
    "idea": ("an idea, insight, realisation", r"\b(ideas?|insights?|realis\w*|realiz\w*|lightbulb|aha|eureka|epiphany|thinking|thoughts?|mindset|brainstorm\w*|plans?|strateg\w*|theory)\b"),
    "growth": ("growth, progress, success", r"\b(growth|grow\w*|progress\w*|success\w*|wins?|winning|level(s|ling)? up|next level|goals?|achiev\w*|milestones?|improv\w*|upgrades?|scal\w*|rise|rising|boost\w*|glow-?up)\b"),
    "struggle": ("failure, problem, stress", r"\b(fail\w*|mistakes?|problems?|struggl\w*|stress\w*|pressure|broken|break\w*|burn-?out|overwhelm\w*|chaos|messy|wrong|errors?|warnings?|alerts?|danger|risks?|pain|hard (truths?|times?)|setbacks?|anxiety|doubts?)\b"),
    "comeback": ("resilience, comeback, healing", r"\b(resilien\w*|comebacks?|heal\w*|recover\w*|rebuild\w*|bounce back|broken but|lessons? from|reset|fresh start|start over|second chance|repair\w*)\b"),
    "feeling": ("emotion, mood, calm, love", r"\b(emotion\w*|feel\w*|moods?|calm|cosy|cozy|chill|romance|romantic|love|heart\w*|joy|happy|happiness|laugh\w*|funny|comic|humou?r|jokes?|sweet\w*|dream\w*|relax\w*|peace\w*|vibes?|nostalgi\w*|warmth|tender|soft)\b"),
    "memory": ("memory, story, nostalgia", r"\b(memor\w*|throwbacks?|nostalgi\w*|childhood|story\w*|storytelling|past|remember\w*|recaps?|flashbacks?|origins?|backstory|history|archive\w*|journal\w*|diary)\b"),
    "tech": ("app, phone, AI, online", r"\b(apps?|phones?|ai|prompts?|search\w*|dms?|messages?|messaging|texts?|chats?|notifications?|online|internet|websites?|browser|software|tools?|tech\w*|digital|code|coding|algorithm|settings?|downloads?|uploads?|links? in bio|social|comments?|likes?|posts?|subscribe\w*|stream\w*|podcasts?)\b"),
    "creative": ("art, design, music, making", r"\b(art\w*|design\w*|draw\w*|sketch\w*|paint\w*|craft\w*|creativ\w*|music\w*|songs?|piano|photograph\w*|film\w*|cinema\w*|edit(s|ing|or)?|fashion|outfits?|styl\w*|make|making|made by hand|handmade|diy|writ(e|ing|er)|books?|reading|study\w*|learn\w*)\b"),
    "focus": ("look at this, attention, focus", r"\b(focus\w*|attention|look at|highlight\w*|spotlight\w*|point\w* (at|to)|zoom\w*|close-?ups?|detail\w*|notice|this one|pay attention|centre of|center of|main character)\b"),
    "energy": ("hype, speed, impact", r"\b(hype\w*|energy|energetic|speed\w*|fast|impact\w*|explosive|power\w*|intens\w*|punch\w*|slam\w*|bold|loud|drop the beat|beat drops?|excit\w*|adrenaline|action)\b"),
    "transition": ("topic change, scene change", r"\b(transitions?|topic changes?|scene changes?|chapters?|next (part|topic|point|section|episode)|switch\w*|cuts? between|between (scenes|topics|takes|beats|sections)|jump cuts?|segue\w*|new section)\b"),
    "ending": ("ending, CTA, sign-off", r"\b(endings?|outros?|close-?outs?|sign-?offs?|goodbye|bye|exits?|leav\w*|calls? to action|cta|follow (for|me)|save this|wrap\w*( up)?|final\w*|last (word|line|beat)|end of)\b"),
    "identity": ("introducing a person, brand, product", r"\b(introduc\w*|intros? (of|to)|names?|brand\w*|products?|credentials?|credibility|official|profile|who (i|he|she) (am|is)|personal brand|team|creator|presenting|showcase\w*|portfolio)\b"),
}
FULL_RX = re.compile(r"\b(legs?|knees?|thighs?|shins?|lap|feet|foot|shoes?|sneakers?|ankles?|floor|rug|sofa|couch|armchair|"
                     r"chair|stool|cushions?|piano|bookshelf|shelf|shelves|plants?|lamp|seated|sits|sitting|standing|stands|"
                     r"head to toe|full[- ]body|whole figure|his whole body|from the waist down|hem|trouser\w*|jeans|pants)\b", re.I)
SOFT_RX = re.compile(r"window light|light from the window|lamp[- ]?(lit|light|amber|glow)|lamplight|lamp-lit", re.I)
GENERIC = {"creative", "feeling", "identity", "energy", "focus"}
ROLE = {"person": "hero", "camera": "hero", "frame": "hero", "text": "accent", "ui": "accent", "data": "accent", "decor": "accent"}


def field(src, k):
    m = re.search(k + r':\s*"((?:[^"\\]|\\.)*)"', src)
    return m.group(1) if m else ""


def label(src):
    name, cat, use, desc = field(src, "name"), field(src, "cat"), field(src, "use"), field(src, "desc")
    needs = re.findall(r'"(\w[\w-]*)"', (re.search(r"needs:\s*\[([^\]]*)\]", src) or [None, ""])[1])
    hits = []
    for k, (_, rx) in MEANINGS.items():
        m = re.search(rx, use, re.I)
        if m:
            hits.append((m.start(), k))
    ordered = [k for _, k in sorted(hits)]
    meanings = ([k for k in ordered if k not in GENERIC] + [k for k in ordered if k in GENERIC])[:3]
    if not meanings:   # fall back to the description, then to the category's natural job
        for k, (_, rx) in MEANINGS.items():
            m = re.search(rx, desc, re.I)
            if m:
                hits.append((m.start(), k))
        meanings = [k for _, k in sorted(hits)][:2] or [{"frame": "transition", "camera": "focus", "person": "energy",
                                                         "text": "emphasis", "ui": "tech", "data": "number",
                                                         "decor": "feeling"}.get(cat, "emphasis")]
    # framing: the comments + description + code, minus harmless "window light" style phrases
    comments = "\n".join(re.findall(r"//[^\n]*", src))
    body_text = SOFT_RX.sub("", desc + "\n" + comments)
    hit = FULL_RX.search(body_text)
    fit = "full" if hit else "any"
    camera = "locked" if "plate" in needs else "any"
    return {"name": name, "cat": cat, "meanings": meanings, "fit": fit, "fit_why": hit.group(0).lower() if hit else "",
            "camera": camera, "role": ROLE.get(cat, "accent")}


def main():
    out = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "packs", "*", "effects", "*.js"))):
        eid = os.path.basename(f)[:-3]
        out[eid] = label(open(f, encoding="utf-8").read())
        out[eid]["pack"] = f.split(os.sep)[-3]
    ov = os.path.join(ROOT, "tools", "qa", "fxmeta_overrides.json")
    if os.path.exists(ov):
        for k, v in json.load(open(ov, encoding="utf-8")).items():
            if k in out:
                out[k].update(v)
    json.dump(out, open(os.path.join(ROOT, "tools", "qa", "fxmeta.json"), "w", encoding="utf-8"), indent=1)
    from collections import Counter
    print(len(out), "effects")
    print("fit:", Counter(v["fit"] for v in out.values()), "camera:", Counter(v["camera"] for v in out.values()))
    print("primary meaning:", Counter(v["meanings"][0] for v in out.values()).most_common())
    print("any meaning:", Counter(m for v in out.values() for m in v["meanings"]).most_common())


if __name__ == "__main__":
    main()
