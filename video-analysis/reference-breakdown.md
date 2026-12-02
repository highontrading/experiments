# Reference reel breakdown: "AI listing video" before/after editor reel

**File:** 720×1280 (the UI says it was rendered at 1080×1920), **30 fps**, **5.03 s = 151 frames**, H.264 + AAC 48 kHz stereo.
Every one of the 151 frames was checked. The file only has 30 frames per second, so a "60 fps" analysis would just repeat frames; 30 fps is the most detail the file holds.

---

## 1. The concept (why it works)

It is three formats stacked into one:

1. **Reply-to-a-comment hook.** A comment card sits at the top for the whole video: *"No buyer would ever trust an AI listing video."* The video is the answer to it.
2. **"Watch the AI edit it" screen.** A made-up editing app ("claude studio") shows the edit happening live: cursors place clips on a timeline and a status line describes each step.
3. **Before/after split screen.** On the left is the raw clip in black & white (**BEFORE**). On the right is the finished edit in colour (**AFTER**). Both play in sync, so you see the difference every second.

The whole screen is one motion-graphics composition, not a real screen recording. It is a short loop: it starts and ends on the same walk-in shot.

---

## 2. Screen layout (static parts)

| Zone | Details |
|---|---|
| **Background** | Dark blue-grey vertical **fluted/ribbed glass** panels with soft light streaks that drift slowly near the bottom. Near-black (#000–#283038). |
| **Comment card** (y≈100–185) | Dark frosted-glass rounded rectangle, thin light border. Grey avatar, **"follower · 2h"** (bold name + grey time), the comment in white medium sans, grey "Reply", outline heart on the right. Never moves. |
| **App window** (y≈200–860) | Near-black rounded panel. Header: orange asterisk logo + **"claude studio"**, menu *File Edit Clip Text Agents*, centred project name **"arizona_listing_3d"**, orange outline pill **"● Claude editing"** on the right. At ~4.9 s it changes to a green **"✓ edit complete"**. |
| **SOURCE panel** (left) | Label "SOURCE … raw.mp4", dark-grey chip **"BEFORE"**. Raw footage, fully desaturated. |
| **PROGRAM panel** (right) | Label "PROGRAM ● LIVE" (red dot), running timecode top-right, orange chip **"AFTER"**. The finished edit. |
| **Status pill** (under PROGRAM) | Dark pill: orange asterisk + small coloured **tag chip** (`cam`, `3d`, `text`, `cut`, `mix`, `render`) + a plain-English description of the current step. The text changes on every beat (see timeline). |
| **Timeline** (y≈855–1160) | Tilted in **3D perspective** (wider at the bottom, like a table tilted back). Yellow monospace timecode `00:00:00:00 / 00:00:05:02`, "▶ PLAYING · FINAL CUT", grey "SNAP · RIPPLE · 1080×1920 30p", ruler 00–05. |

### Timeline tracks (top to bottom)
| Track | Clip colour | Clips |
|---|---|---|
| 3D TEXT | light blue | HEY · MY · NA(ME) · IS · FLY-TH(ROUGH) |
| TEXT | yellow | ALEXIS · ABSOLUTELY / NOTHING · COME TAKE A (LOOK) |
| FRONT | yellow | I / SAY |
| SCENE | purple | ABSTRACT · CARD |
| MATTE | white | HER · KR (the cut-out mask of the subject) |
| VIDEO | salmon | raw.mp4 · arizona listing |
| CAMERA | blue ◆ keyframes | ◆ ◆◆ ◆ … ◆◆ … ◆ |
| MIX | green | audio waveform |

**Live-edit animation:** coloured **Figma-style cursors with name tags** ("Claude · 3d", "Claude · text", "Claude · badge", "Claude · card", "Claude · mix", "Claude · camera") move around the timeline. Each one drags out its clip just ahead of the white playhead. At frame 0 the tracks are empty. Clips and the MIX waveform build up as the playhead sweeps right, so the timeline looks like it is being written in real time.

---

## 3. Beat-by-beat timeline (30 fps frame numbers)

Voice (transcribed): *"Hey, [my name is / I'm] Alexis, but absolutely nothing I say will be as cool as this listing. Come take a look."*
(The captions say "my name is"; the speech model heard "I'm". The speech there is quick and quiet.)

| Frames | Time | Status pill | What happens in AFTER |
|---|---|---|---|
| 0–8 | 0.00–0.27 | `cam` 3D camera pulls out from frame 1 | The camera pulls back. The subject shows as a **glowing white silhouette** (the cut-out mask shown as pure white) and fades back to real skin and colour over ~8 frames. **3–4 rounded photo cards** (property interior, exterior, pool) float around her waist and orbit in 3D, passing **in front of and behind** her. |
| 1–12 | 0.03–0.40 | `3d` "hey," flies in on the 3D ring | **"hey,"** in white lowercase flies in large and blurred, then sharpens onto an **invisible 3D ring/cylinder around her head**, curved and tilted with perspective. |
| 12–22 | 0.40–0.73 | `3d` "my name is" · previous word dims | "my", "name", "is" each land further round the ring. **Each older word dims** as the next one arrives. |
| 23–33 | 0.77–1.10 | `text` "alexis" at the max distance | **"alexis"**: huge **blue** bold lowercase at the back of the ring, **behind her head** (her head covers part of it). "my name is" arcs small above it. |
| 34–44 | 1.13–1.47 | `cam` camera flies through the words | The ring of words **swells and rushes toward the camera**, a blurred white halo of letters over her head (fly-through). The photo cards swing round. Short pause in the voice (frames 38–43 are quiet). |
| 44–74 | 1.47–2.47 | `text` "nothing" behind her head | **"nothing"** slides in from the right **with motion blur** and settles huge and blue **behind her head**, edge to edge. A small white thin **"absolutely"** sits above its left side. Slow camera push. |
| 72–92 | 2.40–3.07 | `text` "i say" in front on her dress | **"say"** rises from below with blur, big and blue, **in front of her dress** (foreground layer). A tiny white "I" sits above it. "nothing" stays behind her head, so the text sits at **two depths at once**. |
| 91–95 | 3.03–3.17 | `cut` distort cut → abstract scene | **Lens-warp transition:** barrel/fisheye distortion + radial blur + bright wash, zooming into a white space. |
| 93–128 | 3.10–4.27 | `cut` distort cut → abstract scene | Abstract scene on a **pale icy-white to light-blue gradient**. **"cool"**: giant steel-blue text with a slight gradient. A **rounded photo card** (aerial render of a modern house with a pool) flies in blurred and sharpens, overlapping the bottom of "cool". From frame ~104 a **white glass UI card, "this listing"**, slides up. **Skeleton bars fill blue one segment at a time** (frames 105–115), then a **green ✓ circle pops** (~frame 114). Everything floats gently. |
| 128–131 | 4.27–4.37 | `cut` cut back · "come take a look" | Reverse lens-warp: fisheye bulge + zoom blur **back to the footage**. |
| 131–146 | 4.37–4.87 | `cut` → `mix` voice + sfx · –14 LUFS ✓ | **"come take a"** small white + **"look"** huge blue **behind her head**. She opens her arms. The photo cards orbit around her waist again. |
| 147–150 | 4.90–5.03 | `render` render 1080×1920 · 30p ✓ | The header pill turns green "✓ edit complete". Ends on the same shot as frame 0, so it loops. |

**Pace:** about **9 visual beats in 5 seconds**, so something new every ~0.55 s. Nothing stays still for longer than about 1 second.

---

## 4. Caption / typography style

- **Selective, not word-for-word.** Only the key phrases appear: *hey · my name is · alexis · absolutely nothing · I say · cool · this listing · come take a look*. Fillers like "but", "will be as", "as" are dropped.
- **Two-tier hierarchy in every phrase:**
  - **Small:** white, thin/light weight, lowercase, ~1/5 the size (my name is, absolutely, I, come take a).
  - **Hero:** steel blue, **bold**, lowercase, huge (often wider than the frame), tight letter-spacing (alexis, nothing, say, cool, look).
- **Font:** clean neo-grotesque / geometric sans (SF Pro Display, Inter or Helvetica Neue feel). Inter Bold + Inter Light is a close match.
- **Colours:** hero blue **#3078A8** on footage, softer **#6088A8** on the white abstract scene. Light gradient (lighter at the top), very slightly see-through so the background shows a little.
- **Depth is the signature:** text sits **behind the subject** (alexis, nothing, look), **in front** (say), or **on a 3D ring around the head** (hey / my name is). This needs a per-frame cut-out mask of the person (the "MATTE · HER · KR" track).
- **Entrances:** blur-to-sharp + fly-in along the ring (3D words); slide in from the side with motion blur (nothing); rise from below with blur (say). Older words **dim** rather than disappear.

## 5. Motion graphics & effects inventory

1. **Subject cut-out mask** (rotoscope/AI segmentation), used for text behind and in front, and for the white-silhouette reveal.
2. **White silhouette → real reveal** at the start.
3. **3D text ring** around the head with perspective and depth dimming, plus a **camera fly-through** of the ring.
4. **Orbiting 3D photo cards:** rounded corners, white edge, soft shadow, passing in front of and behind the subject.
5. **Lens-distortion cut** (barrel/fisheye warp + radial zoom blur) in and back out.
6. **Abstract product scene:** gradient backdrop, giant word, hero image card, **UI "loading → ✓" card**.
7. **Fake editor UI layer:** comment card, app chrome, synced B&W/colour split, live status pill, **3D-tilted timeline with live clip-drawing cursors**, timecode, a waveform that draws itself, keyframe diamonds.
8. **Camera:** slow push-ins and drift on the AFTER panel throughout (it never sits still), plus the pull-out at the start.

## 6. Colour

- BEFORE: full black & white, fairly flat.
- AFTER: warm, natural, slightly lifted blacks, gentle contrast. Skin is warm, greens are muted, highlights are soft. Close to a "warm cinematic / clean-neutral" grade.
- UI: near-black chrome with orange (brand), red (LIVE), blue/yellow/purple/white/salmon/green (track colour code), and yellow timecode.

## 7. Sound design (from the spectrogram + loudness analysis)

- **Overall loudness −14.1 LUFS** integrated, which matches the "–14 LUFS ✓" in the UI. Mixed for Instagram/TikTok.
- **No music.** Voice + SFX only (between phrases the level drops to about −36 dB room tone).
- **0.00–0.30 s:** a quick cluster of **~8 sharp UI clicks/ticks** (the cursors "placing" clips) layered over a **rising sweep / riser** (a tone gliding ~4 → 7 kHz over 0.1–0.9 s) for the 3D camera pull-out.
- **Throughout:** soft **tick/click transients on almost every word entrance** (visible as thin vertical lines in the spectrogram).
- **~3.85–4.35 s:** a bright **digital shimmer / sparkle** reaching 22 kHz, with ringing tones at ~7.8, 12 and 20 kHz. It lands on the green ✓ and swells into the cut back. Ends in a **whoosh/hit at 4.3 s** on the reverse lens-warp.
- **Voice:** close-mic, clean, with a deliberate breath gap (4.07–4.23 s) before "Come take a look" so the cut back has space.

## 8. How it was likely made

- The subject mask: AI segmentation (After Effects Roto Brush, Runway, or SAM 2).
- 3D text ring, orbiting cards and camera: After Effects 3D layers + 3D camera, or a code renderer (Remotion / Three.js).
- UI layer: designed in Figma and animated, or built in HTML and rendered. The "claude studio" app is a **mockup**, not a real product.
- Audio: stock UI clicks, riser, shimmer/sparkle and whoosh, loudness-normalised to −14 LUFS.

---

## 9. Mapping to Vibe Editor (for the recreation)

| Reference element | Vibe Editor | Notes |
|---|---|---|
| Text behind head (alexis / nothing / look) | `title` with `behind: true` (AI cut-out) | Small white tier + blue bold tier, Inter fonts |
| "say" in front of dress | `title` (normal layer) positioned low | |
| 3D ring "hey, my name is" | `orbit_text` with `wrap: true` | Tune tilt/roll; custom `ass` layer for word-by-word dimming |
| Orbiting photo cards | `orbit_cards` → **custom**: needs real photos, not label cards | New effect required |
| White silhouette reveal | `outline` / `cutout` → **custom** fill-white mask fade | New effect |
| Lens-warp cut | `zoom` style `through` + `filter` (lenscorrection + radial blur) + `glitch`-free | Custom filter preset |
| Abstract "cool" scene + listing card | `blackout`/background swap + `title` + `image` + `checklist`/`browser`-style card | Custom card |
| Comment card at top | `comment` / `post_card` | Static variant |
| Editor UI, split before/after, tilted timeline, cursors | **Not in the library**, so it has to be built as a custom overlay layer (HTML/canvas rendered to transparent video, then composited) | Biggest custom piece |
| Sound | `click`/`mouse-click` on words, `riser` at start, `sparkle` + `success` on ✓, `whoosh-fast`/`transition-hit` on cuts; no music; −14 LUFS | |
| Colour | `warm` / `clean-neutral` on AFTER, `bw` on BEFORE | |

## 10. What's needed from you to make your version

1. **Your raw clip.** Vertical, ~5–15 s, you (or your agent) walking toward the camera and talking, with clear space around your head for text.
2. **4–6 property photos** (interior, exterior, pool, aerial) for the orbiting cards and the hero card.
3. **The script**, or let it be transcribed from your clip.
4. **The comment text** for the hook card (a real comment you got works best).
5. **Name for the editor app in the mockup.** Your own brand rather than "claude studio", since that is Anthropic's branding.

Footage, the subject's likeness and the property photos from the reference will **not** be reused. Only the style is recreated.
