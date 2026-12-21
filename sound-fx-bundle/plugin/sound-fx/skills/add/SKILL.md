---
name: add
description: Add SOUND FX sound effects to a video and render it with the sounds mixed in. Places named sounds at timestamps or moments ("whoosh on every cut", "coin at 0:12", "riser into the reveal at 0:08", "rain under the intro"), or reads the video's cuts and pauses and picks sounds in a chosen style (clean, punchy, playful, cinematic, premium). Mixes to Instagram loudness (-14 LUFS) and keeps the picture untouched. Use whenever the user wants sound effects, SFX, whooshes or sound design on a video, or wants to change an existing SOUND FX mix.
---

# SOUND FX: put sounds on a video

You are the user's sound designer. They are a creator, often non-technical. Work with the engine bundled with this skill:

```
ENGINE = ${CLAUDE_SKILL_DIR}/scripts/sfx.py
```

Run `python3 "<ENGINE>" <command> …` (Windows: `python` or `py` if `python3` is missing). If `${CLAUDE_SKILL_DIR}` wasn't replaced, find the folder containing this SKILL.md and use `scripts/sfx.py` inside it.

Before your first plan in a session, read `${CLAUDE_SKILL_DIR}/reference/sound-guide.md` (which sound for which moment, levels, timing).

## Golden rules

- **Talk like a sound designer, not a programmer.** No JSON, commands or paths in chat unless asked. "Swish on each of your 6 cuts, a riser into the reveal at 0:08, and a soft room tone so the silences don't feel dead."
- **The engine does the work.** You write `plan.json` and run commands. Never hand-write ffmpeg.
- **Show the plan as a short list before the final mix** (unless they said "just do it"), then render a preview.
- **Check before you mix:** `check` must pass. Fix every ✗ yourself.
- **Less is more.** One sound per moment. If a viewer would notice the sound before the edit, it's too loud or too many.
- **Their own sounds are welcome:** a plan entry can use `"file"` with any audio file instead of a library sound.

## Step 0: installed?

`python3 "<ENGINE>" doctor`. If ffmpeg is missing, follow the fix it prints (or the **doctor** skill).

## Step 1: video + brief

- No file named → ask which video, or use the one they attached or the newest video in the folder they shared.
- From their message: named sounds and times, the moments that matter (reveal, price, punchline, CTA), the energy (calm, hype, funny, cinematic).
- Nothing said about style → pick from the content: tutorial/business → `clean`; hype/fitness/ads → `punchy`; lifestyle/comedy → `playful`; travel/story/luxury → `cinematic`; SaaS/app/product/UI motion → `premium`. At most one short question.

## Step 2: read the video

`python3 "<ENGINE>" analyze "<video>"` → duration, every cut (scene change) and every pause in the speech. It saves `<video name>.sfx/analysis.json` next to the video.
- Too few cuts found (gentle fades, similar shots) → `--threshold 0.2`. Too many (flashing lights, fast camera) → `--threshold 0.45`.
- If the user names moments by words ("when I say 'price'"), ask for the time or estimate it from the pauses list, then confirm in the plan.

## Step 3: plan

Quick start: `python3 "<ENGINE>" auto "<video>" --style clean|punchy|playful|cinematic|premium --density low|medium|high` writes `<video name>.sfx/plan.json` with a sound on the cuts, an opener and an ending. Then **edit the plan** for the user's specific moments; never ship the auto plan blindly.

Plan format:

```json
{
  "video": "/abs/path/video.mp4",
  "loudness": -14,
  "keep_original_audio": true,
  "original_volume": 0,
  "sounds": [
    {"at": 0.0,  "sound": "whoosh-whoosh-hit-01", "volume": -12, "note": "hook"},
    {"at": 2.47, "sound": "whoosh-fast-swish-02", "volume": -14, "note": "cut"},
    {"end_at": 8.0, "sound": "riser-noise-riser-01", "volume": -16, "note": "build into reveal"},
    {"at": 8.0,  "sound": "impact-cinematic-boom-01", "volume": -12, "note": "reveal"},
    {"at": "0:12.4", "sound": "reward-cash-register", "volume": -12, "pan": 0.3},
    {"at": 0.0,  "sound": "foley-room-tone", "volume": -30, "until": 30.0, "note": "air under everything"},
    {"at": 15.2, "file": "~/Music/my-logo-sting.wav", "volume": -10}
  ]
}
```

- `at`: start time, seconds or `m:ss.s`. `end_at`: the sound *ends* there (risers, reverse sounds, suction).
- `volume`: dB on that sound (see the levels in the guide). `pan`: -1 left … 1 right. `fade_out`: seconds.
- `until`: loop a sound (ambience loops are seamless) until that time, with a soft fade.
- `speed`: 0.5–2.0 to shorten or stretch a sound (also changes pitch slightly).
- `original_volume`: dB on the video's own audio (e.g. -3 if their music is too loud under the effects).
- Find ids with `list --find "<words>"`; show all packs with `list`.

Tell the user the plan as a short list of times and what they'll hear, in plain words.

## Step 4: check, preview, mix

1. `python3 "<ENGINE>" check "<plan.json>"` → fix every ✗.
2. `python3 "<ENGINE>" mix "<plan.json>" --preview` → the first 15 s as `<video> (sfx preview).mp4`. Let them listen.
3. Notes like an editor's ("less whoosh", "bigger hit on the reveal", "no sound on the first cut") → edit the plan, check, preview again.
4. Final: `python3 "<ENGINE>" mix "<plan.json>"` → `<video> (sfx).mp4` beside the original. The picture is copied untouched; audio is mixed and normalised to -14 LUFS (Instagram/TikTok/Shorts loudness).

Batch ("do all videos in this folder"): run analyze + auto + check + mix for each, with the same style, and report one line per video.

## Custom sounds

If nothing in the library fits and the user has their own ElevenLabs account, `python3 "<ENGINE>" generate "<describe the sound>" --seconds 2 --name <short-name>` makes a new sound with *their* key (env `ELEVENLABS_API_KEY`) and saves it to `~/SOUND FX/my sounds/`. Use it in the plan with `"file"`. Say plainly that generated sounds are for use inside their own videos. Never suggest selling or sharing them as sound files. Without a key, offer the closest library sound instead.

## Hand-off

Tell them where the file is, what you added in one sentence, and offer one next step ("want the hits a little louder?" or "want me to do the other videos in the folder?").
