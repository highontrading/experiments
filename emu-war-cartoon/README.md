# The Great Emu War — a 60-second vintage ink cartoon

A vertical short (1080×1920, 30 fps, 60.0 s). Every frame is drawn in code: no image or
video generators, no stock, no photos. The narration is ElevenLabs (`eleven_v4_turbo`,
voice "George"). Music and all sound effects are synthesised in NumPy.

**Deliverable:** `out/emu_war.mp4` (v2)

### v2 ("free pass") changes
- **Pacing:** narration time-compressed 10% (pitch kept), plus 11 silent gag beats (5.6 s) where the
  jokes land: the spring boing, the gulp, the barrel peck, the Major spinning alone, the punchline hold.
- **The Chief:** one recurring rival emu (lopsided crest, chipped beak, scar, red neckerchief) who stares
  down the Major, eats the farmer's hat, eats the Major's bush disguise, pecks the gun, runs backwards past
  the truck, wins the medal and winks at the end. The crowd now varies per bird: neck length, head size,
  leg length, crest, eyelids, body shape.
- **Acting:** two-bone IK so hands really grip the gun, phone, receiver and wrench. Anticipation squash
  and overshoot stretch on every big move, smear arcs on the salute, contact/passing walk cycles with lean
  and bob, bird head-pump on emu walks.
- **Vintage look:** characters animate on twos (15 drawings/s) under a smooth 30 fps camera. Sets render
  as a separate painted watercolour layer (softened, pigment granulation, pushed back) under crisp cel
  characters with a soft contact shadow. Paint fills sit slightly off the ink line like hand-painted cels.
  Faded grade and a rounded film gate.
- **Gags:** a new ambush (the Major disguised as a bush, eaten by the Chief), the Chief pecking the barrel,
  emus chasing the second retreat, a tiny Major fleeing around the globe, and the punchline split into a
  drumroll close-up and the medal wide shot.

## Titles (pick one)

1. **He Brought Machine Guns to a Bird Fight**
2. **How the Army Lost a War to Emus**
3. **He Declared War on Birds and Lost**

## Script (118 words, VO 56.3 s)

> The machine gun jammed. A thousand emus... just staring at him.
> Australia, nineteen thirty-two. Twenty thousand emus invaded the wheat farms and ate everything in sight.
> So the farmers called in the army.
> The army sent one major. Two soldiers. Two machine guns. Ten thousand bullets.
> He set an ambush. A thousand emus walked right in. And then... well. You saw.
> The emus simply... split up. So he bolted a gun onto a truck. The emus outran the truck.
> The newspapers laughed. The army retreated. Came back. Retreated again.
> Final count: nearly ten thousand bullets. About ten for every emu.
> The major said, with soldiers like these birds, he could face any army on Earth.
> Officially... the emus won.

### Fact flags (what I could not verify, or simplified)

- **"A thousand emus" at the jam.** Contemporary accounts say about 1,000 emus came toward
  an ambush near a dam on 4 Nov 1932, and the gun jammed after roughly a dozen were killed.
  "Just staring at him" is comic licence.
- **"Twenty thousand emus."** This is the commonly cited contemporary estimate, not a count.
- **"Ate everything in sight."** Exaggeration. The emus ate and trampled wheat crops and broke fences.
- **"Ten thousand bullets."** 10,000 rounds is the figure usually given for the ammunition supplied.
  The "9,860 rounds / 986 kills" claim (≈10 per emu) comes from the Major's own report and may be inflated.
- **"Retreated. Came back. Retreated again."** Withdrawn 8 Nov, redeployed 13 Nov, withdrawn again
  10 Dec 1932. Compressed for the gag.
- **The Major's boast** is paraphrased from a widely quoted line about the birds' "bullet-carrying
  capacity" facing "any army in the world." The wording varies between sources.
- **"Officially... the emus won."** No body ever declared a winner. It is the popular verdict, not
  an official record.
- **The Major on screen is an invented cartoon character**, not a likeness of the real officer.

## Design sheet

**Locked palette (5):** paper `#EFDDB4` · sepia ink `#2A1A10` · ochre `#D3973A` · brick `#B4442C` ·
eucalyptus teal `#4E8577`. Each colour has exactly one shadow and one highlight tone (`palette.py`).
Captions use `#FFD23A` with a sepia outline (UI layer only).

**Cast** (`chars.py`, all jointed cut-out rigs with fixed seeds):
- **The Major** — potato head, walrus moustache, red bulb nose, slouch hat with the brim pinned up,
  belly, medals. 8 expressions: smug, angry, shock, panic, sad, grin, proud, side-eye.
