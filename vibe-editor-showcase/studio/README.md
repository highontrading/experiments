# studio: one engine, many editing styles

Each style is a folder `studio/styles/<id>/` with three files. The engine does the footage, timing, cut-outs,
sound mixing, mastering and encoding; a style only describes the look and the sound design.

```
style.json   config: which clip, camera (zooms), cuts, music prompt, sound effects, comparison template + texts
style.html   the look: captions, titles, motion graphics, overlays, end card (HTML/CSS/JS, rendered per frame)
sound.py     def cues(mx, S, kit, syn): where each sound effect lands
```

Reference implementation: `studio/styles/m01-authority/` (read all three files first).
Comparison template reference: `studio/compare/c01.html` + `c01.py`.

## Commands

```bash
python3 studio/build.py <id> --stills 0.3,2.9,6.2,9.9,13.5,16.2,19.2,22.2,25.0   # PNG stills + contact sheet (5 s)
python3 studio/build.py <id>                       # full edit   -> output/styles/<id>.mp4   (~2 min)
python3 studio/build.py <id> --skip-render         # redo sound + encode only
python3 studio/build.py <id> --compare --stills 1,5,12,20,27   # comparison stills -> build/<id>/cmp_sheet.jpg
python3 studio/build.py <id> --compare             # comparison  -> output/styles/<id>-comparison.mp4
```
Look at `studio/build/<id>/sheet.jpg` (Read tool shows images) after every change. Stills are PNG files
`build/<id>/stills/NNNNN.png` (frame = t*30+1) if you need to see one at full size.
Renders use `--workers 4` by default; other agents render at the same time on 4 CPUs, so use `--workers 2`.

## The clips (both 1080x1920, 30 fps, already cut and cleaned)

**man** (Dubai Marina walk, white linen shirt, D = 25.25 s), hard cut times 8.13, 12.91, 18.21:
```
Okay 0.26 so 0.92 I'm just walking 1.82 around 2.10 Dubai 2.50 Marina 2.76, shooting 3.84 this on my phone 4.96.
No 5.90 editor 6.46, no 7.26 timeline 7.38. I'm going to give 9.21 this raw 9.65 clip 10.33 to Claude 10.85 and just
tell 11.73 it what I want 12.29. Cuts 13.25, captions 13.99, zooms 14.61, music 15.19, color 15.89 grade, all 16.65 of
it, just by chatting 17.59. It's called 18.67 Vibe Editor 18.85. It's a plugin 20.23 for Claude 20.81. So 21.73 this is
the raw 22.45 version 22.69. Watch 23.11 what it turns into 24.35 (ends 24.6).
```
Moments (`M.X` in the page, `S["M"]["X"]` in sound.py): OKAY WALK DUBAI MARINA SHOOT PHONE NOED EDITOR NOTL TIMELINE
GIVE RAW CLIP CLAUDE TELL WANT CUTS CAPS ZOOMS MUSIC COLOR ALL CHAT CALLED VE PLUGIN CL2 SO RAWW VERSION WATCH TURNS
LAST (end of last word), D, T.

**woman** (evening walk in her housing society, D = 25.22 s), cut times 13.76, 18.64:
```
Hi 0.26, so 1.24 this is my evening 1.86 walk 2.16 around 2.46 my society 2.90, and I'm filming 3.94 it on my phone 4.68,
totally 5.42 raw 5.96, no 6.56 edits 6.68, and I'm about 8.78 to hand 9.42 it to Claude 9.88 and just describe 11.76
the edit 12.74 I want 13.12. Captions 14.12, B-rolls 14.84, zooms 15.48, music 16.08, color 16.76, I just type 17.84
it 18.12. It's called 19.18 Vibe Editor 19.38, a plugin 20.64 for Claude 21.16. This 22.34 is the before 22.62,
stick 23.58 around 23.80 for the after 24.40 (ends 24.7).
```
Moments: HI EVENING WALK SOCIETY FILMING PHONE TOTALLY RAW NOEDITS HAND CLAUDE DESCRIBE EDIT WANT CAPS BROLL ZOOMS
MUSIC COLOR TYPE CALLED VE PLUGIN CL2 BEFORE STICK AFTER LAST, D, T.

The person's head: `HEAD = [centreX, headTop, halfWidth, chinY]` in frame pixels for the current frame (camera
included). At zoom 1.0 the head is about x 330-750, y 590-920. Keep text off the face; the lower third (y 1150-1450)
and the top (y 150-520) are the free areas. Instagram covers the bottom ~300 px and the right ~130 px with its UI:
keep important things inside x 60-950, y 120-1600.

## style.json

