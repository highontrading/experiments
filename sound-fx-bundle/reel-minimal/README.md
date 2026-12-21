# SOUND FX minimal showcase reel

Solid black, thin white details, slow easing, no music: each of 21 bundle sounds plays alone over a faint room tone,
with one quiet white element that reacts to it. 9:16, 1080x1920, **60 fps**, 43 s, -16 LUFS (kept dynamic for an
ASMR feel), peaks under -1.5 dBTP.

| file | what it is |
| --- | --- |
| `out/sound_fx_minimal.mp4` | the reel (H.264 CRF 14, AAC 320k) |
| `out/cover.jpg` | cover: the SOUND FX end card |
| `out/caption.txt` | post caption |
| `timeline.py` | packs, sounds, hit times, CTA (`CTA = "link in bio"`) |
| `sound.py` | places the bundle WAVs, adds the room tone, masters, writes per-frame scope + level |
| `stage.html`, `stage.js` | the picture as `renderAt(t)`; one drawing per sound in `V.*` |
| `render.js`, `make.sh` | frame renderer and build (`./make.sh stills` for a contact sheet) |

Swap a sound by changing its id in `timeline.py` and its visual (`hairline`, `ring`, `climb`, `jitter`, `collapse`,
`fill`, `toggle`, `letters`, `disc`, `glow`, `twinkle`, `ping`, `bounce`, `bloop`, `page`, `rain`), then `./make.sh`.
