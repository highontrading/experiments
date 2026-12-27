# Vibe 3D Animator: Three.js videos

Short vertical films for the website. Every one is a Three.js scene written in code and rendered frame by frame: no AI video or image generators, no downloaded models, no photos.

| Command | What it does |
|---|---|
| `npm install` | Three.js and one Hindi typeface |
| `./sheet.sh SCENE 0,40,80 432 4` | Draws chosen frames small, side by side, into `build/look/SCENE.jpg` (seconds) |
| `xvfb-run -a node render.mjs SCENE` | The whole film at 1080x1920 into `build/SCENE`. `--shard 0/2` and `--shard 1/2` run two at once. Finished frames are kept, so a stopped render goes on |
| `python3 sound/SCENE.py` | The sound, into `build/audio/SCENE.wav` |
| `./finish.sh SCENE` | `out/SCENE.mp4`, a small `out/SCENE-web.mp4` and a poster still |

## A scene

`scenes/NAME.js` exports `async film => ({...})`. `scenes/rickshaw.js` is the example to follow.

| Field | |
|---|---|
| `duration`, `scene` | seconds (24 frames each) and a `THREE.Scene` |
| `camera(t)` | `{ eye, target, fov, roll, aperture, focus }`. Cut between shots with `if (t < CUT - 1e-4)`, with cuts on whole frames (multiples of 1/24) |
| `update(t)` | moves everything. **It must depend on `t` alone**: frames are drawn out of order by two browsers. Work out physics in advance and store it, or use formulas |
| `before(renderer, lens)` | extra renders, such as `wetFloor().draw` |
| `sky` | `{ color, intensity, radius, center }`: soft light from the whole sky with true contact shadows. Nearly every scene wants it |
| `lamps` | `[{ light, home, size }]`: lamps with a real size, so shadows soften. `sunLight()` returns one |
| `grade(t)` | exposure, bloom, streak, vignette, saturation, contrast, warmth, lift, gain, grain, fade |
| `shutter` | how long each frame is exposed, 0.5 by default. Use about 0.35 when things rush past, or fast objects show as rows of copies |
| `overlay(ctx, t, w, h)` | lettering, in units of 1080 across |

`src/kit.js` holds the materials (`mat`), sky, rain, `puffs` (spray, smoke, dust, mist), `beam`, `wetFloor`, `studio` reflections, `keys` and `spring` for movement, `rng`. `U.sweep` wipes any scene between a flat plastic look and the finished one: give each material a `flat` colour.
