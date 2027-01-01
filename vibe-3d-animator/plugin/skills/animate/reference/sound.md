# Sound

Sound is made when the film is rendered and belongs to the user: no licences to buy.

```js
sound: [{ t: 1.2, s: 'thud', gain: .7, pan: -.2, pitch: .9 }, { t: 2, s: 'whoosh', dur: .6 }],
ambience: { s: 'cafe', gain: .2 },            // or a list, each may have from and to
music: { style: 'warm', gain: .35 },           // bpm, key (half tones), parts, until
room: 'small',                                 // dry small room hall cave outside
```

`gain` 0 to 1, `pan` -1 left to 1 right, `pitch` 1 is normal (small things higher, big things lower), `far` 0 to 1 for distance, `dur` for the long ones. Repeated sounds vary a little by themselves. `whoosh`, `swish`, `riser` and `reverse` arrive at `t`; all others start at `t`.

| Happens | Use |
|---|---|
| lands, hits | `soft` (cushion) `thud` `heavy` `boom` `stone` `block` `knock` `metal` `clang` `glass` `clink` `crack` |
| appears, pops | `pop` `bubble` `tap` `snap` |
| clicks, locks, switches | `latch` `switch` `click` `toggle` `key` `shutter` `tick` |
| flies, passes, turns | `whoosh` `swish` `air` `zip` `flap` `slide` |
| character | `boing` `squeak` `chirp` `robot` `servo` `purr` `step` |
| food and water | `crunch` `sizzle` `pour` `drip` `splash` `puff` |
| machines, power | `engine` `horn` `power` `buzz` `spark` `laser` |
| big nature | `thunder` `moan` `heartbeat` |
| paper and things | `card` `paper` `rip` `book` `cloth` `mouse` `pin` `map` |
| the payoff | `chime` `sparkle` `success` `swell` `bell` `hit` |
| before the payoff | `riser` `reverse`, `fall` for a let-down |

Ambience: `room wind rain sea night cafe fire city birds space engine underwater`.

Music: `warm` (gentle keys) `bounce` (playful) `pulse` (modern, driving) `elegant` (slow, harp and strings) `epic` `night` (soft beat) `suspense` `dhol` (Indian percussion). `V hear chime,thud,warm` writes listening copies for the user.

The user's own sounds: `{ t, file: 'assets/voice.mp3' }`, `music: { file: 'assets/song.mp3', from: 12 }`. Only music they may use.

## Mixing

- One sound per contact, on its frame: use the same constant as the movement, or `bounces()` and `tumble().hits`.
- The payoff is the loudest (.7 to .9). Others .3 to .6. Small repeats .1 to .25.
- Layer two sounds for one important hit: a low one (`thud`) and a bright one (`latch`, `clink`).
- Most people listen on a phone, which cannot play deep bass. Never rely on `boom` alone.
- Music .25 to .5 under the action. It steps back by itself under strong sounds. `until: 2.4` stops it dead: silence makes the next sound huge.
- Leave .2 s free before the payoff.
