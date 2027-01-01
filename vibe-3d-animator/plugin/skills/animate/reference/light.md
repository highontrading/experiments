# Light and colour

`lights(film, scene, mood, { radius, center, key, rim, fill, reflections, turn })`, spread into what the scene returns.

| Mood | For |
|---|---|
| `soft` | characters, toys, clay, anything friendly |
| `bold` | bright flat-colour reels, openers |
| `product` | clean studio with long white reflections: bottles, gadgets, metal |
| `warm` | food, wood, perfume, home |
| `golden` | low evening sun with long shadows |
| `dark` | premium, one light from the side and a cool edge |
| `night` | moonlight; add a `bulb()` for a warm place |

- `radius` is half the width of the area with sharp shadows. Keep it tight, 2.5 to 4 for a table-top scene.
- `key`, `fill`, `rim` near 1 (0.6 to 1.6). If it looks flat, less fill. If shadows are black, more fill. If the hero melts into the backdrop, more rim or another backdrop colour.
- `turn` swings all lights round. The key should come from the side, never from behind the camera.
- A change of light is a strong payoff: a lamp comes on (`bulb`, `look.glow`), or `grade: t => ({ exposure: ... })` rises from .8 to 1.
- Shiny things need something to reflect. Turning `scene.environmentRotation.y` slowly makes a highlight travel over metal and glass: the best trick for products and logos.
- `bulb(scene, at, color, power)` and `spot(scene, at, target, color, power)` are real lamps. Add what they return to `lamps` for soft shadows.
- Shadows of things outside the picture (leaves, a window frame) make a plain set feel like a place.

## Colour

- Three colours: backdrop 60 percent, hero 30, accent 10. The accent is used once, on the thing that matters.
- Put a little grey in every colour: pure red, green and blue look like plastic. `0xe2703a` instead of `0xff5500`.
- Backdrop: a lighter or darker neighbour of the hero's colour feels calm; its opposite feels loud.
- Brand colours go on the hero or the backdrop exactly as given. Check them in `look --at`, because warm light shifts them: use `soft` or `product` when a colour must match.

## Finish

`grade`: exposure .9 to 1.1, bloom .15 to .35 (only bright things glow), vignette .2 to .4, contrast 1 to 1.1, saturation 1 to 1.12. Small numbers. If you can see the effect, it is too strong.
