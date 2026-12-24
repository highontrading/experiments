# How to make one part of "The Village Under the Lake"

One thread makes one part, from the plan to the finished video. The story, the narration, the shot plan, the people, the places, the props, the sound library and the film tools are finished. What is left for each part is directing its shots in code (`src/parts/NN.js`), its sound (`cut/NN.py`), the render (about 5 hours) and the check.

Sir has approved the look, the voice and the story, and has asked for all ten parts **without being asked anything**. So: no questions, no decision cards. Make the choice yourself and go on.

## 1. Set up (about 5 minutes)

```
cd /home/user/experiments
git fetch origin claude/project-thread-4djvhl && git checkout -B <your own branch> FETCH_HEAD
bash village-under-the-lake/setup.sh          # unpacks scans, people and three.js from the shared folder; about 1.4 GB
cd last-bus-3d && bash contact.sh 01 1,3,16   # test: gives build/look/01.jpg in about a minute. Look at it.
```

Never push to `claude/project-thread-4djvhl`: that branch belongs to the thread that makes Part 1. Push your part to your own branch.

## 2. Rules

- **Everything is made in code.** No AI image or video generators (Higgsfield and the like), for anything.
- **No spending, and no ElevenLabs calls.** The voice and all 75 sounds are recorded: `audio/NN/vo.mp3`, `sfx/`. If a sound is missing, build it from what is there (`cut`, `low`, `gain`, layers).
- **Do not change shared files** (everything in `last-bus-3d/src` except your own part, and `film.py`, `mix.py`, `plan/`). Ten parts must look like one film. Things that only your part needs go in `src/parts/NN.js` or `src/parts/NN-*.js`. If you find a real fault in a shared file, fix it in your own copy, keep it small, and tell the thread that makes Part 1 what you changed.
- The narration and the plan's times are fixed. The picture may differ from the plan's words when another framing tells the same thing better, but the place, the light and the story point stay.
- Horror by what is left out: no gore, no bodies, nobody hurt on screen. Meeru (4) and Chotu (8) are always in ordinary full clothes. Meeru is never seen in danger: she is held high above the water, calm. The nine people are kind.
- No real people, no gods or holy figures. No readable real brands.
- Nothing is published anywhere. The finished video goes in the shared folder and nowhere else.

## 3. The order of work

1. Read `plan/NN.json` (exact times, words, picture, light), `src/parts/01.js` (18 finished shots: the model to follow), the comment at the top of `src/play.js` (what a shot can hold), `src/moves.js` (sitting, walking, squatting, phone at the ear, torch, lamp, rowing) with `src/parts/moves-test.js`, and the comments in the set files you need.
2. Write `src/parts/NN.js`: **one shot for every line of the plan, in the same order**.
3. `bash contact.sh NN [3,6-8]` draws two moments of each shot (about 2 minutes for all). Look at every picture at a good size, fix, and look again. Expect three to five rounds. This is where the quality is made.
4. For every shot where somebody moves, look at 5 or 6 moments in a row: `xvfb-run -a node render.mjs --page play.html --query part=NN --out /tmp/look --width 432 --samples 6 --frames 240,250,260,270,280`.
5. Write `cut/NN.py` (see `cut/01.py` and the top of `mix.py`).
6. `python3 film.py preview NN` makes a rough moving version with sound and titles (about 7 minutes). Look at strips of it, and check that sounds land on their pictures.
7. `bash village-under-the-lake/snap.sh`, then `cd ~/snap/village-under-the-lake && setsid nohup python3 film.py render NN > /tmp/render.log 2>&1 &`. Two browsers at once is the best this machine can do: 7 to 10 s a frame, about 5 hours. Do not run heavy tests beside it.
8. The render keeps every finished frame and copies each finished shot to `/mnt/project-files/village-under-the-lake/parts/NN/shots/`. **If it stops, run the same command again: it goes on where it was.** Programs left running may be stopped a few minutes after a turn ends, so stay in the turn and wait in steps, for example `timeout 580 tail --pid=<pid> -f /dev/null; tail -1 /tmp/render.log` with a command timeout of 600000. Keep the checklist fresh meanwhile.
9. When the first two or three shots are done, look at real frames at full size. A fault found then costs minutes. `film.py render NN --redo 5,7` draws shots again after `snap.sh`.
   If your render began before 24 December, 20:20 UTC: take the newer `render.mjs`, `src/play.js`, `src/stage.js`, `src/lake.js`, `src/village.js` and `film.py`, run `snap.sh`, then `film.py mend NN` once in the snapshot (it throws away only the pictures that the old tools drew wrong: flickering watch room, first pictures, hills), then `film.py render NN`.
