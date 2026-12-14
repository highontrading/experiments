---
name: setup
description: First-time setup for VIBE FX. Installs the engine (ffmpeg, speech model, AI cut-out, the effect renderer), activates the licence key, creates the "VIBE FX" workspace folder, and saves the creator's brand (language, caption style, colour). Use when the user is new, says "set up", "get started", "install", "activate", or wants to change their brand style.
---

# VIBE FX — setup

The engine lives in the **edit** skill folder next to this one:

```
ENGINE = ${CLAUDE_SKILL_DIR}/../edit/scripts/vibe.py
```

Run with `python3 "<ENGINE>" …` (Windows: `python` or `py`). If that path doesn't exist, locate `vibe.py` inside this plugin's `skills/edit/scripts/` folder.

Be warm and quick. The user should be editing within ~10 minutes. Explain in plain words; never paste commands or JSON at them.

## 1. Install the engine (one time)

1. `python3 "<ENGINE>" doctor --no-render-test`
2. If anything fails: tell the user "Setting up VIBE FX, this takes a few minutes the first time ☕", then run `python3 "<ENGINE>" install`. (It installs the speech engine, ffmpeg, font tools and the AI cut-out runtime via pip, downloads the speech model and the AI cut-out model, and sets up the VIBE FX renderer: it uses Google Chrome / Edge if installed, otherwise downloads a private browser once, ~150 MB. If they mainly speak Hindi or another Indian language and have a decent laptop, use `install --model medium` and remember to pass `--model medium` to `prep` later.)
3. Re-run `doctor` until everything is ✅. If something keeps failing, follow the **doctor** skill.
4. **Licence**: if doctor's VIBE FX line says a licence key is needed, ask the user for the key from their purchase email and run `python3 "<ENGINE>" activate <key>`. Wrong key / refunded / used on too many computers → say so plainly and point them to the link it prints. Never guess or reuse a key.

## 2. Create the workspace

Ask where to keep their videos if it isn't obvious (in Cowork, use the folder they shared with you). Create it:

`python3 "<ENGINE>" init "<chosen folder>/VIBE FX"`

Tell them what the folders are for, briefly:
- **inbox**: drop raw videos here
- **output**: finished reels, covers and captions appear here
- **brand**: logo + brand fonts (optional)
- **broll**: extra clips/images to cut away to
- **music**: background music they're allowed to use
- **references**: 1–3 reels/screenshots they love the style of
- **fonts**: their own fonts (.ttf/.otf), usable in every caption and effect
- **sounds**: their own sound effects (.wav/.mp3)
- **looks**: their own colour grades (.cube LUT files)
- **styles**: their saved caption styles and looks (Claude fills this)

## 3. Their brand (short)

Ask in **one** friendly message ("you decide" is fine for every answer):

1. Name / handle, and what the videos are about?
2. Language you speak in, and captions in **Roman** ("Exam se pehle") or **native script** ("परीक्षा से पहले")?
3. Captions: the VIBE default (clean white, key words in the video's own colour), plain white, or describe / attach a
   caption style you like? (Attached examples → **style** skill.)
4. A brand colour for effects and caption highlights, or let each video's colours decide (recommended)?

Write `<workspace>/brand/brand.json` (only what they answered; everything else keeps the defaults):

```json
{
  "name": "Priya", "handle": "priya.studies", "niche": "study tips for college students",
  "language": "hi", "caption_script": "roman",
  "colors": {"accent": "match"},
  "caption_style": "vibe", "look": "clean-neutral",
  "notes": []
}
```

- `colors.accent`: `"match"` (default) = effects and caption key words take the colour matched to each video. A hex
  (`"#C9A46A"`) = their brand colour everywhere.
- `caption_style`: `vibe` (default), `white` (plain white), `vibe-serif`, `clean`, `minimal`, `elegant`, `aesthetic`,
  `magazine`… or a style saved with the **style** skill.
- `fx_favourites` (optional): effect ids they love; `templates` (optional): template ids they like.
- `notes`: preferences they mention over time ("keep it under 30 s", "no zooms").
- If they also own **TYPO FX**, note `"typography": "typo-fx"` so the edit hands captions to it.

Show a 3-line summary and say they can change anything anytime, in plain words.

## 4. How to film for VIBE FX (tell them once)

The effects were designed on **vertical, still-camera, head-to-toe** shots. Every one of the 722 works on video like
that; waist-up or handheld video still gets the effects that fit it (the edit checks each video automatically).
Good light, one person clearly in frame, a little space above the head.

## 5. First reel

Finish with: "You're all set! 🎬 Attach a raw video (or drop it in **inbox**) and say *edit this*, or name a template
you liked in the VIBE FX Effects Library (*use Daylight Studio 03*). I'll clean the edit, add captions and put the
template's effects on the moments in your script that need them." If they already have a video, start right away
(follow the **edit** skill).
