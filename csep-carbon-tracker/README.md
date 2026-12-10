# CSEP Carbon Tracker: 60-second explainer (sample work)

A sample explainer for the **Carbon Tracker** initiative of the Centre for Social and Economic
Progress (csep.org), presented by Attention Labs. Vox-style collage on paper, yellow and black,
with real photos and the tracker's **real data** for the week of 6–10 Dec 2026.

| File | What it is |
| --- | --- |
| `out/csep_carbon_tracker_explainer.mp4` | the film: 1920x1080, 30 fps, 60 s, AAC 256k, -15 LUFS |
| `vo.txt` | narration script (14 sentences, ~125 words) |
| `timeline.py` | timing source of truth; reads the ElevenLabs alignment when present |
| `stage.html`, `stage.js` | every frame as `renderAt(t)` |
| `render.js` | headless Chromium renderer, 4 parallel workers |
| `voice.py` | ElevenLabs: narration (latest TTS model, with timestamps), music, SFX |
| `tighten.py` | shortens long pauses in the take (max 0.3 s), 1.05x tempo, remaps word timings |
| `mix.py` | ducks music under the voice, places SFX from the timeline, -14 LUFS |
| `prep_data.py` | compresses the tracker's 5-minute data into `data.js` |

## Build

```bash
./make.sh stills   # contact sheet
./make.sh          # picture (+ audio if build/vo.mp3 etc. exist)
./make.sh audio    # fetch ElevenLabs audio, retime picture to the real voice, rebuild
```

## Facts used (all from carbontracker.in, week of 6–10 Dec 2026)

- Grid carbon intensity: ~860 gCO₂/kWh at night (max 864) vs ~514–534 at midday, about 40% lower.
- Renewables' share on Mon 7 Dec: 41.6% at 12:50, 3.2% at 18:00.
- The tracker: "first of its kind", near-real-time, generation by source, CO₂ every 5 minutes;
  before it, national generation data was only available daily.

## Image credits

- Hero photo: csep.org (Carbon Tracker initiative page).
- Tracker screenshots and data: carbontracker.in (CSEP).
- Wikimedia Commons (CC BY-SA): Satpuda Thermal Power Station, Sarni; Thermal power plant near
  Nagpur 02; Kanhan River near Khaparkheda TPS; CSEB Thermal Power Plant, Korba; Pavagada Solar Park 2020.

## Audio (ElevenLabs)

- Narration: Eleven v4, voice "Monika Sogam" (Indian English), generated with character timestamps.
  The raw take ran 57.6 s; `tighten.py` brings it to 51.4 s and every scene and caption is timed
  from the remapped word timings.
- Music: ElevenLabs Music, 60 s instrumental, ducked ~12 dB under the voice, swells into the end card.
- SFX: ElevenLabs sound generation (whoosh, paper, pop, tick, stamp, typing, chime), cued from the timeline.
