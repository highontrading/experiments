# Reference reel: editing style breakdown

**Source:** 720×1280, 30 fps, 9.3 s, 279 frames (all analysed). The source is 30 fps, so "60 fps" detail means every frame. Times below are in seconds; 1 frame = 0.033 s.

The video has **two layers**:

1. **Outer wrapper**: a "proof" format. A hater comment pinned at the top, then a mock chat UI where a raw clip is sent and the edited reel comes back.
2. **Inner reel**: the actual edit style. A talking head with **huge words placed behind the head**, glass UI cards, animated counters, motion-blur word swaps and one zoom-through cut.

The inner reel is the part to copy. The wrapper is optional (see section 8).

---

## 1. The look in one sentence

Dark, cool, cinematic footage. One big lowercase blue word at a time sits **behind the speaker's head**, with a tiny white "lead-in" word next to it. Words **whip in from the right and out to the left** with heavy horizontal motion blur. A **dark frosted-glass lower-third** tracks the current topic with an icon. Numbers become **glass data cards that count up**.

## 2. Typography

| Element | Font feel | Case | Colour | Size / position |
|---|---|---|---|---|
| **Hero word** (gabe, expert, investor, sold, 365) | Heavy neo-grotesk (Helvetica Now / Inter Display Bold), **tight tracking**, double-storey "a" | lowercase | Sky blue `#6DB9EE` → slightly lighter at the top (subtle vertical gradient), no outline, no shadow | About 42% of frame width. Top third (y ≈ 18–22%). **Behind the head** (the head covers 1–2 letters) |
| **Lead-in word** (name / is, real estate, as a, bought / and, the last) | Same family, Light/Regular | lowercase | Off-white `#E8E8E8`, ~85% opacity | ~22% of hero cap height. Sits **on the hero word's top line**: left-aligned, centred, or split left + right around the hero ("bought **sold** and") |
| **Accent serif** (cleveland) | Italic display serif (Instrument Serif Italic / Playfair Italic) | lowercase | Cream `#F2E9D8` | Same size as the lead-in word but larger, stacked above a second hero word |
| **Second-line hero** (market, days) | Same as hero, ~70% size | lowercase | Blue, a touch more teal `#7CC4E4` | Chest/waist height, **in front** of the body (not cut out) |

Rule: **max 1 hero word on screen at the top + 1 supporting line lower**. Never full-sentence captions. There are **no word-by-word subtitles at all**; the hero words are the captions.

## 3. Motion language

### Word swap (the signature move)
Frame by frame, from the transition-word-swap strip:
- **Exit:** the hero + lead-in slide **left** ~40% of the width over **6–8 frames (0.2–0.27 s)**, with **horizontal motion blur** ramping up (directional blur ~40–60 px) and opacity going 100 → 0. Ease-in.
- **Gap:** 1–2 empty frames.
- **Enter:** the new word slides in **from the right** over **4–5 frames (~0.15 s)**, starting heavily blurred and smeared horizontally, sharp by frame 5. Ease-out (fast in, soft landing). Lead-in words arrive with the hero, not separately.
- Words swap **on the spoken word**, about 1 frame before the syllable lands.

### First word (0.00–0.13 s)
The video opens **mid-zoom**: the footage starts ~1.15× punched in and settles to 1.0× in ~4 frames. At the same time the first hero word resolves from a blurred, wide smear to sharp. The hook starts on frame 1, with no fade-in.

### Lower-section words (market, days, over 50)
These slide in from the right the same way, ~0.3–0.5 s after the hero above them.

### Zoom-through cut (3.27–3.53 s): the only scene change
From the transition-zoom-through strip:
1. **3.27–3.40:** the text gets slightly soft (a blur ramp starts).
2. **3.40–3.47:** a fast **push-in with radial zoom blur** (~1.0 → 1.4×), centred on the speaker.
3. **3.47–3.50:** **1–2 frames of double exposure** (the old clip zooming in, ghosted over the new clip).
4. **3.50:** cut to clip 2, which lands still zoom-blurred and settles over ~4 frames.
5. **3.53–3.80:** **camera shake** (~6–8 frames, small amplitude, ~8–12 px, decaying).
All text and cards are cleared during the transition and rebuilt on the new clip.

