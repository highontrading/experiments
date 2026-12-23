# Motion FX: Vol.01

A bundle of premium motion-graphics effects for creator reels, each paired with designed motion sound
effects. This is the sibling of VIBE FX, TYPO FX and EFFECTS FX. Where VIBE FX is editorial and
film-luxury (serifs, ivory, ember, paper), Motion FX is **product-grade motion design**: glass UI, neon
bloom, odometers, wires and auras, heavy grotesk with one script accent.

It is built from a frame-by-frame study of eight reference reels at 30 fps (see [`REFERENCES.md`](REFERENCES.md)).
Nothing from those reels is reused: every effect, font choice and sound here is new.

| Output | What it is |
| --- | --- |
| `out/clips/<effect>.mp4` | Each motion graphic as its own finished piece: 1080×1920, 30 fps, on a solid background, with its sound designed in (−14 LUFS) |
| `out/clips/_all.mp4` | All 18 pieces back to back (no titles, no numbering), 78 s |
| `out/overview.jpg` | One frame of every piece in its finished state |
| `web/effects/*.js` | The 18 effects |
| `web/assets/sfx/*.wav` | 37 original motion sounds (48 kHz stereo, peak −1 dBFS) + `sfx.json` |
| `web/catalog.json`, `web/packs.json` | The effect catalog and pack definition, in the VIBE FX format |

## The effects

