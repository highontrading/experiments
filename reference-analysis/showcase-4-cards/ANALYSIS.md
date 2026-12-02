# Reference breakdown: "ALL OF THIS — 4 speakers, one skill" showcase ad

Source: `eightsenses.media_…mp4` · 10.00 s · 720×1280 (9:16) · H.264 · **30 fps native (300 frames)** · AAC 48 kHz stereo

> **About "60 fps":** the file is 30 fps. A 60 fps pass would only repeat every frame, so **all 300 real frames were checked one by one** (33.3 ms apart). Audio was measured in 60 steps per second (16.7 ms). Our version should **render at 60 fps** (1080×1920): the background light sweep, blur transitions and fades will look smoother than the reference.

---

## 1. What the video is

A **looping product showcase ad**, not a talking-head edit. It is one fixed composition, with no camera moves and no cuts in the main layout. Everything that moves sits *inside* it:

1. an animated **fluted-glass / curtain background** with a drifting spotlight,
2. **four tilted "cards"**, each playing a finished, already-edited reel (muted),
3. one **late reveal**: a price pill fades in at 8.2 s.

The story reads top to bottom: **social proof (comment) → claim (tag + headline) → proof (4 reels) → how (prompt bar) → price.**
Frame 0 already shows the full layout, with no intro animation, so it loops without a visible seam on Reels and TikTok.

---

## 2. Layout map (720×1280 px; ×1.5 for 1080×1920)

| # | Element | Box (x, y, w, h) | Notes |
|---|---|---|---|
| 1 | Comment bubble | 138, 130, 444, 58 | White pill `#F1F1F5`, radius = full. Grey avatar circle `#A2A7AF` (Ø 40). Line 1: `some_editor · 2m`, ~14 px grey. Line 2: **"You definitely have a human designer."** ~22 px, semibold, near-black. Straight (no tilt). |
| 2 | Tag pill | 255, 190, 210, 46 | White rounded rect (r≈10), **rotated about −3°**, overlaps the bubble's bottom edge. Orange 8-point asterisk `#D97757` + **"One Claude Skill"** semibold black. |
| 3 | Headline | 135, 240, 450, 122 | **"ALL OF THIS"**: ultra-condensed heavy grotesque (Anton / Bebas / Druk feel), caps, tight tracking. **Chrome fill**: vertical gradient white → light grey → darker grey band → white highlight → grey at the base, with a faint dark drop shadow. Static. |
| 4 | Subline | 222, 415, 276, 36 | **"4 speakers."** bold white sans (Inter/SF Bold ~28 px) + **"one skill"** italic editorial serif (Instrument Serif Italic ~34 px), soft lavender-white `#DCE3FF`. The classic *sans + italic serif* mix. |
| 5 | Card fan | 8, 462, 700, 430 | 4 video cards, see §3. |
| 6 | Price pill (from 8.2 s) | 226, 867, 268, 44 | White rounded rect, orange asterisk + **"One Claude skill · $20"** semibold black. Overlaps the bottom of the cards. |
| 7 | App tile | 80, 940, 40, 40 | Small white rounded square `#E4E2EB` with the orange asterisk. |
| 8 | Prompt bar | 138, 934, 510, 56 | White pill `#F5F3F4`. Orange asterisk + **"Edit all 4 clips in my style"** (~19 px medium). Right side: grey chip **"✻ video-editing"** (~13 px) and an orange round **send button** `#D97656` (Ø 40) with a white ↑ arrow. Static: already typed, never sent. |
| 9 | Empty bottom | y 1000–1280 | Background only (safe zone for the platform UI and caption). |

Vertical rhythm: content block y = 130 → 990 (≈ 10 %–77 % of height); the top 10 % and bottom 23 % are left for platform UI.

---

## 3. The card fan (the hero)

