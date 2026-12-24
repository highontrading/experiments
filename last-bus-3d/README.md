# The Last Bus, 3D test shot

Ten seconds, vertical 1080x1920, 24 fps. Bus 4417 reaches milestone 13 in rain and fog while a woman waves.
Rendered with Three.js. No image or video generators are used.

```
npm install
pip install numpy scipy numba
npm run setup      # downloads the CC0 scans, then simulates the woman's saree (about 5 minutes)
npm run film       # renders 240 frames, mixes the sound, writes out/milestone-13_test-shot.mp4
```

`node render.mjs --out look --frames 60,184,215 --width 540 --samples 4` gives quick stills.

## Speed test
`python3 build_speedtest.py` packs three real frames into a page that times a computer's graphics card, in `build/speedtest/`, and
zips it to `out/last-bus-speed-test.zip`. `server-test.mjs` inside it runs the same test on a server without a screen.

## How it works
| File | Job |
|---|---|
| `src/story.js` | Timing, blocking, the bus's motion and the three camera set-ups |
| `src/film.js` | The film camera. Each frame averages many passes that differ in time, lens position and lamp position, which gives motion blur, focus and soft shadows |
| `src/atmosphere.js` | Fog lit by the headlights with real shadows, rain and splashes |
| `src/ground.js` | Wet road with puddles, ripples and reflections, plus the verge and hillside |
| `src/set.js`, `src/bus.js` | Milestone, barrier, tree, plants, rocks and bus 4417 |
| `src/figure.js`, `bake_figure.py` | The woman: a posed MakeHuman body with simulated cloth |
| `sound.sh` | Mix made from the Last Bus sound effects in `sfx/` |

## Sources
Scanned surfaces, plants and rocks: [Poly Haven](https://polyhaven.com) (CC0). Body, skin and hair: MakeHuman (CC0) through the
npm package `ara3d-data`. Sound effects: the 2D series' own library.
