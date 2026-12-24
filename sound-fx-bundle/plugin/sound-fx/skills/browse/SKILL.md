---
name: browse
description: Browse the SOUND FX library (283 premium sound effects in 12 packs - pro motion and brand tags, SaaS and UI motion, whooshes and transitions, impacts, risers, glitch, UI, typing, money and rewards, magic, meme and reaction, foley and ambience loops), find a sound by name or idea, suggest sounds for a video, moment or topic, or open the library page to listen. Use when the user asks what sounds there are, wants ideas, names a sound they heard, or asks "what sound should I use for…".
---

# SOUND FX: the library

Engine: `${CLAUDE_SKILL_DIR}/../add/scripts/sfx.py` (run with `python3`; Windows `python`/`py`).
Guide: `${CLAUDE_SKILL_DIR}/../add/reference/sound-guide.md` (which sound for which moment).
Listen: `${CLAUDE_SKILL_DIR}/../add/library/Sound Library.html` opens in any browser and plays every sound.

## Show the library

Never paste raw terminal output. Give a friendly overview:

**SOUND FX: 283 sounds, 12 packs** (WAV 48 kHz/24-bit and MP3 in the download, MP3 inside this plugin)
- **Whooshes & Transitions** (21): air, swish, fly-by, swipe, spin, zoom, whoosh-into-hit
- **Impacts & Hits** (22): cinematic boom, punch, sub drop, metal, trailer braam, slam, text slam
- **Risers & Builds** (20): noise and synth risers, endless riser, reverse cymbal, tape stop, suction
- **Glitch & Digital** (21): glitch bursts, stutters, static, scans, holograms, power up/down
- **UI & Interface** (21): clicks, taps, toggles, pops, notifications, success, error, unlock
- **Typing & Text** (22): keyboards, typewriter, text blips, letter ticks, word thumps, marker
- **Money & Rewards** (20): coins, cash register, level up, achievement, jackpot, payment received
- **Magic & Shimmer** (20): sparkles, magic reveal, chimes, wand, angel swell, teleport, shine
- **Meme & Reaction** (20): boing, record scratch, sad trombone, crickets, buzzer, rimshot, ta-da
- **Foley & Ambience** (25): camera, paper, footsteps, knock, applause + seamless loops (rain, fireplace, ocean, city, room tone, vinyl…)
- **SaaS & UI Motion** (38): premium product-edit sounds tuned to one key: glass taps, haptics, trackpad click, toggles, picker, slider, modals, morph, marimba notifications, loading shimmer, logo bloom
- **Pro Motion & Brand Tags** (33): After Effects / Premiere-grade layered whooshes, glides, morphs, snap zoom, HUD scan and lock-on, data cascade, tape rewind, focus pull + sonic-logo tags (bright, warm, tech, cinematic, minimal, playful, follow) and an end-card bloom

Offer to open the **Sound Library** page to listen.

## Find a sound

- By name or words: `python3 "<ENGINE>" list --find "coin"` (all words must match; falls back to any word).
- A whole pack: `list --pack riser`. Details for one: `list --id reward-coin-01`.
- By idea ("something for a price drop", "a sound for 'mind blown'"): check the moment table in the guide first, then
  `list --find` with 2-3 candidate words. Suggest 2-3 options, one line each on how it sounds and where it fits.

## Suggest sounds for a video

If they have the video, run `python3 "<ENGINE>" analyze "<video>"` and say in one line what you found ("8 cuts, a pause
before the reveal at 0:14"). Then suggest a style and 3-5 key moments with a sound each. Offer to do it for them with
the **add** skill.