### Camera
- **Slow continuous push-in** on each clip (~1.00 → 1.06× across the clip). Subtle, constant energy.
- "Zoom + shakes" happen only at the cut and the open. They aren't overused.
- A **brightness flicker on the hero word** ("sold" dims to ~40% on 2 alternating frames at 5.67 s and 5.80 s): a quick strobe accent when the topic changes.

## 4. UI / motion graphics

### A. Glass lower-third ("topic tracker"), on screen the whole time
- Rounded rectangle, **~84% width, y ≈ 82–88%**, radius ~16 px (1080 scale), **dark frosted glass** (black at ~55% + background blur + 1 px white border at ~10%).
- Left: a **rounded-square icon tile** (blue-grey `#3A4A5C`, white line icon). Then the label in small white Inter Medium.
- Icons change with the topic: 👤 person ("gabe") → 📍 pin ("cleveland market") → 🔑 key ("real estate investor") → 🏠 house ("bought and sold") → 📅 calendar ("the last 365 days").
- Swap animation: the old label **blurs/dims out in 2 frames** and the new one blurs in (no slide).
- About 0.7 s after each topic, a **small status chip** fades in on the right edge (✓ + topic, or "50") as a "completed" tick.
- First appearance: fades and rises in at 0.27 s.

### B. "50 houses light up" grid card (5.9–7.6 s)
- Dark glass card at y ≈ 60%, ~72% width. Left: a counter number (white, ~44 px). Right: a **10×5 grid of house line-icons**.
- Icons start dim (~20% opacity) and **light up one by one** while the counter counts **1 → 50** over **~0.8 s (6.13–6.93)**, ease-out (fast at the start, slow at the end: 1, 8, 16, 22, 28, 33, 38, 41, 44, 47, 48, 49, 50).
- Above it: "over **50** properties". The 50 is a big glassy/chromatic numeral that enters with zoom blur, "over" in light type on the left, "properties" small on the right.
- Exits left with motion blur along with the hero word at 7.4 s.

### C. "365-day counter" bar card (7.87–9.3 s)
- Same glass card style. Left: a counter **1 → 365** over **~0.85 s** (1, 28, 91, 148, 198, 240, 276, 305, 329, 346, 357, 363, 365): a strong ease-out.
- Right: a **bar of fine vertical tick marks** (like a barcode) filling left → right in sync, with a thin baseline under it.
- After it completes, "**days**" slides in below the card (8.73–8.87 s).

## 5. Full timeline (inner reel)

| Time (s) | Hero / text | Lower-third | Other |
|---|---|---|---|
| 0.00–0.13 | **"name is gabe"** blur-snaps in | — | Punch-out zoom 1.15→1.0 |
| 0.27 | | Fades in: 👤 gabe | |
| 0.27–1.20 | hold | | Slow push-in |
| 1.20–1.47 | "gabe" whips out left | | |
| 1.53–1.67 | **"real estate / expert"** whips in from the right | | |
| ~2.27 | | right chip "✓ real estate expert" | |
| 2.40–2.60 | **"*cleveland* / market"** (serif + blue) enters at chest level | → 📍 cleveland market | |
| 3.27–3.53 | everything blurs out | | **Zoom-through cut** to location 2 |
| 3.53–3.80 | — | (hidden) | **Shake** |
| 3.87–3.93 | **"▪as a / investor"** whips in | | |
| 4.00–4.13 | | 🔑 real estate investor | |
| 5.13–5.27 | "investor" out left | | |
| 5.40–5.53 | **"bought / sold / and"** in | | |
| 5.67–5.80 | "sold" double flicker | → 🏠 bought and sold | |
| 5.87–6.00 | **"over 50 properties"** in, chest level | | |
| 6.00–6.93 | | chip "50" | **House grid card**, 1→50 |
| 7.40–7.60 | everything whips out left | | |
| 7.73–7.87 | **"the last / 365"** in | → 📅 the last 365 days | |
| 7.87–8.73 | | | **Bar counter card**, 1→365 |
| 8.73–8.87 | **"days"** in, waist level | ✓ chip | |
| 8.87–9.30 | hold to end | | |

