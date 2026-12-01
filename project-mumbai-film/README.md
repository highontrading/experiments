# Project Mumbai — impact film

**`out/ProjectMumbai_ImpactFilm_AttentionLabs.mp4`**: a 96-second, 16:9 explainer and impact film for [Project Mumbai](https://projectmumbai.org), ending on a black "Presented by Attention Labs" card.

- `SCRIPT.md`: the voice-over, shot list and on-screen copy, with timecodes.
- `CREDITS.md`: sources and licences. The Creative Commons photos need attribution if the film is published.
- `out/poster.jpg`: thumbnail frame (the volunteer mosaic).
- `src/`: the code that built the film. Everything is generated from code: no editing software, no templates.
  - `timeline.py`: the single source of truth for every cut, camera move, grade, caption, VO cue, SFX cue and music edit.
  - `engine.py`: the compositor. It handles 2.5D parallax from Depth Anything V2 depth maps, film grading, halation, grain and masked kinetic type.
  - `render.py`: renders frames in parallel to H.264.
  - `mix.py`: edits the score on its 70 bpm phrase grid, lays in the VO and SFX, ducks the music and masters to -14 LUFS.
  - `vo.py`, `music.py`, `sfx.py`: generate the voice-over, score and sound effects with ElevenLabs.
  - `depth.py`, `crops.py`, `logo.py`: asset preparation.

## The idea
The film rests on one question: *Mumbai gives us everything, so who gives back to Mumbai?* The answer, as Project Mumbai's own copy puts it, is the city's citizens. The film opens letterboxed and widens to full frame at the moment of the answer.
