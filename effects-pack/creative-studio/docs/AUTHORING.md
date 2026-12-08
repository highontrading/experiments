# VIBE FX · CREATIVE STUDIO pack: how to write an effect

VIBE FX is a code-built library of video effects for talking-head and fashion reels (1080×1920, 30 fps), in the
**"Darkroom" warm 35mm film** design language. Every effect is one JavaScript file, `effects/<id>.js`, rendered frame by frame
by headless Chromium. This file is the contract: follow it exactly.

**Read these first:** `engine/runtime.js` (header = the full API), `engine/theme.css` (design tokens and surfaces), `docs/plan.txt`
(the brief for every effect: cat | id | name | what it does), and two or three effects from the previous (purple) pack in
`/root/exp/effects-pack/purple/effects/` for craft (motion, structure, canvas tricks). Take their craft, NOT their colours.
All ids start with `cs_` and live in `effects/cs_<id>.js`.

## The footage (CREATIVE STUDIO base)
- **Base clip:** 15 s (we use the first ~12 s), locked-off, 1080×1920, 24 fps source mapped to 30 fps. The same man (buzz cut,
  black sunglasses, ivory tee, KHAKI chinos, white socks) sits LEANED FAR BACK in a worn beige office chair in a sunlit artist's
  studio, holding a white coffee mug. Warm, natural window light from the right. It already looks like warm 35mm film.
- **The room (1080×1920 px):**
  - Two framed prints on the wall at the top: a light print x 175–335, y 0–295; a dark navy poster x 375–500, y 0–330 (under the HUD).
  - Children's crayon drawings pinned on the left wall: x 0–280, y 100–560. Small canvases leaning: x 330–450, y 350–500.
  - Plaster wall, fairly clean: x 500–1000, y 0–260 (behind the HUD) and a narrow strip x 500–650, y 260–430.
  - Upright walnut/black PIANO on the left: top with book stacks x 0–330, y 540–670; music stand with sheets x 110–330, y 750–900;
    keyboard (visible keys) x 130–290, y 1000–1060; body x 0–460, y 670–1500.
  - Wooden bookcase x 380–650, y 430–1000. Wire shelving with books, bins and boxes x 660–1030, y 260–1250 (cardboard boxes on top y 250–400).
  - Window (bright, blown) at the right edge x 1040–1080, y 0–1300; a sun patch on the floor at the right, y 1250–1450.
  - Concrete floor y 1400+, PERSIAN RUG running diagonally from bottom-left (x 380, y 1920) up to the right (x 1080, y 1400).
- **Him (frame 0):** head `[cx 428, top 694, halfW 74, chin 881]` (sunglasses at y≈780); torso x 300–700, y 880–1250; legs run
  diagonally down to the bottom-right corner (feet off-frame at x 1080, y ~1600); chair wheels/base x 370–830, y 1450–1620.
  Mug in his screen-right hand at about (660, 1060) when resting; his other hand rests on the right armrest at about (800, 1110).
  `k.head` / `k.body` give live values for the current frame (body x1 is always 1079 because his legs leave frame).
- **What he does** (footage time ≈ reel time):
  - 0–2.4 s: leaning back, laughing / big smile, mug resting at waist.
  - 2.5–3.0 s: raises the mug.
  - 3.0–6.3 s: drinks (mug at his mouth, about (470, 780); head tilted back a little).
  - 6.4–7.5 s: lowers the mug, smiling.
  - 7.5–9.6 s: leans to screen-left laughing, head drops to cx≈360 (a big laugh).
  - 9.8–15 s: settles back, calm smile at camera, mug resting at waist.
- **Assets:** person cut-out every frame (`L.cut()`, `L.person(el, f)`), the empty plate (`L.plate()`), raw frames (`L.frameEl(el, f)`).
  **No other backgrounds** (`L.altUrl` is not available in this pack).
  **Cut-out caveats:** the matte includes most of the chair BACK and SEAT with him but not the chair base/wheels. The empty plate
  shows the chair EMPTY and slightly further right/rotated, so "cut-out over plate" shows two chairs: when you remove him with the
  plate, show the plate alone (the empty chair is a nice beat); when you redraw him, prefer drawing over the real footage, or over a
  blurred/darkened/stylised plate where the second chair doesn't read. The plate is softer (upscaled) than the footage.

## Layout (px in the 1080×1920 frame)
- **HUD (reel chrome)** at y 120–345 on a soft espresso scrim: progress bar, "VIBE FX · VOL", effect name and category. If your effect
  needs the top area, call `L.hud("min")` or `L.hud(false)` (full-screen takeovers).
- **Watermark** "@ideabro.studio" sits at x 72, y 1540 (engine-drawn on every frame). Don't cover it with important things.
- **Instagram UI** covers the bottom ~320 px (y > 1600) and the right ~120 px. Keep important text and UI inside **x 60–960, y 360–1580**.
  NO decorations in the caption area (y > 1600) either.
- **Free space** (the room is busy, so cards need real surfaces: glass, paper, cards with depth):
  - upper-right over the shelving: x 560–1000, y 380–880 (clear of his face: face is x 350–510, y 690–890);
  - left over the piano: x 60–330, y 560–1400 (narrow column, good for vertical gauges and small cards);
  - lower band over the floor/legs: x 60–900, y 1260–1580 (his legs cross it diagonally at the right; fine for wide cards).
  - His face (x 350–510, y 690–890) must never be covered except on purpose.
