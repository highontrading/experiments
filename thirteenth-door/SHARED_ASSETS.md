# Shared characters and rooms (cast_extra.py, sets_shared.py)

Use these for every recurring character and shared room, never local copies. Examples of each, rendered:
`tools/central_test.py` (run it to regenerate them) and the sheets in `out/shared_assets/`.

```python
import cast_extra as X, sets_shared as SS
X.register()            # adds the rigs below to shotkit.RIGS so stand("silas", ...) / person("pell", ...) work
```

## Characters (all built with chars.human(); C.person / C.reach / place / hold work as for June and Dad)
| rig name for stand()/person() | builder | leg | expressions | notes |
|---|---|---|---|---|
| `silas` | `X.silas_rig()` | 232 | calm, kind, grief, stern, weep | about 10% taller than Dad; long dark beard streaked grey, pencil behind the ear, leather apron and tools, braces. Hammer in hand: `C.person(rig, pose, e, hand="hammer")` |
| `clara_child` | `X.clara_child_rig()` | 104 | June's 7 (calm curious shock scared brave awe sleep) + sad | 1882, June's face with a centre parting, brown dress, pinafore |
| `clara_adult` | `X.clara_adult_rig()` | 150 | calm, worried, sad, ghost | 1904: bun, high lace collar, cameo, freckles; `ghost` has blank eyes and pale skin |
| `pell` | `X.pell_rig()` | 176 | neutral, doubtful, stern | Sheriff Pell |
| `avery` | `X.avery_rig()` | 150 | calm, pale (alias afraid), whisper | Miss Avery, librarian |
| `old_june` | `X.old_june_rig()` | 140 | calm, afraid | use pose `X.OLD_JUNE_POSE` for her stoop |
| `whitlock_father` | `X.whitlock_father_rig()` | 184 | calm, stern, haunted | 1882, mutton chops |
| `whitlock_mother` | `X.whitlock_mother_rig()` | 150 | calm, worried, ghost | 1882, the mother the house took |

- `X.silas_back(lift=0..1)`: Silas seen from behind at a bench (origin = feet); animate the hammer with `lift`.
- `X.silas_silhouette(pose=None, expr="stern", hammer=True, col=INK, op=1.0, fid=...)`: a black cut-out (hip at 0,0).
  Every silhouette in a frame needs its own `fid`.
- `X.ghost(svg, opacity=0.55, fid=None, tint="bone"|"mould")`: the lost-soul look. **Ghosts go in the FX layer, after
  the darkness**, otherwise night darkness swallows them: `FX(SS.kitchen_fx(t, True) + X.ghost(svg, fid="g1"))`.
- Close-up heads: `X.silas_head(e)`, `clara_child_head`, `clara_head`, `pell_head`, `avery_head`, `old_june_head`,
  `whitlock_father_head`, `whitlock_mother_head`. If you place a head yourself, register it with
  `shotkit.add_face(x, y, r)` so the caption checker sees it.

## Rooms (each returns the backdrop for BG(...); `*_fx(t)` gives a ready-made darkness + light layer for FX(...),
`*_lights(t)` the raw light pools for P.darkness). All span x -900..1980. `SS.FLOOR` / `SS.STAND` hold floor lines and
suggested feet / adult scale.
| set | floor y | feet y / adult scale | layout | moving parts |
|---|---|---|---|---|
| `SS.kitchen(t, night=False, drawings=None)` | 1450 | 1720 / 0.80 | pantry door x≈-620, window and sink x≈-150, shelves, pinned drawings around (395, 880), table x≈440 (top ≈1300), stove x≈1000, **door three** x≈1240 half behind the stove, dresser and an Oct 1931 calendar right | pans swing, firebox flicker, kettle steam, pump drip, lamp, sunbeams + dust (day) |
| `SS.pantry(t, strip=0.35)` | 1450 | 1760 / 0.86 | facing the closed door x≈660, jar shelves both sides, sacks | light crack under the door, swaying onions; `strip` = how far the loose wallpaper has peeled |
| `SS.cellar(t)` | 1460 | 1740 / 0.80 | stairs from upper left to x≈40, workbench x≈640, **door four** x≈1175, barrels and coal right | lantern swings from (360, 360), pipe drip at x≈860, dust |
| `SS.workshop(t, name=None)` | 1440 | 1720 / 0.80 | bench x 150..930 with a door laid flat on it, tool board x 110..1010 (the hammer's outline is empty) | lamp, sawdust; `name="JUNE"` carves letters into the flat door |
| `SS.corridor(t, depth=12)` | 1620 | 1560 / 0.92 | one-point perspective, vanishing point (540, 1010), numbered doors both sides, door 5 ajar leaking mould green | green pulse, dust; `SS.corridor_place(Z, X)` → (x, feet_y, scale) to put someone at any depth (620 per door pair) |
| `SS.photo_1882(t=0, age=1.0, faces=("calm","calm","calm"))` | | | THE Whitlock photograph (700×1000 card, origin at centre): father standing left, hand on Clara's shoulder; mother seated right; Clara centre, on the porch; foxing, water ring, bent corner. `faces` = (father, mother, clara), e.g. ("haunted","ghost","scared") for a wrong copy. Put it in the character layer for crisp close-ups. | `t` moves a glint across the print |

- Kitchen drawings: `SS.pinned_drawings(drawings, x, y)` takes up to 4 svg strings (150×120 sheets centred on 0,0);
  `SS.crayon_drawing(k)` gives the defaults.
- Reusable props: `jar plate_on_edge cup iron_pan ladder_chair oil_lamp(t, lit) sack saw chisel hammer plane mallet
  square brace_drill shavings sawdust lantern barrel plank_door half_door(stage) stove kettle steam flame beadboard
  plank_wall stone_wall flagstones joists tool_wall dresser`.

Reference stills: `build/central/still_{kitchen,kitchen_night,pantry,cellar,workshop,corridor,photo}.jpg`,
`build/central/cast_sheet.png`, `heads.png`.
