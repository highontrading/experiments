---
name: setup
description: First-time setup for VIBE FX. Installs the engine (ffmpeg, speech model, AI cut-out, the effect renderer), activates the licence key, creates the "VIBE FX" workspace folder, and saves the creator's brand (colours, fonts, caption style, CTA, favourite effects). Use when the user is new, says "set up", "get started", "install", "activate", or wants to change their brand style.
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
- **styles**: where their saved caption styles, looks and custom effects live (Claude fills this)

## 3. Build their style profile

Ask these in **one** friendly message (they can answer in any order, Hinglish is fine, "you decide" is fine):

1. Your name / Instagram handle?
2. What are your videos about (niche)?
3. What vibe? (e.g. energetic, calm & premium, funny, techy, aesthetic)
4. Language you speak in videos, and captions in **Roman** (e.g. "Exam se pehle") or **native script** (e.g. "परीक्षा से पहले")?
5. Brand colours (or "pick for me")?
6. Your usual call-to-action (e.g. "Follow for more", "Comment GUIDE")?
7. Any reels you love the style of? Drop them in **references/** (or send links/screenshots).

If they added references (videos or screenshots), follow the **style** skill (`/vibe-fx:style`): study them, match captions/titles/effects/colour/sound, build anything missing, and save it as their own style. Otherwise pick from the library (`python3 "<ENGINE>" list`: 47 caption styles, 36 looks, 50 sounds, 70+ fonts, 90+ effects, preset combos).

Then write `<workspace>/brand/brand.json`:

```json
{
  "name": "Priya", "handle": "priya.studies", "niche": "study tips for college students",
  "vibe": "energetic, friendly", "language": "hi", "caption_script": "roman",
  "colors": {"accent": "#FFD400", "accent2": "#8B5CF6", "text": "#FFFFFF", "dark": "#111111", "card": "#FFFFFF"},
  "fonts": {"title": "poppins-black", "body": "inter-extrabold", "serif": "instrument-serif-italic"},
  "caption_style": "bold-pop", "look": "punchy",
  "cta": "Follow for daily study hacks", "logo": "logo.png",
  "notes": ["Likes fast cuts", "Always zoom on the punchline"]
}
```

- `language`: `en`, `hi`, `ta`, `te`, `bn`, `mr`, `gu`, `kn`, `ml`, `pa` … or `auto`.
- Fonts are keys from `list fonts`. Their own .ttf/.otf files in `fonts/` (or `brand/`) are registered automatically; `python3 "<ENGINE>" fonts` shows the key to use.
- Accent colour drives caption highlights, title accents, cards, CTA. Choose high-contrast colours that read on video (yellow, lime, cyan, hot pink, orange, purple).
- `notes`: add preferences they mention over time ("hates emojis", "keep it under 30s").
- `fx_favourites` (optional): VIBE FX ids they love (`["film-leader", "cs_kintsugi"]`); the edit skill reaches for these first.
- VIBE FX colours follow each video automatically (`"accent": "match"`). If they'd rather every effect uses their brand
  accent, add `"fx": {"accent": "brand"}` to brand.json and the edit skill copies it into each plan.

Show a 4-line summary of their style ("Captions: bold yellow pop · Look: punchy · Fonts: Poppins Black · CTA: …") and say they can change anything anytime.

## 4. First reel

Finish with: "You're all set! 🎬 Drop a raw video in **inbox** and tell me something like: *add Kintsugi on the intro, Film Leader as a transition and Laugh Waveform at 0:12*, or just *pick premium effects for my coffee review*. Browse every effect in the VIBE FX Effects Library." If they already have a video, offer to start right away (follow the **edit** skill).