- **4 cards**, each a 9:16 reel scaled to **≈ 230×405 px (0.32 W)**, **overlapping ≈ 35–40 %**.
- **Arranged like a hand of cards**: pivot below centre. Rotation ≈ **−7°, −2°, +1°, +4°** left → right; the bottom edges form an arc (bottom y ≈ 890, 870, 865, 890). The outer cards lean inward at the bottom.
- **Z-order increases left → right** (card 4 on top). Each card casts a soft dark shadow onto the card behind it.
- Corner radius ≈ 16 px (24 px at 1080). No border. Slight drop shadow onto the background.
- **Contents:** four *different* finished edits (each with its own caption style, motion graphics and transitions), playing muted, each with cuts at its own times. This is the proof that one tool makes many styles.
- **The cards themselves never move.** No float, no parallax (verified: card edges are pixel-identical across frames).

### Card 4 (front-right) internal transitions, frame-accurate
| Time | Frames | Transition inside the reel |
|---|---|---|
| 3.07–3.40 s | f92 → f102 | Talking head → **heavy gaussian-blur dissolve** into a purple abstract scene ("three phases" UI cards). About 10 frames. |
| 6.20–6.37 s | f186 → f191 | **Vertical streak / directional-blur whip** back to the talking head ("The Decision" UI card), which resolves sharp by f192. |
| 8.27 s | f248 | **Hard cut** to a purple orb scene with a "Convert →" button and a cursor. |
| 8.33–8.53 s | f250 → f256 | Words type on under the button: "for … them". |
| 8.67–8.83 s | f260 → f265 | **Horizontal motion-blur shake / zoom** on the button, then "for them to *convert*" (serif italic emphasis). |

The price pill (8.20 s) appears almost exactly with card 4's hard cut (8.27 s). That is deliberate: the eye lands on the card, then drops to the price.

---

## 4. Background

- **Vertical fluted-glass / pleated-curtain slats**, about 26–30 slats across the width, each with a soft cylindrical shading (light centre, dark edges).
- **Colour gradient top → bottom:** deep navy `#172546` → indigo `#18223F` → violet `#433370` / `#524087` at the bottom; corners darker (vignette `#171D2E`).
- **A soft spotlight drifts left/right behind the slats**, and the slats refract it (the highlight jumps from slat to slat, which looks like the slats rotating).
  - Light centre X over time (0 = left, 1 = right): 0.47 (0 s) → 0.61 (1.2 s) → 0.42 (2.6 s) → 0.63 (4.0 s) → 0.44 (4.8 s) → 0.64 (6.3 s) → 0.38 (8.0 s) → 0.61 (9.7 s). **About 2.8–3.3 s per side-to-side swing**, eased (sine).
  - **Brightness breathes** with the music: bright at 0 s, dark at 1.7 s, **very dark 4.3–4.7 s (music breakdown)**, **brightest at 6.7 s (after the drop)**, darkest at 9.0–9.3 s (outro).
- The chrome headline does **not** reflect the background; it is a fixed gradient.

---

## 5. Animation timeline (whole frame)

| Time | Frame | Event |
|---|---|---|
| 0.00 s | f0 | Full layout already visible (loop start). Bg light centred, bright. |
| 0–10 s | – | Background spotlight sweeps and breathes; the 4 reels play. |
| 3.07 s | f92 | Card 4: blur-dissolve transition. |
| 4.0–4.7 s | – | Background dims (music breakdown). |
| 6.20 s | f186 | Card 4: vertical streak-blur whip. |
| **8.20–8.50 s** | **f246–f255** | **Price pill fades in**: opacity 0 → 100 % over ~9 frames (0.3 s), starting as frosted glass (white at ~40 %, backdrop blur) and settling to solid white. **No movement and no scale change.** |
| 8.27 s | f248 | Card 4: hard cut to the CTA scene. |
| 9.5–10.1 s | – | Audio fades out; bg at its darkest, then it loops. |

Overlay elements (bubble, tag, headline, subline, prompt bar) are **100 % static for the full 10 s**.

---

## 6. Audio

