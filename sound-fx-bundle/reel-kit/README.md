# reel-kit: shared engine for the timeline-layout reels

Solid black, condensed "SOUND EFFECTS" title with a second line, a scene stage, an edit timeline of the real sound
clips crossing a white playhead, a now-playing line and the `@ideabro.studio` watermark. 9:16, 60 fps.

A reel folder needs only `timeline.py` (SCENES + EVENTS, calls `kit.build`) and `scenes.js` (`window.SC`, one draw
function per scene, using the helpers in `core.js`). Build it with:

```bash
../reel-kit/make.sh <reel dir> <output name> <cover time in s>
```

| file | what it does |
| --- | --- |
| `kit.py` | `build()` writes build/timeline.json (sound start from its own peak, transient onsets); `mix` places the WAVs over a faint room tone and masters to -16 LUFS / -1.5 dBTP |
| `core.js` | layout, timeline, playhead, labels, end card, frame loop |
| `render.js` | Playwright frame renderer (`--times a,b` for stills) |
| `make.sh` | timeline -> mix -> frames -> MP4 + cover |
