# SOUND FX minimal showcase reel

Solid black, white details, quick smooth easing, no music: 29 bundle sounds (2-3 per pack, 2.6 s per pack) each play
alone over a faint room tone, with a white element that reacts to it and a quiet backdrop per pack (guide lanes, a dot
grid that ripples with impacts, a field of stars). 9:16, 1080x1920, **60 fps**, 32.5 s, -16 LUFS (kept dynamic for an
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
`blips`, `fill`, `toggle`, `pop`, `letters`, `send`, `disc`, `stairs`, `twinkle`, `sparkle`, `ping`, `bounce`, `bonk`,
`bloop`, `shutter`, `page`, `rain`), then `./make.sh`.
