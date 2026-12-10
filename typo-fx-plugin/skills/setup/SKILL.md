---
name: setup
description: First-time setup for Typo FX. Installs the engine (speech model, AI cut-out, renderer), creates the "Typo FX" workspace folder and saves the creator's brand profile (handle, niche, vibe, colours, favourite look). Use when the user is new to Typo FX, says set up, get started or install, or wants to change their brand.
---

# Typo FX: setup

The engine lives in the **edit** skill folder next to this one:

```
ENGINE = ${CLAUDE_SKILL_DIR}/../edit/scripts/typofx.py
```

Run it with `python3 "<ENGINE>" …` (Windows: `python` or `py`). If that path doesn't exist, find `typofx.py` inside this plugin's `skills/edit/scripts/` folder.

Be quick and friendly. The creator should be editing within ten minutes. Never paste commands, JSON or tracebacks at them.

## 1. Install (one time)

1. `python3 "<ENGINE>" doctor --no-render-test`
2. If anything shows ❌, say "Setting up Typo FX, this takes a few minutes the first time", then run `python3 "<ENGINE>" install`. It installs the speech engine (faster-whisper), the AI cut-out (rembg), the renderer (Playwright + Chromium) and downloads their models. For Hindi or other Indian-language speech on a decent laptop use `install --model medium`.
3. ffmpeg and Node.js 18+ must be on the machine. If doctor says either is missing, tell them the one-line install for their OS (Mac `brew install ffmpeg node`, Windows `winget install ffmpeg` and Node from nodejs.org, Linux `sudo apt install ffmpeg nodejs`).
4. Run `doctor` (with the render test) until everything is ✅. If something keeps failing, show them the failing line in plain words and fix it.

## 2. Workspace

Ask where to keep their videos if it isn't obvious (in Cowork, use the folder they shared). Then:

`python3 "<ENGINE>" init "<chosen folder>/Typo FX"`

Tell them briefly what the folders are for:
- **inbox**: drop raw videos here
- **output**: finished reels land here
- **brand**: their brand profile (Claude fills it)
- **references**: reels or screenshots whose typography they love
- **styles**: their own saved styles (Claude fills it via the style skill)

## 3. Brand profile

Ask in **one** message (any order, "you decide" is fine):
1. Name and Instagram handle?
2. What are your videos about?
3. What vibe: bold and loud, calm and premium, cute and fun, techy, editorial, dreamy…?
4. Language you speak in your videos (captions are in Roman script)?
5. Brand colours, or "pick for me"?

Then pick their default look from `python3 "<ENGINE>" presets` (match niche + vibe) and write `<workspace>/brand/brand.json`:

```json
{
 "name": "Priya", "handle": "priya.money", "niche": "personal finance for students",
 "vibe": "bold, confident", "language": "en", "preset": "finance-bold",
 "favorites": [], "avoid": [],
 "colors": {"ink": "#FFFFFF", "dark": "#111111", "accent": "#FFD400", "light": false},
 "notes": []
}
```

- `colors` only recolour styles when a plan sets `"brand_colors": true` (each style has its own designed palette by default). `light: true` means the palette is dark ink on light backgrounds.
- `favorites` / `avoid`: style ids they love or dislike; add to them as you learn ("hates glitch effects").
- `notes`: anything else ("keeps reels under 30 s", "always text behind me on the hook").

Show a three-line summary ("Look: Finance Bold · Colours: yellow on black · Watermark: @priya.money") and say they can change anything any time.

## 4. First reel

End with: "You're set. Drop a raw video in **inbox** and tell me something like *put typography on my latest video, bold finance look*." If they already have a video, start right away with the **edit** skill.
