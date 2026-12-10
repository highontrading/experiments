---
name: effects
description: Browse the VIBE FX library (722 premium video effects in 7 colour packs - person cut-out, camera, text, UI mockups, data, decor, frames and transitions), find an effect by name or idea, suggest effects for a video or topic, see which packs suit a video's colours, or preview an effect on the user's own footage. Use when the user asks what effects there are, wants ideas, names an effect they saw, or wants to preview one.
---

# VIBE FX — the effects library

Engine: `${CLAUDE_SKILL_DIR}/../edit/scripts/vibe.py` (run with `python3`; Windows `python`/`py`).
References: `${CLAUDE_SKILL_DIR}/../edit/reference/vibe-fx.md` (packs and how to choose) and
`${CLAUDE_SKILL_DIR}/../edit/reference/fx-index.md` (all 722, one line each: grep it, don't read it whole).

## Show the library

Never paste raw terminal output. Present a friendly overview:

**💎 VIBE FX: 722 premium effects, 7 colour packs**
- **Noir Concrete** (122): dark luxury glass and ivory serif type, ember accent. Fits most dark or busy footage.
- **Daylight Studio** (100): paper white, graphite ink, walnut copper. Light, clean studios and white walls.
- **Darkroom Studio** (100): espresso, cream paper, film-leader vermilion. Warm rooms, makers, coffee, analogue.
- **Lamplit Lounge** (100): walnut, parchment, sage, lamp amber. Cosy home talk, books, interiors.
- **Blush Editorial** (100): cream paper, bordeaux ink. Beauty, lifestyle, light pink sets.
- **Violet Hour** (100): aubergine glass, pearl type, saffron. Tech, music, night energy.
- **Rouge Noir** (100): lacquer red, ivory, champagne. Luxury fashion, drama, red sets.

Then by type, with 3–4 highlights each (pick from `list fx --cat <cat>`): ✂️ Person (AI cut-out) · 🎥 Camera & video ·
🔤 Text & titles · 📱 UI mockups · 📊 Data · ✨ Decor · 🎞 Frames & transitions.

Point them to the **VIBE FX Effects Library** page (link in `vibe-fx.md`) to watch every effect's preview.

## Find an effect

- By name the user saw ("the coffee ring one"): `python3 "<ENGINE>" list fx --find "coffee"` → confirm the id.
- By type/pack: `list fx --cat ui --pack studio`. Full details and params: `list fx --id <id>`.
- By idea ("something for a price drop"): grep `fx-index.md` for the idea's words (price, sale, number, coupon…) and
  suggest 3 options with one line each on what the viewer sees.

## Suggest effects for a video

1. If they have the video: `python3 "<ENGINE>" fx-match "<video or job folder>"` → say in one line which packs suit
   its colours ("your white studio suits Daylight Studio and Noir best").
2. From the topic and tone, suggest 4–6 effects from those packs, each with *when* to use it ("Counter Slam when you
   say the number", "Film Leader as the transition into tip 2").
3. Offer to apply them (the **edit** skill) or save the picks to `brand/brand.json` → `"fx_favourites": [...]`.

## Preview an effect on their footage

Add it to a copy of an existing job's plan, `render <job> --preview --edit <copy>`, `stills <job> --times <t>` with a
time in the middle of its window, and show the frame. A new user without a job: run **edit** on any short clip first.

Want something that isn't in the library? Build it as a custom effect (see the **style** skill), or note it for the
next VIBE FX update.
