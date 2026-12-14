---
name: effects
description: Browse the Typo FX library of 412 motion typography styles and 20 ready looks, filter by mood, niche, energy, moment (hook, stat, list, quote, CTA) or text-behind-you, show previews, and suggest styles for a video idea. Use when the user asks what typography styles or looks exist, wants ideas, wants to see a style, or asks which style fits their content.
---

# Typo FX: browse the library

```
ENGINE = ${CLAUDE_SKILL_DIR}/../edit/scripts/typofx.py
CATALOG = ${CLAUDE_SKILL_DIR}/../edit/library/catalog.json
```

## What's in it

- **412 styles** in two collections: **captions** (212, including the 12 **Kinetic** captions `kn-…`: big smooth mixed-size lockups for any talking-head footage, premium subtitle typography that runs with the speech) and **poster** (200, big typographic posters that build as you speak, often with the text behind you).
- Five scene families, 80 styles each: warm editorial (living-room), Swiss minimal (chair-studio), soft beauty (blush-pink), bold cinema (rouge-red), neon tech (violet).
- **20 looks** (presets) that combine a hook, a body style, accents and a CTA: `python3 "<ENGINE>" presets`.
- Free tier: 33 styles (`--free`). The full pack has all 412.

## How to answer

- **"What do you have?"** Give the shape above in two or three sentences, then the looks as a short list (name + who it's for). Offer to filter.
- **Filtering:** `python3 "<ENGINE>" list` with any of `--q "words" --mood bold --niche finance --energy high --moment hook --collection poster --cutout yes --free --limit 15`. Moods include bold, minimal, luxury, techy, handmade, cinematic, dreamy, playful, editorial, retro, street, fun. Niches include finance, business, tech, beauty, fashion, education, podcast, motivation, lifestyle, food, fitness, entertainment, marketing, design.
- **One style:** `python3 "<ENGINE>" show <id>` → describe it in one line (what the viewer sees, when to use it) and give its `preview_url` (the demo reel, jumping to the seconds where it plays).
- **On their own video:** if they have a prepped job, `python3 "<ENGINE>" try <job> <id> --line N` renders that one line with the style, so they see it on their own face. This is the best preview.
- **"What fits my video about X?"** Pick a look first (one line why), then 4–6 standout styles for its key moments (hook, a stat, a list, the CTA). Use their `brand.json` favourites/avoid.

Show at most ~12 styles at a time as a compact list: **Name** (`id`): what it does · when to use it. No raw JSON.

Scene-locked styles (`portable: false`, 21 of them) are hidden unless `--all`; say they were built around the demo room's furniture if asked.
