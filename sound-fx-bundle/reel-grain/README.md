# SOUND FX grain reels: ten 45 s showcase reels, signed "by ideabro"

Premium 45 s, 60 fps, 9:16 reels for Meta ads and every ideabro page. Each reel lives on ONE background image and
moves through it with camera framings ("glide" camera moves with a breath of focus, plus iris, light-leak and blur
transitions), under animated film grain and a vignette. UI is frosted glass, headlines are Instrument Serif, the
watermark is the parent brand ("by ideabro", top left) so any page can post any reel, and a glass now-playing chip
names every sound and its pack. The end card has "Follow ideabro".

| reel | hook | background | packs shown | music bed (Epidemic Sound) |
| --- | --- | --- | --- | --- |
| 01-pro-motion | Every pro edit has a sound you can feel. | bg4 halftone swirl | Pro Motion & Brand Tags | Theories, Out To The World |
| 02-cosmic-ui | Close your eyes. Now, listen. | bg5 pink galaxy | SaaS & UI, Pro Motion | Snowbrain, Shiruky |
| 03-saas-launch | Your app deserves to sound expensive. | bg1 yellow blur | SaaS & UI, UI Interactions | Observatory, Out To The World |
| 04-typewriter | Words hit harder with sound. | bg6 green motion blur | Typing & Text, Impacts | Drifting Valleys, Twelwe |
| 05-transitions | Cut. Glide. Land. | bg7 orange water | Whooshes, Risers, Impacts | The Night Is Ours (Instrumental), Heyson |
| 06-glitch-signal | Lost in the static? Signal found. | bg3 halftone stars | Glitch & Digital | Moon Traffic, Autohacker |
| 07-level-up | Make every win feel like a win. | bg2 yellow spiral | Money & Rewards | ko, FLYIN |
| 08-magic | Add a little magic. | bg8 aurora (code-made) | Magic & Sparkle | Vapor, Ben Elson |
| 09-foley | Sound you can almost touch. | bg9 dunes (code-made) | Foley & Ambience | Runnels, Dusty Decks |
| 10-comedy-timing | Comedy is timing. | bg10 liquid teal (code-made) | Meme & Reaction | Trust Me I Got This, Stationary Sign |

Every sound effect shown is from the SOUND FX bundle. The music beds are licensed from Epidemic Sound through the
user's account (45 s edits made with Epidemic's editor) and are **not** part of the bundle. Before boosting, check that
the Epidemic plan covers paid Meta ads and that backgrounds bg1-bg7 are cleared for ads (bg8-bg10 come from
`gen_bg.py`).

| file | what it is |
| --- | --- |
| `core.js`, `stage.html` | engine: background camera + transitions (`cam`, `dim`, optional warm `dim_rgb`), grain, glass, type, brand mark, now-playing chip, end card |
| `kit2.py` | mix: SFX on their hits over the ducked bed, -14 LUFS, peaks under -1 dBTP |
| `render.js`, `make.sh`, `render_queue.sh` | render one reel (`./make.sh 03-saas-launch sound_fx_saas-launch 3.9`) or several in a row |
| `NN-name/` | each reel's `timeline.py` (chapters, camera, sounds), `scenes.js` and `out/caption.txt` |
| `gen_bg.py`, `bg/` | the ten backgrounds |
| `BRIEF.md` | the build brief every reel follows |

The Epidemic WAVs are read from the session scratchpad and not committed; re-download the edits to rebuild.
