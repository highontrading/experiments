---
name: doctor
description: Find and fix problems with Vibe 3D Animator, such as setup that fails, no browser found, black or wrong pictures, slow rendering, a render that stops, missing sound or "it's not working". Use when anything in Vibe 3D Animator fails or the user reports a problem.
---

# Fix Vibe 3D Animator

Engine: `${CLAUDE_SKILL_DIR}/../animate/engine/vibe3d.py`, run with `python3` (Windows: `py`, or `python`). Always start with `doctor`, then use this table. Explain the cause in one plain sentence and fix it yourself when you can.

| Problem | Fix |
|---|---|
| The checks say this is a Linux machine without a browser | This is Cowork or the web, not the user's computer. Use the Code tab of the Claude desktop app with a folder on their own Mac or Windows computer. |
| Python not found | python.org, 3.8 or newer. Windows: tick "Add python.exe to PATH", then open a new session. If `python3` opens the Microsoft Store, use `py`. |
| Mac shows a window about "command line developer tools" | That is Apple's way to add Python. Click Install, wait, then start again. Python from python.org works too. |
| FFmpeg missing, or the download fails | Internet or a company firewall. Run `install` again. Or install FFmpeg yourself (Mac `brew install ffmpeg`, Windows `winget install Gyan.FFmpeg`) and open a new session: it is found by itself. |
| No browser | Install Chrome or Edge, or set the environment variable `CHROME_PATH` to its program file. |
| Drawing fails, black or garbled pictures in every scene | Update Chrome and the graphics driver. Then try with `VIBE_3D_GPU=gl`, and if that fails `VIBE_3D_GPU=software` (always works, but slowly). |
| Drawing line says there is no graphics card in use | Work on the computer itself, not over remote desktop. In Chrome's settings switch on "Use graphics acceleration when available". |
| Rendering is slow | `render --draft` while deciding. Plug the laptop in. Close games and video calls. Fewer glass objects and smaller counts in the scene help most. |
| The render stopped, or the computer went to sleep | Run `render` again: finished frames are kept. |
| "the graphics card was reset", or the browser closes | Too much at once: run `render DIR --jobs 1`, and keep other heavy apps closed. |
| A mistake in scene.js | The message names the line. Fix it and run `look` again. |
| One scene is black | The camera is inside something or there is no light. Look at `look DIR --at` another time, and try `...lights(film, scene, 'soft')`. |
| Flicker in the finished film | Something in `update` is not worked out from `t`. `check` finds it. |
| A model, logo or picture does not open | It must be inside the project's `assets/` folder, with the same spelling and capital letters. Models: .glb is the safest. Logos: .svg, or .png of 1000 px or more. |
| No sound in the film | `check` shows how many sounds there are. `sound DIR` makes it again and puts it into the last video. |
| The video will not open on an old phone or TV | Every video is ordinary H.264 with AAC sound. Ask which app refuses it. |

Never delete the user's projects, pictures or finished videos to fix a problem. The `work` folder inside a project is only a cache and can be made again; ask before you remove it. Removing `.vibe-3d-animator` in the home folder and running `install` again gives a clean start.
