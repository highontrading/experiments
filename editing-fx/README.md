# VIBE FX Editing Library

Twelve complete editing styles for 9:16 reels. They follow on from the VIBE FX Typography Library and Effects Library. Each style is a full recipe:

- colour grade
- camera moves
- cuts and transitions
- captions
- typography
- motion graphics
- sound effects and a music bed

Every style renders from the same inputs: a cleaned-up cut of the raw clip, word timings, a person cut-out and a short beat plan. That means any style works on any talking clip.

| Group | Styles |
|---|---|
| Social pace | Punch Cut, Kinetic Rush |
| Playful | Paper Cut, Comic Panel |
| Cinematic | Feature Doc, Golden Hour Diary, Neon Noir |
| Editorial | Cover Story, Depth Layer, Clean Studio |
| Retro and tech | Tape Deck, Signal Loss |

Finished reels for the first clip (Dubai Marina walk) are in `out/walk/`: 1080×1920, 30 fps, about −14 LUFS. The library page bundle is in `site/`.

## Pipeline

```bash
python3 prep.py raw.mp4 --id myclip --title "My clip"
```

`prep.py` writes everything into `build/myclip/`:

- **Speech-to-text.** ElevenLabs Scribe gives the word timings.
- **The clean cut.** It drops "uh"/"um" and closes pauses over 0.45 s.
- **Frames.** 1080×1920 frames of the cut.
- **Person mattes.** Made with MODNet via onnxruntime; the model downloads on first run.
- **Head track and voice.** A head track from the mattes, and the cut voice track.

Next, write `footage/myclip.plan.json`. It holds the story beats, each running from a start word to an end word in the speaker's own words: `hook`, `device`, `list`, `handoff`, `payoff`. It also lists the `emphasis` words. Copy `footage/walk.plan.json` as a template.

```bash
./make.sh myclip
```

That renders every style. To render only some, name them:

```bash
./make.sh myclip punch-cut neon-noir
```

`make.sh` runs two steps for each style, three styles at a time:

1. `node render.js --style X --footage myclip` draws every frame in headless Chromium (`stage/`). It writes `build/myclip/X.video.mp4` and the sound cue list.
2. `python3 sound.py --footage myclip --style X` places the sound effects and synthesises the style's music bed. It ducks the bed under the voice and normalises the mix, then writes `out/myclip/X.mp4`.

To check a style before a full render, make a contact sheet of stills:

```bash
node render.js --style X --footage myclip --stills 12
```

To rebuild the library page bundle, run this. It regenerates the catalog, the web clips, the posters and the thumbnail. `site/index.html` is hand-written.

```bash
python3 build_site.py walk
```

## Code map

- `stage/core.js`: the compositor runtime. It handles the camera, the plate, the person layer, captions, text layout and drawing helpers.
- `stage/styles.js`, `styles_b.js`, `styles_c.js`: one object per style. Each object holds its recipe text, fonts, render hooks, sound cues and music settings.
- `assets/fonts`: open-licence fonts (see `LICENSES.txt`).
- `assets/sfx`: sound effects from the VIBE FX library.

Needs: Python 3 with numpy, onnxruntime and pillow; Node with playwright; ffmpeg.
