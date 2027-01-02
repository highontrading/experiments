# Six Dots: Matoshree Ambubai Residential School Braille library campaign

A sample impact film and video carousel for Matoshree Ambubai Residential School for Blind
Girls, about its new Braille library. The story, script and sources are in [STORY.md](STORY.md).

| Output | What it is |
| --- | --- |
| `out/film/six_dots_ambubai_60s.mp4` | the film: 1080x1920 (9:16), 30 fps, 60.0 s, H.264 + AAC, −14 LUFS |
| `out/film/cover.jpg`, `end_card.jpg` | a cover frame and the end card |
| `out/carousel/slide_01.mp4 … slide_05.mp4` | the carousel: five 1080x1350 (4:5) video slides, 6.5 s each, silent |
| `out/carousel/still_0N.jpg` | the finished frame of each slide |
| `out/carousel/preview_all_slides.mp4` | all five back to back, to check the swipe-through |
| `out/newyear/slide_01.mp4 … slide_05.mp4` | (not in the repo: made from private footage) the New Year 2027 carousel: five 1080x1350 video slides with music, 6.5 s each, serif type (`./make.sh newyear`; `./make.sh newyear audio` re-mixes without re-rendering) |

## How it is made

Every frame is drawn in code on a canvas (`renderAt(t)`) and rendered with headless Chromium,
like `../vibe-editing-film`. No AI-generated pictures: the footage is the school's own video of the
library opening (18 graded clips, see STORY.md), played frame-exact from JPEG sequences.
Type: Anton (display), Inter (labels), Caveat (hand-written notes), all OFL.

| File | What it does |
| --- | --- |
| `lib/core.js` | the base kit: Grade 1 Braille, embossed dots, paper and grain, photo cards, video frame cache |
| `lib/fx.js` | the v2 motion kit: slam-in condensed type with highlight bars, footage in circles and knockout text, scribbles, polaroids, stickers, shake, flashes |
| `film/timeline.py` | when each voiceover line starts; the picture and the sound both read it |
| `film/scenes.js` | the 13 scenes of the film, keyed to the voiceover words and the score's beats |
| `film/sound.py` | the mix: ElevenLabs score, VO, designed hits on every cut, foley, the girls' real singing |
| `tools_music.py` | generates the score with ElevenLabs Music from a section plan |
| `carousel/slides.js` | the five carousel slides |
| `newyear/slides.js` | the New Year 2027 carousel (Instrument Serif + Fraunces, gold Braille, dot fireworks) |
| `tools_clips_ny.sh` | cuts the New Year's Eve 2026 shots from the school's camera clips into `assets/clips/ny_*` (kept out of the repo) |
| `newyear/sound.py` | its sound: the ElevenLabs score (`build/newyear/audio/score.mp3`) plus chimes and fireworks |
| `render.js` | renders any stage page to PNG frames on 4 parallel pages |
| `prep_images.py` | grades and upscales the school's photos (`assets/img`) into `build/img` |
| `tools_clips.sh` | cuts and grades the 18 shots from the opening video into `assets/clips` (needs the video: `yt-dlp https://www.youtube.com/watch?v=6fGFMNTlHRU`) |
| `prep_clips.py` | turns `assets/clips/*.mp4` into 30 fps frame sequences in `build/clips`, which the canvas plays |
| `tools_vo.py`, `tools_vo_tighten.py`, `tools_words.py` | record the VO with ElevenLabs, tighten long pauses, get word timings |
| `tools_sfx.py` | the four ElevenLabs sound effects |
| `make.sh` | the whole build |

## Build

Needs Node with `playwright` (Chromium), Python 3 with `numpy`, `scipy` and `Pillow`, `ffmpeg`
and ImageMagick. The recorded voice, effects and score are kept in `build/vo`, `build/sfx` and
`build/music`, so a rebuild uses no ElevenLabs credits.

```bash
./make.sh stills      # contact sheet of the film -> build/film/contact_sheet.jpg
./make.sh film        # frames, sound, MP4 (about 4 minutes on 4 cores)
./make.sh carousel    # the five slides (about 1.5 minutes)
```

## Changing it

- **Copy and timing:** the voiceover text is in `script/vo_lines.json`. After re-recording a line
  (`python3 tools_vo.py l07 && python3 tools_vo_tighten.py && python3 tools_words.py`), move its
  start in `film/timeline.py`; on-screen words follow the new word timings.
- **Colours:** `C` at the top of `lib/core.js` (sky `#8ED1FC`, brand blue `#046BD2`, navy `#0B2545`,
  marigold `#FFB23F`). The Braille dot colourways are `DOTWAYS`.
- **Fonts:** DM Serif Display (headlines), Inter (labels), Caveat (hand-written notes), all OFL, in
  `assets/fonts`.
