# Typo FX plan reference

## Files in a job folder (`<workspace>/.typofx/jobs/<job>/`)

| file | what |
| --- | --- |
| `transcript.txt` | the lines: `L3  6.08- 9.62  #13 Chrome #14 type …` (`(?)` = unsure word) |
| `words.json`, `lines.json` | word timings / line split (written by prep and fix) |
| `plan.json` | **you write this**: which style on which line |
| `timeline.json` | built by `plan`; what the renderer draws |
| `storyboard.jpg` | one still per styled line |
| `f/`, `a/`, `meta.json` | frames, AI cut-out mattes, head/body boxes per frame |

## plan.json

```json
{
 "preset": "finance-bold",
 "brand_colors": false,
 "watermark": false,
 "segments": [
  {"line": 0, "style": "rr-giant-behind", "emph": ["broke"], "zoom": 1.15},
  {"line": 1, "style": "rr-karaoke-fill"},
  {"line": [2, 3], "style": "rr-front-page", "emph": ["forty", "percent"]},
  {"words": [31, 38], "style": "rr-inverse-bars"},
  {"line": 6, "style": null},
  {"line": 7, "style": "rr-impact-slam", "text_override": {"52": "₹50,000"}}
 ]
}
```

- A segment covers one line (`"line": 3`), several lines (`"line": [2, 3]`, keep it ≤ 14 words) or exact words (`"words": [31, 38]`). Segments must not overlap. Lines with no segment, or `"style": null`, show the plain video.
- `emph`: the key words (strings or word numbers). Many styles colour, enlarge or slam these. Leave it out and the engine picks one.
- `opt` (optional, per line): options the style reads. Every **Kinetic** style (`kn-…`) takes `accent` / `accent2` (hex colours for the key word), `ink` (colour of the small words), `y` (0–1, where the caption block is centred; default sits under the chin) and `heroes` (how many key words get the giant treatment, default 1). Example: `"opt": {"accent": "#ffe14a", "heroes": 2, "y": 0.6}`. Use `y` to keep captions clear of anything else on screen.
- `zoom` (1.0–1.35) punches the footage in at the start of that line; `fx`/`fy` (0–1) move the zoom centre. Use on hooks and big moments only.
- `text_override`: show different text for a word number (numbers as digits, brand spelling) without touching the transcript.
- `brand_colors: true` recolours styles with `brand.json` colours (`ink`, `dark`, `accent`). Off by default: every style ships with its own designed palette.
- `watermark: true` puts the creator's `@handle` small at the bottom.
- `role` / `text` keys written by `auto` are notes for you; the engine ignores them.

## Choosing a style for a line

Use the catalog (`list`, `show`, or read `library/catalog.json`). Each style has:

- `collection`: **captions** run with the speech like premium subtitles; **poster** builds a big typographic poster across the frame (great for hooks and statements, too heavy for every line).
- `moments`: hook, key-point, list, quote, stat, cta, story, body.
- `energy` low / medium / high, `mood`, `niche`, `family` (reveal, emphasis, inverse, kinetic, layout, person, material, format, voice).
- `cutout: true`: text goes behind (or around) the speaker. Needs the AI cut-out, so it costs time on the first plan.
- `portable: false`: drawn around the demo room's furniture. Avoid on other footage.
- `scene`: the set it was designed on; it decides the default palette. A violet-scene style looks best on cool or dark footage, a blush-pink one on light, warm footage. Check the storyboard.
- `tier`: free or pro. A free install only ships the free styles.

Matching lines to moments:

| the line is… | reach for |
| --- | --- |
| the first line / the hook | `--moment hook`, poster or cut-out, high contrast, `zoom` 1.1–1.2 |
| an ordinary sentence | the preset's `body` style (or plain video if the look should breathe) |
| a number, price, percent | `--moment stat` |
| "three things…", steps | `--moment list` |
| something someone said | `--moment quote` |
| the strongest claim | an accent with `cutout: true` |
| the call to action | the preset's `cta`, or `--moment cta` |

## Taste rules

1. **One system per video.** Hook, one body style, 3–5 accents, a CTA. Don't use 12 unrelated styles in 30 seconds.
2. **Stay in one mood family.** Mix within a scene/mood (all violet-techy, all warm-editorial). Cross only on purpose.
3. **Accents every 2–3 lines**, more often for high energy, less for calm.
4. **Poster styles are for peaks**: hook, the big claim, the end. Not back to back.
5. **Never cover the face.** Cut-out styles are safe; for others check the storyboard and change style or `fy`.
6. **Short lines read best.** If a line has more than ~12 words, split it by words into two segments.
7. Respect `brand.json`: preset, favourites, avoid, notes.

## Kinetic captions (`kn-…`)

Eighteen caption styles made for real talking-head footage: big mixed-size lockups (the key word huge in colour, the rest small white), smooth motion-blur entrances, soft focus pulls, text behind the speaker. They work on any footage. A good recipe: `kn-depth-behind` on the hook, `kn-focus-word` as the running body, then rotate `kn-whip-stack`, `kn-soft-rise`, `kn-serif-mix`, `kn-neon-bloom`, `kn-stretch-snap`, `kn-echo-trail`, `kn-letter-cascade`, `kn-smear-swap`, `kn-scale-wave` on key lines and finish with `kn-color-sweep` on the CTA. Mark the key word in `emph`; on a light shirt or wall pick a dark or saturated `accent`.

**Glass & Inverse** (crisp, no blur; best when the cut-out is on): `kn-glass-tint` (key word in tinted see-through glass behind the head on wide shots, in front on close-ups), `kn-glass-clear` (clear lens glass), `kn-inverse-ink` (overlapping words flip to their negative where they overlap), `kn-see-through` (translucent overlapping stack, key word half behind the speaker), `kn-shape-block` (the phrase locked into a justified block, rows of glass / solid / outline, top rows behind the speaker), `kn-front-back` (the key word weaves through the speaker, alternate letters behind in glass and in front solid). Extra `opt`: `behind` (true/false) and `depth` (0–1) for `kn-glass-tint`, `width` and `shift` for `kn-shape-block`. Give each a strong `accent` (red, orange, yellow) so the glass reads on bright walls.

