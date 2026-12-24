# SOUND FX mono reels

Ten 40 s, 9:16, 60 fps reels in the solid-black look of the first SOUND FX reels: condensed title, white line art, the
real waveform and name of every sound. Each reel is a different format. Signed "by ideabro", and all of them end on the
same card, where "SOUND FX" is typed into a comment field and sent.

There is **no music**: every sound heard is from the bundle (plus its room tone), so nothing needs a music licence.

| reel | format | line under the title |
| --- | --- | --- |
| 01-mute | four edits, each on mute, then with sound | SAME EDIT. SOUND OFF VS ON |
| 02-one-dot | a dot crosses a drawn world, 40 obstacles, 40 sounds | ONE DOT. 40 SOUNDS |
| 03-pads | a sampler, one pad per pack, the counter reaches 283 | 12 PACKS. ONE BUNDLE |
| 04-top-ten | countdown, each use-case word acts out its effect | 10 EVERY EDITOR NEEDS |
| 05-guess | five-round quiz with a timer and a reveal | CAN YOU GUESS ALL 5? |
| 06-layers | waveforms stacked in 3D, solo, then as one hit | HOW BIG SOUNDS ARE BUILT |
| 07-search | the library's search, real results and counts | TYPE IT. HEAR IT |
| 08-edit | sounds dragged onto a timeline, then played back | EDIT WITH ME |
| 09-beat | a circular sequencer, six sounds make a groove | THIS BEAT IS ALL SFX |
| 10-captions | a story told only by captions and line drawings | NO FOOTAGE. JUST SOUND |

```bash
./stills.sh 01-mute 1,5.9,9        # contact sheet of a few moments -> 01-mute/build/sheet.png
./make.sh 01-mute 8.9              # full render -> 01-mute/out/sound_fx_mute.mp4 + cover.jpg (cover at 8.9 s)
```

`core.js` is the shared stage (title, now-playing bar, brand mark, ending), `mono.py` adds the ending's sounds and the
mix (-16 LUFS). A reel is a `timeline.py` (what plays when) and a `scenes.js` (what it looks like).
