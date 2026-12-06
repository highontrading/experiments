# Vibe Editor: showcase reels

Two raw AI-generated talking-head clips (Dubai Marina man, housing-society woman), edited with the
**Vibe Editor** plugin for Claude, then wrapped in a pure-black before/after comparison layout.

| File | What it is |
| --- | --- |
| `output/man-comparison.mp4` | Comparison reel: raw vs edited, pure-black stage (1080×1920, 30 fps), v4 edit |
| `output/woman-comparison.mp4` | Same layout, woman version (v3 edit) |
| `output/man-v5-edited-reel.mp4` | The man's v5 edit on its own, full-screen (newest, see below) |
| `output/man-v5-comparison.mp4` | Comparison reel for the v5 edit: raw vs edited on a solid black stage with immersive violet light effects (31 s) |
| `output/man-studio-reel.mp4` | The same v5 edit shown inside an editing-studio window (not needed, kept for reference) |
| `output/man-edited-reel.mp4` | The man's v4 split-flap edit on its own |
| `output/woman-edited-reel.mp4` | The woman's v3 edit (see below) |
| `sounds/pv-*.wav` | The premium sound kit (soft clicks, glassy pops, airy whooshes, shimmer, riser, sub thump, pad) |

## v5 (man): the edited reel

`output/man-v5-edited-reel.mp4` (26.7 s, 1080×1920, 30 fps, −14 LUFS) is the edit on its own, full-screen the
whole time, with no app window, timeline or before/after. Its sound drops the studio-only cues (timeline clicks,
log typing, the pull-out). `python3 v5/build5.py` builds it; `--studio` builds the studio version below.

`output/man-studio-reel.mp4` is the same edit shown inside an editing app. That reel opens full-screen on him, then the
camera pulls back to reveal a live editing app: a hater's comment on top ("AI can't edit a talking-head reel."),
Claude's agent log ticking through 15 steps, the raw SOURCE in black and white, the PROGRAM monitor playing the
edit, and a nine-track timeline that Claude's cursors fill clip by clip while the playhead runs. At the end the
camera flies back into the program monitor for the end card.

Theme: a black-purple fusion. All type is solid ink that runs from near-black at the top into deep violet at
the bottom; the glass ribbon has a dark black-purple core with glowing violet rims; the orbit line, buttons,
chat bubble and pills are black-purple too. The end card sits on light frosted glass so the dark title reads.

Motion graphics layer (all black-purple): drifting violet light dust behind and in front of him; a camera frame
(corner brackets, blinking REC that turns to RAW in the black-and-white part, running timecode, progress line);
kinetic word-by-word captions in the quiet stretches; a location pin with typed coordinates; autofocus brackets
locking on his face with a thirds grid; violet light sweeps over the three cuts; a Claude spark burst and a send
pulse; an "EDITS n/5" checklist ticking on with sparkle bursts per word; a hand-drawn underline under "Vibe Editor";
confetti on Install; a camera-data strip on the raw version; and on "watch what it turns into" a play button that
morphs into a render bar, fills to 100% and lands on "final cut ready ✓". Each one has its own synthesised sound
(pin drop, focus beeps, glass shimmer, ticks, rising crystal notes), still no whooshes.

**Comparison reel** (`output/man-v5-comparison.mp4`, `python3 v5/compare5.py` after `v5/build5.py`): the same beats
as the earlier comparisons (hater comment, "AI EDITS LOOK CHEAP" struck through, raw card scanned while Claude edits,
edited reel beside it, a before/after slider over the ribbon words, wordmark) on `wrapper/stage5.html`, restyled in
violet on solid black with immersive layers: a 3D star field drifting towards the viewer that warps into streaks on
the reveal, the slider and the outro; slow violet aurora light; rotating light rays and a glow pool under the edited
reel; a ring of light orbiting it (front half over, back half behind); floor shockwaves on the big beats; a glass shine
across the reel; mirror reflections; faint drifting light orbs. Sound is the edit's own mix plus intro/outro cues
synthesised in the same key (pad, mallets, felt chord, sub thock), still no whooshes.

In both, every effect lands on the word he says:
- "vibe editor ✦ claude editing" on a 3D ring orbiting his neck (back half dimmed and soft, front half crisp)
- "DUBAI Marina" huge in the sky behind him (AI cut-out), then two marina photo cards with a shutter flash
- editor / timeline toggles switching off, then a Claude prompt that types, attaches raw.mp4 and sends
- a blue glass ribbon spiralling around him while "cuts · captions · zooms · music · color grade" land one by one
- a chat card ("make it feel premium ✨" → "Done · 5 edits applied"), the camera flying through "it's called"
- "Vibe Editor" behind him with a plugin card (Install → Installed ✓)
- a black-and-white "RAW · BEFORE" wipe on "raw version", and the colour wipe back on "watch"

