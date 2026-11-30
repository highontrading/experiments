# Reel 4: "My Editing Studio" (meadow → armchair)

**Concept:** open on a dreamy wide shot, a tiny figure in an armchair on a hilltop under a huge sky. The camera glides through the wildflowers up to him, and he's casually editing on a laptop. He slides his headphones down and says, "Yeah… this is my editing studio."

- **Clip 1** (Frames to Video): start frame = wide hilltop shot, end frame = medium shot of him in the armchair. One smooth cinematic push-in.
- **Clip 2** (Frames to Video, start frame only): he talks to camera.

---

## Workflow

1. **Generate IMAGE B first** (the medium shot). It has the most detail (face, outfit, chair, laptop), so it becomes the "truth" for everything else.
2. **Generate IMAGE A using IMAGE B as a reference image.** In Flow's image tool, add Image B as an ingredient/reference, then use the Image A prompt. This keeps the same man, outfit, chair, sky and light, just seen from far away.
   - Check: same chair colour, same black sweatshirt, brown trousers, tan boots, headphones and sunglasses. Regenerate until it matches.
3. **Set both images to 9:16.** Frames to Video needs both frames at the same aspect ratio.
4. **Clip 1:** Frames to Video → Start = Image A, End = Image B → Clip 1 prompt. 8 seconds is ideal for the push-in. If Flow gives 15 s, the same prompt works and the move is just slower; I'll speed-ramp it in the edit.
5. **Clip 2:** Frames to Video → Start = Image B (no end frame) → Clip 2 prompt. Because Clip 1 *ends* on Image B and Clip 2 *starts* on Image B, the cut between them is invisible.
6. **Generate 3–4 versions of each clip** and pick the best. For Clip 2, check lip sync and that he says every word.
7. **Copy the CHARACTER and LOCATION blocks word for word.** Don't rephrase them between prompts.

---

## IMAGE B: medium shot (generate FIRST), 9:16

```
Vertical 9:16 realistic photograph, low angle from grass level, 35mm lens. A man in his late 20s with short dark wavy hair and a neat short dark beard, wearing dark rectangular sunglasses, matte black over-ear studio headphones on his head, a thin silver chain necklace, an oversized plain black crewneck sweatshirt with no print, loose brown straight-leg trousers and tan nubuck lace-up work boots with no logos. He sits relaxed in a vintage tufted cognac-brown leather armchair, legs crossed, typing on a plain silver laptop with no logo resting on his lap, looking down at the screen with a calm, focused expression. The armchair stands on the top of a gentle grassy hill covered in fresh green grass and small pink and purple wildflowers. Behind him is a vivid deep-blue sky with large fluffy white cumulus clouds. Bright warm late-afternoon sunlight from the left, crisp natural colours, soft subtle film look. A few out-of-focus pink wildflowers in the very bottom foreground. Medium shot: the man and the armchair fill the lower half of the frame, with plenty of open sky above him. No text, no logos, no watermark.
```

## IMAGE A: wide hilltop shot (generate SECOND, with Image B as reference), 9:16

```
Use the reference image for the man, his outfit, the armchair, the laptop, the sky and the lighting: everything must be exactly the same, just seen from much further away. Vertical 9:16 realistic cinematic photograph, very low angle from deep inside the meadow at the foot of the hill, 35mm lens. The same man in dark sunglasses, black over-ear headphones, oversized plain black sweatshirt, brown trousers and tan work boots sits small in the same vintage tufted cognac-brown leather armchair on the very top of the gentle grassy hill, centred in the frame, typing on the same plain silver laptop. He and the chair stand out against a huge vivid deep-blue sky filled with large fluffy white cumulus clouds; two small birds glide in the upper left. The bottom third of the frame is filled with tall green grass and pink and purple wildflowers very close to the lens, beautifully out of focus with soft bokeh, framing the hill. Bright warm late-afternoon sunlight from the left, dreamy, peaceful, crisp natural colours, soft subtle film look. No text, no logos, no watermark.
```

---

## CLIP 1: the push-in (Frames to Video: Start = Image A, End = Image B)

```
One smooth, continuous cinematic camera move from the start frame to the end frame. The camera begins low inside the meadow at the foot of the hill and glides slowly forward and slightly upward through the tall grass and pink and purple wildflowers; out-of-focus flowers and grass blades drift past very close to the lens. The camera then rises over the crest of the hill and gently settles on a medium shot of the man in the armchair, matching the end frame exactly. Eased start, steady middle, soft gentle landing. No cuts, no sudden zoom, no shake, no rotation.

CHARACTER (identical the whole time): A man in his late 20s with short dark wavy hair and a neat short dark beard, dark rectangular sunglasses, matte black over-ear studio headphones on his head, thin silver chain necklace, oversized plain black crewneck sweatshirt, loose brown straight-leg trousers, tan nubuck lace-up work boots with no logos, sitting relaxed with legs crossed in a vintage tufted cognac-brown leather armchair, calmly typing on a plain silver laptop with no logo on his lap. He stays seated and keeps typing the whole time; he does not look at the camera and does not speak.

LOCATION (identical the whole time): The top of a gentle grassy hill covered in green grass and small pink and purple wildflowers, under a vivid deep-blue sky with large fluffy white cumulus clouds, bright warm late-afternoon sunlight from the left. A light breeze sways the grass and flowers; the clouds drift slowly; two small birds glide across the sky.

AUDIO: Soft wind, gentle rustling grass, distant birdsong, very soft laptop typing near the end. No music, no voices.

DO NOT: no cuts, no text, no logos, no watermark, no changes to his face, outfit, headphones, sunglasses, the armchair or the laptop, no extra people, no distorted hands, no talking, no sudden camera movement, no lighting change.
```

