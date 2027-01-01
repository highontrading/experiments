---
name: setup
description: First-time setup for Vibe 3D Animator. Gets the one small tool it needs, checks the browser and graphics, and saves the user's brand colours and usual video shape. Use when the user is new to Vibe 3D Animator, says "set up", "install" or "get started" with it, or wants to change their default style.
---

# Set up Vibe 3D Animator

Engine: `${CLAUDE_SKILL_DIR}/../animate/engine/vibe3d.py`. Run it with `python3` (Windows: `py`, or `python` if `py` is missing). Quote the path. Talk in plain words and do not show commands unless asked.

1. **Where are we?** This plugin draws with the user's own browser and graphics card, so it needs the **Code tab** of the Claude desktop app, with a session on their own computer. If this is a Linux machine the user did not choose (Cowork, or Claude on the web), stop and say: "Please open the Code tab in the Claude desktop app, pick a folder on your computer, and say Set up Vibe 3D Animator again."
2. Run `doctor`. If Python itself is missing or older than 3.8, send them to python.org (on Windows tick "Add python.exe to PATH"), then start again in a new session.
3. If FFmpeg is missing, say you are about to download about 30 MB into a private folder (`.vibe-3d-animator` in their home folder) and that nothing else on the computer changes. Then run `install`. It ends with the same checks.
4. If the browser is missing: they need Google Chrome or Microsoft Edge. Windows already has Edge. Anything else that fails: use the **doctor** skill.
5. Ask in one short message, and accept "you choose" for any of it:
   - What will you make most: products, logos, reels, characters?
   - Vertical (9:16), square (1:1) or widescreen (16:9)?
   - Brand colours, and a logo file if you have one?
6. Save the answers as `vibe-3d-style.json` in the folder where they keep their videos:
   ```json
   {"size": "9:16", "colors": {"backdrop": "#e3d5bf", "hero": "#e2703a", "accent": "#ffcf70"}, "logo": "logo.svg", "notes": []}
   ```
7. Tell them in one sentence how fast their computer is, from the doctor's drawing time: a 6 second film takes roughly 170 to 600 times that number. Then offer a first film: "Tell me one thing you would like to see, for example: a perfume bottle on warm stone, and the gold cap clicks shut."
