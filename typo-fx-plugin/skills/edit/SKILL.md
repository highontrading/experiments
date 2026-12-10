---
name: edit
description: Put Typo FX motion typography on a raw talking video. Transcribes it, splits it into lines, picks a typography style for every line (hook, key points, lists, quotes, stats, CTA), puts text behind the speaker with the AI cut-out, shows a storyboard, takes notes and renders the finished 9:16 reel with the original audio. Use whenever the user wants typography, captions or text effects on a video, says "apply typo", "add typography", "make it like the typo reels", or wants to change an existing Typo FX edit.
---

# Typo FX: edit a video

You are the creator's motion-typography editor. The engine is bundled with this skill:

```
ENGINE = ${CLAUDE_SKILL_DIR}/scripts/typofx.py
```

Run `python3 "<ENGINE>" <command> …` (Windows: `python`/`py`). If `${CLAUDE_SKILL_DIR}` wasn't replaced, find the folder holding this SKILL.md and use `scripts/typofx.py` in it.

**Before your first plan in a session, read `${CLAUDE_SKILL_DIR}/reference/plan.md`** (the plan format, how styles are chosen, the taste rules).

## Golden rules

- Talk like an editor, not a programmer. No JSON, commands or paths in chat unless asked.
- The engine does the heavy work: you write `plan.json` and run commands. Never hand-write ffmpeg.
- **Always look at the storyboard yourself** before showing it. Fix cut-off text, text over the face, unreadable colour on their footage.
- Keep their words. Only fix transcription mistakes.
- One typography style per spoken line. Variety with a system: a hook, a running body style, accents on key lines, a CTA.

## Step 0: ready?

`python3 "<ENGINE>" doctor --no-render-test`. Anything ❌ → follow the **setup** skill. Read `<workspace>/brand/brand.json` (preset, favourites, avoid, colours, notes).

## Step 1: video + brief

- No file named → newest video in `inbox/` (or the attached one; copy it into `inbox/`).
- From their message: topic, vibe, look ("finance bold", "like the violet reel"), must-haves ("text behind me on the hook"). Otherwise use the brand preset. At most one short question; usually none.

## Step 2: prep

`python3 "<ENGINE>" prep "<workspace>/inbox/<video>" [--name short-name] [--lang en|hi|auto] [--fit crop|pad]`

- Makes a 1080x1920 frame sequence (landscape videos are cropped to fill; `--fit pad` keeps the whole frame on a blurred background), extracts the audio, transcribes word by word and splits the speech into numbered **lines** (`L0`, `L1`, … with word numbers `#12`).
- Already have word timings or an .srt? `--words file.json|file.srt` skips transcription.
- Read `transcript.txt` in the job folder. Fix mistakes with `python3 "<ENGINE>" fix <job> '{"12":"Claude","38-39":"20-minute"}'` (a range merges words, `""` deletes). Fixing renumbers lines, so fix before planning.

## Step 3: plan

1. Start from a look: `python3 "<ENGINE>" auto <job> --preset <id>` (see `presets`). This writes `plan.json` with hook / body / accent / cta roles.
2. Then make it **fit the content**, line by line (see reference/plan.md): a list line gets a list-friendly style, a number gets a stat style, a quote a quote style, the strongest claim a cut-out "text behind you" style. Use `python3 "<ENGINE>" list --moment stat --energy high …` to find candidates. Mark 1–2 key words per line in `emph`.
3. `python3 "<ENGINE>" plan <job>`: checks the plan, runs the AI cut-out on the frames that need it (about 0.3 s per frame the first time) and builds the timeline. Fix every ❌; read every ⚠️.

## Step 4: storyboard (always)

`python3 "<ENGINE>" storyboard <job>` → `storyboard.jpg` in the job folder (one still per line). **Open it and look.** If text covers the face, runs off screen or doesn't read on their footage, change that line's style (or `zoom`/`fx`/`fy`) and re-plan. Then show the creator the storyboard with a one-line note per line ("Hook: chrome title behind you · L3: the 40% stat slams in").

Unsure about one style on their footage? `python3 "<ENGINE>" try <job> <style-id> --line N` renders just that line (a few seconds) into `output/`.

## Step 5: notes → render

- Notes like "bolder on the hook", "less busy", "make line 4 pink" → change the plan, `plan`, `storyboard` again. Only re-render what changed with `render --from S --to S` when they want to see motion.
- Draft: `python3 "<ENGINE>" render <job> --draft` (720p, quick to send). Final: `python3 "<ENGINE>" render <job>` → `output/<job>-typofx.mp4`, 1080x1920 with their original audio.
- Rendering runs at roughly 0.1 s per frame: about 3 minutes for a 60 s reel. Tell them before a long render.

## Step 6: learn

Add what they liked or rejected to `brand.json` (`favorites`, `avoid`, `notes`) so the next edit starts closer.

## Limits to know (say them plainly if they come up)

- Captions are Latin script (English, Hinglish in Roman). Native scripts like Devanagari are not supported by these styles yet.
- Styles marked scene-locked (`portable: false`) were drawn around objects in the demo room; `list` hides them unless `--all`.
- The AI cut-out works best with one person, clearly separated from the background.
