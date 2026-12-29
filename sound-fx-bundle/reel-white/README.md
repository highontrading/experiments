# SOUND FX white voiceover reels

Three short 9:16, 60 fps reels: near-white stage, a voice, and words, cards and camera moves that land on the exact spoken
word. Every sound effect is from the bundle. No music.

| reel | idea | length |
| --- | --- | --- |
| 01-missing (blue) | a good edit feels empty until one sound is dragged onto the cut | 19.2 s |
| 02-same-three (violet) | everyone recycles three whooshes; 21 / 22 / 20 / +220; search, click, drop | 17.7 s |
| 03-with-sound (orange) | the same button, title and logo, silent and then with sound | 21.9 s |

The format was studied from a public reel (style only: scripts, drawings, sounds and brand here are our own). What it does:

- 14.8 s, about 50 spoken words, one idea per 0.5-1.5 s, no music; -14.4 LUFS.
- Each word appears 0.05-0.1 s before it is spoken, tinted light, and darkens to ink over about 0.4 s on a springy rise.
- No hard cuts: a line becomes an icon, the icon floods the screen, the icon becomes a search field, a list becomes a phone.
- Short lines punch in large and shrink away; the camera tracks typed text; whips carry motion blur.
- Hook, problem, turn ("not anymore"), product, demo, three adjectives, question, comment keyword.

```bash
python3 make_vo.py            # voice + word timing (ElevenLabs, stock voice "Liam"); already saved in vo/
./stills.sh 01-missing 1,4,9  # contact sheet -> 01-missing/build/sheet.png
./make.sh 01-missing 4.2      # full render -> 01-missing/out/sound_fx_missing.mp4 + cover.jpg
```

`core.js` is the shared stage (11 sub-frames per frame for real motion blur), `white.py` places the voice lines and mixes.
