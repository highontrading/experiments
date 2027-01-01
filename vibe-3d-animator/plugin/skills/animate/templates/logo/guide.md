# Logo reveal: logo

A flat logo becomes solid pieces that drop in, lock together and stand on a block with the name. 5 seconds.

**Good for:** Any logo with two or more separate parts. SVG is best, a big PNG works.

**Change:** `LOGO`, `NAME` (empty for none), `COLOR`. Pieces are found by themselves. A logo in one piece simply drops in whole: then use `words()` or split the artwork in the SVG.

**Keep in mind:** Never change the colours or the shape of somebody's logo. Without `material` it keeps its own colours; for metal add `material: look.gold()` and use mood `dark`. The locked logo must stay readable for the last 2 seconds.

Made for 9:16. For another shape use `resize`, look, and adjust the camera.
