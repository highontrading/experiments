---
name: doctor
description: Diagnose and fix SOUND FX problems such as missing ffmpeg, Python not found, library files missing, cuts not detected, sounds too loud or too quiet, out-of-sync sounds, mix errors or "it's not working". Use when anything in SOUND FX fails or the user reports a problem with the sound mix.
---

# SOUND FX: doctor

Engine: `${CLAUDE_SKILL_DIR}/../add/scripts/sfx.py` (run with `python3`; on Windows try `python`, then `py`).

Start with `python3 "<ENGINE>" doctor`. Fix each ✗ in order and re-run doctor. One calm sentence about what you're fixing, no walls of logs.

| problem | fix |
|---|---|
| `python3` not found | try `python` / `py`. No Python at all: ask them to install Python 3 from python.org (Windows: tick "Add Python to PATH"). |
| ffmpeg not found | macOS `brew install ffmpeg`, Windows `winget install Gyan.FFmpeg`, Linux `sudo apt install ffmpeg`. No admin rights: `python3 -m pip install --user imageio-ffmpeg` (the engine finds it). Or point to a copy: env `SFX_FFMPEG=/path/to/ffmpeg`. |
| library files missing | the plugin was unpacked partly: reinstall the plugin zip. |
| no cuts found | gentle fades or similar shots: `analyze --threshold 0.2`. Or place sounds by time from the user's description. |
| far too many cuts | flashing lights, fast pans: `analyze --threshold 0.45`, or `auto --density low`. |
| sounds too loud / quiet overall | everything is normalised to -14 LUFS; change the sounds' `volume` relative to each other (2-3 dB steps), or `original_volume` for the video's own audio. |
| one sound late or early | move `at` by 0.05-0.1 s. For risers use `end_at` on the moment they lead into. |
| sounds drift out of sync on a screen recording | variable frame rate: convert first, `ffmpeg -i in.mp4 -r 30 -c:a copy fixed.mp4`, then plan on the fixed file. |
| "mix failed" with codec error | the video codec can't be copied into .mp4 (some .mkv/.webm): mix with `-o "<name>.mkv"`, or convert the video first with `ffmpeg -i in.webm -c:v libx264 -crf 18 -c:a aac fixed.mp4`. |
| video has no sound at all | fine: the mix uses only the effects. Raise all volumes 3-4 dB since there's no voice. |
| `generate` fails | needs the user's own `ELEVENLABS_API_KEY`; check the key and their plan's credits. The library works without it. |
