# VIBE FX · STUDIO CHAIR pack: how to write an effect

VIBE FX is a code-built library of premium video effects for reels (1080x1920, 30 fps). Every effect is one JavaScript file,
`effects/<id>.js`, rendered frame by frame by headless Chromium. This file is the contract: follow it exactly.
All ids in this pack start with `sc_` and live in `effects/sc_<id>.js`. The full brief for each effect is in `reels/reels.json`
(names) and `docs/plan.py` (one-line mechanic per effect: this is what the effect must do).

**Read first:** `engine/runtime.js` (header = the full API), `engine/theme.css` (tokens + surfaces). For craft reference (motion,
type, structure; NOT colour, that pack was dark violet) look at 3-4 of the purple pack's files, e.g.
`../purple/effects/pu_lower-third.js`, `pu_receipt.js`, `pu_candlestick.js`, `pu_wireframe-scan.js`, `pu_frosted-glass.js`.

## The footage (STUDIO CHAIR base)
- **Base clip:** 15 s locked-off (we use the first ~11.9 s), 1080x1920, 24 fps source mapped to 30 fps. The man (buzz cut, black
  sunglasses, ivory tee, light grey trousers, black slide sandals) SITS on a mid-century **walnut chair** in front of a pale
  **grey-blue seamless backdrop** (about #B4C4C8 in the middle, lighter #D0DCE2 at the top-left and on the floor, darker grey-green at
  the right edge). The seamless curves into the floor around y≈1450-1650 (no hard seam). Light is soft, from screen-left.
- **Pose:** legs crossed (right ankle on left knee): the raised foot/sandal is at screen-left (x 140-300, y 1080-1180), the standing
  leg goes down to a sandal at x 200-380, y 1560-1620. Hands rest on the raised knee (x 300-520, y 1000-1120).
  The chair: back panel at x 760-840, y 930-1210; seat x 420-830 at y≈1200; legs down to y≈1575 (x 420-840).
- **Track (frame 0):** head `[cx 652, top 523, halfW 80, chin 728]` (sunglasses at y≈610-640); body/chair box x 135-840, y 523-1620.
  `k.head` / `k.body` give live values. His head moves only a little (cx 640-670).
- **IMPORTANT:** the person cut-out (`L.cut()`, `L.person()`, `L.cutUrl`) is **the man AND the chair as one unit**. The plate
  (`L.plate()`) is the **empty seamless backdrop: no man, no chair** (a clean fitted plate; floor included).
- **What he does** (footage time ≈ reel time): 0-2.6 s looks off to screen-left (profile-ish), calm; 2.8-4.6 s looks down / turns
  head toward camera; 5.5-7.8 s faces the camera with a slight smile; 8-10.5 s glances screen-left again, small smile, at ~9 s
  shifts his hands on the knee; 10.6-11.5 s looks down then back to camera; 12+ s faces camera smiling. Hands always on the knee.

## Layout (px in the 1080x1920 frame)
- **HUD (reel chrome)** at y 120-345: progress bar, "VIBE FX · VOL", effect name, category (dark ink on the light backdrop).
  If your effect needs the top area call `L.hud("min")` (top row only) or `L.hud(false)`.
- **Watermark** "@ideabro.studio" is drawn by the engine, rotated, along the LEFT edge (x 38-62, y 1290-1560). Keep that strip clear
  of busy content; if your effect makes that edge dark, call `L.wm(true)` so it turns light.
- **Instagram UI** covers the bottom ~320 px (y > 1600: caption) and the right ~120 px (x > 960, y 1000-1700: buttons).
  Keep everything important inside **x 60-960, y 360-1580**. NO decorations in y > 1600.
- **Free space:** the big clean backdrop to his screen-left and above (x 60-560, y 360-1000) is the prime area for cards, charts
  and type (he looks toward it at the start). Above his head: y 360-500 across the width. Right of the chair: x 850-960 (narrow).
  The floor in front (y 1250-1580, x 400-940) works for floor-based decor (rugs, marks, plinths). His face (y 523-730, x 570-735)
  must never be covered unless on purpose.

