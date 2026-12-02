# Proof frame: pure 2D, drawn in code

One still at maximum detail, to show how far the code-drawn cel method goes before committing to a series.
Scene from pitch B, *The Night Exchange* (1948): Ada, the night operator, is about to plug into Line 13.
On the wall, a man's shadow leans in toward hers. Nobody is standing there.

**Outputs:** `out/proof_frame.png` (with caption), `out/proof_frame_clean.png`, `out/proof_frame_details.jpg` (2x close-ups).

## How it is made
- `ink.py`: every line is a filled, variable-width polygon (Catmull-Rom, pressure swell, tapered ends, wobble). No SVG stroke.
- `kit.py`: ticks, dots, dash rows, cracks, wood grain, damask medallions, printed florals, knit, two-bone IK,
  FK finger chains with padded joints/crease ticks/nails, individual teeth.
- `bg.py`, `ada.py`, `fg.py`: the set, the character and the foreground as separate layers. Fixed seeds.
- `compose.py`: layers rasterised at 2x (rsvg-convert), then lit in NumPy: a lamp cone with a hard diagonal edge,
  cast shadows projected from the lamp (hers, and one nobody casts), cool window spill, Line 13 glow,
  warm and cool rim lights, dust motes. Downsampled to 1080x1920 and given the film finish
  (1 px ink soften, unsharp r5/60%, bloom, chroma blur, 2 px channel offset, mottling, lifted brown blacks,
  paper, vignette, luma grain). Captions burned in last.
- Round 2 additions: gouache brush-stroke texture inside fills (per layer, own stroke angle), watercolour edge
  pooling and granulation on the set, contact shadows under every desk object, warm bounce light off the shelf,
  red spill from Line 13, varnish sheen, cool light shafts through the window, desk/body occlusion, painted blush,
  slimmer neck, cardigan folds, denser hair, drawer, directory, ashtray with smoke.
- Palette (`palette.py`): bone #E8DCC0, ink #1E1510, river-night #2E4652, lamp amber #D39A3C, signal red #A8302A.

Render: `python3 compose.py && python3 detail_sheet.py` (needs librsvg2-bin, numpy, scipy, shapely, pillow).
Current cost: about 45 s per frame on 4 cores (2x supersampling), before per-shot caching.
