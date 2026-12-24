# SOUND FX

A premium sound-effects bundle for video creators: **283 sounds in 12 packs**, every one designed and rendered from
code (numpy + scipy DSP: no samples, no recordings, no AI-generated audio), so the seller owns all of it outright.
It ships two ways:

1. **Download pack** (`dist/SOUND-FX-v1.2.0.zip`, about 130 MB): WAV 48 kHz/24-bit + MP3 320k in pack folders,
   `Sound Library.html` (offline player), `Sound List.csv`, `README.txt` (how to import in Premiere, Final Cut,
   DaVinci, CapCut) and `LICENSE.txt` (royalty-free, no resale, no Content ID).
2. **Claude plugin** (`dist/sound-fx-plugin-v1.2.0.zip`, about 17 MB), in the style of VIBE FX: `/sound-fx:add` reads a
   video's cuts and pauses, plans sounds from the user's words or a style (clean, punchy, playful, cinematic),
   previews, and mixes them in at -14 LUFS without re-encoding the picture. Also `/sound-fx:browse` and
   `/sound-fx:doctor`.

| pack | sounds | highlights |
| --- | ---: | --- |
| 01 Whooshes & Transitions | 21 | air, swish, doppler fly-by, swipe L/R, spin, zoom in/out, sub whoosh, whoosh-hit |
| 02 Impacts & Hits | 22 | cinematic boom, punch, sub drop, metal hit, trailer braam, slam, text slam, 808 hit |
| 03 Risers & Builds | 20 | noise/synth risers, Shepard "endless" riser, reverse cymbal, tape stop/start, suction |
| 04 Glitch & Digital | 21 | glitch bursts, data stutter, bitcrush, static, scan, hologram on/off, power up/down |
| 05 UI & Interface | 21 | clicks, taps, toggles, pops, notifications, sent/received, success, error, unlock |
| 06 Typing & Text | 22 | mechanical/laptop typing, typewriter line + bell + return, text blips, word thumps |
| 07 Money & Rewards | 20 | coins, coin shower, cash register, level up, achievement, jackpot, payment received |
| 08 Magic & Shimmer | 20 | sparkles, fairy dust, magic reveal, chimes, wand, angel swell, teleport, bell tree |
| 09 Meme & Reaction | 20 | boing, slide whistle, record scratch, sad trombone, crickets, buzzer, rimshot, ta-da |
| 10 Foley & Ambience | 25 | shutter, flash, page flip, footsteps, knock, applause + 9 seamless loops (rain, fire, ocean…) |
| 11 SaaS & UI Motion | 38 | premium product-edit sounds in C major pentatonic: glass taps, haptics, trackpad click, toggles, picker, slider, modals, morph, marimba notifications, loading shimmer, logo bloom |
| 12 Pro Motion & Brand Tags | 33 | After Effects / Premiere-grade layered whooshes, glides, morphs, snap zoom, HUD scan + lock-on, data cascade, rewind, focus pull + 7 sonic-logo tags and an end-card bloom |

## Why no ElevenLabs sounds in the pack

The ElevenCreative Terms (Exhibit 4, Sound Effects, s.2, as of Dec 2026) allow generated sound effects inside videos
and other productions, but not selling them "on a standalone basis", "as isolated audio files or samples" or "as part
of any sound, sample, effects, or music library". So the pack is 100% synthesized. The plugin's optional `generate`
command uses the **buyer's own** ElevenLabs key for one-off sounds in their own videos, which those terms permit.

## Build

Needs Python 3 with `numpy` and `scipy`, `ffmpeg` and `zip` (`matplotlib` only for the QA sheets).

```bash
./make.sh
```

That renders all 283 sounds (deterministic: same seeds, same files, about 1 minute on 4 cores), writes the docs and the
library page, zips the download pack and the plugin, and draws waveform + spectrogram QA sheets in `dist/qa/`.

| path | what it is |
| --- | --- |
| `engine/synth.py` | DSP toolkit: oscillators, STFT sweep filters, convolution reverb, stereo, mastering |
| `engine/kit.py` | instruments: whoosh core, thump, snare, cymbal, bells, clicks, blips |
| `engine/packs_*.py` | the 283 sound designs, one function each (`@sound(pack, name, variants, desc, tags)`) |
| `engine/build.py` | renders WAV/MP3, writes `sounds.json` and `Sound List.csv` (`--only <pack>`, `--check`) |
| `engine/library.html`, `make_library.py` | the playable library page (offline in the pack, web copy in `dist/site`) |
| `engine/qa_sheet.py` | one PNG per pack with every sound's waveform and spectrogram |
| `bundle/` | `README.txt` and `LICENSE.txt` that ship in the pack |
| `plugin/sound-fx/` | plugin source: skills, `sfx.py` engine (stdlib + ffmpeg only), sound guide |
| `dist/site/` | web preview (index.html + MP3s), committed so the sounds can be heard without building |

Add a sound: write a function in a `packs_*.py` file with `@sound(...)`, then `python3 engine/build.py --check --only
<name>` and look at its QA sheet before a full build. Bump `VERSION` in `engine/build.py` for a release.
