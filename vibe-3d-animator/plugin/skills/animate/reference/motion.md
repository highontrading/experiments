# Movement

| Tool | Gives |
|---|---|
| `seg(t, a, b)` | 0 to 1 between two times |
| `E.out3 E.out5` arrives · `E.in2 E.in3` leaves or falls · `E.inOut E.soft` travels · `E.back` pops with overshoot | a curve for a value from `seg` |
| `mix(a, b, x)` | from a to b |
| `drop(t, land, height, keep)` | height of something that falls, touches the ground at `land` and bounces |
| `bounces(land, height, keep)` | the times of those contacts `[time, strength]`, for sound and squash |
| `hop(t, start, height, time)` | a jump |
| `settle(t, t0, size, speed, calm)` | a wobble that starts at t0 and dies away |
| `squash(object, amount)` | flatter (+) or taller (-), same volume |
| `arrive(piece, t, land, { from, turn, time, over })` | flies to its own place and settles |
| `hold(t, a, b, c, d)` | up, stays, down again |
| `cycle(t, T, n)` | a swing that fits n times into a loop |
| `keys([[time, value], ...])` | a smooth path through values or `[x, y, z]` points: `const p = keys([...]); p(t)` |
| `await tumble([{ mesh, shape, at, push, spin, from }], { time })` | real physics: `.set(t)` in update, `.hits` for sounds |

## Timing

| Action | Seconds |
|---|---|
| wind-up before a move | .12 to .25 |
| small thing pops in | .25 to .4 |
| hero arrives | .4 to .7 |
| fall from its own height | .3 to .45 |
| squash at the landing | .06 down, .25 to recover |
| delay between neighbours in a group | .05 to .15 |
| look first, then turn the head, then the body | .1 to .2 between each |
| hold after the payoff | at least .8 |

## Weight

- Falling speeds up: `drop`, or `E.in2` into the contact. Never `E.inOut` into the ground.
- Heavy: fast fall, one low bounce, small squash of what is under it, dust, a little shake, everything near it jumps.
- Light: slower, higher bounces, turns in the air, long settle.
- Hard things do not squash. They ring, slide a little, and stop.
- Soft things lead with the middle; ears, antennas, leaves and liquid follow 2 to 5 frames later with `settle`.
- Anything thrown or swinging moves on an arc. Wheels turn by distance divided by radius.
- Something that was hit moves on the same frame as the hit, not after it.

## Characters

Simple body, big clear eyes, two or three moving parts. They look at a thing before they go to it, blink every 2 to 3 seconds (one blink is .16 s), breathe (1 percent), and feel one thing at a time. Give them a small problem or a small discovery. Draw happy eyes by squeezing them flat, and lift the cheeks or arms.

## Loops

Set `loop: true`. Everything repeats a whole number of times in `duration`: `cycle(t, T, n)`, spinning `2 * Math.PI * n * t / T`, `steam({ loop: T })`, `motes({ loop: T })`. Or the story returns to its first pose in the last second. `check` measures the seam.

## Judge it

`look --around TIME` shows 12 frames in a row. The spacing should grow in a fall and shrink in an arrival. If two neighbours are identical in the middle of an action, or the contact frame shows a gap under the object, fix it.
