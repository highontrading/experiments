# THE THIRTEENTH DOOR — episode worker brief

You are one of several Claude Code sessions producing a 13-episode original horror series for vertical
Shorts (1080×1920, 30 fps). Every frame is drawn in Python code. A **director session** coordinates you,
reviews your work, and sends you fixes. **Quality and consistency with the rest of the series come
before speed.** The look is approved and locked; do not invent a new style.

## 0. Setup (once)
```bash
cd thirteenth-door
apt-get install -y librsvg2-bin >/dev/null 2>&1 || (apt-get update >/dev/null && apt-get install -y librsvg2-bin) \
  || { cp tools/rsvg-convert /usr/local/bin/ && chmod +x /usr/local/bin/rsvg-convert; }   # mirror down: ctypes stand-in
pip install -q shapely scipy
mkdir -p ~/.fonts && cp fonts/*.ttf ../vibe-editing-carousels/assets/fonts/*.ttf ~/.fonts/ && fc-cache -f
```
ElevenLabs is reachable through the proxy (`xi-api-key: proxy-injected`), but **you should not need it**:
your narration (`audio/vo.mp3`, `audio/words.json`) and the shared sound library (`sfx/`) already exist.
Do not generate new audio unless the director asks.

## 1. Read before you write anything
1. `README.md`: the series bible (story, cast, all 13 episodes and their cliffhangers).
2. **The approved look:** view `out/door01_v2_look_1.jpg` … `_4.jpg` with the Read tool. Every frame you make
   must look like it belongs next to these: same ink, same density of detail, same palette, same lighting.
3. Your episodes: `episodes/doorNN/script.txt` and `episodes/doorNN/episode.py` (title, storytelling device,
   dread beats, scares, red caption, end-card text). The narration is final.
4. Engine docs at the top of `shotkit.py`, `epi.py`, `soundkit.py`, `checks.py`.
5. Examples: `legacy/stills_v2.py` (how the approved stills were composed) and `legacy/shots_ep01.py`
   (an older, simpler episode; follow its structure, not its plainness).
6. The drawing kit: `ink.py`, `detail.py` (set dressing), `sets2.py` (hall, bedroom, farmhouse at dusk,
   moving car), `cast.py` (June, Dad, Mom, Pip, June in profile, the Carpenter's eye), `props.py`, `chars.py`.
7. When the director tells you they're ready: `cast_extra.py` (Silas Crowe the Carpenter, Clara as a child
   and as an adult, Sheriff Pell, Miss Avery, old June, ghost()) and `sets_shared.py` (kitchen, pantry, cellar,
   workshop, endless corridor). Until then, build your episode-specific rooms first.

## 2. What you may edit
- **Only your own episode folders:** `episodes/doorNN/` → `local.py` (your episode-specific sets, props and
  storytelling-device drawings), `shots.py`, `sound_plan.py`, and `out/`.
- **Never edit engine files** (`ink rig chars cast props detail sets sets2 palette shotkit epi render
  soundkit checks svgout cast_extra sets_shared`). If you believe the engine needs a change, ask the director;
  do not work around it by copying engine code into your folder and changing it.
- Import engine modules normally; add `sys.path` for your local.py if needed
  (`import importlib.util` or `sys.path.insert(0, os.path.dirname(__file__))`).

## 3. The look (non-negotiable)
- **Palette lock:** only hex colours already used in the engine files, or `palette` constants/`tone()`.
  `checks.py` rejects any new colour.
- **Line:** everything through `ink()`, `shape()` and the `detail.py` helpers: variable-width filled
  polygons, never SVG stroke, never flat untextured areas. Shadows and highlights are hard-edged two-tone;
  texture with ticks, dots and stipple, never hatching.
- **Density:** every set must be as rich as `sets2.hall_static`: wallpaper or wood with age (stains,
  cracks, peeling, cobwebs), several props telling the story, at least three depth layers (foreground
  element, characters, background), and something always moving (flame, dust, drip, swinging lamp,
  pendulum, crows, mist).
- **Lighting:** night scenes use `FX(P.darkness([...pools...]))` with candle/lamp pools placed where the light
  sources are, plus `P.glow(...)` for warm or mould-green spill. Keep detail readable: darkness opacity around
  (0.5, 0.32); the checker fails frames that are too dark.
- **Characters:** the cast rigs only, via `shotkit.person()` / `stand()` (they register faces for the caption
  check). IK hands on props via `hold()` + `hand_over()`; anticipation via `antic()`. 5+ expressions per lead
  exist; use them to act every line. A character's giant candle shadow on the wall (`D.cast_shadow`) is a
  signature image: use it.
