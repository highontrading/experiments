# Vibe Editor: showcase reels

Two raw AI-generated talking-head clips (Dubai Marina man, housing-society woman), edited with the
**Vibe Editor** plugin for Claude, then wrapped in a pure-black before/after comparison layout.

| File | What it is |
| --- | --- |
| `output/man-comparison.mp4` | Comparison reel: raw vs edited, pure-black stage (1080×1920, 30 fps) |
| `output/woman-comparison.mp4` | Same layout, woman version |
| `output/man-edited-reel.mp4` | The edited reel on its own, with the final sound design |
| `output/woman-edited-reel.mp4` | Same, woman version |
| `sounds/pv-*.wav` | The premium sound kit (soft clicks, glassy pops, airy whooshes, shimmer, riser, sub thump, pad) |

## How it is built

1. `inbox/*-raw.mp4`: the two 15 s generations joined into one 30 s raw take (not committed).
2. `python3 vibe.py prep …`: transcribe, cut pauses; the fluffed take ("It's called Vibe… sorry") is dropped.
3. `tools/plan.py` writes each `edit.json` in the reference style:
   small lowercase lead-in + huge ice-blue italic-serif keyword **behind the head** (AI cut-out),
   one glass UI mockup per beat (search, Claude prompt, strike-through pills, orbit ring + checklist, chat, plugin card),
   glowing ∩ arcs and light-dot trails, slow push-in per shot (the cut resets it), white background blink at the hook,
   zoom-through + flash on "Vibe Editor", black & white on "raw / before", cool blue-teal grade, dark sky gradient behind the person.
4. `vibe.py render` renders the edited reel (no engine sounds).
5. `tools/sound.py` mixes the sound design: every visual entrance gets a premium sound on its exact frame,
   a short shared room reverb, a quiet ambient pad, voice clean-up (low-cut + light denoise), −14 LUFS, −1.2 dBTP.
6. `wrapper/stage.html` + `wrapper/render.js`: the comparison layout, rendered frame by frame in headless Chromium:
   hater comment → "Everyone says AI EDITS LOOK CHEAP" → "…then Claude edited this." → the raw clip lands, a blue scan
   sweeps it while "Vibe Editor is editing…" fills → the card splits into BEFORE (tilted back) and AFTER (front), playing in
   sync → mid-reel the cards merge into a before/after wipe slider → end card "✦ Vibe Editor · a plugin for Claude".
7. `tools/build.py <man|woman>` runs 4–6 and encodes everything.

## Engine fix found while editing

Text-behind-you effects were tinting skin with the effect colour: `ai.MaskPool` handed `maskedmerge` a gray mask, which
ffmpeg converts to yuv420p with neutral (50 %) chroma, so the colour planes were half blended. The fix (applied locally
to `vibe_engine/ai.py`) builds the mask as yuv420p with the mask copied into its chroma planes via `mergeplanes`.