10. `python3 film.py finish NN` adds captions, title, light counter, end card and sound, and writes `parts/NN/the-village-under-the-lake-part-NN.mp4`. Check length, loudness, a frame from every shot, the captions and the end card. Then tell the coordinator it is ready.

## 4. What makes it look like cinema

- **One idea a shot, seen at once on a phone.** The picture is 9:16. Captions sit in the lower third (from about 66 % to 78 % of the height), so keep faces and hands above that.
- **Nobody is a silhouette unless the plan says so.** Night is dark blue with one warm light, but faces must read on a phone. If a contact picture looks too dark, raise `exposure` for the shot (1.5 to 2.6 is normal on the lake at night), or give the shot a light.
- **Always something moving:** a slow push or slide of .1 to .4 m, breath, flame, water, steam. Locked shots need life inside the frame.
- Close shots: `fov` 24 to 38, `aperture` .004 to .008. Wide: `fov` 42 to 50. Faces from 20 to 45 degrees to the side with the light on the far side are best. Avoid the camera closer than .45 m to a face, and avoid lit faces straight from the front.
- A torch burns out anything near it. For a face 1 to 2 m away use `power` 3 to 12; for a wall 5 m away 26 to 55.
- Cut on movement. If two shots in a row have the same size and side, change one.
- Hands: use `moves.js` where you can. Otherwise look closely at every hand; `palm` is where the palm faces, `dir` where the fingers point, `curl` 0 to 1.1.

## 5. People

`cast: { meera: t => ({ at, turn, look, face, handR, .. }) }`; everything they can do is listed above `class Actor` in `src/rig.js`. Heights: Meera 1.54, Aaji 1.47, Chotu 1.2.

| key | who |
|---|---|
| `meera` | 30, her father's canvas jacket, red shawl, plait |
| `baba` | old night watchman, white kurta, one scar. `{ rig: 'baba', as: 'youngbaba' }` is 1998 |
| `rane` | dam engineer, raincoat, glasses, grey moustache. `as: 'youngrane'` is 1998, in a suit |
| `aaji` | Savitri, old, white saree · `joshi` postman's coat, glasses · `chotu` boy |
| `aai` | the mother, young, green saree · `meeru` Meera at four · `constable` cap low |
| extra villagers | `{ rig: 'aai', as: 'aai2' }`, `aai3`, `{ rig: 'baba', as: 'baba2' }`, `baba3` (names in `src/person.js`, near `LOOKS.aai2`) |

`a.aaji.shadow(false)` in `enter` for the shore people (Aaji, Joshi, Chotu and the other families) in every shot on land, in every part: **they never cast a shadow, and it is never explained.** Meera, Baba, Rane and the constable always do. `rig.hold('R', thing)`, `rig.attach('foot.L', thing)` put things on people. The narration is Meera's, so she speaks with a closed mouth except where the plan says she talks; other people's lips move with `face.open` while their line is said (`talk` in `01.js`).

## 6. Places

`set:` and `opt:` choose them; the same `opt` twice is the same copy. Read the comment above each builder for sizes and for what can be moved.

