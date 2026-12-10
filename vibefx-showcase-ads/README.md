# VIBE FX 30s showcase ads

Three 30 s, 9:16 Meta ads (red, pink, purple), 24 effects each, none repeated.
Effects are cut from each colour's full-res effect reels in the project files; the header counter is cleaned and redrawn per ad, with the @ideabro.studio watermark, a glass hook card and an animated CTA end card.

- `src/build.py <colour>`: renders video (reads VO timing from `audio/vo_<colour>.json` when present, so named effects land on Brian's words).
- `src/mix.py <colour>`: music (ElevenLabs bed if present, else code-built bed), VO split into body and CTA, SFX, 2-pass loudnorm to -14 LUFS / -1.5 dBTP.
- `scripts/`: VO, music and SFX prompts.