```json
{
  "name": "Bold Authority", "job": "man",
  "cuts": "hard",                  // "soft" = smooth defocus blend over the 3 joins, "hard" = straight jump cuts
  "tail": 2.0,                     // seconds after the last word (end card), total T = D + tail
  "focus": [540, 800],             // the point zooms centre on
  "camera": [[0, 1.06], ["NOED-0.03", 1.12], ["NOED", 1.30]],   // zoom keys: time or moment(+/-s) or "w33"
                                   // smooth between keys; two keys 0.03 s apart = instant punch-in
  "beats": ["NOED", "VE"],         // big moments (comparison templates use them)
  "music": {"prompt": "Instrumental ..., no vocals", "db": -21, "duck": 0.5},     // ElevenLabs music, 40 s, cached
  "sfx": {"hit": {"prompt": "single deep cinematic bass impact ...", "dur": 1.2, "influence": 0.7}},  // ElevenLabs SFX, cached
  "room": 0.5, "wet": 0.08,        // reverb on the effects
  "compare": {"template": "c01", "I": 2.2, "O": 2.8, "texts": {...}, "palette": {...}, "opts": {...}}
}
```
Music: describe genre, instruments, tempo, mood, "no vocals", "starts immediately". It is generated once per
style (`studio/cache/music/<id>.mp3`); delete the file to regenerate. Sound effects likewise in
`studio/cache/sfx/<id>/`. `kit("pv-pop")` etc. use the house kit in `sounds/` (pv-chime click glass glow pad pop pop2
pop3 reverse riser send shimmer swipe thump tick tick2 typing whip whoosh) with no generation.
ElevenLabs is called by the engine (header `xi-api-key: dummy`; a proxy adds the real key). If you see 429, the
engine retries; keep total generations modest (one music + 5-9 effects per style).

## style.html

Copy the skeleton from m01 (head, the `#frame` markup, `../../lib/base.js`, then your script). Everything is a
pure function of time: `UPD.push((t, f) => {...})` runs every frame; frames render in parallel and out of order,
so never keep state between frames (no `+=` on globals, no random() without `rng(seed)`).
Runtime API (see `studio/lib/base.js` header): `S M W D T HEAD F`, layers `IB IF TOP BG` (DOM), `cb cf` (canvas
behind / in front of the person), `CUT` cut-out; hooks `STYLE.fonts needCut cutFx videoFx sceneFx`; helpers
`clamp prog lerp spring fx vis $ $id rng chunks wordAt` and easings `oCubic oQuint oExpo oBack ioCubic ioQuint ...`.
- Text behind the person: put it in `IB` (or draw on `cb`) and return true from `STYLE.needCut(t)` for that time.
  It must stay readable: place it ABOVE the head (y < headTop) or beside it, never where the body covers it.
- Fonts: `studio/lib/fonts.css` (family = file stem, e.g. "Anton-Regular", "Montserrat-Black", "Caveat-600",
  "InstrumentSerif-Italic", "Fraunces" italic 300-500, "AbrilFatface-Regular", "PressStart2P-Regular",
  "IBMPlexMono-Bold", "PermanentMarker-Regular", "Bangers-Regular" ... see the file). System: "Inter" (all weights),
  "Inter Display", "JetBrains Mono". List the ones you use in `STYLE.fonts`.
- `#scene` is not sized (zero height, default transform-origin): with `sceneFx` scale/clip, compute the transform
  for origin = element centre-top, or clip with a negative inset (see w10-notion). Kept as-is: styles are tuned to it.
- Look: footage grade via `STYLE.videoFx` must stay subtle and natural (no heavy colour filters, no glitch).

## sound.py

```python
def cues(mx, S, kit, syn):
    M = S["M"]
    mx.add(kit("hit"), M["NOED"] - 0.02, -8)          # sound, reel time, dB, pan (-1..1)
    mx.add(kit("pop", rate=1.2), M["RAW"], -16, -0.2)  # rate = pitch/speed; rev=True; hp/lp filters; maxlen
    mx.add(syn.mallet(syn.note(74)), t, -18)           # synth: mallet felt thock crystal key click switch shutter
                                                       # bubble servo(d) glide(f0,f1,d) harmonica(freqs,d); note(midi)
```
The engine adds the voice, ducks effects 25% and music under speech, adds room reverb and masters to -14 LUFS.
A sound on every visual entrance; avoid stacking many whooshes; keep levels between -8 (big hits) and -24 (ticks).

## Comparison templates (`studio/compare/cNN.html` + `cNN.py`)

The page gets `window.CFG` (see `studio/lib/st_compare.py` header): T, I (intro s), O (outro s), D (edit length),
M, words, beats, texts, palette, opts, and frame folders. Include `../lib/fonts.css` and `../lib/cmp.js`, set
`window.FONTS`, define `window.renderAt = async (t) => {...; await setVideo(img, "raw"|"ed", reelT(t)) }`.
The edit plays in full from t = I to I + D (reel time r = t - I), with its own audio and music; the intro hooks,
the outro is the CTA. CTA must say "Vibe Editor" and "a plugin for Claude". `cNN.py` adds intro/outro sounds
with `mx.add_abs(sound, absolute_time, db, pan)`.

## Disk

Each build leaves `build/<id>/frames` (~250 MB) and `cmpframes`. After both videos of a style are final, delete
`studio/build/<id>/frames`, `cmp`, `cmpframes` (the mp4s are in `output/styles/`).
