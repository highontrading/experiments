# Brief: one SOUND FX grain reel

You are building ONE premium 45 s, 9:16, 60 fps showcase reel for **SOUND FX**, a pack of 283 sound effects for video
editors (12 packs) sold by the design studio ideabro. It will run as a Meta ad and on the brand's Instagram pages, so
it must look expensive: editorial, calm, grainy, ASMR-smooth, every placement exact. Ten reels are being made in
parallel; yours must be unique in concept, layout and visuals (do not copy the scenes of reels 01/02 - learn from
them).

## Where things are (repo `/home/user/experiments/sound-fx-bundle/reel-grain/`)
- `core.js`: the engine. READ IT FULLY. Helpers you get as globals: `g` (2D ctx), `W H CX CY`, `SERIF SANS WHITE`,
  `clamp lerp sine eOut eIn eIO back hash rng`, `text(s,x,y,size,{font,weight,italic,align,alpha,blur,glow,color,spacing,shadow})`,
  `width()`, `reveal(words,x,y,size,t0,t,opts)` (words blur in one by one), `glass(x,y,w,h,r,{a,tint,fill})` (frosted
  panel), `line ring dot star4 wave`, `E(key)` (event: `start hit len secs onsets label pack_title`), `U(key,t)` = t - hit,
  `steps(key,t)` = onsets passed, `level(t)` (live SFX loudness 0..1), `endCard(t, {bloom,stats,cta,follow})`.
  The engine draws the background, the "by ideabro" mark, "SOUND FX" top right, the glass now-playing chip that names
  each sound, film grain, vignette and the final fade. Do NOT edit core.js, render.js, kit2.py, make.sh, stage.html or
  other reels' folders. Put any helper you need inside your own `scenes.js`.
- Examples: `01-pro-motion/` and `02-cosmic-ui/` (`timeline.py` + `scenes.js`). Read both.
- `../reel-kit/kit.py`: `build()` turns EVENTS into `build/timeline.json`. EVENTS rows are
  `(time, sound_id, gain_dB, key, anchor[, {opts}])`. anchor `"start"` = the sound starts at `time` (and `E(k).hit`
  is its first transient); `None` = the sound's loudest moment lands on `time` (use for whooshes into a cut).
  opts: `{"hide_label": True}` hides it from the now-playing chip, `{"max_len": s}` trims it. Keys must be unique.
- Sound ids: `python3 -c "import json;[print(s['id'],s['seconds'],s['desc'][:60]) for s in json.load(open('../dist/SOUND FX/sounds.json'))['sounds']]"`
  Only use ids that exist. Listen-by-name is all you have, so pick sounds whose names fit the visual exactly.

## Layout rules (1080x1920)
- Brand mark at y 262 (left), "SOUND FX" at y 262 (right). A chapter label like `01 — Name` at x 90, y 372 (see the
  examples' `chapter()`). Main content between y 430 and y 1410. The now-playing chip sits at y 1446-1530: nothing
  important below y 1420. Keep content inside x 80..1000. Instagram's UI covers the bottom ~360 px and right edge.
- Type: Instrument Serif (SERIF) for headlines (100-130 px, one italic accent word), Inter (SANS) 24-40 px for UI.
  White only, with alpha for hierarchy. Frosted `glass()` panels for UI. No clutter, generous spacing, nothing
  overlapping, no text clipped by a panel edge, no text sitting on a too-bright patch of background.
- Every sound must have a visible cause on screen at its hit (a press, pop, snap, glide, flash...). Motion is smooth
  and eased; elements enter and leave gracefully (no hard pops unless the sound is a pop). Something new every
  ~0.7-1.6 s, so the 45 s never drags, but it stays calm and ASMR.

## Structure
- SCENES: `hook` (0 to ~4.4 s: a two- or three-line serif hook that stops the scroll), 4 chapters of ~7-8 s, then
  `end` from ~36.4 s to 45.0. 32-42 events in total.
- End card: `SC.end = (t) => endCard(t, {bloom:"bloom", stats:"stats", cta:"cta", follow:"follow"})` with events
  `(36.9, "pro-end-card-bloom", -3, "bloom", "start")`, `(39.3, "saas-haptic-tick-01", -8, "stats", "start", {"hide_label": True})`,
  `(41.3, "pro-shape-pop-03", -5, "cta", "start", {"hide_label": True})`, `(42.7, "pro-follow-tag", -3, "follow", "start")`,
  plus a whoosh with anchor None at the end scene's t0. Do not draw your own chapter label in the end scene.
- ONE background image for the whole reel (yours is given below). Make it feel alive with the camera: each `BGS`
  entry is `{"t0", "id", "dim", "cam": {"s", "x", "y", "r"}, "tr", "dur"}`; the first has no tr. Use the same id in
  every entry and change `cam` per chapter (zoom 1.1-2.2, pan x within ±200, y within ±350, tilt r within ±0.07);
  transitions between chapters: mostly `"glide"` (a slow camera move with a breath of focus, dur 1.2-1.6), plus one or
  two of `"iris"`, `"leak"` or `"blur"`. Put the chapter change on a whoosh (anchor None). `dim` 0.2-0.55: enough to keep
  white text readable on your image (bright images need more).
- `build(HERE, SCENES, EVENTS, 45.0, "<SHORT LINE>", extra={"bgs": BGS, "music": <glob of your music file>,
  "music_lufs": -22, "duck_db": 6, "sfx_lufs": -16, "grain": 0.34})`. Music files are in
  `/tmp/claude-0/s/571555436849/scratchpad/music/` (use `glob.glob(".../ES_<Name>*.wav")`).

## Process
1. `cd` into your folder; write `timeline.py` and `scenes.js`.
2. Build and look: `python3 timeline.py | tail -1 && python3 ../kit2.py mix . && rm -rf build/stills && node ../render.js . --workers 2 --times <comma list>`
   then tile them: `ffmpeg -loglevel error -y -pattern_type glob -i 'build/stills/t_*.png' -vf "scale=270:-1,tile=10x1:padding=4" -frames:v 1 build/sheet.png`
   and view `build/sheet.png` with the Read tool. Also Read a few single full-size stills (`build/stills/t_XXXX.XX.png`)
   to check fine detail. Check at least 45 moments across the reel, including mid-transition frames and every hit.
3. Fix every overlap, clipping, misalignment, bland or empty moment, and unreadable text. Iterate until each frame
   would pass a senior motion designer's review. Then stop.
4. Do NOT render the full video, commit, or push. Write `out/caption.txt`: an Instagram/Meta caption (hook line,
   2 short lines on what you hear, "SOUND FX: 283 sounds in 12 packs. WAV + MP3, royalty-free. Link in bio.",
   6-8 hashtags; no @handles).
5. Report back in under 200 words: concept, chapters, packs/sounds featured, the best cover time (a frame that reads
   well as a thumbnail), anything you could not make work.
