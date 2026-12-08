# VIBE FX Captions: style guide (read this before writing a style)

We are building a library of ~200 caption / typography styles for 9:16 Instagram reels, in the
same spirit as the VIBE FX Effects Library: every style is code, a pure function of time, and it
works on ANY spoken text, because it is driven by word timings. Five backgrounds, 40 styles each.
The finished styles go into 20 standalone reels (10 styles per reel, 3–4 s each, voiceover
spoken word by word in the captions) and into a library artifact with a preview clip per style.

Quality bar: premium, editorial, "dark-luxury" craft. Real typography: deliberate font pairing,
tracking, leading, hierarchy, kerning-aware layout, motion with good easing. It should look like
a top motion designer made it, not like a default subtitle. Every style must read clearly on the
footage it sits on. Every style must be visibly DIFFERENT from the others.

## Files

- `engine/engine.js`, `engine/util.js` (the `U` helpers), `render.js`: shared. **Do not edit.**
- `styles/<bg>/<id>.js`: one style per file. `id` is prefixed with the background code:
  `vi-` violet, `lr-` living-room, `cs-` chair-studio, `bp-` blush-pink, `rr-` rouge-red.
  The file name is the id: `styles/rouge-red/rr-inverse-bars.js`.
- `styles/<bg>/_lib.js` (optional): your own shared helpers. ALL `_lib.js` files are loaded for
  every render, so put everything under one namespace object (`window.RR = {...}`, `window.VI`,
  `window.LR`, `window.CS`, `window.BP`) and never call `VFX.style` there.
- `footage/<bg>/f/NNNN.jpg`: the clip frames (1080x1920, 24 fps, 358 frames). Look at a few to
  learn the composition. `footage/<bg>/a/NNNN.png`: the person's alpha matte (may appear a few
  minutes after you start; until then `S.person` draws nothing).

## A style

```js
VFX.style({
  id: "rr-inverse-bars",           // = file name
  name: "Inverse Bars",            // shown in the reel label and the library (2–3 words, Title Case)
  bg: "rouge-red",
  family: "inverse",               // one of: reveal, emphasis, inverse, kinetic, layout, person, material, format, voice
  fonts: ["Anton", "Inter"],       // the families you use (must exist in engine/fonts.json)
  desc: "One sentence: what the viewer sees.",
  use: "One sentence: when a creator should use it.",
  needs: [],                       // ["cut"] if it uses the person cut-out / matte
  render(c, S) { /* draw this frame */ },
});
```

`render(c, S)` is called every frame after the footage has been drawn on `c` (1080x1920 2D
canvas). Save/restore is done for you. `S`:

| field | meaning |
| --- | --- |
| `S.words` | `[{ i, w, emph, t0, t1 }]` the segment's words, times in seconds from the segment start. `emph` = a word the script marked as a key word. |
| `S.lt`, `S.dur` | time since the segment started, segment length (3.2–4.5 s). First word starts ~0.25 s. |
| `S.p`, `S.inP`, `S.outP` | progress 0..1 of the segment, of the first 0.35 s, of the last 0.28 s |
| `S.t` | absolute reel time (use only for slow ambient motion) |
| `S.text` | the whole line |
| `S.head`, `S.body` | the person's head box and body box on screen `{x0,y0,x1,y1,w,h,cx,cy}`, tracked per frame |
| `S.person(c, alpha)` | draws the cut-out person over whatever you drew: text behind the person |
| `S.personCanvas`, `S.matte` | the cut-out person / the alpha matte as canvases (1080x1920, screen-aligned) for masking (`source-in`, `destination-out` …) |
| `S.footage` | the footage frame as a canvas, to redraw it graded/blurred/masked |
| `S.map(x, y)` | raw-clip coords -> screen coords (the engine zooms/punches the footage per segment). Use it for anything anchored to the SCENE (a picture frame on the wall, the lamp, the floor line). |
| `S.zoom` | current footage zoom (1.0 = full frame; reels use 1.0–1.35) |
| `S.amp(t?)` | voice loudness 0..1 now (from the real voiceover in reels) |
| `S.pal` | background palette `{ink, dark, accent, light}` |
| `S.seed`, `S.index` | per-segment seed / index for deterministic variation |
| `S.W`, `S.H` | 1080, 1920 |

