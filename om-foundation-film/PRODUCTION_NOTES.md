# OM Foundation: *Srishti Sutra* annual day film

**Runtime:** 88 seconds · **Format:** 1920×1080, 30 fps, 2.35:1 letterbox, H.264 + AAC 320k · **Loudness:** −14 LUFS integrated, −1.5 dBTP

## Concept

The annual function was called **Srishti Sutra: A Journey Through the Five Elements of Life**. The film borrows that structure. It opens on the line "all of creation is woven from five elements" and moves through the five acts the children performed: Earth, Water, Fire, Air and Sky. It then turns to the foundation's own story and the impact numbers. The climax rests on one line: *"Our children didn't just perform the five elements. They became them."*

## Structure (cut to the music's beat grid, 80 BPM)

| Time | Section | Picture |
|---|---|---|
| 0:00–0:09 | Cold open | Odissi solo against the Konark-wheel backdrop |
| 0:09–0:15 | Title: SRISHTI SUTRA / सृष्टि सूत्र | Wide establishing shot of the stage at dusk |
| 0:15–0:38 | Five elements: 01 Earth धरती · 02 Water जल · 03 Fire अग्नि · 04 Air वायु · 05 Sky आकाश | One act per element, cut on the bar |
| 0:38–0:48 | The story: "Since 2003 · Forty children. One belief." | Mother comforting a child; the choir |
| 0:48–0:60 | Impact: 1,000+ · 1.5 million+ · 250+ | Count-up stat cards over the performances |
| 0:60–0:66 | "They became them." | Full ensemble, then a slow Odissi close-up |
| 0:66–0:79 | Climax montage | 1.5-second cuts on the downbeat |
| 0:79–0:88 | End card | Logo · "Transforming lives. One child at a time." |

## Voiceover (ElevenLabs Eleven v4 · voice: Monika Sogam, Indian English)

> They say all of creation is woven from five elements.
> Earth, that holds us. Water, that nurtures. Fire, that dares. Air, that sets us free. And sky… that knows no limit.
> In two thousand three, Om Foundation began with forty children, and one belief… that every child deserves to become life-ready.
> Twenty-four years on… more than a thousand children educated. One and a half million meals served. Two hundred and fifty alumni, standing on their own feet.
> This year, our children didn't just perform the five elements. They became them.
> Om Foundation. Transforming lives… one child at a time.

## Music and sound (all ElevenLabs)

- **Score:** Eleven Music v2.5, built from an 8-section composition plan timed to the edit: tanpura and bansuri intro, a title swell, a tabla build for the five elements, a held "suspense" gap, a full orchestral and dhol climax, then a bansuri resolve.
- **Mix:** the music ducks under every narration line, and is low-pass filtered under the story section as a tender breakdown before opening back up for the impact numbers.
- **SFX:** eleven_text_to_sound_v2, used for the impact booms on the title and climax hits, soft whooshes on the element cards, a shimmer on the logo reveal, and audience applause under the finale.

## Facts used, and where they come from

| Claim | Source |
|---|---|
| "Srishti Sutra", "A Journey Through the Five Elements of Life", "24 Glorious Years of nurturing learners" | Stage banner in the event footage |
| Founded 2003, started with about 40 children | omfoundation.in, About timeline |
| "life-ready" (vision statement) | omfoundation.in, About |
| 1000+ children educated · 1.5 million+ nutritious meals · 250+ alumni in stable, dignified jobs | omfoundation.in, Our Impact |
| "Transforming lives. One child at a time." | omfoundation.in, homepage headline |
| Logo | omfoundation.in/assets/images/instant_logo.png, rebuilt at high resolution for the end card |

**Please confirm with the foundation:** the website says "22 Years of Impact", but the stage banner says "24 Glorious Years". The film uses **24** to match their own event branding. Changing it means re-recording one VO line and editing two text cards.

## Source footage used (Drive folder)

- IMG_6313: Odissi solo
- IMG_6321: the Five Elements play (Earth, Water, Fire, Air, Sky) and the mother-and-child story scene
- IMG_6310: choir and band
- IMG_6444: evening finale ensemble and umbrella dance

All four clips are iPhone HDR (HLG). They were tone-mapped to SDR (BT.709) and given a warm, filmic grade with highlight halation, a subtle vignette and film grain.

## Revision 2: smoothness and glitch fixes

- **Picture judder (from 0:15 onward, most noticeable at 0:44–0:48):** fixed a frame-timing rounding bug in assembly that repeated one frame and skipped the next, 2–9 times a second. The re-render has 0 duplicate frames.
- **Voiceover fragments:** each narration line is now cut at the real silence before the next line. This removes a stray "Tw-" at about 0:47.6 and a "Th-" at about 0:64.1.
- **Glitches in the original footage:** the iPhone clips contain a few spots where frames were dropped during recording. The opening Odissi shot (src 42.55s) and the Sky shot (src 128.70s) now use clean stretches of the same performances.
- **Title audio:** the score nearly went silent under the title (0:12.5–0:15). A reversed shimmer swell now carries it into the Earth downbeat.
- Verified: 2,640 frames, 0 duplicate frames, 0 unplanned picture jumps, 0 audio clicks, −13.8 LUFS.
