# Live 3D scene

A three.js diorama that is built one part at a time while its page is open.

- `index.html`: the page, clock slider and part buttons.
- `stage.js`: renderer, sky, light, camera, clicking, and the animation that builds new parts in.
- `parts.js`: the list of parts, in build order.
- `parts/sea.js`: the water. It mirrors the scene once per frame, so it is the most costly part to draw.
- `parts/*.js`: one file per part. `parts/land.js` has the shape of the island and `ground(x, z)`.

## Add a part

Export a function that returns `{ root, name, hint, focus, tick(dt, t), click(hit) }`, where `root` is a
three.js object, and list it in `parts.js`. Bump a part's `rev` after changing it: open pages keep their
camera, clock and switches, and rebuild only that part.

## Run it locally

    python3 -m http.server 8000

then open http://localhost:8000. three.js 0.187.0 loads from jsDelivr; there is no build step.
