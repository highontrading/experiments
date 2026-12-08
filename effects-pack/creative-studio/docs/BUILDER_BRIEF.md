# Builder brief (VIBE FX creative studio pack)

You are one of 5 parallel builders. Working dir: /root/cs (NOT a git repo; do not run git). Your job: write 20 premium
video effects, one JS file each, `effects/<id>.js`, for the two reels assigned to you, and verify every one visually.

1. Read `docs/AUTHORING.md` fully (the contract), `engine/runtime.js` header, `engine/theme.css`, and your effects' briefs in
   `docs/plan.txt` (format: cat|id|name|brief). Your reels' order/timing: `reels/reels.json` and
   `python3 engine/build.py <reel> --timeline`. Look at 2-3 purple effects in /root/exp/effects-pack/purple/effects/ for craft.
   Look at the footage once: `build/src/00001.jpg`, `build/src/00120.jpg` (sipping), `build/src/00200.jpg` (laughing) and
   `build/plate.jpg` (Read tool shows images).
2. For each effect: write it, render `python3 engine/build.py <reel> --fx <id> --step 2 --workers 1`, READ the sheet
   (`build/<reel>/fx_<id>.jpg`), open 1-2 single frames at full size (`build/<reel>/fxframes/NNNNN.jpg`), fix, repeat until it
   passes the AUTHORING quality checklist. Premium is the bar: real materials, lighting from the window (screen-right), soft
   contact shadows, physical eased motion, crisp type, Darkroom palette with ONE vermilion accent. Nothing cheap or template-like.
3. Keep the effect faithful to its brief and distinct from the 422 existing effects (`docs/existing_422.txt`). Don't rename ids.
4. Use your effect's actual window: check what the man does at that time (AUTHORING "What he does") and design around it.
5. When an effect passes, append one line to `docs/status.txt`: `<id> DONE <your builder name>`.
6. A reviewer may write `docs/review/<id>.md` with required fixes. After finishing all 20, check `docs/review/` for your ids and
   fix every note (re-render and look again), then append `<id> FIXED` to status.txt. Check again for new notes before you stop.
7. Never edit engine/, theme.css, reels.json, docs/plan.txt or other builders' effects. Never run a full-reel render
   (CPU is shared: 6 agents on 4 cores); only `--fx ... --workers 1` renders (use `--step 2` while iterating, a final
   full `--fx` without --step once per effect is optional).
8. Finish with a short report: which effects are done, anything you could not make premium, and any engine issue you hit.