**Pacing:** a new visual event every **0.4–0.6 s**. A hero word swap every **~1.3–1.8 s**. Only **2 clips** (one cut at 3.5 s), so the motion graphics carry the energy, not the cuts.

## 6. Colour grade

- **Cool and moody:** teal/blue shadows and mids, skin kept natural-warm but muted, highlights slightly cyan.
- Contrast medium-high, **blacks deep but not crushed**, saturation ~85%.
- The navy suit + blue type + teal grade make a **monochrome blue palette**. Everything on screen is blue/white/charcoal. The only warm colour is skin (and the serif's cream).
- No grain, no vignette (or very light).
- Library match: `cinematic` or `night-blue`, pulled ~20% toward `cool`.

## 7. Sound (from waveform analysis)

- The bed is the **voice** (−11 to −18 dB). Between phrases the level drops to −40/−45 dB, so there's **no continuous music bed** (or a very quiet one).
- Short, bright transients (spectral centroid 2.5–3.4 kHz) at ~**3.70 s** (landing of the zoom-through) and at the word swaps (~1.5, 5.4, 7.4 s). These match **whoosh / swish** hits on transitions.
- Suggested sound recipe: a `whoosh-fast` on every word swap, a `whoosh` + `transition-hit` on the zoom-through, soft `tick`s while the counters run, a `tap` on lower-third swaps. Optional: a low, minimal ambient pad under the voice at −28 dB.
- (I couldn't transcribe the speech here. No speech model is installed in this session yet. The script is clear from the on-screen words: *"My name is Gabe, real estate expert in the Cleveland market. As a real estate investor I've bought and sold over 50 properties in the last 365 days."*)

## 8. Outer wrapper (optional "proof" format)

- **Background:** full-bleed **vertical fluted-glass bars** (~28 px pitch) in charcoal, with a **soft purple/blue light that drifts** left↔right behind them (≈ one sweep every 4–5 s).
- **Hook:** a white pill "comment" bubble at the top (avatar + `@username` + a provocative one-liner in bold). It's static the whole time, and it works as the title.
- **Body:** a dark app window (radius ~20 px). A "sent" message with the raw clip thumbnail + skill chip + prompt, then "Here is your reel ✓", the edited reel playing at ~48% width, and a right column of **feature chips** (Words behind his head / Glass interface card / 50 houses light up / 365-day counter / Zoom + shakes / Sound). The chips are a checklist that sells the edit.
- **Payoff:** at 6.1 s a cursor glides in, **clicks "Download" at 6.5 s** (red ripple ring), and the button turns to **"✓ Saved"** at 6.7 s.
- If you use this format, build it with **your own brand UI**, not a copy of another company's app or logo.

## 9. How we'll recreate it (Vibe Editor mapping)

| Reference element | Build |
|---|---|
| Hero word behind head | `title` with `behind:true`, custom font (heavy grotesk, tight tracking), colour `#6DB9EE`, lowercase, position upper |
| Lead-in small words | Custom `ass` layer tied to the hero (light weight, off-white) → saved as preset `hero-word` |
| Right-in / left-out blur swap | Custom `ass` animation (`\move` + `\blur` ramp + horizontal stretch) → saved preset `whip-word` |
| Serif + bold stack (cleveland market) | `title` style `serif` mix / custom layer, *not* behind |
| Glass lower-third with icons | `card` style `dark-glass` + drawn icon tiles → saved preset `topic-bar` |
| 50-houses grid card | New custom effect (icon grid + counter) → preset `icon-grid-counter` |
| 365 bar counter | `counter` + custom tick-bar layer → preset `bar-counter` |
| Zoom-through cut | `zoom` style `through` + `shake` 0.3 s + `whoosh` |
| Open | `zoom` style `pull` from 1.15× in the first 0.15 s |
| Slow push | `zoom` style `slow` per clip |
| Grade | `cinematic`/`night-blue` blend → saved look `cool-blue` |
| Captions | **None** (no subtitles). The hero words *are* the captions |

## Next step

Send your **raw clip** (talking head, ideally 2 locations or 2 takes) plus the key words you want to pop. Then I'll build these presets, test-render on your footage, and compare it side by side with this reference.
