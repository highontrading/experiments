---
name: effects
description: Browse VIBE FX (722 premium effects in 7 colour packs and 72 templates), see which templates suit a video, find an effect by name, idea or meaning, or preview one on the user's own footage. Use when the user asks what effects or templates there are, wants ideas, names an effect or template they saw, or wants to preview one.
---

# VIBE FX — templates & effects

Engine: `${CLAUDE_SKILL_DIR}/../edit/scripts/vibe.py` (run with `python3`; Windows `python`/`py`).
References: `${CLAUDE_SKILL_DIR}/../edit/reference/vibe-fx.md` (templates, meanings, pacing rules) and
`${CLAUDE_SKILL_DIR}/../edit/reference/fx-index.md` (all 722, one line each: grep it, don't read it whole).
Never paste terminal output; present it in plain words. Previews of every effect and template: the VIBE FX Effects
Library (link in `vibe-fx.md`).

## The library in one breath

**72 templates** (the library's reels as recipes: one colour pack, 10 effects) across **7 packs**, each designed for a
kind of backdrop:
- **Noir Concrete**: dark luxury glass, ivory serif, ember. Dark or busy footage.
- **Daylight Studio**: paper white, graphite ink, walnut copper. Light, clean studios and white walls.
- **Darkroom Studio**: espresso, cream paper, vermilion. Warm rooms, makers, analogue.
- **Lamplit Lounge**: walnut, parchment, sage, lamp amber. Cosy home talk.
- **Blush Editorial**: cream paper, bordeaux ink. Beauty, lifestyle, light pink sets.
- **Violet Hour**: aubergine glass, pearl type, saffron. Tech, music, night.
- **Rouge Noir**: lacquer red, ivory, champagne. Luxury fashion, drama.

## Which template for my video?

`templates <job or video>` ranks them (the pack made for footage like this first, then how many of its effects fit
the shot). Say the top 3 in one line each, with what the viewer sees. `templates --id <id> <job>` lists one
template's effects with ✓/✗ for this video.

## Find an effect

- By name ("the coffee ring one"): `list fx --find coffee` → confirm the id.
- By what it should say ("something for a price"): `list fx --meaning money --pack <pack>` or, with a video,
  `fx-pick <job> money` (only effects that fit that video). Suggest 3, one line each.
- Details and params: `list fx --id <id>` (meanings, which shots it fits, params).

## Preview effects on their footage (contact sheet)

The library page shows effects on our model. Buyers decide faster on their OWN clip:
`fx-sheet <job or video> --template <id>` (a template's effects) or `--effects id1,id2,…` (up to 10) renders one frame
of each effect on their footage, recoloured to it, into `output/<name>-effects-sheet.jpg`. Show it. Effects that don't
fit the clip are listed as left out. Takes about 20 s per effect. To see one moving: copy the job's plan, add the
effect on a phrase, `render <job> --preview --edit <copy>`.

## Fit, in plain words

Some effects are drawn around a head-to-toe shot (legs, lap, floor, furniture) and some rebuild the empty room
(need a still camera). The edit checks every video and only uses effects that fit it. If a user wants one that
doesn't fit their video, tell them why and how to film for it (vertical, still camera, full body in frame).
Nothing outside the library is built: if no effect says what they want, say so and offer the nearest.
