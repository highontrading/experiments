# TREADS — Centre for Policy Research · Brand Film (client demo)

A 93-second, 16:9 (1920×1080, 24 fps) premium brand film for **TREADS: Transboundary Rivers, Ecologies & Development Studies** at CPR India. It was built entirely from real stock footage and produced by Attention Labs as a client demo; the watermark is at bottom right.

## Story
1. **Source**: *"Where does a river belong?"* Snow, peaks, a river being born.
2. **South Asia**: Earth from orbit, the Indus · Ganga · Brahmaputra · Kaveri, fields, ghats and cities.
3. **Tension**: Drought, flood, the dam upstream. *Who decides? Who shares?*
4. **CPR / TREADS**: Research, archives, maps. The programme is named and its full form shown.
5. **The work**: Inter-state river conflicts & cooperation · Water federalism · Urban water security.
6. **Resolve**: *"Rivers know no borders. Neither should understanding."* followed by the end card.

## Credits / sources
- Footage: Mixkit free stock video (Mixkit License); clip IDs are in `build/timeline.py`.
- Voiceover: ElevenLabs TTS, Indian-English narrator.
- Score and ambient SFX: ElevenLabs Music / Sound Effects.
- Type: Cinzel, Cormorant Garamond and Inter (Google Fonts, OFL).
- Programme context: cprindia.org/research/treads-transboundary-rivers-ecologies-development-studies/

## Build
`prep.py` trims, retimes, upscales and grades each shot. `comp.py` composites dissolves, push-ins, vignette, grain, letterbox, animated type and the watermark. `mix.py` mixes the voiceover, the ducked score and the SFX.
