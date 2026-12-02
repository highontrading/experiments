# VA hiring reel: made in the style of the "AI listing video" reference

| File | What it is |
|---|---|
| `va_reel_editor.mp4` | Main version, same format as the reference: comment-reply hook, made-up "vibe studio" editor, B&W BEFORE vs colour AFTER, live status line, 3D-tilted timeline with AI cursors drawing clips. 1080×1920, 30 fps, 27.9 s. |
| `va_reel_fullscreen.mp4` | The finished AFTER edit on its own, full screen, for running as a normal ad. |
| `code/` | The renderer (Python + OpenCV + PIL). `plan.py` holds every beat and timing. |

## Edit beats
- 0.0 s: white-silhouette matte reveal, camera pull-out, "are you looking to" on a 3D ring around his head, VA stock cards orbiting his waist (passing in front of and behind him).
- "hire", "trained", "fees", "bilingual", "everything", "call", "candidates" sit **behind his head** (AI mask). "assistant?", "industry", "contracts", "US hours", "free." sit **in front** on his shirt.
- 6.4 s: lens-warp cut to a white scene where a $29 → $8 counter rolls down, with a VA headset card and a "your virtual assistant" card whose bars load and end in a ✓.
- 10.2 s: lens-warp back. "no fees / no contracts" get struck through.
- 12.5 s: second 3D ring ("all VAs are") plus orbiting language chips.
- 15.5 s: lens-warp to the tools scene: typing-hands card + six app tiles popping in.
- 19.9 s: "handled for you" checklist ticks payroll / compliance / ongoing coaching.
- 23.6 s: "Learn More" button, cursor glides in and clicks.
- 27.3 s: "free." finale. The status line ends on "edit complete".

## Sound design
- Voice: high-pass, mud cut (250 Hz), presence lift (3.8 kHz), air (10 kHz), de-esser, 3:1 compressor.
- About 120 timed hits: UI ticks on 3D words and on placement, airy whooshes + sub thumps on behind-head words, swoosh-up + punch on front words, riser + reverse-whoosh + glitch + sub boom on every lens cut, digit ticks on the price roll, synthesized glass "pings" on every ✓, an ascending marimba run on the tool tiles, typing under the tools scene, mouse click on the button, cinematic boom + shimmer on "free.".
- Bed: a synthesized warm D-major-9 ambient pad, 20 LU under the voice, ducked while he talks and swelling in the abstract scenes. No music track.
- Mix: effects 9 LU under the voice. Master −14.0 LUFS integrated, −1.5 dBTP.

## Credits
- Stock video + sound effects: Mixkit (free licence, commercial use allowed): clips 24060, 23729, 24213, 21401, 10446, 4844, 21377, 1808; plus SFX from mixkit.co.
- Built-in Vibe Editor sound library; Inter font (SIL OFL).
- Speaker mask: MODNet (Apache-2.0). Transcription: faster-whisper.
