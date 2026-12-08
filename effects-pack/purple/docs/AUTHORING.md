# VIBE FX · PURPLE pack: how to write an effect

VIBE FX is a code-built library of video effects for talking-head and fashion reels (1080×1920, 30 fps), in a
**dark luxury** design language. Every effect is one JavaScript file, `effects/<id>.js`, rendered frame by frame
by headless Chromium. This file is the contract: follow it exactly.

**Read these first:** `engine/runtime.js` (header = the full API), `engine/theme.css` (design tokens and surfaces),
and the four reference effects from the original pack. They set the quality bar for craft (motion, type, structure):
`../../effects-lab/effects/live-cursor.js`, `clone-row.js`, `rack-focus.js`, `comment-drop.js` (they use the old dark palette:
take their craft, NOT their colours). All purple effect ids start with `pu_` and live in `effects/pu_<id>.js`.

## The footage (PURPLE base)
- **Base clip:** 15 s (we use the first ~12 s), locked-off, 1080×1920, 24 fps source mapped to 30 fps. The same man (buzz cut, black
  sunglasses, oversized ivory tee, black wide trousers, silver wallet chain, white sneakers) stands FULL BODY in front of an
  **indigo/violet paper backdrop** (about #3A3478, lighter violet hot-spot behind his head, darker at the edges). A darker rolled
  **seam bar runs across at y≈1500**, the violet floor below it (y 1500–1920). A thin dark bar is at the very top (y 0–40).
- **Track (frame 0):** head `[cx 539, top 347, halfW 75, chin 538]`; body x 299–818, y 347–1862 (feet at ~1800–1862).
  `k.head` / `k.body` give the live values for the current frame. Use them for anything that follows him.
- **What he does** (footage time ≈ reel time):
  - 0–2.2 s: stands, hands in pockets, small sway.
  - 2.4–3.6 s: points at the camera with his right hand (screen-left).
  - 3.8–4.8 s: raises an open palm (wave / "stop") at shoulder height, screen-left.
  - 5.0–6.6 s: hand comes down, small gesture at waist.
  - 6.8–8.3 s: touches his sunglasses (hand on screen-right side of face).
  - 8.5–9.8 s: hands down, small fist gesture at waist.
  - 10.0–11.2 s: arms crossed over chest.
  - 11.5–12 s: arms down, standing; (12.5–13.5 s turns head to screen-right; usually beyond the reel window).
- **Available assets:** person cut-out every frame (`L.cut()`, `L.person(el, f)`), the empty plate (`L.plate()`), raw frames
  (`L.frameEl(el, f)`), and for the 4 multi-background transitions, `L.altUrl("red"|"pink"|"purple", f)` = the same man on the RED
  and PINK backdrops (same framing, same 358 frames).

## Layout (px in the 1080×1920 frame)
- **HUD (reel chrome)** at y 120–345: progress bar, "VIBE FX · VOL", effect name and category. If your effect needs the
  top area, call `L.hud("min")` (keeps only the top row) or `L.hud(false)` (full-screen takeovers).
- **Instagram UI** covers the bottom ~320 px and the right ~120 px. Keep important text and UI inside **x 60–960, y 140–1580**.
- **Free space:** the sides of his body (x 60–280 and 840–1020, full height: lots of clean violet), and the band over his legs
  (y 1150–1580, a good band for UI cards). His face (y 347–540) must never be covered except on purpose. He is SMALLER in frame than
  in the old dark footage (full body), so side panels can be generous (up to ~300 px wide on one side) and backdrop text can be big.

## Timing
Each effect gets a window of about 1.13–1.22 s (≈34–36 frames): `k.t0` → `k.t1`. The narrator says the name about 2 frames
after `t0`. Structure every effect as:
1. **Entry, 0–0.25 s:** fast and confident (`oExpo`, `oQuint`, springs), landing in the first 5–8 frames.
2. **Hold or action, about 0.6 s:** something must *happen* (a counter runs, a cursor clicks, a card flips, clones spread). No static holds.
3. **Exit, last 0.12–0.2 s:** decisive (`iCubic`, blur, scale-down, wipe). By `t1 + post` everything you changed must be back to
   neutral, because the next effect starts on clean footage. Use `k.env()`, `k.inn()`, `k.out()`.
The camera may be moved inside an effect, but return it to rest by `t1` (or end exactly at `t1` with a hard cut, e.g. full-screen hits).

## Design language: "Velvet Hour" (purple pack)
This pack is designed FOR the violet backdrop. Read `engine/theme.css` (palette below is already wired into the CSS variables).
- **Colour:** ink `#0D0A1C` (aubergine-black), plum surfaces `#161130` / `#221B45`, pearl `#F5F1FA` (primary light/text),
  bone `#DCD3F0`, lilac `#B9A8F2` (secondary data, tinted hairlines), violet `#6E5BD6` (a brighter cousin of the backdrop),
  hairlines `rgba(245,241,250,.18)`, and ONE warm accent: **saffron `#FFB547`** (`var(--saffron)`; `var(--ember)` is also mapped
  to saffron here). Saffron is the complement of violet: use it once per effect (a dot, a stroke, a key number, a highlight).
  Champagne metal `var(--champagne)` / `--gold #E9CB8F` only for rare luxe moments. Data colours: pearl, lilac, saffron.
  **Never:** pure black boxes that punch holes in the violet (use ink with transparency or violet-tinted glass), rainbow,
  neon green/cyan, "YouTube red", hot pink, grey UI greys (#2A2A2A etc.; tint every grey toward violet).
- **Matching the backdrop:** shadows are violet-black (`rgba(8,4,28,.5)`), not neutral black; glow/light is pearl or saffron;
  anything drawn ON the backdrop (text behind him, shapes, light) should feel lit by the studio: soft falloff, a hint of the
  backdrop's vignette, grain. Text behind him on the paper can be deep ink at ~70–85 % or pearl; both read well on violet.
- **Type:**
  - `var(--serif)` (Instrument Serif, with italic for the emphasised word) for big display text;
  - `var(--sans)` (Inter Display, 600–800) for UI and captions;
  - `var(--mono)` (IBM Plex Mono, uppercase with wide letter-spacing) for labels, numbers and meta;
  - `Fraunces`, `DMSerif`, `Hand` (Caveat) and `Condensed` (Anton) are also loaded for specific effects.
  - Big headline sizes are 120–260 px. Labels are 20–26 px mono.
- **Surfaces:** `.glass` (blurred dark glass, hairline, deep shadow), `.card`, `.paper` (ivory paper with ink), `.pill`, `.label`,
  `.dot`. Radii 24–32 px for cards and 999 px for pills. Shadows are deep and soft (`var(--shadow)`).
- **Feel:** expensive, calm and precise, like a fashion film or a premium Apple or Nothing product video. Real optical behaviour
  (blur, depth, light falloff, grain), physical motion (springs with slight overshoot, mass), and generous negative space.
- **Avoid (cheap tells):**
  - emoji clip-art and default system emoji;
  - drop-shadow-on-text glow soup and bevels;
  - linear motion and things popping on without easing;
  - too many colours, centred-everything, Comic Sans energy, stock-template gradients;
  - text that is too small (under 20 px) or too dense;
  - heavy colour filters on the footage;
  - anything that looks like PowerPoint.
  - If an effect name implies something cheap (Emoji Rain, Confetti, Stickers, Neon, VHS), make the **premium** version:
    custom-drawn glyphs or 3D-feeling chips in the palette, restrained density, proper motion blur and depth.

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

## Reel shape (purple)
Each reel is exactly 15.0 s: 10 effects over ~11.9 s (about 1.15 s each, the last ~1.6 s), then a ~3.1 s end card
"Comment VIBEFX and I'll DM you" that the engine adds. Reels are `pu_r01`..`pu_r10` in `reels/reels.json`.

## End card (`engine/outro.js`)

Every reel closes on a ~3 s end card after the last effect (the reel runs 15 s of effects, then the card: about 18 s in all).
The reel's last frame blurs back, the headline "Want all N in your DMs?" rises in, the keyword `VIBE` types into a glass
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

## Commands (run from `effects-lab/`)
```bash
python3 engine/build.py pu_r03 --timeline                       # windows of every effect in reel r03
python3 engine/build.py pu_r03 --fx <id> --step 2 --workers 1   # render your effect's window -> build/r03/fx_<id>.jpg sheet
python3 engine/build.py pu_r03 --fx <id> --workers 1            # every frame (final check)
python3 engine/build.py pu_r03 --workers 1                      # full reel -> out/reels/r03.mp4 + build/r03/sheet_*.jpg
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
