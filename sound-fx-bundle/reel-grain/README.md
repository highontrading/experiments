# SOUND FX grain reels (@ideabro.studio, @ideabro.space)

Premium 45 s, 60 fps, 9:16 showcase reels for the pages and Meta ads. The user's own background images drift and
melt into each other (blur dissolve, soft iris, push, light leak), under animated film grain and a vignette, with
frosted-glass UI panels, Instrument Serif headlines that blur in word by word, the page handle on top and a glass
now-playing chip that names every sound and its pack.

Every sound effect shown is from the SOUND FX bundle (mostly 12 Pro Motion & Brand Tags and 11 SaaS & UI Motion).
The music beds are licensed from Epidemic Sound through the user's account and are **not** part of the bundle:
studio = "Theories" by Out To The World, space = "Snowbrain" by Shiruky (45 s edits made with Epidemic's editor).
Check that the Epidemic plan covers paid Meta ads before boosting, and that the background images are cleared for ads.

| folder | what it is |
| --- | --- |
| `core.js`, `stage.html` | the engine: backgrounds + transitions, grain, glass, type, chrome, end card |
| `kit2.py` | mix: SFX on their hits over the ducked music bed, -14 LUFS, peaks under -1 dBTP |
| `render.js`, `make.sh` | renderer and build: `./make.sh studio sound_fx_ideabro_studio 37.6` |
| `studio/`, `space/` | each reel's `timeline.py` (chapters, backgrounds, sounds) and `scenes.js` |
| `bg/` | the seven background images |

The Epidemic WAVs are read from the session scratchpad and are not committed; re-download them from Epidemic
(track edits listed above) to rebuild.
