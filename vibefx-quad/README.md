# VIBE FX quad showcase reels

Four colour panels (Blush pink, Dark studio, Rouge red, Violet) x 3 effects each, centre CTA badge
"Comment VIBEFX to get it in DM", @ideabro.studio watermark, Brian hook + CTA voiceover, ElevenLabs music and SFX.

Pipeline: `score.py` (rank library clips by motion) -> `select.py` (120 unique effects, distinct categories per panel)
-> `gen_audio.py` (music, SFX, VO via ElevenLabs) -> `quad.py <i> <out>` (compositor) -> `mix.py` (audio mix, -14 LUFS).
Clips come from the VIBE FX Effects Library (`clips/<id>.mp4`, 540x960). Fonts: Inter, JetBrains Mono, Instrument Serif.
Outputs live in the project files at `vibefx-quad/`. See MANIFEST.md for the effects in each reel.
