# VIBE FX: the plugin

All 722 VIBE FX effects packaged as one **Claude plugin** (`vibe-fx`). A buyer installs one zip, runs
`/vibe-fx:setup` once, drops a raw video in and says *"Kintsugi on the intro, Film Leader as a transition"* (or
*"pick premium effects for my coffee review"*). Claude places the effects on their words, matches their colours to
the footage, mixes the designed sound cues, adds captions and an end card, and renders a 9:16 reel.

```
vibe-fx/
  packs/<pack>/            the effect library, one folder per colour pack (source of truth)
    pack.json              name, mood, accent, the backdrop it was designed for
    theme.css              the pack's design tokens
    effects/<id>.js        one effect per file (FX.def), 722 in all
  engine/runtime.js        shared runtime: runs every pack, in reels and in edit mode on any footage
  assets/fonts, sfx        fonts (OFL) and the 69-sound kit
  plugin/                  the Claude plugin source (skills + engine), see plugin/README.md
  tools/build.py           builds plugin web files, catalog, references and dist/vibe-fx-<version>.zip
  tools/fxmeta.py          labels every effect: meanings (what it says), fit (full-body / any shot), still camera, role
  packs/<pack>/templates.json  the library's reels as templates (10 effects each)
  tools/fx_check.py        conversion check: every effect on footage it was not designed for -> ready / beta / fail
  tools/qa/                status.json, report.md, overrides.json (manual review results)
  docs/AUTHORING.md        how to write an effect (the contract every pack follows)
```

## The 7 packs

| pack | name | designed for | accent | effects |
|---|---|---|---|---|
| `noir` | Noir Concrete | dark charcoal / concrete room | ember #FF5A1F | 122 |
| `studio` | Daylight Studio | light grey / white seamless studio | copper #B8703F | 100 |
| `creative-studio` | Darkroom Studio | warm mid-tone studio, wood, plants | vermilion #E4572E | 100 |
| `lounge` | Lamplit Lounge | warm dim living room | lamp amber #FF9A3C | 100 |
| `pink` | Blush Editorial | light blush pink | ember #FF5A1F | 100 |
| `purple` | Violet Hour | deep violet / indigo | saffron #FFB547 | 100 |
| `red` | Rouge Noir | deep red / crimson | champagne #E6CF9F | 100 |

## How an effect adapts to someone else's video

1. **Footage**: the engine cuts the raw video, then for each effect window extracts only the frames that effect asks
   for, runs the AI person matte (MODNet) to get cut-outs and a head/body track, and rebuilds an empty-room plate when
   the effect removes the person. Effects read `k.head` / `k.body`, so anything that follows the person follows *this*
   person.
2. **Params**: every user-facing word or number is a param (`word`, `title`, `value`, `rows`…), filled from what the
   speaker says.
3. **Colour**: `fx-match` reads the footage colour and ranks the packs by how close their designed backdrop is
   (CIELAB, lightness weighted). The edit picks most effects from the top packs, and every effect's accent is
   recoloured to one matched accent (or the brand colour) at serve time.
4. **Render**: each window is rendered frame by frame in headless Chromium at 1080×1920 and laid over the edit, with
   the effect's own sound cues.

## Build

```bash
pip install playwright opencv-python-headless onnxruntime numpy faster-whisper
python3 tools/build.py --web-only        # refresh the plugin's web files + catalog (for local testing)
python3 tools/build.py                   # -> dist/vibe-fx-1.0.0.zip (no licence check: testing only)
python3 tools/build.py --license lemonsqueezy --store-id 12345 --product-id 67890 --buy-url "https://…"
```

Install the zip: Claude desktop → Customize → Plugins → Add → Upload plugin. See `tools/SELLING.md` for the store.

## Conversion check (and adding new effects)

```bash
python3 tools/fx_check.py --video some-raw-clip.mp4               # all effects, ~25 min on 4 cores
python3 tools/fx_check.py --video some-raw-clip.mp4 --only cs_    # one pack, or a comma list of ids
```

Every effect is rendered in edit mode on footage it was not built for (the matte, track and plate are computed once).
Page errors or nothing visible → **fail** (never shipped); not back to clean footage after its window → **beta**.
Then review the contact sheets in `build/qa/sheet_<pack>.jpg` by eye and record anything that only works on the
original reel's framing in `tools/qa/overrides.json` (`{"id": {"status": "beta", "note": "…"}}`). The edit skill
treats beta effects with extra care (always checks them in the preview stills).

New effects: write `packs/<pack>/effects/<id>.js` following `docs/AUTHORING.md` (read user text from `this.params`,
anchor to `k.head`, keep the pack accent literal so it can be recoloured), run the check with `--only <id>`, build.
