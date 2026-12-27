# Vibe 3D Animator: website videos

Seven videos for the product page. Every frame is built in code: Blender (Cycles) scenes driven by Python, no AI video generator, no stock.

| # | Video | Scene file | Shape |
|---|---|---|---|
| 1 | Main showcase | cut from opener, perfume, burger, robot (rendered square) | 1080x1080 |
| 2 | Product shot | `scenes/perfume.py` | 1080x1920 |
| 3 | Logo reveal | `scenes/logo.py` | 1080x1920 |
| 4 | Little character | `scenes/robot.py` | 1080x1920 |
| 5 | Looping scene | `scenes/cafe.py` | 1080x1920 |
| 6 | Food | `scenes/burger.py` | 1080x1920 |
| 7 | Reel opener | `scenes/opener.py` | 1080x1920 |

- `./lookdev.sh SCENE 1,60,120` builds a scene and renders quick stills.
- `./render_all.sh SCENE [tall|square]` renders the final frames; run it again to resume.
- `lib/kit.py` has the shared motion (weighty falls, squash, wobble), materials and camera helpers.
- `lib/cine.py` and `lib/render.py` come from the cinematic-3d-video skill.
- `sound/gen.py` makes the effects and music with ElevenLabs, `sound/mix.py` places them on the action.
- `./finish.sh NAME FRAMES_DIR AUDIO WxH COUNT START STEP` makes the web video; `./showcase.sh` lines up the square shots first, `./posters.sh` makes the still images.
