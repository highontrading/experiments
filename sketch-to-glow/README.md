# Sketch → paint → move → glow → post.

A 12-second vertical reel (1080x1920, 30 fps, with sound) that does exactly what its title
says, to one koi. Every pixel and every sound is made in code: no images, no samples, no
AI video.

| Time | Pass | What happens |
| --- | --- | --- |
| 0.0–2.6 s | **sketch** | pencil construction lines, then the ink outline, fins, gills, barbels and scales draw themselves as tapered brush strokes |
| 2.6–4.6 s | **paint** | a cream wash runs head to tail, then red and orange watercolour patches bloom in with darker pigment edges, and splatters land on the paper |
| 4.6–7.0 s | **move** | the koi comes alive and swims off its own drawing, with ink ripples behind it |
| 7.0–9.4 s | **glow** | the paper turns into a night pond, the ink turns to light, and sparks stream from the tail and fins |
| 9.4–12 s | **post** | flash, colour grade, light leak and grain, then the title writes itself on |

| File | What it is |
| --- | --- |
| `out/sketch_to_glow.mp4` | the reel: H.264 + AAC, 12.0 s |
| `out/poster.jpg` | a cover frame (frame 340) |
| `stage.html`, `stage.js` | the whole film as `renderAt(t)` on a canvas |
| `render.js` | renders frames or stills with headless Chromium (Playwright) |
| `sound.py` | synthesizes the pad, pen scratch, drops, whoosh, chimes and hit (numpy only) |
| `make.sh` | the whole build |

## How it works

- **The koi follows a path like a train.** The head moves along a Catmull-Rom spline and
  each of the 64 spine points sits a fixed distance behind it, so turns bend the body
  naturally. A travelling sine wave on top makes it swim, and the tail fin lags behind it.
- **Body coordinates.** Everything on the fish (patches, scales, eyes, fins) is placed in
  `(s, v)` coordinates: `s` along the spine, `v` across it. It is mapped to the screen again
  every frame, so the drawing and the paint bend with the body.
- **Brush strokes** are filled ribbons that swell in the middle and taper at both ends,
  revealed up to a fraction `f` over time.
- **Sparks and ripples** are deterministic: each one is a function of its spawn time, so
  any frame can be rendered on its own, in any order.
- **Glow** is the koi and sparks drawn again at half size, blurred and added on top.

## Build

Requires Node with `playwright` (Chromium), Python 3 with `numpy`, and `ffmpeg`.
Fonts come from `../vibe-editing-carousels/assets/fonts` (Archivo Expanded and Caveat, OFL).

```bash
./make.sh stills    # 12 stills -> build/contact.png; look before you render
./make.sh           # frames, sound, MP4 -> out/sketch_to_glow.mp4  (~1.5 min on 4 cores)
```

Phase times are `PH` at the top of `stage.js` and in `sound.py`. Change them in both places.
Colours are the constants under `// helpers`, and the swim path is `WPTS`.
