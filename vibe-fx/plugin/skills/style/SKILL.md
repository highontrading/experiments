---
name: style
description: Set the creator's caption style and look for VIBE FX: match captions to a reference reel or screenshot, turn a described caption style into a saved one ("yellow, all caps, one word at a time"), and add their own fonts, sounds and LUT colour grades. Use when the user shares a caption reference, describes the captions or colour they want, or wants to use their own font, sound or colour grade.
---

# VIBE FX — captions & look

Engine: `${CLAUDE_SKILL_DIR}/../edit/scripts/vibe.py` (run with `python3`; Windows `python`/`py`). Caption fields and
looks: `${CLAUDE_SKILL_DIR}/../edit/reference/edit-plan.md`.

What this skill does: captions, colour grade, fonts, sounds. What it never does: design new effects or graphics.
Every graphic in a VIBE FX edit is one of the 722 library effects; if the user wants an effect "like this one",
find the closest in the library (`list fx --find …`, `fx-pick`) and show it.

## 1. Understand what they want

- **Described** ("white, bold, two words at a time, key words gold"): take it as given.
- **Reference** video in `references/` or attached: `python3 "<ENGINE>" peek "<file>" --n 18` → open the contact
  sheet. Screenshot/photo: open it. Instagram/YouTube link: ask for a screen recording or screenshots.
- Note: font feel (geometric sans / condensed / serif / mono), case, size, colour, how key words stand out (colour,
  italic serif, size), words per line, position, shadow/outline, entrance (fade, rise, pop, typewriter).

## 2. Build it from the closest style

`python3 "<ENGINE>" list captions` → pick the closest, then save with overrides:

`python3 "<ENGINE>" save caption <name> '{"base":"vibe","font":"montserrat-black","uppercase":true,"max_words":2,"emphasis_color":"#F2C66D","anim":"rise","position":0.7}'`

Fields: font, size, color, highlight, outline, outline_w, shadow, anim (pop fade karaoke typewriter single blob slide
rise fill underline flip blur outline glow serif stack none), uppercase, max_words, position, box, box_color,
emphasis_color, emphasis_font, emphasis_scale, line_height. Leave `emphasis_color` out to keep the footage-matched
accent.

Premium defaults: sentence case or small caps, soft shadow instead of thick outlines, 3–5 words, one accent colour.
If they ask for something loud, give it to them, but keep it clean (no rainbow, no thick black outline on thin type).

## 3. Their own assets

| Need | How |
|---|---|
| **Their font** | `.ttf`/`.otf` into `fonts/` (or `brand/`); `python3 "<ENGINE>" fonts` shows the key. Must be licensed for their use. |
| **Their sound** | `.wav/.mp3` into `sounds/`; use the file name in a `sfx` event. |
| **Their colour grade** | `.cube` LUT into `looks/` → `"look": "<file-name>"`; or `save look <name> '{"filter":"eq=contrast=1.06:saturation=0.95","desc":"…"}'`. Keep grades gentle: effects are rendered on the graded footage. |

## 4. Test, look, save

Test on a prepped video: `render <job> --preview`, `stills <job> --times …` → open and compare with the reference.
Then set it as default in `brand/brand.json` (`caption_style`, `look`, `fonts`) and tell them in one line.

## TYPO FX

If the user owns the **TYPO FX** plugin (skills named `typo-fx:*`) and wants motion typography rather than captions,
note `"typography": "typo-fx"` in brand.json. The edit skill then renders VIBE FX without captions and hands the video
to `/typo-fx:edit` with the effect windows.