| # | Effect | Kind | Use it for | Params | Design length | From |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | **Stretch Drop** `stretch-drop` | text | Punchy two-word titles and hooks ('HIT RECORD', 'GO LIVE', 'NEW DROP'): a heavy headline that lands on the beat. | `word`, `caption`, `accent` | 3.4 s | DdGzv |
| 02 | **Scramble Decode** `scramble-decode` | text | Reveals and payoffs ('You built a... product'), tech / AI topics, anything that should feel computed or unlocked. | `word`, `lead`, `sticker`, `accent`, `theme` | 3.5 s | Dfjp |
| 03 | **Burst Counter** `burst-counter` | data | Sign-ups, sales, views, people registered: a big growing number with energy ('408 registered'). | `label`, `to`, `accent` | 3.6 s | Dgsi |
| 04 | **Swatch Orbit** `swatch-orbit` | ui | Colour talk, grading, brand palettes, 'the three colours I always use': any list of three that should feel designed. | `colors`, `accent` | 3.4 s | Dcf4I |
| 05 | **Cursor Scroll** `cursor-scroll` | text | A one-sentence thesis or hook said slowly ('Creativity isn't about adding more.'): minimal, typographic, very clean. | `text`, `accent`, `theme` | 4.2 s | DblIne |
| 06 | **Odometer Capsule** `odometer-capsule` | data | Small counts with weight ('3 times a year', 'step 2 of 5', 'day 4'): a number the viewer should feel tick over. | `from`, `to`, `caption`, `accent` | 3.6 s | Dgsi |
| 07 | **Pixel Bloom** `pixel-bloom` | text | Naming a look, a vibe, a product or a feeling ('Golden Hour', 'Fresh Green'): a title that should glow like a sign. | `script`, `word`, `accent`, `accent2` | 3.4 s | Dcf4I |
| 08 | **Pixel Count** `pixel-count` | data | Money, revenue, follower or price claims ('$1,000,000 business'): a playful, modern way to land a big figure. | `value`, `label`, `accent`, `theme` | 3.6 s | Dgubk |
| 09 | **Wire Flow** `wire-flow` | ui | Systems and workflows: 'one video turns into a landing page, an email sequence and some automation'. Any one-to-many idea. | `labels`, `accent` | 3.8 s | Dgsi |
| 10 | **Trend Arrow** `trend-arrow` | data | Going up or going down: profits, reach, prices, motivation ('Your profits aren't growing'). Set dir to 'up' for the win. | `dir`, `caption`, `word`, `accent` | 3.6 s | Dfjp |
| 11 | **Ink Pop** `ink-pop` | decor | Introducing a character, a team, a 'who' ('employees', 'clients', 'my agents'): a friendly, hand-made accent for clean footage. | `label`, `punct`, `accent`, `eyes`, `theme` | 3.4 s | Dgubk |
| 12 | **Aura Tile** `aura-tile` | ui | Feature or product benefits in sequence ('advantage, faster, unstoppable'), app or gear reviews, tier upgrades. | `states` | 3.8 s | DdGzv |
| 13 | **Invoice Rise** `invoice-rise` | ui | Money in: invoices, payouts, revenue, a client paying ('Developer invoice $6,959'). Also works for any big number arriving on a phone. | `title`, `from`, `to`, `prefix`, `caption`, `word`, `accent` | 3.8 s | Dgrt8 |
| 14 | **Beam Lock** `beam-lock` | decor | The answer or the reveal ('just AI agents', 'the secret is...'): pointing at one word with energy. | `small`, `word`, `accent`, `theme` | 3.4 s | Dgubk |
| 15 | **Wave Stat** `wave-stat` | data | One hero stat with a claim ('48 performance', '92% retention'): premium dashboard energy on top of any shot. | `label`, `value`, `unit`, `caption`, `hi`, `accent` | 3.8 s | DdGzv |
| 16 | **Card Dive** `card-dive` | transition | A chapter break or a 'here is the idea' moment: frames the shot as a product card, then throws the viewer back in. | `title`, `sub`, `accent`, `theme` | 4 s | DblIne |
| 17 | **Orbit Arcs** `orbit-arcs` | decor | One word that is the plan or the point ('Next', 'Now', 'Focus'): adds momentum and depth around a single word. | `lead`, `word`, `accent`, `theme` | 3.4 s | Dgrt8 |
| 18 | **Lighthouse** `lighthouse` | decor | Hidden truths and reveals ('Every day your business remains invisible'), spotlighting one idea on a dark set. | `small`, `big`, `accent` | 3.8 s | DdGzv |

Every effect takes `accent` (hex, no `#`). The light-footage ones also take `theme: "light" | "dark"`.
All of them work on any footage (`needs: []`), anchored to the head track when there is one.

## In-scene edits (the reference reel's look)

The pieces above are designs on solid colour. The reference reels get their premium feel from **real footage**:
a creator in a graded seamless studio, with the motion design built *into* the shot (type and UI behind the
person, highlighters and brackets around them, cuts on the beat). `edits/` builds exactly that.

| Output | What it is |
| --- | --- |
| `out/edits/white.mp4` | White cyclorama, floor-sit: "You built a **product**" decoding behind the head, "But / Competitor's vs Yours", word roller, "why it **matters**." |
| `out/edits/navy.mp4` | Navy studio, stool: a giant glowing phone behind him ("You are **Growing**"), "more operational **costs**", "you're **scaling**" |
| `out/edits/crimson.mp4` | Crimson set, white cube: black panel behind him with pixel words on the beat, "let AI **handle**" |
| `out/edits/grey.mp4` | Light-grey studio, armchair: "$1,000,000 business", ink blob "employees,", beam onto "just AI agents." |
| `out/edits/montage_2x2.mp4` | All four at once in a 2x2 grid, like the reference |


### Set B: classy edits (same four clips)

Restraint over effects: editorial serif italic + grotesk + mono micro-labels, hairlines, precise mask and blur
reveals, iOS-grade glass UI. Scored only with the premium UI kit below and a calm piano/pad bed
(`footage/music/bed_classy.mp3`, ElevenLabs, 100 BPM).

| Output | Beats |
| --- | --- |
| `out/edits/white_b.mp4` | editorial callouts ("Founder, 24 / Day 214 / Zero employees") → "*Consistency.*" behind the head → payment notifications stacking |
| `out/edits/navy_b.mp4` | glass search field typing "how to scale without hiring" with results → fine-line revenue chart behind him (+212%) → 92% retention ring |
| `out/edits/crimson_b.mp4` | "*Effortless.*" → compact week planner (12h saved) → assistant / calendar / payment notifications |
| `out/edits/grey_b.mp4` | chat thread ("Can it run my inbox?" / "Already did.") → 4.2h ring → callouts |
| `out/edits/montage_2x2_b.mp4` | all four at once |

New in-scene effects: `serif-statement`, `callouts`, `notify-stack`, `search-bar`, `line-chart-behind`,
`ring-metric`, `chat-thread`, `schedule-card`.

**Premium UI sound kit (`mfxu-*`).** Tonal bodies and micro-transients only, no noise sweeps: no whooshes,
swishes, risers or booms. `mfxu-tap`, `-click`, `-toggle`, `-key`/`-key-2`, `-tick`, `-chime-1…5` (warm FM bells on
a Cmaj9 set, so any sequence is musical), `-confirm`, `-notify`, `-haptic`, `-settle`, `-pop`, `-select` (plucked),
`-count`, `-glow` (a soft chord bloom), `-glass`. Set B uses nothing else.


### 25 s montages (C and D)

Two 25-second 2x2 videos, eight beats per tile, on the same four clips (extended with `tools/extend.py`: frames
play forward, back and forward again, so no new generation was needed), with full-tile graphic interludes and
beat-synced camera punch-ins. Premium UI sounds only, over a 30 s Rhodes bed (`footage/music/bed_30.mp3`).

| Output | What it is |
| --- | --- |
| `out/montage_25s_C.mp4` | The energetic line: decoding pixel type, the phone behind him, word panels, kinetic stacks, bento dashboard and orb-burst interludes, card orbit |
| `out/montage_25s_D.mp4` | The classy line: serif statements, callouts, search, fine-line charts, rings, chat, planner, card orbit, orb and bento interludes |

New advanced effects: `orb-burst` (3D particle sphere, shockwave, colour flood, iris), `bento-dashboard` (six live
widgets, iris), `card-orbit` (cards orbiting through real depth, behind and in front of the person),
`kinetic-stack` (multi-line masked typography in four faces), `cam-punch` (beat-synced punch-ins).

```bash
python3 tools/extend.py footage/white 25.5                       # also navy, crimson, grey
node tools/render.js edits/c_white.json out/tiles/c_white.mp4    # each of the eight tiles
python3 tools/montage.py out/montage_25s_C.mp4 footage/music/bed_30.mp3 out/tiles/c_{white,navy,crimson,grey}.mp4
```

Pipeline:

```bash
python3 tools/gen_clips.py                  # raw 10 s 9:16 studio clips with omni-1.2-flash (AIVideoz API) -> footage/<look>.mp4
python3 tools/matte.py footage/white.mp4    # person cut-out + head track -> footage/white/{src,mask,cut,track.json}
node tools/render.js edits/white.json out/edits/white.mp4      # the edit (beats placed on the clip's own timeline)
python3 tools/score.py footage/music/bed.mp3 white navy crimson grey   # music bed under the SFX + the 2x2 montage
python3 tools/score.py footage/music/bed_classy.mp3 white_b navy_b crimson_b grey_b --montage montage_2x2_b.mp4 --bed-db -11
```

- The clips are AI-generated people, not real persons (`tools/gen_clips.py` has the prompts). Never name camera
  gear in a prompt: the model puts a literal camera and tripod in the shot.
- The AIVideoz key is not stored in the repo. In this cloud environment the network proxy adds it to requests to
  aivideoz.tech; elsewhere set `AIVIDEOZ_API_KEY`.
- `footage/music/bed.mp3` is a 20 s, 120 BPM instrumental generated with ElevenLabs music for this bundle.
- Effects take `behind: true` to sit under the person cut-out; the in-scene effects are `title-behind`
  (with `decode`, `sticker`, `brackets`, `hi`), `phone-behind`, `panel-captions`, `versus-bars` and `word-roller`.

## The sound library

| Group | Sounds |
| --- | --- |
| **Pitched UI** | `mfx-ping-1` · `mfx-ping-2` · `mfx-ping-3` · `mfx-ping-4` · `mfx-ping-5` · `mfx-ping-6` · `mfx-glass` · `mfx-dot` · `mfx-pop` |
| **Air and motion** | `mfx-swish` · `mfx-whoosh` · `mfx-whip` · `mfx-swipe` · `mfx-scatter` · `mfx-riser` · `mfx-sine-rise` |
| **Weight** | `mfx-impact` · `mfx-sub-drop` · `mfx-sub-kick` · `mfx-thock` · `mfx-tape-stop` · `mfx-blob` · `mfx-ring` · `mfx-burst` |
| **Data and digital** | `mfx-key` · `mfx-key-2` · `mfx-tick` · `mfx-roll` · `mfx-lock` · `mfx-blip` · `mfx-blip-hi` · `mfx-pixel` |
| **Light and energy** | `mfx-bloom` · `mfx-shimmer` · `mfx-zap` · `mfx-crackle` · `mfx-beam` |

The pings climb a pentatonic scale (C6 E6 G6 A6 C7 E7), so elements landing in sequence play an
ascending phrase. The sounds are synthesised from scratch (`tools/sfx.py`, seeded, so a rebuild gives
identical files). Each effect places its own cues as `[sound, seconds after start, dB, pan]`, the same
format VIBE FX uses.

## How it plugs into the VIBE FX engine

Motion FX effects are `FX.def(...)` modules written to the shared VIBE FX runtime contract: a pure
function of time, no state between frames, layers `BG / IB / IF / OV / TOP`, the same sound cue format.
`web/engine/runtime.js` is the VIBE FX runtime with two additions:

- the HUD brand is read from `CFG.brand`, and `FX_META` also reports each effect's design `dur`
- a **motion kit** is appended: directional motion blur (`mblur`), colour helpers (`rgba`, `mixHex`,
  `lighten`, `darken`), `glow()` for neon bloom, `seg` and `bell` timing helpers, `MK.svg`, and `MK.light()`
  for a dark HUD on bright footage. The Motion FX fonts also load before the first frame.

`web/themes/motion.css` is the design system: tokens, glass surfaces and the HUD. The fonts in
`web/assets/fonts` are all SIL OFL: Inter / Inter Display, Kaushan Script, Antonio, Big Shoulders
Display, Space Grotesk and JetBrains Mono.

To ship it as a plugin the way VIBE FX ships, the editor needs to load `motion.css` and this runtime
for Motion FX effects (VIBE FX's page template hard-codes its own theme per pack), and the effects need
a pass on real creator footage. That has not been done yet; see "Status" below.

## Build and preview

```bash
cd motion-fx
python3 tools/sfx.py                                   # regenerate the sound library (needs numpy + scipy)
node tools/catalog.js                                  # rebuild web/catalog.json + web/packs.json
node tools/render.js bundle.json out/clips --each                   # every piece as its own MP4 + _all.mp4 (~12 min on 4 cores)
python3 tools/finish.py bundle.json out/clips                       # master: each clip to -14 LUFS, rebuild _all.mp4 + out/overview.jpg
node tools/render.js bundle.json out/check.jpg --only ink-pop --sheet 12   # contact sheet of one piece
```

`render.js` needs Node with Playwright (Chromium), ffmpeg and Python 3 with numpy and Pillow.
`bundle.json` defines the pieces: each has a solid background colour (`bg`) and can override params.
It renders clean (`"hud": false`: no titles, no numbering), with a fine film grain (`grain`), a slow
ease-in-out push across each piece (`push`), and 0.35 s of clean background before and after every
piece (`lead` / `tail`). A fixed head position stands in for the head track, so every composition sits
on the frame's optical centre. `tools/backdrop.py` also has three procedural studio backdrops
(`night`, `day`, `deep`) for previewing over something that looks like footage.

## Status

- Every piece is a complete composition on its own: a full build-in, a held finished state with a slow
  push, and a designed build-out. Each was checked frame by frame on contact sheets.
- The sound library was checked by spectrogram and level only. **Nobody has listened to it yet.**
  Pitch, balance and taste need an ear before release.
- **Not yet tested on real creator footage or inside the editor.** Placement follows the head track;
  expect to tune positions and sizes on real talking-head shots.
- Vol.2 candidates (person cut-out effects, word roller, highlighter sweep and more) are listed at the end
  of `REFERENCES.md`.

## Ten 2x2 grid videos

`out/grids/final/01.mp4` ... `10.mp4`: 25 s each, 1080x1920, 30 fps. Four people per video, six designed beats per person
(five inside the shot, one full-frame), 51 new pieces, twelve studio clips. Every video has its own cast, wall colours,
palette, copy, frame and arrival.

| # | Theme | Palette |
| --- | --- | --- |
| 01 | Focus | charcoal, cream, burnt orange |
| 02 | Launch day | electric blue, lime, white |
| 03 | Creator studio | violet, rose, ink |
| 04 | Money | forest, mint, gold |
| 05 | AI agents | ice, navy, signal violet |
| 06 | Brand and design | butter, sage, red, pine |
| 07 | Community | coral, navy, sunset |
| 08 | Habits | olive, clay, cream |
| 09 | Learning | sunflower, indigo, teal |
| 10 | Night | wine, black, ember |

```bash
tools/smooth.sh amber                                   # raw 24 fps clip -> true 30 fps, 3/4 speed
python3 tools/matte30.py modnet.onnx amber              # person cut-out + steady head track
python3 grids/build.py                                  # grids/sheets.py (the cue sheets) -> grids/01.json ... 10.json
node tools/grid.js grids/01.json out/grids/01.mp4       # builds the looks (tools/variant.py), renders four tiles, composes the frame
python3 tools/score_grid.py grids/01.json out/grids/01.mp4 out/grids/final/01.mp4
python3 tools/check_grid.py out/grids/final/01.mp4      # one-frame flashes, frozen frames, length, loudness
```

- `tools/variant.py` makes a look of a clip: crop, mirror, and a repainted studio wall that keeps the wall's own light. The person is left as shot.
- The footage restarts once per tile, always underneath the full-frame beat.
- `web/engine/kit.js` holds the shared helpers (type, glass, icons, full-frame covers) that the newer effects use.

## Library page

Every effect as its own clip plus every finished video, published as a private claude.ai artifact.

```bash
python3 tools/library.py         # one 720x1280 clip + poster per effect -> out/library/ (about 20 min; skips what exists)
python3 tools/library_page.py    # page, catalog, clips and videos -> out/library/site/
```

## Showcase reels (Instagram)

`out/promo/vibefx-reel-1.mp4` ... `3.mp4`: 1080x1920, 30 fps, about 40 s each, voiced, sold as **VIBE FX**.

| Reel | Idea |
| --- | --- |
| 1 | What's inside: the folder opens, every kind of effect rides past in a 3D card flow |
| 2 | Same clip, before and after: a slider on identical frames, then the shot pulled apart into its layers |
| 3 | One sentence: a typed request, and the effect appears on the footage |

```bash
python3 promo/vo.py 1 2 3        # voiceovers with word timings (ElevenLabs; about half a credit per character) -> promo/vo/
python3 promo/tiles.py           # effect passes timed to the words
python3 promo/bg.py              # halftone star background (reel 2)
python3 promo/bg2.py sky; python3 promo/bg2.py pool      # promo/bg/sky.jpg and pool.webp, moving (reels 1 and 3)
python3 promo/clips.py           # card frames from out/library
python3 promo/wall.py            # the empty studio for the layer shot
node promo/render.js 1 promo/build/r1.mp4 && python3 promo/mix.py 1 promo/build/r1.mp4 out/promo/vibefx-reel-1.mp4
node promo/render.js 1 sheet.jpg --at 0.5,3,12        # stills
```

The reels say **750+ effects** (722 in the VIBE FX plugin + the 87 motion effects). `promo/patch_vo.py` re-records single sentences.
Pictures follow the voice: `promo/reels.json` spreads the sentences, `W("word")` in `promo/reel.js` returns when a word is spoken.