- **The storytelling device must be on screen:** your episode's device (blueprints, newspaper clippings,
  typed rules, crayon drawings, typed report, wax cylinder, letter, woodcut journal, countdown clock,
  montage, face-off) appears as a drawn artefact intercut with the scenes, in its own texture, inside the
  locked palette.
- **Every noun in the script gets a visual.**

## 4. Story and motion
- About **28–34 shots** per episode, **2.3–3.5 s** each (the checker allows 1.1–4.8 s), a new action about
  every 1 s, and the camera always slowly pushing or drifting (`cam()`). Let the story *flow*: establish
  where we are before cutting closer; follow the narration line by line; no confusing jumps.
- **Anchor every shot to the narration** with `epi.at("phrase")` / `epi.end("phrase")`, never to
  hand-typed seconds. Shots must tile 0 → `epi.DUR` exactly with no gaps.
- **Shot 1 (Doors 2–13):** a 2–4 s recap of the previous cliffhanger. Name contains `recap`,
  `@shot(..., fx="replay")` (sepia flashback), and include `previously(t)`.
- **Scares:** `episode.py` SCARES phrases get a stutter + red flash automatically. Build up to them (slow
  push, silence) and land them on a strong image (close-up, face, eye, shape in the dark). Use
  `trans="zoom"` into scare close-ups; everything else uses the default `"dip"` (film burn).
- **The cliffhanger image** holds from the last word until `epi.T_TITLE` (END_HOLD seconds). Make it the
  strongest frame of the episode.
- **Last shot:** `@shot(epi.T_TITLE, epi.DUR)`, named `end_...`, returning
  `end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)` with a slow camera.
- **One hidden pause-to-find clue** per episode (2–3 frames or a small detail), noted in your report.
- **Captions** are automatic (1–3 words, lower middle, y≈1385–1495 on screen). Keep faces out of that band.

## 5. Sound
Write `episodes/doorNN/sound_plan.py` with `plan()` returning beds (looped ambience), music cues and
one-shot events from the shared library (`ls sfx/`: knocks, hammering, creaks, footsteps, clock, heartbeat,
wind, room tone, morning, crows, candle, match, pages, pen, typewriter, phonograph, radio static,
whispers, child giggle, toy block, thunder, rain, old car, fire, water drip, saw, crayon, paper,
lantern; music: theme, drone, dread, tender). Time everything with `epi.at(...)`. The series signature
(knocks, whooshes, scare stings, end-card theme) is added automatically; don't duplicate it.

## 6. Process (for each of your episodes)
1. Build `local.py` assets. Render test stills of each new set with a character in it (copy the `frame()`
   approach from `legacy/stills_v2.py`), view them, and improve until they match the reference stills.
2. Write `shots.py`, then run `./make_episode.sh doorNN stills`. View `episodes/doorNN/build/contact_sheet.jpg`
   (and individual stills). Fix framing, readability, faces under captions, empty areas, off-model drawings.
3. Run `./make_episode.sh doorNN check` until it prints **PASS**.
4. **Commit and push** your folder (code + `build/contact_sheet.jpg` copied to `out/`), then message the
   director (see §7) that the contact sheet is ready.
5. Without waiting, render: `./make_episode.sh doorNN frames`, then `sound`, then `mux`. About 25–40 min
   per episode on 4 cores; run it in the background.
6. **Watch the result:** extract frames every 0.5 s (`ffmpeg -i out/<file>.mp4 -vf fps=2,scale=180:320 ...`),
   tile them into a sheet, view it, and fix anything weak (re-render only the affected frame range with
   `python3 render.py frames A B part.mp4` and splice, or re-render everything if needed).
7. Commit the final `episodes/doorNN/out/doorNN_<slug>.mp4` (must be under 100 MB; it will be about 50–70 MB)
   and push.
8. Apply any fixes the director sends, then re-check, re-render and re-push.

## 7. Reporting to the director
Director session id: **session_01SGFKi4RNoamEBTPcz2oBdi**. Use the `send_message` tool
(claude-code-remote) with that `session_id`. Keep messages short:
`DOOR 05: contact sheet pushed (branch X, commit abc123). Checks PASS. 31 shots, 79s. Rendering now.`
and at the end:
`DOOR 05: FINAL pushed (episodes/door05/out/door05_the-drawings.mp4, 62 MB). Weak spots: ... Hidden clue: ...`
Commit early and often. If you are blocked, message the director instead of improvising around the rules.
