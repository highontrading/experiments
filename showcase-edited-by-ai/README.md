# "EDITED BY AI": Vibe Editor plugin showcase

One raw talking-head clip, edited into 4 premium styles with Vibe Editor, then composited into a 3D card-deck ad.

| File | What |
|---|---|
| `edited-by-ai-showcase-60fps.mp4` | The ad: 1080×1920, 60 fps, 12.5 s, **silent stereo track** (drop the music in) |
| `poster.jpg` | Poster frame at 5 s |
| `reels/a-editorial.mp4` | Style 1, Editorial: serif-mix captions, serif "EDITING" behind the head (AI cut-out), sundial for "2 seconds", raw vs edited bar chart, gold light leak |
| `reels/b-tech.mp4` | Style 2, AI Tech: AI background swap to a dark studio, glowing cyan captions, typing AI prompt, glitch, scroll/stay bars, 10× line chart, "VIBE EDITOR" orbit text |
| `reels/c-kinetic.mp4` | Style 3, Kinetic: lime kinetic captions, cascade hook title, scrolling "EDITING" type-wall behind the head, slot-machine "stay/scroll" roller, 1→10× counter + shockwave, punch zooms |
| `reels/d-cinematic.mp4` | Style 4, Cinematic: warm film grade, letterbox, light leaks, giant "VIEWS" and "10×" behind the head, dolly zoom, freeze frame |
| `plans/*.json` | Vibe Editor edit plans for each style (re-render or tweak) |
| `build_showcase.py` | Compositor: fluted-glass background with two drifting lights, floating dust, 3D perspective card fan with float + floor reflection, extruded chrome headline with letter rise + glint, comment bubble, tag, typing prompt bar with send ripple, plugin pill reveal at 9.2 s |

Rebuild:
```bash
python3 build_showcase.py --reels reels/a-editorial.mp4 reels/b-tech.mp4 reels/c-kinetic.mp4 reels/d-cinematic.mp4 --out edited-by-ai-showcase-60fps.mp4
```
Copy text (comment, tag, headline, prompt, pill, card labels) is in the `COPY` dict at the top of the script.
Reel audio is muted in the ad; reels keep their voice + sound effects.
