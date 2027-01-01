# scene.js

One file describes the film. It is plain three.js plus a toolkit:

```js
import { THREE, V, mesh, look, lights, backdrop, shots, box, E, seg } from 'vibe3d';

export default async film => {
	const scene = new THREE.Scene();
	// build everything here, once. await is allowed (pictures, logos, words, models, physics)
	return {
		duration: 6, scene, ...lights(film, scene, 'soft'),
		camera: shots([{ time: 6, eye: [[-1, 2, 8], [0, 1.6, 6.5]], target: [0, 1, 0], lens: 26 }]),
		update(t) { /* put every object where it is at time t */ },
		sound: [{ t: 1.2, s: 'thud' }], music: { style: 'warm' },
	};
};
```

**The one rule:** `update(t)` works everything out from `t`. Never add to a value from the frame before, never use the clock. Frames are drawn in any order, several times each, for motion blur. Use `rng(seed)` for random numbers, at build time.

Units are metres in spirit: make the hero about 1 to 3 units tall, standing on y = 0, facing +z (toward the camera). Camera distance 5 to 9.

## What the scene returns

| Field | Meaning |
|---|---|
| `duration`, `scene`, `camera(t)` | needed |
| `update(t)` | poses everything |
| `...lights()` | gives `sky` (soft light from above with contact shadows) and `lamps` (lights with soft shadows) |
| `loop: true` | the end meets the beginning, for picture and sound |
| `grade(t)` | `{ exposure, bloom, vignette, contrast, saturation, warmth, grain, fade, streak }`. 1 is normal for exposure, saturation and contrast; bloom .2 to .5; vignette .2 to .4; `fade: 0` is black |
| `overlay(ctx, t, w, h)` | draw on top of the picture with canvas. Units: 1080 across the short side |
| `sound`, `music`, `ambience`, `room` | see sound.md |
| `shutter` | motion blur: .5 normal, .25 crisp, 0 none |
| `busy: [[from, to]]` | extra passes where things move very fast |
| `glow` | how bright something must be before it blooms (1) |
| `clear` | the colour behind everything when there is no backdrop |
| `before(renderer, lens, t, pass)` | extra renders such as mirrors (`wetFloor`) |

`film.shape` is `'tall'`, `'square'` or `'wide'`: use it to place things differently in each format. `film.width`, `film.height`, `film.fps` too.

## Building

- `mesh(geometry, material, { at: [x, y, z], turn: [x, y, z], size: 1 | [x, y, z], parent, shadow })` makes, places and adds a mesh.
- `many(geometry, material, [{ at, turn, size, color }], parent)` draws hundreds of copies cheaply.
- `box(w, h, d, round)` has soft edges. Use it instead of BoxGeometry.
- `turned([[radius, height], ...])` for bottles, cups, lamps, wheels, buns. Bottom to top; repeat a point for a hard edge.
- `tube([[x, y, z], ...], radius)` for handles, cables, stems, arms.
- `solid(shape | [[x, y], ...], depth, bevel)` makes a flat outline solid. `blob(radius, uneven, seed)` is an organic lump.
- `backdrop(scene, { color, radius: 9, curve: 4, lift: 0 })` floor and wall in one sweep. `lift` .03 to .1 brightens a dark wall.

Groups move as one. Put a group's origin where it touches the ground, so that squash and turning look right.

## Surfaces: `look.NAME(color, options)`

`clay matte plastic gloss rubber ceramic metal brushed chrome() gold() copper() glass liquid frosted wood fabric paper concrete marble leaf skin glow(color, power)`

- Options change one thing: `look.clay(0xe2703a, { rough: .5, bump: .2 })`. All options of `mat()`: `rough` and `metal` 0 to 1, `vary` and `roughVary` (unevenness), `bump` (relief), `scale` (size of the pattern), `stretch`, `clearcoat`, `transmission`, `sheen`, `emissive`, `emissiveIntensity`, `map`, `side`, `transparent`.
- Put drinks and perfume inside glass with `look.liquid(color)`, a little smaller than the glass. Two glass surfaces cannot see each other.
- Your own pattern: `paint` is a line of GLSL that may change `diffuseColor.rgb`, `rough_`, `height` and `glow`. `kitP` is the place on the object, `kn(p)` and `kf(p)` are noises from 0 to 1. Example: `paint: 'diffuseColor.rgb *= .7 + .6 * kn(kitP * 12.);'`

## The user's files (in `assets/`)

- `await image(film, 'assets/label.png')` then `look.paper(0xffffff, { map: art })` on a plane or a turned shape.
- `await model(film, 'assets/shoe.glb', { height: 1.5, turn: [0, .4, 0] })` stands on the floor, centred. `.glb .gltf .obj .stl .fbx`. Animated models: `g.clips` lists the clips, `g.play(t, 'Walk')` in update.
- `await logo(film, 'assets/logo.svg', { size: 3, depth: .4, material })` turns flat artwork into solid pieces (`.children`, left to right, home place in `userData.home`). PNG works from about 1000 px. A plain background is removed. Without `material` it keeps its own colours. `join: true` keeps it in one piece.
- `await words('SALE', { size: 1.2, font: 'Anton', material, side })` solid lettering, every letter a piece. Fonts: Inter, Anton, Bebas Neue, Fredoka, Baloo 2 (also Hindi), Instrument Serif, JetBrains Mono. Hindi, Arabic and other joined scripts make one piece per word.
- `picture(w, h, (ctx, w, h) => { ... })` draws a texture on the spot: labels, screens, signs.
- `await surroundings(film, scene, 'assets/room.hdr', { show: false })` lights the scene with a 360 degree photo.

## Movement

See motion.md: `seg E settle hop drop bounces squash arrive cycle hold keys drift spring`, and `await tumble([...])` for physics.

## Small effects

Add to the scene, then call `.set(t)` in update: `steam(at, {...})`, `dust(at, time, {...})`, `motes({...})`, `sparks(parent, at, time, {...})`, `rain({...})`. Also `beam()` for a shaft of light and `puffs()` for your own smoke. `caption(ctx, 'text', t, { at: [540, 1500], t0, t1, size, font, color })` in `overlay`.

## When something goes wrong

A mistake in `scene.js` is printed with its line. Black picture: the camera is inside something, or there is no light. Flicker between frames: something is not worked out from `t`. Shadows cut off in a straight line: raise `radius` in `lights`. Stripes in a shadow: the object is paper thin, give it some thickness.
