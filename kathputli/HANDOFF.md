# Kathputli: audio + final render hand-off (Show 1)

The picture side of Show 1 is built and passes `checks.py`, but it is timed to an ESTIMATED narration
(`episodes/show01/audio/words.json`, with `audio/PLACEHOLDER` present). ElevenLabs was blocked in the session
that built it. A session on the user's **Default** environment (ElevenLabs key as a network secret on
api.elevenlabs.io, header `xi-api-key`) finishes it:

```bash
cd kathputli
apt-get install -y librsvg2-bin; pip install -q shapely scipy faster-whisper
mkdir -p ~/.fonts && cp fonts/*.ttf ../vibe-editing-carousels/assets/fonts/*.ttf ~/.fonts/ && fc-cache -f
# 1. report credits + models BEFORE spending (user asked for this)
curl -s -H "xi-api-key: x" https://api.elevenlabs.io/v1/user/subscription
curl -s -H "xi-api-key: x" https://api.elevenlabs.io/v1/models
# 2. pick ONE narrator voice for the whole series (adult woman, warm, Indian English accent; search /v2/voices),
#    record it in README.md. Newest TTS model (v4, or its turbo/flash version to save credits).
KATHPUTLI_VOICE=<id> KATHPUTLI_MODEL=<model> python3 gen_vo.py show01      # writes audio/vo.mp3 + words.json
mkdir -p sfx
python3 verify_vo.py show01            # Whisper small.en check against the script
python3 gen_sfx.py                      # series sound library + score, cached in sfx/
./make_episode.sh show01 check          # shot lengths may need small merges once real timing lands
./make_episode.sh show01 stills
./make_episode.sh show01 frames && ./make_episode.sh show01 sound && ./make_episode.sh show01 mux
```
Script (`episodes/show01/script.txt`) is ~116 words, ~620 characters.
Then sample frames every 0.5 s, fix, commit `episodes/show01/out/show01_the-puppet-box.mp4` + contact sheet,
and update the README (voice, model, credits spent).

## Status (2026-12-02)
Done. Show 1 audio generated (voice/model/credits in README.md), shots retimed, middle stretch reworked (s08 split into Chhoti backing away + bells close-up, more motion in s09-s11), final MP4 and contact sheet in `episodes/show01/out/`.