- **Private Loft / Private Stub** — tall-thin and short-round. 5 expressions each.
- **The Farmer** — beard, overalls, straw hat (and a bald variant once an emu eats the hat).
- **The Emu** — deadpan hooded eye, teal neck, shaggy umber body. 8 expressions: stare, smug, shock,
  laugh, wink, eat, side, sad. Procedural walk/run cycles, plus neck forward kinematics so props
  (helmets, a hat in the beak) sit exactly on the head.

**Sets** (`sets.py`): outback road, wheat farm with spinning windmill, army tent with swinging lantern,
map of Australia, newspaper burst, chalkboard, starfield globe, victory stage with bunting. Each set
has hard-edged two-tone light and something always moving in the background.

## Shot list (28 shots, ~2.1 s average, whip-zoom between all of them)

Times below are the first cut's. `timeline.remap()` maps them onto the v2 timeline
(`python3 -c "import shots"` lists the current ones).

| # | time | shot |
|---|---|---|
| 01 | 0.00 | Cold open: the Major firing the Lewis gun. It jams, a spring boings out |
| 02 | 2.35 | Rows of emus staring, heads tilt in unison, one blinks |
| 03 | 4.10 | The Major sweating. An emu head slides in. Gulp |
| 04 | 6.05 | Map of Australia, pin drops on WA, "1932" calendar slams in |
| 05 | 8.85 | The horde marches across the wheat farm |
| 06 | 11.85 | Emus peck the wheat, swallow a straw hat and eat a fence post |
| 07 | 13.95 | Bald farmer yells into a candlestick phone, an emu finishes his hat |
| 08 | 16.50 | One major pops in and salutes, medals glint |
| 09 | 18.75 | Two soldiers pop in, two machine guns drop into their arms |
| 10 | 21.45 | A "10,000 ROUNDS" crate slams down and bullets spill |
| 11 | 23.45 | The ambush: the Major disguised as a bush. The Chief strolls up and eats a clump of it |
| 12 | 25.25 | Gun-barrel POV as emus stroll in. The Chief stops, stares, then pecks the barrel. BONK |
| 13 | 27.70 | Sepia replay of the jam, the Major droops, an emu winks |
| 14 | 30.40 | The flock bursts in all directions, the Major left spinning |
| 15 | 33.05 | Bolting the gun onto a truck: clank, clank, thumbs up |
| 16 | 35.70 | The chase: emus outrun the truck, one runs backwards, bored |
| 17 | 37.95 | Newspaper spins in, "EMUS 1 ARMY 0", the paper laughs |
| 18a–c | 39.75 | Retreat (sad trombone) / come back (whip-pan) / retreat again (panic) |
| 19a | 43.85 | Chalkboard "FINAL COUNT" with tallies |
| 19b | 45.40 | Mountain of spent bullets, an empty 9,860 crate |
| 20 | 47.10 | One emu with ten bullets popping in around it |
| 21 | 49.35 | The Major's boast at the lectern, a bubble of emus in helmets |
| 22 | 52.20 | Helmeted emu army marching around the globe |
| 23a | 54.40 | "Officially...": drumroll close-up on the Chief atop the podium, the Major side-eyeing |
| 23b | 56.21 | "...the emus won": medal, fanfare, confetti. The Major takes 3rd |
| 24 | 57.95 | Tag: the emu winks, iris out |

## Pipeline

```
script -> ElevenLabs TTS (with timestamps) -> Whisper (faster-whisper small.en) word times
       -> atempo 1.1 + gag gaps (timeline.py), re-verified with Whisper on the final VO track
Python -> SVG (ink.py: variable-width filled polygons, never SVG stroke)
       -> rsvg-convert, two layers: painted backdrop + cel characters (on twos)
       -> Pillow/NumPy finish (watercolour BG, contact shadow, soft ink bleed, whip blur, bloom,
          faded grade, paper, vignette, film gate, grain, flicker, gate weave, sepia replay, iris)
       -> captions burned last
       -> FFmpeg (x264) + sound.py mix (VO + synthesised music/SFX, ducked) -> loudnorm -14 LUFS
```

```bash
./make.sh stills   # build/contact_sheet.jpg, one still per shot
./make.sh          # full build -> out/emu_war.mp4  (~10 min on 4 cores)
```

| File | What it is |
|---|---|
| `ink.py` | the dip-pen line, shapes with one shadow and one highlight tone, dot/tick texture |
| `palette.py` | the locked palette and its tones |
| `rig.py` | jointed cut-out rigs, spring-overshoot keyframes |
| `chars.py`, `props.py`, `sets.py` | cast, props, sets |
| `shots.py` | the 28 shots as functions of time, with camera drift and push |
| `timeline.py` | VO placement, Whisper word times, hand-chunked 1–3 word captions |
| `render.py` | compositing, whip transitions, finishing pass, captions, encoder |
| `sound.py` | synthesised march, sad trombone, SFX, ducking, crackle |
| `audio/` | the ElevenLabs narration, its alignment, Whisper words |
