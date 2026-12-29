# Vibe 3D Animator: seven ad reels

1080x1920, 30 fps, about 42 s each, voiced. Reels 1 to 3 follow the three VIBE FX ads one to one (same stage, voice, pace and ending), with new scripts and scenes.

| Reel | Follows | Idea |
|---|---|---|
| 1 | "what's inside" | What you can ask for: characters, worlds, action, stories, objects, full frame; then describe, change, get the video |
| 2 | "before and after" | A plain 3D scene and the same scene directed, with a line between the two; then light, movement, camera, sound; the shot in layers |
| 3 | "one sentence" | A typed sentence turns into a scene, four times; the plugin; the same shot slower and in a warmer light |

Reels 4 to 7 explain the plugin step by step to somebody who sees it for the first time, each on a moving version of one background picture (`bg/`):

| Reel | Background | Idea |
|---|---|---|
| 4 | lime and purple | Four ways to get a 3D video: learn the software, hire an artist, an AI video generator, or describe it |
| 5 | LED dots | One sentence becomes a film: set, camera, light, weight, sound, then three changed versions |
| 6 | blue and yellow | Six questions before you buy, answered one by one |
| 7 | green and teal | What happens after you buy: email, add to Claude, describe, build, change, three shapes |

The pictures are the eight Three.js films from `vibe-3d-threejs/` (branch `claude/project-thread-ebtdhv`). They were written as Three.js scenes, not made with the plugin file.
The plain, lit, rain and warmer versions are drawn from the same scenes, not filtered. The typed prompts describe the films; they are not a recording of the plugin.

```bash
python3 vo.py 1 2 3 4 5 6 7                 # voiceovers with word timings (ElevenLabs) -> vo/
python3 clips.py FOLDER_WITH_FILMS     # card frames
variants/render.sh VIBE_3D_THREEJS     # plain, lit, rain and warmer versions (see the note in the file)
python3 bg2.py sky; python3 bg2.py pool; python3 bg.py      # backgrounds of reels 1, 3 and 2
for b in led lime stars green; do python3 bg3.py $b; done          # backgrounds of reels 4 to 7
node render.js 1 build/r1.mp4 && python3 mix.py 1 build/r1.mp4 vibe-3d-ad-1.mp4
node render.js 1 sheet.jpg --at 0.5,3,12                    # stills
```

`engine.js` is the stage, `reel.js` holds reels 1 to 3 and `explain.js` reels 4 to 7. Pictures follow the voice: `reels.json` spreads the sentences, `W("word")` in `engine.js` returns when a word is spoken.
Sounds: `sfx/` (the UI kit of the VIBE FX reels), `fx/` (effects made for the films), `music/` (the beds of the VIBE FX reels, made with ElevenLabs).