- Things IN the room (piano keys, book spines, the framed prints, the drawings, the rug, the mug, the window light) are the stars of
  this pack. Track them to the coordinates above so they look physically placed, with matching light (warm from the right), soft
  contact shadows and grain.

## Timing
Each effect gets a window of about 1.13–1.22 s (≈34–36 frames): `k.t0` → `k.t1` (the last one in a reel ≈1.6 s). The narrator says the
name about 2 frames after `t0`. Structure every effect as:
1. **Entry, 0–0.25 s:** fast and confident (`oExpo`, `oQuint`, springs), landing in the first 5–8 frames.
2. **Hold or action, about 0.6 s:** something must *happen*. No static holds.
3. **Exit, last 0.12–0.2 s:** decisive. By `t1 + post` everything you changed must be back to neutral, because the next effect starts on
   clean footage. Use `k.env()`, `k.inn()`, `k.out()`.
The camera may move inside an effect, but return it to rest by `t1` (or end exactly at `t1` with a hard cut).
Check `python3 engine/build.py <reel> --timeline` to see your window and what he is doing then (see "What he does").

## Design language: "Darkroom" (creative studio pack, warm 35mm film)
This pack is designed FOR this warm, sunlit, analogue room. Read `engine/theme.css`; the palette is wired into the CSS variables.
- **Colour:** ink `#17110C` (espresso, never pure black), walnut surfaces `#241A12` / `#33261B`, cream paper `#F4EBDD` (`--cream`/
  `--ivory`, primary light/text), aged paper `#E2D3BB` (`--bone`), khaki `#C8A77A` (`--tan`, matches his trousers: secondary data,
  tinted hairlines), sepia `#8C6A48` (`--sepia`), brass `#E3C08A` (`--gold`, rare luxe: piano brass, bulbs), and ONE accent:
  **film-leader vermilion `#E4572E`** (`--vermilion` / `--ember`): once per effect (a dot, a stroke, a key number, a highlight).
  A rare cool counterpoint `--teal #2F5B5E` (the navy poster) may appear once, small. The kids' drawings allow crayon colours ONLY
  for effects that imitate them (Crayon Redraw, Crayon Doodles, Scribble Out, Drawing Alive), and then muted and waxy, not neon.
  **Never:** neon, cold blue-grey UI, pure black boxes, pure white (#FFF) panels, rainbow, purple/violet (that was the last pack),
  "YouTube red". Tint every neutral warm.
- **Matching the room:** shadows are warm brown-black (`rgba(24,12,4,.5)`); light comes from the window (screen-right), so highlights
  and specular glints sit on the right edges and shadows fall to the left/down. Anything drawn in the room gets a soft contact
  shadow, a hint of the room's warm haze and grain. Paper things look like real paper (subtle fibre, slight curl, real shadow).
- **Film feel:** the engine adds a warm vignette and 35mm grain on every frame. Use optical behaviour: halation (warm red-orange
  bloom on bright edges), gate weave, soft highlight roll-off, focus falloff. Never a heavy colour filter on the footage.
- **Type:** `var(--serif)` (Instrument Serif; italic for the emphasised word) for display; `Fraunces` / `DMSerif` for bookish/editorial;
  `var(--mono)` (IBM Plex Mono, uppercase, wide tracking) for labels/numbers; `var(--sans)` (Inter Display 600–800) for UI;
  `Hand` (Caveat) for handwriting; `Condensed` (Anton) rarely. Headlines 120–260 px; labels 20–26 px mono; nothing under 20 px.
- **Surfaces:** `.glass` (warm smoked glass), `.card` (walnut), `.paper` (cream paper with ink), `.pill`, `.label`, `.dot`. Radii 24–32
  px for cards, 999 px pills, 4–8 px for paper objects. Deep soft shadows (`var(--shadow)`).
- **Feel:** a premium analogue short film: Wes-Anderson-level art direction meets Apple product craft. Real materials (paper, brass,
  felt, lacquer, wood), physical motion (springs with slight overshoot, mass, flutter), generous negative space.
- **Avoid (cheap tells):** emoji/clip-art; glow soup and bevels; linear motion; pops without easing; too many colours; template
  gradients; tiny or dense text; PowerPoint look; flat vector icons with no material. If a concept could be cheap (doodles, magnets,
  bulbs), make the premium version: custom-drawn, restrained, lit, with depth and motion blur.
- **Dedupe:** this pack must NOT repeat any of the 422 existing effects (list in `docs/existing_422.txt`, with descriptions). Build the
  effect as briefed in `docs/plan.txt`; if your execution drifts toward an existing one (same mechanic, new name), change it.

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

## Reel shape
Each reel is exactly 15.0 s: 10 effects over ~11.9 s, then a ~3.1 s end card "Comment VIBEFX and I'll DM you" that the engine adds
(`engine/outro.js`, narrator line included). Reels are `cs_r01`..`cs_r10` in `reels/reels.json` (do not edit it).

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

## Commands (run from `/root/cs`)
```bash
python3 engine/build.py cs_r03 --timeline                       # windows of every effect in reel r03
python3 engine/build.py cs_r03 --fx <id> --step 2 --workers 1   # render your effect's window -> build/cs_r03/fx_<id>.jpg sheet
python3 engine/build.py cs_r03 --fx <id> --workers 1            # every frame (final check)
python3 engine/build.py cs_r03 --workers 1                      # full reel -> out/reels/cs_r03.mp4 + build/cs_r03/sheet_*.jpg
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