Helpers in `engine/util.js` (read it, it is short): easings (`outCubic`, `outBack`, `outElastic`,
`spring`, `inOut`, `smooth`, `inv`, `pulse`), `U.font(size, family, weight, style)`,
`U.lines(c, words, maxW)` word wrap, `U.pages(words, {max, chars})` caption pages,
`U.pageAt(pages, lt)`, `U.activeIdx(words, lt)` (word being spoken), `U.wordIn(w, lt)`,
`U.fit`, `U.spaced` (letter-spaced text), `U.rr` rounded rect, `U.layer(key)` offscreen canvas,
`U.hash/U.rnd/U.noise1` deterministic noise, `U.rgba(hex, a)`.

Fonts: `engine/fonts.json` lists the ~200 families available (Google Fonts, variable weights
where the family has them; `Archivo` also has a width axis, use `c.fontStretch`). Use only those.

## Rules

1. **Sync to speech.** Words appear/activate on their own `t0`. The viewer hears the voiceover,
   so the caption must follow it word by word (or page by page) — never show the whole line
   before it is spoken, never lag.
2. **Any text.** Must work for 5–12 words, short or long words, punctuation, "AI", apostrophes.
   Use `U.pages` / `U.lines` / `U.fit`; never let text run off screen.
3. **Safe zone:** keep captions inside x 70–1010, y 330–1480. The engine draws a small style
   label at the top-left (y 200–300) and a watermark at y ≈ 1548; Instagram's UI covers the
   bottom ~380 px and the right edge buttons. Do not draw your own labels, numbers or watermark.
4. **Person-aware styles** use `S.head` / `S.body` / `S.map`, never hard-coded positions of the
   person: the engine zooms the footage differently in each segment.
5. **Deterministic:** no `Math.random`, no `Date`, no state between frames. Same `t` -> same frame.
6. **Fast:** aim for < 60 ms per frame. Full-frame `filter: blur()` once or twice is fine;
   no per-pixel loops over the full frame (small offscreen canvases are fine).
7. **Exit cleanly:** the caption may fade/fly out in the last ~0.25 s (`S.outP`) or just cut.
8. Each style must be distinct from every other style in the library, not a recolour.

## Testing (do this for every style, and LOOK at the images)

```bash
node render.js still rr-inverse-bars                       # 3 frames -> build/stills/rr-inverse-bars_strip.jpg
node render.js still rr-inverse-bars --times 0.4,1.2,2.0,3.0 --text "Short *punchy* line."
node render.js still rr-inverse-bars --src 5,1.3,0.5,0.35  # test at 1.3x zoom (off,zoom,fx,fy)
node render.js clip rr-inverse-bars                        # optional 4 s MP4 (slower; use sparingly)
node render.js sheet rouge-red                             # one still of every style -> build/sheet_rouge-red.jpg
```

The machine has 4 CPU cores and 16 GB shared by five people: run one render at a time, never
in parallel, and prefer `still` over `clip`.

## Reel scripts: `scripts/<bg>.json`

Four standalone reels per background, ten segments each, every one of your 40 styles used exactly
once. Each segment's `text` is the voiceover line spoken while that style is on screen.

```json
{ "bg": "rouge-red",
  "reels": [
    { "id": "rouge-red-a", "theme": "bold captions that stop the scroll",
      "segments": [
        { "style": "rr-inverse-bars", "text": "Your captions are *boring*. Here are ten that aren't." },
        { "style": "rr-...", "text": "..." }
      ] } ] }
```

- 38–60 characters per line (≈ 3–4 s spoken). Natural spoken English, like a confident creator.
  Numbers as words, no symbols or emoji. Mark 1–2 key words per line with `*word*`.
- Segment 1 of each reel is the HOOK for the whole reel (a scroll-stopping first line) and should
  use your most striking style. The other lines name or sell the style on screen ("Inverse bars.
  The word you say flips to solid.", "Use this one for podcast clips.").
- Each reel stands alone: no "part two", no numbering, different theme and hook per reel.
- Do not write the call to action; it is added automatically after segment ten.
- Do NOT call the voiceover API; voiceovers are generated centrally from these scripts.
