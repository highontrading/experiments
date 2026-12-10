---
name: style
description: Match the typography of a reference reel, video or screenshot using the Typo FX library, save it as the creator's own look, or design a brand-new typography style when nothing in the library fits. Use when the user shares a reference ("make my captions like this", "I want this text effect"), wants their own custom look, or asks for a typography effect that doesn't exist yet.
---

# Typo FX: match a style or make a new one

```
ENGINE = ${CLAUDE_SKILL_DIR}/../edit/scripts/typofx.py
LIB    = ${CLAUDE_SKILL_DIR}/../edit/library
GUIDE  = ${CLAUDE_SKILL_DIR}/../edit/reference/style-guide.md
```

## 1. Study the reference

Reference in `references/` or attached. For a video, pull 6–10 frames (`ffmpeg -i ref.mp4 -vf fps=2 ref_%02d.jpg`) and look at them; for screenshots just look. Write down, in plain words:
- type: serif / grotesk / condensed / script / mono, weight, case, tracking
- layout: where the text sits, how big, one line or stacked, behind the person or in front
- motion: word by word, page by page, slam, slide, type-on, scale
- emphasis: how key words differ (colour, size, box, underline)
- colour and material: flat, glow, chrome, paper, chalk…
- energy and mood

## 2. Find the closest styles in the library

`python3 "<ENGINE>" list --q "<key words>" --mood … --energy …` and read the `desc` of the best hits. Pick a hook, a body and 3–5 accents that together match the reference. If they have a video prepped, `try` the top one or two on it and look at the result.

## 3. Save it as their look

Add a preset to `<workspace>/brand/brand.json`:

```json
"my_looks": [{"id": "my-clean-bold", "name": "My Clean Bold", "hook": "…", "body": "…", "accents": ["…"], "cta": "…", "every": 2, "from_reference": "references/fav.mp4"}]
```

When editing, write the plan from this look (same shape as a preset). Set `brand.json` `preset` to it if it should be their default.

## 4. Nothing fits? Build a new style

Read `GUIDE` first (it is the rulebook every library style follows), and read two library styles close to what you want (`LIB/styles/<folder>/<id>.js`) plus `LIB/../engine/util.js`.

- Write it to `<workspace>/styles/<id>.js` using `VFX.style({ id, name, bg, family, fonts, desc, use, needs, render(c, S) { … } })`. Prefix the id with `my-`. `bg` picks the default palette: violet, living-room, chair-studio, blush-pink or rouge-red. Fonts must be in `engine/fonts.json`.
- Next to it write `<workspace>/styles/<id>.json` with its catalog entry (`id, name, collection, family, scene, desc, use, mood, energy, niche, moments, cutout, portable: true`) so `list` and `plan` know it.
- Test on their video: `python3 "<ENGINE>" try <job> my-… --line N`, look at the result, iterate until it is genuinely good. Rules that matter most: words appear on their own timing, any text length fits inside the safe zone (x 70–1010, y 330–1480), deterministic (no Math.random / Date), under ~60 ms a frame.

Tell the creator what you built in one line and add it to their favourites.
