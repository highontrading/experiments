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

## v2: the glass edit (current)

The current reels are the v2 edit: no colour grade, nothing hidden behind the person, fewer and softer cuts, and
glassmorphism captions and motion graphics in a smoked-glass + champagne look.

* **Pacing:** only the long silences and the fluffed retake are cut (3 cuts in the man's reel, 2 in the woman's).
  Each cut is a soft-focus blend: defocus, swap, re-focus, with a tiny push-in and face alignment, so there are no jump cuts.
* **Captions:** short phrases fade in word by word (blur-to-sharp, rise, spring). Key words sit in a real frosted-glass pill
  (serif italic, champagne gradient) that grows as each word is spoken; other words are clean white sans with a soft shadow.
* **Motion graphics (all real glass, blurring the video behind them):** location title card, camera viewfinder with
  REC timecode and a face-tracking autofocus box, strike-through pills, Claude prompt card (attached clip, typing, send),
  live checklist with progress, Vibe Editor app reveal, and a frosted end sweep.
* **Camera:** slow eased push-ins, with a bigger push on the "Vibe Editor" reveal.
* **Sound:** soft close-up cues on the exact frame of every animation (glass taps, ticks, keyboard, send, airy breaths
  through the focus pulls), light room reverb, quiet ambient pad, −14 LUFS.

Build: `python3 v2/prep.py <job>` (cuts, frames, face tracking, voice), then `python3 v2/build.py <job>`
(`v2/story.py` timeline → `v2/comp.html` + `v2/render.js` compositor in headless Chromium → `v2/sound.py` → encode,
then the comparison wrapper).

## v1 (first version, superseded)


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