---

## CLIP 2: he talks (Frames to Video: Start = Image B, no end frame, 15 s)

```
START FRAME: Animate this exact image. Keep everything identical: same man, same face, same beard, same sunglasses, same headphones, same outfit, same armchair, same laptop, same hill, same sky, same lighting, same framing.

CAMERA: Vertical 9:16. Static, tripod-locked camera at low angle, exactly the framing of the start image. Zero camera movement: no zoom, no pan, no tilt, no shake. Sharp focus on the man.

CHARACTER (identical the whole time): A man in his late 20s with short dark wavy hair and a neat short dark beard, dark rectangular sunglasses (they stay on the whole video), matte black over-ear studio headphones, thin silver chain necklace, oversized plain black crewneck sweatshirt, loose brown straight-leg trousers, tan nubuck lace-up work boots with no logos, sitting relaxed with legs crossed in a vintage tufted cognac-brown leather armchair. A plain silver laptop with no logo stays open on his lap the whole video and is never closed. Hands are anatomically correct with five fingers each and move slowly and naturally.

LOCATION (identical): The top of a gentle grassy hill with green grass and small pink and purple wildflowers, a vivid deep-blue sky with large fluffy white cumulus clouds, bright warm late-afternoon sunlight from the left. A light breeze gently moves the grass, flowers and his hair. Clouds drift slowly.

VOICE: Male, late 20s, warm, relaxed, confident, slightly amused, clear neutral English accent, medium pace, clean close-mic quality as if he wears a hidden lavalier mic, with only a light breeze in the background. Lip movements perfectly synced to every word. He speaks ONLY the lines below, word for word, nothing added. All lines must be fully spoken before 12.5 seconds.

TIMELINE:
0.0–1.2s: He stops typing, lifts his head, and with one hand slides his headphones down so they rest around his neck. He looks straight into the camera lens with a relaxed half-smile.
1.2–3.3s: He says casually, with a small amused smirk, opening one hand toward the field around him: "Yeah... this is my editing studio."
3.3–3.6s: A short natural pause.
3.6–5.3s: He shakes his head slightly and says: "No timeline. No editor."
5.3–5.6s: A short natural pause.
5.6–7.9s: He taps the edge of the laptop once with one finger and says: "I just tell Claude what I want,"
7.9–11.0s: Continuing naturally, with relaxed hand gestures: "and Vibe Editor cuts, captions, and finishes the reel."
11.0–12.5s: He points his index finger down toward the bottom edge of the frame, smiles, and says clearly: "Comment VIBE." He pronounces "VIBE" with slight emphasis, rhyming with "tribe".
12.5–15.0s: He lowers his hand, leans back into the armchair with a calm, satisfied smile, and holds still looking into the camera until the end. He does not speak.

AUDIO: His voice, a soft tap on the laptop at 5.9s, light wind, gently rustling grass and distant birdsong. No music.

DO NOT: no closing the laptop, no logo anywhere on the laptop, the boots or the clothes, no removing the sunglasses, no camera movement, no on-screen text, no captions, no subtitles, no watermark, no extra people, no changes to his face, beard, outfit, headphones, armchair or the location, no extra fingers or distorted hands, no lighting change, no cuts, no slow motion, no talking after 12.5s, no extra words.
```

---

## How I'll edit it (same premium style)

| Time | Shot | On screen | Sound |
|---|---|---|---|
| 0:00 | Clip 1 wide | Serif hook in the open sky: **"my editing studio."** | wind, birds, a soft airy swell |
| 0:02–0:07 | push-in through the flowers | the hook blurs out as the flowers pass the lens | soft whoosh riding the camera move |
| 0:07 | seamless cut to Clip 2 | — | — |
| "this is my editing studio" | | word-by-word captions start | |
| "No timeline. No editor." | | a ghost timeline strip blurs in and gets crossed out | soft tick |
| "I just tell Claude what I want" | | a frosted prompt box in the sky types *"cut the pauses, add captions…"* | soft typing |
| "cuts, captions, and finishes the reel" | | status chip: cutting → captions → **✓ reel ready** | soft clicks, chime |
| "Comment VIBE" | | comment box types **VIBE** | typing, click |
| hold | | end card in the sky: **Vibe Editor · ₹1,499 · Comment VIBE** | warm ambient pad fades out |

**Music:** a warm, airy acoustic/ambient bed (soft guitar plus pad), ducked under his voice, with the clips' own wind and birdsong kept underneath for the outdoor ASMR feel.