- **Music only.** No voiceover; speech detection found nothing reliable. The card reels are muted. No separate UI sound effects.
- Tempo ≈ **138 BPM** (energetic electronic / hip-hop bed). Mean −13.5 dB, peak −0.9 dB.
- Energy curve: intro groove 0–3 s → swell at 3.0 s → **breakdown 3.5–4.5 s (quietest, −27 dB at ~4.0 s)** → **drop at ~4.6 s (loudest stretch, until 5.3 s)** → groove → **hit cluster 7.2–7.8 s** → outro → fade at 9.5–10.1 s.
- Low-end hits at: 0.25, 0.68, 2.93, 3.05, 3.45, 4.78–5.35 (roll), 5.93, 7.30–7.83 (roll), 8.07 s.

---

## 7. Style DNA (what makes it work)

1. **One still composition plus several moving things inside it.** It feels premium and easy to read, with no fast cutting.
2. **Material contrast:** glossy chrome headline, flat white UI pills and real video cards on a soft, glowing fluted-glass background.
3. **Real UI as copy:** a comment bubble (objection / social proof) and a chat prompt bar (the "how") make the product feel native and effortless.
4. **Typography system:** ultra-condensed caps for the claim, a clean UI sans for interface text, and an italic serif for the emotional words ("one skill", "people", "convert").
5. **Palette:** navy → violet background, white UI, a single warm accent (orange `#D97757`) used only on the icons and the send button.
6. **One late reveal (price)**, timed to a cut in the front card.

---

## 8. How we rebuild it for Vibe Editor (proposed)

This layout is a **showcase template**, which is different from the plugin's usual talking-head edit, so it needs one new compositor. The overlays map closely onto existing library effects.

| Element | Vibe Editor approach |
|---|---|
| Background | **New:** procedurally rendered fluted-glass loop (slats + moving gaussian spotlight + vignette), with brightness driven by the music's energy envelope. 60 fps. |
| 4-card fan | **New `card_fan` compositor:** 4 rendered Vibe Editor reels → scale 0.32 W → rounded-corner alpha mask → rotate (−7/−2/+1/+4°) → arc offsets → z-order left→right with soft shadows. |
| Comment bubble | `comment` / `post_card` look; best as a static custom `ass` pill (avatar, handle, text). |
| Tilted tag | `story_sticker` (tilt −3, theme light) or a custom pill using our own icon. |
| Chrome headline | `title` with `anton`/`bebas`, plus a **new chrome fill** (gradient-banded layers via `\clip`, or a PIL-rendered PNG overlay). |
| Subline | `text` with sans + `instrument-serif-italic` emphasis (the *serif-mix* idea). |
| Prompt bar | **`prompt` effect** (already close): text pre-filled, `label` chip, accent orange, no send animation. |
| Price pill | `cta` / `tag` style light, fade-in with backdrop blur at the moment of a card cut. |
| Music | The user's own licensed track, ~130–140 BPM, with a breakdown before the drop. |

### Suggested copy for our version (placeholder)
- Comment: *"You definitely have a human editor."*
- Tag: **Vibe Editor**
- Headline: **ALL OF THIS**
- Subline: **4 creators.** *one plugin*
- Prompt: *"Edit all 4 clips in my style"* · chip `vibe-editor`
- Price pill: **Vibe Editor · $XX**

### Rules for the rebuild
- Use **our own reels** in the cards (made with Vibe Editor), never the footage from this reference.
- Use **our own icon / accent** instead of the asterisk logo shown in the reference.
- Music and fonts must be licensed for ad use.

---

## Frames in `frames/`
- `f000_start.png`, `f299_end.png`: full layout at the start and end
- `card4_cut1_f092-103.png`, `card4_cut2_f184-195.png`, `card4_cut3_f246-257.png`, `card4_zoomblur_f258-269.png`: frame-by-frame card transitions
- `price_pill_fadein_f245-258.png`: price reveal, frame by frame
- `background_every15f.png`: background light sweep sampled every 0.5 s
- `chrome_title.png`: headline at three moments (static chrome)
