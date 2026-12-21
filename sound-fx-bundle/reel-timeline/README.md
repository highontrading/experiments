# SOUND FX timeline reel

Layout after a reference reel the user shared (big condensed two-line title, an edit timeline of audio clips with a
playhead, a small signature at the bottom), rebuilt on a solid black background with white details and a small
`@ideabro.studio` watermark.

- Title: "SOUND EFFECTS" in Bebas Neue, the playing pack's name as the second line.
- Timeline: three tracks of clips scrolling right to left at 300 px/s; each clip's width is its sound's length and
  it shows that sound's real waveform. A clip lights up while it crosses the white playhead, which is exactly when
  its sound plays; the played part of the waveform turns bright.
- Under it: the playing sound's name and length, then `link in bio` at the end.

Audio and timing come from `../reel-minimal` (29 sounds, no music, -16 LUFS); the first 1.2 s of silence is trimmed so
a clip is on screen from frame one. 9:16, 1080x1920, 60 fps, 31.35 s.

| file | what it is |
| --- | --- |
| `out/sound_fx_timeline.mp4` | the reel |
| `out/cover.jpg`, `out/caption.txt` | cover frame and post caption |
| `stage.html`, `stage.js` | the picture as `renderAt(t)` |
| `render.js`, `make.sh` | renderer (`--offset` trims the start) and build |
