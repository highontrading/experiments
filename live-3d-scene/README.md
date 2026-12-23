# Live 3D scene

A realistic three.js island that is built one part at a time while its page is open.

- `index.html`: the page, clock slider and part buttons.
- `sky.js`: the atmosphere, volumetric clouds, sun, moon and stars, and the light they cast on the scene.
- `assets.js`, `assets/`: scanned materials and models.
- `stage.js`: renderer, camera, clicking, and the animation that builds new parts in.
- `parts.js`: the list of parts, in build order.
- `parts/sea.js`: the water. It mirrors the scene once per frame, so it is the most costly part to draw.
- `parts/kit.js`: helpers for built things: softened boards, weathering, and `weld()`, which joins still pieces.
- `parts/*.js`: one file per part. `parts/land.js` has the shape of the island and `ground(x, z)`.

## Add a part

Export a function that returns `{ root, name, hint, focus, tick(dt, t), click(hit) }`, where `root` is a
three.js object, and list it in `parts.js`. Bump a part's `rev` after changing it: open pages keep their
camera, clock and switches, and rebuild only that part.

## Run it locally

    python3 -m http.server 8000

then open http://localhost:8000. three.js 0.187.0 loads from jsDelivr; there is no build step.

## Credits

Textures and scanned models in `assets/` come from [Poly Haven](https://polyhaven.com) (CC0, public domain), resized and
recoloured: rock_face_03, aerial_grass_rock, aerial_beach_01, painted_plaster_wall, rustic_stone_wall, roof_slates_03,
wood_planks_grey, pine_bark, namaqualand_boulder_04 and 05, fern_02, fir_sapling_medium, wooden_crate_01, wine_barrel_01.

## Film it

`video/` renders the scene to video frame by frame (needs Playwright, ffmpeg, Python with NumPy and Pillow):
`film.js` draws the shots listed in `tour.json`, `sound.py` makes the soundtrack, `titles.py` the titles, and `edit.sh` joins them.
