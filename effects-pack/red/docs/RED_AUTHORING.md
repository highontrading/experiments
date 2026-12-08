# VIBE FX · RED pack ("Rouge Noir") — authoring notes

The engine and API are the same as the main library. **Read `effects-lab/docs/AUTHORING.md` first** (API, timing, rules,
quality checklist), then `engine/runtime.js` header, then the reference effects in `effects-lab/effects/` it names.
Everything below **overrides** that doc for the red pack. Work only inside `effects-pack/red/`.

## The footage (red)
- Crimson paper sweep studio: deep red wall (#5E0E17 to #8E1B27, lighter centre glow), a darker paper roll seam at
  y ≈ 1530-1590, then a red paper floor to the bottom. He is shown **full length**, feet near the bottom edge.
- Head track frame 0: `[cx 538, top 357, halfW 75, chin 548]`; body x ≈ 272-848, y 357-1920. Use `k.head` / `k.body` live.
- What he does (reel time ≈ footage time; reels use 0-12.4 s): 0-2.5 s hands come out of the pockets and go back
  (small shuffle); 2.5-5.6 s still, facing camera; 5.8-8.4 s turns his head to look to frame-left (profile), then back;
  8.5-12.4 s still facing camera, slight head dip around 11-12 s.
- Plate (`L.plate()`): the empty red studio, roughly aligned (a few px off at the top edge; blur or cover if you lean on it).

## Palette and look: Rouge Noir
The backdrop is already a strong saturated crimson. Everything we add must sit *on* it like a luxury print on lacquer.
- **Ivory `#F2EDE3`** and **ink `#0B0708`** do 90% of the work (type, lines, cards, silhouettes).
- **One accent per effect: champagne `#E6CF9F`** (`var(--ember)` and `var(--champagne)` are both champagne in this pack's
  theme). A tag, a dot, one stroke, a foil glint. Deeper metal `--gold #C9A46A` only for metallic objects (crown, frame).
- Tonal reds for surfaces and shadows: `--oxblood #2A060B`, `--lacquer #6E101B`, `--crimson #9E1C2A`. Data 2nd series: `--rose #E9B9B5`.
- **Never:** orange or ember tones, pure #FF0000 / "YouTube red", any blue, green, cyan, purple or neon; rainbow gradients;
  white glows on white; emoji. Shadows are warm (`rgba(20,0,4,.5)`), not grey.
- Dark glass (`.glass`) is oxblood-tinted here and reads beautifully on the wall. Ivory `.paper` cards read too.
- Type: Instrument Serif (italic emphasis) for display, Inter Display for UI, IBM Plex Mono caps with wide tracking for labels.
  Condensed (Anton) only for poster/impact words. Generous negative space, aligned to the 72 px margins the HUD uses.
- Placement: keep important things in x 60-960, y 360-1560. His face (y 357-560, x ≈ 460-615) stays clear unless the
  effect is about the face. The wall either side of him (x 60-260, 830-1020) and the floor band (y 1600-1800, *under the IG
  caption zone, so decoration only*) are your free space.

## Gotchas found while building the pack
- `fx(el, op, blur, tf)` **overwrites `el.style.filter`** (sets it to `none` when blur is 0). Set any custom filter
  (brightness(0), invert, drop-shadow…) **after** calling `fx()`.
- The `.person` div paints the cut-out as a background image. Don't reset `style.background` on it.
- A later sibling covers an earlier one: order your DOM deliberately (e.g. an ink copy must be the last `.person` in `L.IF`).
- Clip-paths and filters you set on an element stay until you change them: reset them in every frame branch.

## Commands (run from `effects-pack/red/`)
```bash
python3 engine/build.py rd_r03 --timeline
python3 engine/build.py rd_r03 --fx rd_<id> --step 2 --workers 1    # -> build/rd_r03/fx_rd_<id>.jpg ; frames in build/rd_r03/fxframes/
python3 engine/build.py rd_r03 --stills 4.1,4.6 --workers 1         # single frames -> build/rd_r03/stills/
python3 engine/build.py rd_r03 --workers 1                          # full reel (12.4 s effects + 2.6 s end card = 15 s) -> out/reels/rd_r03.mp4
```
Reference effect for this pack: `effects/rd_silhouette.js`.
