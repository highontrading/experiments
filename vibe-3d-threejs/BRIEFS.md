# One thread, one film

Sir sells the Vibe 3D Animator plugin, which makes 3D videos with Three.js. These films go on its page to show what is possible. The direction comes from an Instagram creator Sir likes: fast, epic, game-like shots with one strong idea, where real technique (waves, erosion, breaking stone, god rays) is the star. We take that energy. **We do not copy that creator's scenes, characters, words or format.**

## Do this

1. `cd /home/user/experiments && git fetch origin claude/project-thread-ebtdhv && git checkout -B <your own branch> FETCH_HEAD && cd vibe-3d-threejs && npm install`
2. Read `README.md`, `src/kit.js` and `scenes/rickshaw.js`. Then write `scenes/NAME.js` and `sound/NAME.py` (follow `sound/rickshaw.py`).
3. Look at frames with `./sheet.sh NAME 10,50,90,130,170` early and often. First get the framing and the shapes right, then light, then surfaces. Look at one frame at 1080 wide before the final render. Expect 6 to 10 rounds: this is where the quality is made. For every moving thing look at 6 frames in a row.
4. Render with two browsers side by side (`--shard 0/2 &` and `--shard 1/2`, then `wait`), in the foreground with a 600000 ms timeout; run it again until all frames exist. Then sound, `./finish.sh NAME`, and look at a strip of the finished film.
5. Copy `out/NAME.mp4`, `out/NAME-web.mp4` and `out/NAME-poster.jpg` to `/mnt/project-files/vibe-3d-animator/threejs/`. Commit your scene, your sound script and its `sound/layers` files, and push to your own branch.
6. Post the finished film in your thread with one or two lines, and message the thread "Create Three.js videos from Instagram references" that it is done, with the branch name and anything you are not happy with.

## Rules

- 1080x1920, 24 frames a second, 7 to 9 seconds, with sound. It must be striking in the first second and still read on a phone with no sound.
- Everything is made in code. No AI image or video generators, no downloaded models or photos. Sound: at most 8 ElevenLabs effects through `sound/fx.py`.
- No text in the picture unless your film's brief asks for it. No real brands, no real people, no gods.
- Do not change shared files (`src/`, `render.mjs`, `sheet.sh`, `finish.sh`, `sound/fx.py`, `sound/mixer.py`). If one has a real fault, fix it in your copy and tell the thread above.
- Do not ask Sir questions; decide and go on. No subagents. Speed matters: aim for a finished film within about an hour and a half, and stop polishing when it looks great.

## What makes it look expensive

- Large shape first: one clear subject, strong silhouette, something bright behind something dark. In 9:16 the picture is narrow, so stand further back than you think and leave air above.
- One main light with a direction, one contrasting colour in the shadows, haze between near and far. Backlight water, dust and leaves.
- Weight: things speed up and slow down, overshoot, settle. Impacts get a 2 to 4 frame hold, a camera shake and flying bits.
- Three sizes of detail everywhere. Bevel every edge. Nothing perfectly clean, nothing one flat colour.
- The camera always moves a little, close to things so speed is felt. Two or three shots at most.

## The films

**glider** — "Through the needle". A small red propeller plane with a scarf-wearing pilot races through a deep Himalayan gorge at sunrise, wingtips tearing mist, rolls 90 degrees through a crack in the rock narrower than its wings, and bursts out over a sea of clouds with the whole snow range lit gold. Eroded terrain (carve the height map with a real erosion pass when the scene loads), god rays, snow blown off the ridges, wingtip trails.

**whale** — "The lantern boat". Night, a storm, waves like hills. A tiny wooden fishing boat with one warm lantern climbs a wave. Lightning, and for one flash an enormous whale is seen rising beneath the surface. It breaches beside the boat in slow motion, water pouring off, moon behind it. Summed Gerstner waves with foam on the crests, the boat truly riding the same wave formula, spray, rain, light through the thin tops of the waves.

**guardian** — "It wakes". A ruined temple deep in the jungle, dusty shafts of sun, vines grown by rule. The camera glides in to a heap of mossy carved stones. They tremble, dust falls, the stones lift and lock together into a seated giant stone guardian (an invented creature, not a god), roots snapping, eyes lighting up, and it leans down to look into the lens. A small bird lands on its finger at the end.

**duel** — "Hit stop". Two wind-up tin robots, one scratched yellow, one chipped teal, on a toy-shop floor at dusk between towers of wooden blocks. A charge, a flying kick, four frames of total freeze on contact with sparks in the air, then the shock wave: blocks burst outward, the loser flies through a tower that comes down piece by piece. Precompute the block physics when the scene loads. The winner's key winds down and it falls over.

**bazaar** — "A street in your hand". A square slab carrying a tiny Indian bazaar street (sweets, bangles, tailor, chai, kites, a banyan tree, a cycle rickshaw, washing on lines, a moving water tanker, pigeons) turns once through a full circle while a whole day passes: dawn, noon, golden evening, night with every lamp lit, dawn again. The last frame must run into the first. Tilt-shift focus, rich tiny props.

**controls** — "Buttons you can feel". Five small interface controls as real objects on one tactile panel, each used once, in quick rhythm, each with its own sound: a chunky fan regulator turns (volume), a brass spinning top is pulled and spins (loading), a matchbox slides open and glows (menu), a clay piggy bank swallows a coin (pay), a big jelly button squashes and pops (done). Bright studio colours that suit the site (blue #3E6CEB, pink #E794D0, cream #F2F1EC, yellow #FCEDAE), black outlines not needed. Tiny labels under each are welcome.

**penguins** — "Everybody freeze". A crowd of about sixty tiny round penguins in bright knitted caps slides and waddles over a frozen lake under northern lights while a big sleepy snow-bear has its back turned. The bear turns round: everybody freezes, mid-wobble. One penguin keeps sliding, very slowly, squeaking, all the way past the bear, and bumps its foot. Ice with depth, cracks and a mirror sheen, breath in the air, soft snow.
