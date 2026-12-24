# Choosing sounds: the editor's guide

Look ids up with `list --find "<words>"` or `list --pack <key>`. Packs: `whoosh`, `impact`, `riser`, `glitch`, `ui`,
`typing`, `reward`, `magic`, `meme`, `foley`, `saas`, `pro`.

**SaaS / app / product edits:** prefer the `saas` pack. It is tuned to C major pentatonic, so its tones layer cleanly:
`saas-glass-tap-01..03` (taps), `saas-trackpad-click` (cursor clicks), `saas-button-press`, `saas-glass-toggle-01/02`,
`saas-picker-scroll`, `saas-slider-drag`, `saas-micro-swish-01/02` (cards), `saas-panel-slide`, `saas-magnet-snap`,
`saas-modal-open` / `-close`, `saas-morph-01/02`, `saas-notification-01/02`, `saas-success`, `saas-error`,
`saas-number-roll` (metrics), `saas-loading-shimmer`, `saas-logo-bloom` (end card).

**Motion-design and branded edits:** the `pro` pack: `pro-silk-whoosh-pro-01..03` (premium cuts), `pro-glide-01/02`,
`pro-snap-zoom`, `pro-liquid-morph-01/02`, `pro-shape-pop-01..03`, `pro-hud-scan`, `pro-hud-lock-on`,
`pro-data-cascade`, `pro-tape-rewind`, `pro-focus-pull`, `pro-grain-swell` (into a reveal), and the sonic logos
`pro-brand-tag-bright` / `-warm` / `-tech` / `-cinematic` / `-minimal` / `-playful`, `pro-follow-tag`, `pro-end-card-bloom`.

## By moment

| moment on screen | first choice | alternatives |
|---|---|---|
| jump cut, quick cut | `whoosh-fast-swish-01..03` | `whoosh-swipe-01/02`, `ui-soft-click-01` |
| scene / topic change | `whoosh-air-whoosh-01..03` | `whoosh-deep-sub-whoosh-01/02`, `whoosh-wind-transition` |
| slide / card moves left or right | `whoosh-swipe-01` (left), `whoosh-swipe-02` (right) | `ui-card-swipe` |
| camera zoom / punch-in | `whoosh-zoom-01` (in), `whoosh-zoom-02` (out) | `impact-punch-01` |
| big word / title lands | `impact-text-slam-01/02` | `whoosh-whoosh-hit-01`, `typing-word-thump-01` |
| kinetic text, word by word | `typing-word-thump-01/02` (one per word) | `typing-text-pop`, `ui-pop-01..03` |
| letter-by-letter reveal | `typing-letter-ticks` | `typing-text-blip-01/02` repeated |
| caption / sticker / emoji pops | `ui-pop-01..03` | `ui-like`, `typing-text-pop` |
| build-up before a reveal | `riser-noise-riser-01` (2 s) / `-02` (4 s), placed with `end_at` | `riser-reverse-cymbal-01/02`, `riser-suction-01/02`, `riser-uplifter-01/02`, `riser-drum-roll-build` |
| the reveal itself | `impact-cinematic-boom-01..03` | `magic-magic-reveal-01/02`, `impact-trailer-braam-01/02`, `meme-ta-da` |
| after a drop, settle down | `riser-downlifter-01/02` | `riser-tape-stop-01/02` |
| dramatic statement, hook | `impact-trailer-braam-02`, `impact-sub-drop-01` | `impact-deep-hit-01`, `meme-dramatic-sting` |
| screen recording / app demo | `ui-soft-click-01/02`, `ui-tap-01/02` | `typing-typing-short`, `ui-notification-01`, `ui-success` |
| DM / message / notification | `ui-notification-01/02` | `ui-message-sent`, `ui-message-received` |
| correct / done / tick | `ui-success`, `meme-correct` | `reward-point-ding-01` |
| wrong / myth / mistake | `ui-error` (soft), `meme-wrong-buzzer` (comedy) | `glitch-digital-error-01` |
| money, price, sales, revenue | `reward-cash-register`, `reward-coin-01..03` | `reward-payment-received`, `reward-coin-shower`, `reward-jackpot` |
| number counting up, stats | `reward-counter-ticks` | `glitch-data-stream` |
| progress, upgrade, glow-up | `reward-level-up-01/02`, `magic-angel-swell` | `reward-achievement` |
| tech, AI, hacking, data | `glitch-data-stream`, `glitch-scan-beep` | `glitch-hologram-on`, `glitch-byte-blips-01` |
| glitch / RGB-split visual | `glitch-glitch-burst-01..03` | `glitch-data-stutter-01/02`, `glitch-static-burst-01` |
| something appears / disappears | `magic-sparkle-01..03` / `magic-poof` | `glitch-hologram-on/off`, `magic-teleport` |
| product / logo shine | `magic-ethereal-shine` | `magic-crystal-ping-01`, `magic-sparkle-02` |
| comedy beat | `meme-boing-01`, `meme-bonk`, `meme-record-scratch` | `meme-rimshot`, `meme-sad-trombone`, `meme-crickets`, `meme-squeak` |
| "wait, what?" | `meme-record-scratch` | `riser-tape-stop-01` |
| photo / freeze-frame | `foley-camera-shutter-01/02` | `foley-camera-flash`, `foley-instant-camera` |
| paper, book, notes | `foley-page-flip-01/02` | `foley-paper-crumple`, `typing-marker-scribble`, `typing-pencil-tick` |
| mood bed under a scene | `foley-rain`, `foley-fireplace`, `foley-city-ambience` (loops, use `until`) | `foley-room-tone`, `foley-vinyl-crackle`, `foley-ocean-waves`, `foley-wind` |
| silence between cuts sounds dead | `foley-room-tone` at -30 dB under the whole video | |

## Levels (volume in dB on the sound)

Mixing happens before loudness normalisation, so think relative to the voice:
- Under speech: transitions -16 to -13, pops and clicks -14 to -10, impacts -14 to -11, risers -18 to -14.
- Beds and loops: -24 to -20 under speech, -16 when there is no voice.
- No voice in the video: everything can sit 3-4 dB higher.
- Never stack more than two sounds in the same 0.1 s unless it is one designed moment (riser + boom).

## Timing rules

- A cut sound starts ~0.05 s before the cut (`at = cut - 0.05`) so its peak lands on the cut.
- Risers and reverse sounds use `end_at` = the moment they lead into.
- One sound per cut is plenty. On fast montages (cuts < 0.8 s apart) only mark every second or third cut.
- Leave the first spoken word clear: a hook sound goes at 0.0 and must not cover the first syllable.
- Vary repeated sounds: rotate variants 01/02/03 instead of the same file every time.

## Styles for `auto`

| style | feel | good for |
|---|---|---|
| `clean` | soft swishes and clicks, quiet | tutorials, talking heads, business, calm vlogs |
| `punchy` | swishes plus punches and slams | motivation, fitness, hype edits, ads |
| `playful` | pops, bloops, twinkles | lifestyle, food, kids, comedy, cute |
| `cinematic` | airy and deep whooshes, braam, boom | travel, trailers, storytelling, luxury |
| `premium` | glass taps, micro swishes, soft thocks, logo bloom | SaaS, apps, product launches, UI motion, tech |
