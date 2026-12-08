# VIBE FX Poster Typography: the second collection (read STYLE_GUIDE.md first)

Everything in STYLE_GUIDE.md still applies (engine, `S` fields, testing, deterministic, any text,
synced to the voice, scripts format). This file says what is DIFFERENT for the poster collection.

## The brief

200 more styles in the mood of a Pinterest board of poster typography: see
`assets/ref/pinterest_1.jpg` … `pinterest_4.jpg` (open them with your Read tool and study them).
"THERE IS NO SECRET RECIPE." chalk-painted on grass around a boy lying on the lawn; letters made of
clouds, bread, grass, chrome, inflated vinyl; words wrapping in a circle around a person; a giant
title behind the subject with the subject in front; collage, torn paper, stickers, tape, polaroids;
hand-drawn stars, arrows, scribbles, underlines; script + heavy grotesk + italic serif mixed in one
lockup; halftone, risograph grain, mosaic; colour pops. Natural, tactile, photoreal, layered, playful.

What makes a poster style (vs the first collection):

1. **Typography is the hero of the frame.** Big: the lockup typically covers 40–85 % of the frame,
   bleeds off edges when it looks good, and fights with/hugs the person. Not a subtitle.
2. **The poster builds as the line is spoken.** Each word lands on its `t0` (or its page) and
   STAYS, so by the end of the segment the whole line is a finished poster composition. Lay out the
   full line once (deterministically from all of `S.words`), then reveal piece by piece.
3. **Depth with the person.** Many styles put type behind him (`S.person(c)` after drawing type),
   some in front, some wrapping around (half behind, half in front), some on the floor/wall in
   perspective. Aim for ≥ 15 of your 40 using the cut-out.
4. **Material and texture make it photoreal.** Chalk/paint with grain and dry-brush edges, grass
   or cloud or fabric filled letters, inflated 3D with highlights and soft contact shadows, paper
   with torn edges and drop shadows, ink bleed, spray overspray, halftone dots, riso misregistration,
   film grain over the whole poster. Letters should look like they belong in the scene's light.
5. **Mixed lockups and doodles.** Combine 2–3 fonts per lockup (e.g. condensed grotesk + script +
   italic serif), small meta text (dates, @handles of the style, tiny captions), hand-drawn marks
   (stars, arrows, circles, squiggles, underlines) that draw on.
6. **Colour.** Use the scene's colours plus 1–2 confident pops (acid yellow, tomato, cobalt,
   grass green, bubblegum…). Grade/tint the footage if the poster calls for it.

## Textures as images (new)

You may generate texture images with Python (numpy, PIL, scipy are installed) into
`assets/tex/<your-folder>/` (PNG/JPG, keep each ≤ 1024 px and ≤ 400 KB, ≤ 25 files per folder),
commit the generator script as `styles/<your-folder>/_tex.py`, and declare them in the style:

```js
VFX.style({ id: "pvi-cloud-type", ..., collection: "poster", assets: ["assets/tex/poster-violet/clouds.png"],
  render(c, S) { const tex = S.img("assets/tex/poster-violet/clouds.png"); ... } });
```

Procedural canvas textures (noise, patterns on small offscreen canvases via `U.layer`) are also fine.

## Rules that change

- Folder `styles/poster-<bg>/`, ids prefixed `p` + the bg code: `plr-`, `pcs-`, `pbp-`, `prr-`, `pvi-`.
  Add `collection: "poster"` to every style. `bg` is still the plain background name (e.g. "violet").
- Safe zone is relaxed: the lockup may use y 240–1600 and bleed off the sides, but the words the
  viewer must read should sit in x 60–1020, y 300–1500. The engine label (top-left) and watermark
  still draw on top; that is fine.
- Families: same list (reveal, emphasis, inverse, kinetic, layout, person, material, format, voice).
- Frame time budget: aim ≤ 80 ms; cache expensive textures in `U.layer(key)` canvases keyed by
  something stable (they are recomputed only when the key changes; e.g. build a word's textured
  bitmap once per segment+word and reuse it every frame).
- Test: `node render.js still pvi-cloud-type`, and `node render.js sheet poster-violet`.
- Scripts go to `scripts/poster-<bg>.json`, reel ids `poster-<bg>-a` … `-d`. Same script rules:
  38–60 characters per line, 1–2 `*key*` words, segment 1 is the hook, no CTA, no numbering. Lines can
  be about the aesthetic ("Paint your words straight onto the floor.", "Let the title stand behind
  you like a magazine cover.") or punchy creator wisdom that looks great as a poster.
