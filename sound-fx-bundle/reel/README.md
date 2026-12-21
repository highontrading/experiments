# SOUND FX showcase reel

A 39.5-second 9:16 reel (1080x1920, 30 fps) that plays 36 of the bundle's sounds on the beat, each with its own
motion graphic, over a quiet 120 BPM bed. Every sound you hear is the real WAV from `dist/SOUND FX`, and the spectrum
under the screen is computed from the real mix.

| file | what it is |
| --- | --- |
| `out/sound_fx_showcase.mp4` | the reel: H.264 CRF 16, AAC 320k, -14 LUFS, -1.2 dBTP |
| `out/cover.jpg` | cover frame (the finale logo) |
| `out/caption.txt` | post caption with hashtags |
| `timeline.py` | single source of truth: packs, sounds, hit times, CTA text (`CTA = "Link in bio"`) |
| `sound.py` | mixes the WAVs on their hits, synthesizes the ducked bed, masters, writes per-frame meters |
| `stage.html`, `stage.js` | the whole picture as `renderAt(t)` on one canvas, one drawing per sound (`VIZ.*`) |
| `render.js` | Playwright frame renderer (3 pages in parallel); `--stills N` / `--times a,b` for checks |
| `make.sh` | full build (`stills` for a contact sheet, `encode` to re-encode only) |

Each event's hit lands on the beat; the audio start is computed from the sound's own peak, so the loudest instant and
the visual climax share a frame. To swap a sound, change its id in `timeline.py` (any id from `sounds.json`) and run
`./make.sh`.
