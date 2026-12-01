# Art-Style Reels

A daily series of 12-second vertical reels (1080x1920, 30 fps, with sound). Each one takes
one subject through **five passes** in one art style, with the passes named on screen:
`A → B → C → D → post.` Every pixel and every sound is made in code: no images, no samples,
no AI video.

| Style | Passes | Output |
| --- | --- | --- |
| `stained-glass` | lead → glass → light → bloom → post | `out/stained-glass.mp4` |

The koi in `../sketch-to-glow` (sketch → paint → move → glow → post) is the first of the
series. It was built before this kit, so it stands alone.

## Stained glass

| Time | Pass | What happens |
| --- | --- | --- |
| 0.0–2.6 s | **lead** | the arch, the border strip, the flower and about 80 background panes are drawn on in lead came |
| 2.6–4.6 s | **glass** | each pane fills with streaky, seedy coloured glass, centre outwards, with a glint as it lands |
| 4.6–7.0 s | **light** | the sun rises behind the window: panes near it run hot, and light spills onto the stone |
| 7.0–9.4 s | **bloom** | the glass flower opens, coloured god rays fall into the room and the window's colours land on the floor |
| 9.4–12 s | **post** | flash, grade, light leak, grain, then the title writes itself on |

The background panes are a Voronoi tessellation clipped to the arch. The flower is rebuilt
every frame from petal curves, so it can bloom. The god rays are the lit window zoomed out
from the sun in 18 faint copies, and the floor pool is the same image flipped and squashed
into perspective.

## Files

| File | What it is |
| --- | --- |
| `stage.html` | loads `lib/reel.js`, then `styles/<style>.js` (`stage.html?style=stained-glass`) |
| `lib/reel.js` | the shared kit: helpers, the five-pass HUD, the post pass (grade, flash, light leak, title, grain, vignette) and `renderAt(t)` |
| `lib/synth.py` | the shared numpy synth: mixer, filters, chimes, boom, reverb |
| `styles/<style>.js` | one style: geometry, passes and drawing |
| `styles/<style>.sound.py` | that style's sound, timed to its passes |
| `render.js` | renders a style with headless Chromium (Playwright) |
| `make.sh` | the whole build for one style |

## Build

Requires Node with `playwright` (Chromium), Python 3 with `numpy`, and `ffmpeg`.
Fonts come from `../vibe-editing-carousels/assets/fonts` (Archivo Expanded and Caveat, OFL).

```bash
./make.sh stained-glass stills   # 12 stills -> build/stained-glass/contact.png; look first
./make.sh stained-glass          # frames, sound, MP4 -> out/stained-glass.mp4 (~2 min on 4 cores)
```

## Add a new style

1. Copy `styles/stained-glass.js` to `styles/<name>.js` and set `window.STYLE`:
   - `names`: the five pass words (the last is usually `post`)
   - `PH`: the five start times in seconds
   - `caption`, `text`, `accent`, `glowText`, `vignette`
   - `setup()`: build textures and geometry once
   - `draw(ctx, t)`: draw the scene at time `t`

   The kit adds the HUD, the post pass and the title made from `names`.
2. Copy `styles/stained-glass.sound.py` to `styles/<name>.sound.py` and time its events to `PH`.
3. Run `./make.sh <name> stills`, look at the contact sheet, then `./make.sh <name>`.

Ideas queued for the series: a paper crane folding itself, a woodblock-print city that
lights up at night, a charcoal portrait becoming oil paint and then neon, a mosaic,
a cyanotype, embroidery stitching itself.