## Timing
Each effect gets a window of about 1.15-1.3 s (≈35-38 frames): `k.t0` -> `k.t1` (the last one ~1.3-1.6 s). The narrator says
the name about 2 frames after `t0`. Structure every effect as:
1. **Entry, 0-0.25 s:** fast and confident (`oExpo`, `oQuint`, springs), landing in the first 5-8 frames.
2. **Hold or action, about 0.6 s:** something must *happen* (a counter runs, a card flips, a line draws). No static holds.
3. **Exit, last 0.12-0.2 s:** decisive. By `t1 + post` everything you changed must be back to neutral (the next effect starts on
   clean footage). Use `k.env()`, `k.inn()`, `k.out()`. Return the camera to rest by `t1`.

## Design language: "Gallery Grey" (studio chair pack)
Designed FOR this bright grey-blue studio. Think premium editorial: a Kinfolk / Cereal magazine spread, an Apple product page in
light mode, a high-end furniture catalogue. Calm, airy, precise, expensive.
- **Colour (all wired as CSS variables in theme.css):** ink `#121820` (graphite-navy, main text ON the backdrop and on light
  glass), coal `#1B232C` / graphite `#27323C` (dark surfaces), slate `#3C4B57`, steel `#6F8492` (secondary data), mist `#A9BCC8`
  (tinted hairlines, light data), sky `#C3D0D6` (= backdrop), paper white `#F5F7F6` (`--ivory`), bone `#E3E9EC`.
  ONE warm accent, taken from the chair: **walnut copper `#B8703F`** (`var(--copper)`; `--ember`/`--saffron` map to it) and deep
  walnut `#6E4126` (`var(--walnut)`, text-safe on light). Use copper ONCE per effect (a dot, a stroke, a key number, the
  selected item). Real walnut wood (grain) is welcome where it fits the scene (shelf, table, frame) since it matches the chair.
- **Surfaces:** `.glass` = LIGHT frosted glass (white 62 %, blur, white hairline, soft cool shadow) with ink text: the default
  for cards. `.glass-dark` / `.card-dark` = graphite glass with paper-white text, for contrast moments. `.card` (light paper
  gradient), `.paper`, `.pill`, `.label` (mono, muted ink), `.dot` (copper). Radii 24-32 px; pills 999 px.
- **Shadows** are cool slate (`rgba(38,56,70,.2-.3)`), never neutral black. Anything placed on the backdrop or floor must sit IN
  the room: soft contact shadow on the floor, light from screen-left, slight falloff, grain. Objects on the floor follow the floor
  perspective (camera is at about seat height; the floor recedes upward to the cove at y≈1450-1550).
- **Type:** `var(--serif)` (Instrument Serif; italic for the emphasised word) for big display text 120-260 px; `var(--sans)`
  (Inter, 600-800) for UI; `var(--mono)` (IBM Plex Mono, uppercase, wide tracking) for labels/numbers 20-26 px. Also loaded:
  `Fraunces`, `DMSerif`, `Hand` (Caveat), `Condensed` (Anton). Text on the backdrop: ink at 85-100 % (or paper white on a dark plate).
- **Never:** neon or saturated colours, pure black boxes, rainbow, default emoji, glow soup, PowerPoint gradients, warm sepia
  filters over the whole frame, text under 20 px, clutter. Light-grey text on the light backdrop (no contrast) is a fail: check it.
- **Feel:** expensive, calm and precise. Physical motion (springs with slight overshoot, mass), real optics (blur, depth,
  falloff), generous negative space.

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

## Reel shape (studio)
Each reel is exactly 15.0 s: 10 effects over ~11.93 s, then a ~3.07 s end card "Comment VIBEFX and I'll DM you" that the engine
adds (with the narrator). Reels are `sc_r01`..`sc_r10` in `reels/reels.json`. Builders never edit the engine or reels.json.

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

## Commands (run from `effects-pack/studio/`)
```bash
python3 engine/build.py sc_r03 --timeline                       # windows of every effect in reel r03
python3 engine/build.py sc_r03 --fx <id> --step 2 --workers 1   # render your effect's window -> build/r03/fx_<id>.jpg sheet
python3 engine/build.py sc_r03 --fx <id> --workers 1            # every frame (final check)
python3 engine/build.py sc_r03 --workers 1                      # full reel -> out/reels/r03.mp4 + build/r03/sheet_*.jpg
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