**Sound: no whooshes at all.** Every sound is synthesised in D major pentatonic so it all sits in one key:
soft mallet notes and a click each time a clip lands on the timeline (panned to where it lands), crystal ticks on
camera keyframes, keyboard taps for the log and the prompt, a harmonica tone that pans with the ring, felt-piano
notes and a sub thock for each big word, camera shutters, toggle switches, a bubble on send, a mallet glissando
plus crystal dust for the ribbon, a reversed felt swell into "Vibe Editor", a notification arpeggio for the
plugin, and a felt chord with mallet sparkle on the end card. Small room reverb, ducked under the voice.

Build: `python3 v5/story5.py`, `python3 v5/assets5.py` (backdrop + AI cut-outs), `python3 v5/build5.py`
(render + sound + encode; `--skip-render` to redo only the audio).

## v4 (man): "DEPARTURES", the split-flap edit

`output/man-edited-reel.mp4` and `output/man-comparison.mp4` are now the v4 edit. The whole reel is an airport
split-flap departures board, and every single flap is animated and heard.

* **Opening:** the first frame is a full-screen departures board (DEPARTURES, 17:42 MARINA, NO EDITOR, GATE 01) that
  flips away flap by flap into the video.
* **Every cut is a flap wave:** the frame breaks into 264 flaps that flutter through letters and land on the next shot.
* **Flights above his head:** MARINA WALK (on time), PHONE CAMERA (raw), EDITOR / TIMELINE (cancelled, in red).
* **Boarding pass:** on "give this raw clip to Claude" a pass prints out of the board (PHN → CLD, passenger
  RAW_CLIP.MOV). It is stamped BOARDED on "tell it", then torn off at the perforation.
* **Edits as flights:** CUTS, CAPTIONS, ZOOMS, MUSIC and COLOR GRADE flap in on their words. The camera punches in on
  "zooms", the music drops on "music", and the grade flips in tile by tile on "color grade". On "all of it" every
  flight flips to DONE ✓.
* **The wall:** on "Vibe Editor" Dubai flips away behind him (AI cut-out) into a giant black flap wall that spells
  VIBE EDITOR.
* **Raw, then final:** on "raw version" the frame flips back to raw and the music goes muffled. On "watch" it flips to
  the finished grade, and the reel closes into a full-screen NOW BOARDING board.
* **Captions** are split-flap tiles that flutter before landing: keywords in yellow, "no" and "raw" in red.
* **Sound:** about 8,000 synthesized flap clacks, each on its exact frame and panned to where its flap is, plus a
  receipt printer, rubber stamp, paper tear and a tech-house track (ElevenLabs music API) ducked under the voice.

Build: `python3 v4/story4.py`, `python3 v4/assets4.py`, `python3 v4/build4.py`.

## v3 (woman): "the video does what she says"

`output/woman-edited-reel.mp4` and `output/woman-comparison.mp4` are now the v3 edit, a new style built for this clip.
It is a single story told in five acts, and every edit happens on the exact word she says.

1. **Raw:** it opens as a plain phone recording: REC timecode, rule-of-thirds grid, a typed raw transcript log, and an
   edit counter sitting at 00.
2. **Claude sees:** on "I'm about to hand it to Claude" a scan line reveals what Claude perceives. Her live outline
   (AI matte, every frame) and a face lock appear, with perspective guides that pass *behind* her and scene tags
   (towers, golden-hour sky, trees, road). A live analysis log runs alongside a word timeline scrolling over her real
   voice waveform. She dictates the prompt, it sends, and the whole HUD collapses into one spark.
3. **It obeys:** "captions" switches captions on, "B-rolls" flies in three cards cut from her own footage, "zooms" pushes
   the camera in, "music" drops a real music track on the kick, and "colour" wipes a warm golden-hour grade across the
   frame. Each is a glass toggle, and the counter climbs to 47.
4. **Step out:** on "Vibe Editor" the frame shrinks into a card with the title above, and she stays full size,
   stepping out of her own video (full-resolution AI cut-out).
5. **Rewind:** before "This is the before" the edit rewinds. The picture plays backwards, her voice chatters in
   reverse, the music tape-stops and the counter spins to 00. The raw camera returns, then on "after" everything snaps
   back finished, and it ends on a frosted end sweep.

Build: `python3 v2/prep.py woman`, `python3 v3/story3.py`, `python3 v3/assets3.py` (outlines, cut-outs, b-roll, waveform),
then `python3 v3/build3.py`. The music (`v3build/music_raw.mp3`, not committed) was generated with the ElevenLabs music API.

## v2: the glass edit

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