| set | file | notes |
|---|---|---|
| `lake` | village.js, shore.js | lake, shore, ten houses, dam road, steps to the water, watch room from outside. `opt.sky`: night, dawn, grey, day, evening, dusk, storm, gathering. `opt.ruined: true` is the dead village of Part 7. `w.night(n)` = n lights under water, 10 - n bulbs on shore. `w.front(n, x, z, up)` = a point in front of house n. `w.stand(x, z)` = a point on the ground. `w.dam`: landing, post, wheel, hatch, gap in the railing. The dam road is y 12, z 41.5 to 46.5. `w.boat`, `w.board`, `w.stove`, `w.broom`, `w.rain.amount`, `lightning()` |
| `watch` | watchroom.js | the watch room inside. `w.night(n)` (await it), `w.lantern(k)`, `w.phone.ring(t)`, `w.phone.hand`, `w.chair`, `w.shawl`, `w.book`, `w.log`, `w.serve(x, z)`, `w.time(h)`, `w.view` |
| `street` | village.js `drowned` | the street under the water. `w.street.setLit(n or [list])`, `houses[i].level`, `.door`, then `refresh()` |
| `village` | sets.js | the same street in air, whole: 1998, and what Meera sees at the bottom. `opt.level` / `w.level(h)` metres of water over the ground; ground at y = -level |
| `house` | inside.js | `opt.kind`: joshi, six, dust, ten; `opt.time`: dawn, grey, day, dusk, night |
| `bedroom` | inside.js | Baba's room, cot, tin trunk (`w.trunk.slide / lid / lock / anklet`) |
| `tunnel` | inside.js | inside the dam. `w.level(h)` floods it, `w.p(x, y, z)` for camera points, `w.door(k)`, `w.outside(k, flash)`, side passage at z -20 to the ladder |
| `foot` | inside.js | the valley side of the dam and the iron door |
| `road` | inside.js | the hill road and the jeep. `opt.sky`: dawn, day, evening |

In the plan, `crest` and `shore` mean places on `lake`, and `boat` means the boat on `lake`. `src/props.js` has the torch, brass lamp, tea, notebook, pages (`WRITING`), pencil, marbles, anklet, dinner, photo frame, ribbon, school bag, newspaper, padlock, steam.

## 7. Clues and special pieces, part by part

The lights count up: n under the water and 10 - n on the shore. `LIGHTS` in `cut/NN.py` drives the counter on the picture.

| Part | Must be seen | Pieces to make for this part |
|---|---|---|
| 2 Wrong Number | Only Meera has a shadow on the shore. Night 1 (nine bulbs) | drop of water from the receiver, wet ring on the desk |
| 3 Forty Feet Down | The drowned street stands in the same order as the shore houses. Nights 2 and 3 | Joshi at his table in house one with the newspaper, coat and hair drifting slowly; stars in still water |
| 4 The List | The six bulbs and four lights go out in the order of the list. Rane has a shadow | rubbed pencil letters coming up (`WRITING.rubbed`, k 0 to 1), chain and lock on the boat post, falling lake |
| 5 One Anklet | A small "chan, chan" before the trunk opens. Night 5 | running camera with nobody there, breath in cold air |
| 6 Number Six | School bag marked 1998 on the nail. Night 6 at the end | ribbon from wrist to wrist, then empty and wet; footprints lit by a low torch |
| 7 Ten Locked Doors | Meera and the constable both have shadows. Red ribbon in the child's hair in the photo | the photo turned over: "Meera, four years" in blue ink |
| 8 Inside the Wall | Baba's torn page sticks out of Rane's pocket. Night 9 | 1998: minister's banner and bulbs on the dam, young Rane at the wheel, water coming up the street |
| 9 Nine Lamps | A tenth lamp already burns on the water behind Rane when he steps back. Nobody touches him | water rushing through the tunnel, nine people with nine lamps in the rain, the fall seen only as a hand and a splash |
| 10 The Tenth Lamp | Meera wears both anklets in the last watch room shot. Rane's light is white, the others are warm | names cut in stone with flowers, floating hair and cloth, the last wide shot where every window goes dark |

First and last shots matter most: the first two seconds must stop a thumb, and each part ends on a hard cut to black at the plan's last moment (the end card follows by itself).

## 8. Sound

`S(n)` / `E(n)` are the start and end of shot n, `W('word', n)` when a word is spoken. Every shot needs a place under it (`bed`), every visible action a sound (`hit`), and the music must breathe: `dread` for fear, `wonder` for the lake and memory, `chase` only for running. Use `hush` before the biggest moment of the part. The phone voice is already treated. The theme on the end card is added by the tool.
