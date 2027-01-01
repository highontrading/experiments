# Camera

`shots([{ time, eye, target, lens, focus, aperture, ease, shake, hand, roll }, ...])`. Each value is one value or `[from, to]`; `eye` and `target` also take three or more points for a curve. For anything else write `camera: t => ({ eye, target, lens, focus, aperture, roll })`.

`lens` is the angle across the short side of the picture, so a shot works in every format.

| Shot | lens | aperture |
|---|---|---|
| product, food, jewellery | 18 to 27 | .05 to .12 |
| character, small scene | 25 to 34 | .03 to .07 |
| street, landscape, big things | 38 to 55 | 0 to .03 |
| miniature look | 15 to 22, camera high | .15 to .3 |

## Choose one move per shot

| Move | How | Says |
|---|---|---|
| push in | 10 to 25 percent closer | look at this |
| pull back | the reverse | here is the whole thing |
| slide | eye and target move sideways together | there is depth here |
| rise or sink | eye moves up or down, target stays | big, or intimate |
| short arc | eye moves 10 to 30 degrees round | see its shape |

- The camera is already moving on the first frame and has not stopped on the last (`ease: 'glide'`, the default). Use `'inOut'` only between two holds.
- The whole journey is small. If you notice the move before the subject, halve it.
- Low camera makes the hero big. Slightly high and far makes it a toy.
- Follow an action a little late, never early: `target` reaches it 0.1 s after it starts.
- `hand: .006` is a calm person holding the camera. `shake: [[1.4, .15]]` is for a real impact only, .1 to .3.
- `focus: [x, y, z]` is the point that is sharp. Without it the target is sharp.
- Cut between shots only on movement or sound, and change size or angle clearly. One shot is usually enough under 7 seconds.

## Framing

- The hero fills 40 to 65 percent of the width or height. New films almost always start too far away: move closer.
- Leave room where it looks or moves to.
- Three depths: something near and soft, the hero, a quiet backdrop.
- In 9:16 keep faces, logos and words between 12 and 78 percent of the height.
- When changing format, keep the move and open the view with `room: film.shape === 'tall' ? 1 : 1.25` in the shot, until the whole hero fits. Then shift `target` so that the hero sits well.
