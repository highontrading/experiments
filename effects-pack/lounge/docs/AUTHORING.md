# VIBE FX · LOUNGE pack: how to write an effect

VIBE FX is a code-built library of video effects for talking-head and fashion reels (1080×1920, 30 fps), in a
**dark luxury** design language. Every effect is one JavaScript file, `effects/<id>.js`, rendered frame by frame
by headless Chromium. This file is the contract: follow it exactly.

**Read these first:** `engine/runtime.js` (header = the full API), `engine/theme.css` (design tokens and surfaces),
and `docs/PLAN.md` (your effect's exact mechanic). For craft reference, read 3-4 finished effects from the purple pack in
`../purple/effects/` (e.g. `pu_lower-third.js`, `pu_receipt.js`, `pu_frosted-glass.js`, `pu_ink-dissolve.js`): take their structure
and motion craft, NOT their colours or footage coordinates. All lounge ids start with `ls_` and live in `effects/ls_<id>.js`.

## The footage (LOUNGE base)
- **Base clip:** 15 s, locked-off, 1080×1920, 24 fps source mapped to 30 fps. The same man (buzz cut, black sunglasses, **olive linen
  overshirt open over a white tee, black shorts**, legs crossed: right ankle on left knee, his shin crosses toward screen-right) sits on a
  **sage-green velvet sofa** in a warm, lamp-lit lounge. He is SEATED, centre-left, and talks to camera the whole time.
- **The room (px in the 1080×1920 frame; see `build/plate_grid.jpg` and `build/frame_grid.jpg`, read them):**
  - Warm parchment wall with a **gallery wall** of framed prints (dark wood / black frames, cream mats, monochrome/warm art):
    A big top x255-450 y90-355 · B top-right x485-685 y145-335 · C big mid-left x255-475 y395-695 · D mid x505-670 y375-590 ·
    E small x715-795 y255-370 · F x700-810 y395-540 · G left x105-220 y510-660 · H top-left x110-205 y120-245 · I left x100-220 y285-460 ·
    J lower-mid x515-650 y625-750 (partly behind his head). The HUD covers y120-345 (use `L.hud("min")`/`false` if you need A/B/E/H).
  - **Orange mushroom lamp** (glowing, THE accent colour of the room): shade x85-270 y720-790, stem to y860, glow centre ≈(180,760).
  - **Ceramic table lamp** with a warm cream shade: shade x720-890 y605-740, base x750-860 y740-900.
  - Walnut **sideboard**: top surface y≈905-920 from x40 to x940, doors/front y920-1100. On it: book stacks (x75-280 y855-930 and
    x300-470 y840-930), small jars, a record player (x490-750 y860-900), a plant in a pot (x560-720 y690-860, behind his head).
  - Big plants in a doorway at the right edge (x900-1080 y400-850) and a dark plant leaf at the far left (x0-60 y450-800).
  - **Sofa:** back cushions top at y≈1090-1100, seat cushions y≈1450-1600 down to the bottom. Free velvet: the left seat/back (x0-290,
    y1100-1600) and the right back cushion above his leg (x860-1080, y1100-1350). An ochre cushion peeks at x0-90 y1300-1560 and a rust one at
    x980-1080 y1100-1400.
- **Track (frame 0):** head `[cx 551, top 725, halfW 89, chin 951]`; his body spans x285-1079 (crossed leg runs off the right edge), y725-1920.
  `k.head` / `k.body` give live values. The head moves only slightly (±25 px).
- **What he does** (footage time ≈ reel time): 0-1 s hands resting on his knee; **1-7.3 s his left hand (screen-RIGHT) gestures openly
  at chest height, palm up/out, around x 820-940, y 1020-1180**, while he talks; 7.5-14 s hands back on his knee, relaxed, smiling.
  If you need the gesture but your window is outside 1-7 s, you may show gesture frames with `L.foot(f)` (24 fps index) but blend in/out
  with a hard cut hidden under a flash/wipe, or better design the effect without it.
- **Available assets:** person cut-out every frame (`L.cut()`, `L.person(el, f)`), the empty plate aligned to the footage (`L.plate()`,
  showing the empty sofa), raw frames (`L.frameEl(el, f)`). There are no other backdrops in this pack: do not use `L.altUrl`.

## Layout (px in the 1080×1920 frame)
- **HUD (reel chrome)** at y 120-345: progress bar, "VIBE FX · VOL", effect name and category. Hide it with `L.hud("min")` / `L.hud(false)`
  if your effect needs the top.
- **Watermark** "@ideabro.studio" sits at the bottom-right (x≈760-948, y≈1536-1560). Don't put important things on it.
- **Instagram UI** covers the bottom ~340 px and the right ~120 px. **Keep ALL text, UI and decoration inside x 60-960, y 140-1520.**
  Nothing decorative below y 1540 (the caption zone), except full-frame textures/transitions that cover the whole screen briefly.
- **Free space:** the gallery wall (y 360-700) on both sides of his head, the left sofa (x 60-290, y 1100-1500) and the band over his
  legs (y 1150-1500, best for UI cards, x 90-930). His face (y 725-950, x 460-640) must never be covered except on purpose.

## Timing
Each effect gets a window of about 1.13–1.22 s (≈34–36 frames): `k.t0` → `k.t1`. The narrator says the name about 2 frames
after `t0`. Structure every effect as:
1. **Entry, 0–0.25 s:** fast and confident (`oExpo`, `oQuint`, springs), landing in the first 5–8 frames.
2. **Hold or action, about 0.6 s:** something must *happen* (a counter runs, a cursor clicks, a card flips, clones spread). No static holds.
3. **Exit, last 0.12–0.2 s:** decisive (`iCubic`, blur, scale-down, wipe). By `t1 + post` everything you changed must be back to
   neutral, because the next effect starts on clean footage. Use `k.env()`, `k.inn()`, `k.out()`.
The camera may be moved inside an effect, but return it to rest by `t1` (or end exactly at `t1` with a hard cut, e.g. full-screen hits).

## Design language: "Lamp Hour" (lounge pack)
This pack is designed FOR this room: a premium evening glow. `engine/theme.css` has the palette wired into CSS variables.
- **Colour:** ink `#120D09` (espresso-walnut black), walnut surfaces `#1D1611` / `#2B2219`, parchment `#F6EEDF` (primary light/text,
  the colour of the lamp-lit wall), bone `#E4D5BC`, **sage** `#B4C29C` (`var(--sage)`, also mapped to `--lilac`) and deep sage `#6F8160`
  (the sofa velvet), hairlines `rgba(246,238,223,.18)`, and ONE accent: **lamp amber `#FF9A3C`** (`var(--amber)`; `--ember`/`--saffron`
  map to it), taken from the mushroom lamp. Use amber once per effect (a dot, a stroke, a key number, a glow). Brass `--gold #E3C48E`
  / `--champagne` for physical metal (picture lights, pins, nails, stanchions). Data colours: parchment, sage, amber (+ walnut/bone).
  **Never:** cold blue/cyan, neon green, pure #000 boxes, grey UI greys (tint every grey warm), rainbow, hot pink, flat Material colours.
- **Matching the room:** light comes from the two lamps (left orange lamp at (180,760), right table lamp at (805,670)) and is warm.
  Anything drawn on the wall or sideboard must sit IN the room: warm shadows (`rgba(20,10,3,.5)`) that fall away from the nearest lamp,
  slight falloff/vignette, grain, perspective that matches (the camera is roughly level, the sideboard top is seen slightly from above).
  Objects on the wall should be occluded correctly by him (draw in `L.IB` + `L.cut(true)`). Shallow depth of field: the wall is a touch
  soft, so things on it can be very slightly blurred (0.5-1 px) to sit in the plane; UI cards in front are crisp.
- **Type:** `var(--serif)` (Instrument Serif, italic for the emphasised word) for display; `var(--sans)` 600-800 for UI; `var(--mono)`
  uppercase wide-tracked for labels and numbers; `Fraunces`, `DMSerif`, `Hand` (Caveat), `Condensed` (Anton) for specific objects
  (menus, labels, handwriting). Big headlines 110-240 px, labels 20-26 px.
- **Surfaces:** `.glass` (warm smoked glass), `.card`, `.paper` (parchment paper), `.pill`, `.label`, `.dot`. Radii 24-32 px for cards.
  Physical props (matchbook, cards, napkin, menu, bookplate) should look printed: paper grain, letterpress ink, soft contact shadow.
- **Feel:** a calm, expensive evening at home; Kinfolk / Aesop / Apple-keynote warmth. Physical motion, generous negative space.
- **Avoid (cheap tells):** emoji, glow soup, bevels, linear motion, pops without easing, too many colours, PowerPoint looks, tiny text,
  heavy filters on the footage, clip-art icons (draw custom SVG glyphs with 2 px strokes instead).

## The effect file
```js
FX.def("<id>", {
  name: "<Display Name>", cat: "<person|camera|text|ui|data|decor|frame>",
  desc: "What the viewer sees, in one vivid sentence (shown in the catalog).",
  use: "When an editor should use it, in one sentence (shown in the catalog).",
  needs: ["cut", "plate", "head"],          // which assets it relies on (empty array if none)
  params: { word: "EDIT" },                 // optional: tweakable values with defaults (documented for the catalog)
  pre: 0.04, post: 0.1,                     // render padding outside [t0, t1)
  sfx: [["pv-whoosh", 0.0, -15, 0], ...],   // [sound, seconds after t0, dB, pan]; see the sound kit below
  setup(L) { /* build DOM once; return refs */ },
  frame(k, L, s) { /* pure function of k: set styles, draw canvas, call L.cam/L.cut/L.plate/L.hud */ },
});
```
**Rules:**
- **Pure function of time:** no state between frames, no `Math.random` (use `rng(seed)`), no CSS transitions or animations,
  no `setTimeout`.
- **Build DOM in `setup`, only update in `frame`.** Canvas work goes in `L.cb` (behind the person) or `L.cf` (in front);
  both are shared and cleared every frame. Reset any `globalAlpha` or composite op you change.
- **Text behind the person:** put it in `L.IB` and call `L.cut(true)`, so the cut-out is drawn on top.
- **Removing him:** `L.plate(true)` + `L.video({hide: true})`; draw him yourself with `.person` divs + `L.person(el, f)`.
- **Any image you set by hand:** register it with `L.need(url)` so it is decoded before the screenshot.
- **Only touch your own files** (`effects/<id>.js`). Never edit `engine/`, `theme.css`, `reels.json` or other effects. If you
  truly need an engine feature, work around it inside your effect (you have full DOM and canvas).

## Reel shape (lounge)
Each reel is exactly 15.0 s: 10 effects over ~11.9 s (about 1.15 s each, the last ~1.6 s), then a ~3.1 s end card
"Comment VIBEFX and I'll DM you" that the engine adds. Reels are `ls_r01`..`ls_r10` in `reels/reels.json`.

## End card (`engine/outro.js`)

Every reel closes on a ~3 s end card after the last effect (the reel runs 15 s of effects, then the card: about 18 s in all).
The reel's last frame blurs back, the headline "Comment VIBEFX and I'll DM you" rises in, the keyword `VIBEFX` types into a glass
comment box and posts, the comment gets a heart, a "VIBE FX sent you a message" DM arrives and a "Follow for Vol. NN" pill lands.
The narrator says "Comment vibe, and I'll send you all N effects." The card's length follows that line (at least 3 s).
To change the keyword, edit `KEY` in `engine/build.py`, and the spoken line in `outro()` beside it. Cards stay inside
x 84–920 and above y 1520, clear of Instagram's right-hand buttons and caption.
`python3 engine/build.py rNN --outro` redraws only the card and re-encodes; the 15 s of effect frames are kept.

## Sound kit (`assets/sfx/<name>.wav`)
Every visual entrance gets a sound. Keep levels between −10 dB (big hits) and −26 dB (ticks), and avoid stacking whooshes.
The engine adds the narration, a ducked music bed and a soft tick on every effect change.

- **Premium house kit:** pv-chime, pv-click, pv-glass, pv-glow, pv-pad, pv-pop, pv-pop2, pv-pop3, pv-reverse, pv-riser,
  pv-send, pv-shimmer, pv-swipe, pv-thump, pv-tick, pv-tick2, pv-typing, pv-whip, pv-whoosh
- **General kit:** alarm, bass-drop, beep, boing, bubble-pop, bubble, camera-flash, cash, clap, click, coin, countdown-beep,
  ding-dong, ding, drum-roll, enter-key, error, glitch, heart-pop, heartbeat, impact, kick, laser, level-up, magic,
  message-sent, mouse-click, notification, paper, pop, record-stop, reverse-whoosh, riser, shutter, snap, sparkle, success,
  swipe, swish, swoosh-up, tap, tick-tock, tick, toggle, transition-hit, typing, whoosh-fast, whoosh-long, whoosh, zoom
- Prefer the pv-* sounds; they are the most premium. Avoid boing, laser and alarm unless the effect really needs them.

## Commands (run from `effects-pack/lounge/`)
```bash
python3 engine/build.py ls_r03 --timeline                       # windows of every effect in reel r03
python3 engine/build.py ls_r03 --fx <id> --step 2 --workers 1   # render your effect's window -> build/r03/fx_<id>.jpg sheet
python3 engine/build.py ls_r03 --fx <id> --workers 1            # every frame (final check)
python3 engine/build.py ls_r03 --workers 1                      # full reel -> out/reels/r03.mp4 + build/r03/sheet_*.jpg
```
- **Reading output:** the Read tool shows images; read every sheet you make. Single frames are in `build/<reel>/fxframes/NNNNN.jpg`
  (NNNNN = frame + 1); read one at full size when judging detail. The machine has 4 CPUs shared by several builders, so always
  use `--workers 1`.
- **Errors:** "missing effect" lines for effects not written yet are expected. Any other PAGE ERROR is a bug in your code.

## Quality checklist: check every effect before calling it done
1. **It reads in 1 second:** a viewer instantly gets what the effect is, and it matches its name.
2. **It looks expensive:** palette, type, spacing, depth, shadows and grain all on-system. Nothing looks like a template.
3. **Motion is eased and physical:** no linear moves, no pops, no jitter, no element appearing without an entrance.
4. **Entry and exit are clean:** frames before `t0` and after `t1 + post` are untouched, and the camera is back at rest.
5. **Safe zones are respected:** nothing important is under the HUD (unless you hid it) or under the Instagram UI; the face is
   clear unless intended.
6. **It is sharp:** text is crisp, nothing is accidentally blurred or clipped, and cut-out edges look clean.
7. **Sound:** every entrance has a cue, the levels are sensible, and the sound fits the visual.
8. **The metadata is complete:** `desc` and `use` are written well (they appear in the public catalog); `needs` and `params` are accurate.
