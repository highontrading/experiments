# VIBE FX · PINK SET ("Blush Atelier"): how to write an effect

100 code-built effects for the **pink paper backdrop** base clip (1080×1920, 30 fps). Every effect is one file,
`effects/<id>.js` (ids start `pk_`), rendered frame by frame by headless Chromium. The engine API is identical to the
original dark library: read `engine/runtime.js` (header = full API) and `docs/AUTHORING-dark-original.md` for the
contract (file shape, purity rules, layers, timing, sound kit). **This file overrides its design language.**
Reference effects (dark palette, but the craft bar): `docs/reference/*.js`.

The user's one hard requirement: **every effect must look premium, well designed, well placed, and colour-matched to
the pink set. Nothing cheap.** If an effect looks like a template, redo it.

## The footage (pink set)
- Locked-off full-body shot on a **blush seamless paper backdrop** (wall #E6A3AC-ish, lighter top; the paper sweep / floor
  line is at **y ≈ 1500**, floor below). Man: buzz cut, black sunglasses, **ivory oversized tee** (very light, close to cream),
  black wide trousers with a silver wallet chain, grey sneakers. Feet at y ≈ 1830.
- Track (frame 0): head `[cx 538, top 353, halfW 74, chin 540]`, body x 304–811, y 353–1836. Use `k.head` / `k.body`.
- What he does (reel time ≈ footage time):
  0–1.5 s still, facing camera · 1.8–3.2 s head tilts to his right and back · 3.8–4.5 s hand comes out of pocket ·
  4.8–5.6 s open-hand gesture toward camera · 5.8–6.5 s hand down · 6.8–7.5 s touches sunglasses ·
  8–9.6 s looks to the side (profile) · 10–12.4 s faces camera, small weight shift · end: still.
- Assets: `L.cut()` person cut-out (RGBA), `L.plate()` empty pink set aligned to the shot, `L.frameEl()` raw frame.

## Layout
- HUD (reel chrome) y 120–345, now in bordeaux ink. `L.hud("min")` / `L.hud(false)` if you need the top.
- Instagram UI covers the bottom ~320 px and right ~120 px: keep important things inside **x 60–960, y 140–1580**.
- He is full-length and central: free space is the **side columns (x 60–290 and 830–1000)**, above the head (tight, HUD),
  and overlays across the torso/legs band (y 900–1550) for cards. Never cover the face unless the effect is about the face.

## Timing (10 effects per reel)
Window ≈ 1.2 s (36 frames) `k.t0 → k.t1`; the last effect gets ~1.5 s. Entry 0–0.25 s (fast, eased, springs),
something must happen in the hold (~0.6 s), decisive exit in the last 0.12–0.2 s, everything neutral by `t1 + post`.
The end card is added by the engine (do not build one).

## Design language: Blush Atelier
Think: a Jacquemus / Glossier / Loewe campaign on blush paper. Soft daylight, cream paper, bordeaux type, one hot accent.
- **Palette (tokens in `engine/theme.css`):**
  - `--ink #2A0B14` bordeaux-black: primary type and fine lines. (Never pure #000 on pink, it looks dirty.)
  - `--wine #6E1A31` / `--claret #8E2440`: secondary type, solid chips, the "dark" surfaces (`.card-wine`, `.glass-wine`).
  - `--cream #FFF7F0` (= `--ivory`): paper, cards, light type on wine. `--bone #F3E4DC`, `--blush #F8DADD` pale panels.
  - `--rose #E6A3AC` the backdrop's tone; `--rose-deep #C9707F` for tinted lines/shadows on the wall.
  - **Accent: `--ember #FF5A1F`, ONE hit per effect** (a dot, a tick, a heart, a stamp). Vermilion on blush is the signature.
  - `--gold #B8894A` / `--gold-l #E2C18A` champagne: foil, seals, hairline rules. Rare.
  - Text tokens are flipped vs the dark system: `--muted`, `--faint`, `--hair` are bordeaux alphas for use on light.
    On wine surfaces use cream and `--hair-l`.
- **Contrast with the tee:** his tee is cream, so cream cards placed over his torso disappear. Over the tee use wine
  surfaces or keep cards to the side columns; give cream cards the claret-tinted `var(--shadow)` so they lift off the pink.
- **Shadows are claret-tinted** (`var(--shadow)`, `var(--shadow-sm)`), never grey/black. Contact shadows on the floor:
  `rgba(110,26,49,.25)` blurred ellipses.
- **No black-dark takeovers** (the old dark-glass look). Full-screen moments use cream, blush or wine.
- **Type:** `var(--serif)` Instrument Serif (italic for the emphasised word, in wine) for display 120–260 px;
  `var(--sans)` Inter Display 600–800 for UI; `var(--mono)` IBM Plex Mono uppercase, wide tracking, 20–26 px for labels;
  `Fraunces`, `DMSerif`, `Hand` (Caveat), `Condensed` (Anton) for specific effects.
- **Materials that suit pink:** cream paper with fibre/grain, letterpress, satin, glossy lacquer, frosted cream glass,
  champagne foil, pearl, porcelain, wax, velvet in claret. Real optical behaviour (soft daylight, blur, depth).
- **Avoid:** emoji / clip-art, rainbow colours, neon green/blue/purple, black drop shadows, glow soup, linear motion,
  things popping on without easing, tiny text (<20 px), dense text, heavy colour filters on the footage, PowerPoint looks.
  Pink-specific traps: candy-floss "girly" clip art, glitter overload, Barbie-pink saturated fills, Comic Sans energy.
  Use pink tones *from the set*, deepened toward claret, not new hot pinks.

## Rules (unchanged)
Pure function of time; no `Math.random` (use `rng(seed)`), no CSS transitions/animations, no setTimeout. Build DOM in
`setup`, update in `frame`. Canvas in `L.cb` (behind person) / `L.cf` (front), reset alpha/composite. Text behind him:
`L.IB` + `L.cut(true)`. Removing him: `L.plate(true)` + `L.video({hide:true})`. Register hand-set images with `L.need(url)`.
**Only touch your own `effects/pk_*.js` files.** Never edit `engine/`, `theme.css`, `reels/reels.json` or others' effects.
SFX: `[sound, seconds after t0, dB, pan]`, prefer the `pv-*` kit, levels −10 to −26 dB, every entrance gets a cue.
Metadata `desc` / `use` go in the public catalog: write them well. `needs` from cut, plate, head (+ hand).

## Commands (from `effects-pack/pink/`)
```bash
python3 engine/build.py pk_r03 --timeline
python3 engine/build.py pk_r03 --fx pk_gold-signature --step 2 --workers 1   # -> build/pk_r03/fx_<id>.jpg sheet
python3 engine/build.py pk_r03 --stills 2.9,3.2 --workers 1                  # single frames -> build/pk_r03/stills/
```
Read every sheet you make, and at least one full-size frame from `build/<reel>/fxframes/` per effect.
The machine is shared by up to 10 builders: always `--workers 1`, prefer `--step 2` and `--stills`.
"missing effect" lines for effects not written yet are expected; any other PAGE ERROR is a bug.

## Quality checklist (every effect)
1. Reads in 1 second and matches its name. 2. Looks expensive and on-palette on pink (check the frame!). 3. Eased,
physical motion. 4. Clean entry/exit, camera back at rest. 5. Safe zones, face clear. 6. Sharp text, clean edges.
7. Every entrance has a sound. 8. desc/use/needs/params complete.
