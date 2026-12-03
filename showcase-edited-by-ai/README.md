# "EDITED BY AI": Vibe Editor plugin showcase (v2)

One raw talking-head clip, edited into 4 premium styles, then placed into a 3D card-deck ad.
The ad comes in **4 background colourways**.

## Showcase ads (1080×1920, 60 fps, 12.5 s, silent stereo track, so you can add your own music)

| File | Background |
|---|---|
| `edited-by-ai-showcase-black-60fps.mp4` | Deep black fluted glass, warm-white and cool-white lights (studio, monochrome) |
| `edited-by-ai-showcase-purple-60fps.mp4` | Rich purple fluted glass, violet and pink lights |
| `edited-by-ai-showcase-white-60fps.mp4` | Pearl-white fluted glass, black-chrome headline with a purple extrusion |
| `edited-by-ai-showcase-combo-60fps.mp4` | Black at the top melting into deep purple, white and violet lights |
| `posters.jpg` | All 4 colourways side by side (frame at 9.8 s) |

## The 4 edits (`reels-v2/`, 1080×1920, 30 fps, voice and sound effects, no music)

| File | Style |
|---|---|
| `noir-studio.mp4` | Dark studio grade, small clean white captions with orange keyword, "CONTENT" behind the head, clean white UI cutaways (views card, "2 seconds" stay/scroll bar, 1× vs 10× bars), zoom-blur transitions |
| `blue-glow.mp4` | Deep blue backdrop and blue rim light, sans + italic serif captions, giant serif "reels" behind the head, search bar typing, "2s" timer ring, live views dashboard counting to 12K, streak-blur transitions |
| `warm-pictogram.mp4` | Warm film look, bold yellow condensed captions, black pictogram cutaways on paper (phone with falling views, hourglass with running sand, growth chart), push-blur transitions |
| `peach-social.mp4` | Soft peach/cream social look, white sans + serif captions, serif "content" behind the head, creator orbit, "2 sec" tile, raw vs edited pillars, cards slide up as transitions |

## Rebuild

Edits (needs `plate.mp4`, `mattes.npy`, `words.json`, `base.mp4` made from the raw clip; see the script header):
```bash
python3 reel_styles.py --style 1 --dir <work dir> --out reels-v2/noir-studio.mp4
```
Showcase (`--theme black | purple | white | combo`):
```bash
python3 build_showcase.py --theme black --reels reels-v2/noir-studio.mp4 reels-v2/blue-glow.mp4 reels-v2/warm-pictogram.mp4 reels-v2/peach-social.mp4 --out edited-by-ai-showcase-black-60fps.mp4
```
Copy text (comment, tag, headline, prompt, pill, card labels) is in the `COPY` dict; colourways are in the `THEMES` dict.
Reel audio is muted inside the ad.
