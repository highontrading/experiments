# SOUND FX SaaS & UI Motion reel

Shows the new **11 SaaS & UI Motion** pack in the timeline layout (big condensed title, edit timeline with a
playhead, now-playing line, `@ideabro.studio` watermark), on solid black with white UI. Above the timeline a small
white-line app plays seven scenes, and every interaction is driven by one sound from the pack:

| scene | sounds |
| --- | --- |
| button | Hover, Trackpad Click, Data Ticks (spinner), Success (check) |
| settings | Glass Toggle, Slider Drag (one knob step per tick), Picker Scroll (one item per tick) |
| cards | Panel Slide, Micro Swish x2, Magnet Snap (chip into slot), Drop In |
| modal | Modal Open, Error (shake), Button Press, Modal Close |
| message | Soft Keys (one letter per keystroke), Send, Notification |
| metrics | Number Roll, Morph, Bubble + Glass Taps (badges) |
| reveal | Zoom Glass, Loading Shimmer (progress), Logo Bloom, CTA |

28 sounds, no music, faint room tone, -16 LUFS, peaks under -1.5 dBTP. 9:16, 1080x1920, 60 fps, 31.4 s.

| file | what it is |
| --- | --- |
| `out/sound_fx_saas_ui.mp4` | the reel |
| `out/cover.jpg`, `out/caption.txt` | cover (logo bloom) and post caption |
| `timeline.py` | scenes, sounds, hit times; keystroke/tick onsets come from the WAVs |
| `sound.py` | mix + room tone + master + per-frame meters |
| `stage.html`, `stage.js` | the picture as `renderAt(t)`; one drawing function per scene in `SC.*` |
| `render.js`, `make.sh` | renderer and build |
