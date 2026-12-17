# Six Dots: Ambubai School Braille library campaign

A sample impact film and video carousel for Mathoshree Ambubai Residential School for Blind
Girls, about its new Braille library. The story, script and sources are in [STORY.md](STORY.md).

| Output | What it is |
| --- | --- |
| `out/film/six_dots_ambubai_60s.mp4` | the film: 1080x1920 (9:16), 30 fps, 60.0 s, H.264 + AAC, −14 LUFS |
| `out/film/cover.jpg`, `end_card.jpg` | a cover frame and the end card |
| `out/carousel/slide_01.mp4 … slide_05.mp4` | the carousel: five 1080x1350 (4:5) video slides, 6.5 s each, silent |
| `out/carousel/still_0N.jpg` | the finished frame of each slide |
| `out/carousel/preview_all_slides.mp4` | all five back to back, to check the swipe-through |

## How it is made

Every frame is drawn in code on a canvas (`renderAt(t)`) and rendered with headless Chromium,
like `../vibe-editing-film`. No AI-generated pictures: the photos are the school's own, and the
footage is from the school's video of the library opening (see STORY.md for which shots).

| File | What it does |
| --- | --- |
| `lib/core.js` | the shared kit: Grade 1 Braille, embossed paper dots, paper and grain, word-by-word text, photo cards, dot-wipe transitions |
| `film/timeline.py` | when each voiceover line starts; the picture and the sound both read it |
| `film/scenes.js` | the nine scenes of the film, keyed to the words of the voiceover |
| `film/sound.py` | the score (synthesized felt piano, pad, bells), sound design and the mix |
| `carousel/slides.js` | the five carousel slides |
| `render.js` | renders any stage page to PNG frames on 4 parallel pages |
| `prep_images.py` | grades and upscales the school's photos (`assets/img`) into `build/img` |
| `tools_clips.sh` | cuts and grades the five shots from the opening video into `assets/clips` (needs the video, from yt-dlp) |
| `prep_clips.py` | turns `assets/clips/*.mp4` into 30 fps frame sequences in `build/clips`, which the canvas plays |
| `tools_vo.py`, `tools_vo_tighten.py`, `tools_words.py` | record the VO with ElevenLabs, tighten long pauses, get word timings |
| `tools_sfx.py` | the four ElevenLabs sound effects |
| `make.sh` | the whole build |

## Build

Needs Node with `playwright` (Chromium), Python 3 with `numpy`, `scipy` and `Pillow`, `ffmpeg`
and ImageMagick. The recorded voice and effects are kept in `build/vo` and `build/sfx`, so a
rebuild uses no ElevenLabs credits.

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
