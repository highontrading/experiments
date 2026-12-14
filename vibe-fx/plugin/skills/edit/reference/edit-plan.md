# Edit plan reference (`edit.json`)

Each job has one `edit.json` in `<workspace>/.vibe/jobs/<job>/`. `prep` writes a starter; you rewrite it.
All times are on the **edited (output) timeline**, the one `timeline` prints. Validate with `check <job>`.

This bundle has two kinds of events only: **VIBE FX effects** (`fx`) and the **basic edit** (`zoom`, `broll`,
`image`, `blur`, `sfx`). Anything else (titles, cards, counters, UI mockups, stickers, presets, raw `ass`) is not
part of VIBE FX: `check` reports it and the render skips it.

## Times
Every `at` / `until` accepts: seconds `4.2` · from the end `-3` · `"0:04.5"` · **a spoken phrase** (best): `"here's the thing"`
(add `#2` for the 2nd occurrence). `until` uses the phrase's end. Duration: `"dur": 2.5` or `"until": …`.

## Full example
```json
{
  "format": "9:16",
  "reframe": {"mode": "crop", "x": 0.5, "y": 0.5},
  "look": "clean-neutral",
  "template": "sc_r01",
  "cuts": {"remove_pauses": true, "max_pause": 0.45, "remove_fillers": true, "drop_words": [[39, 42]], "drop": []},
  "captions": {"enabled": true, "style": "vibe", "emphasis": ["nobody", "editing", "two", "seconds", "10"]},
  "audio": {"denoise": false, "loudness": -14},
  "events": [
    {"type": "fx", "effect": "sc_mask-morph", "at": "Here's something nobody", "dur": 1.5, "meaning": "hook",
     "params": {"labels": ["NOBODY", "TELLS", "YOU"]}},
    {"type": "zoom", "at": "It's your editing", "dur": 1.2, "style": "push", "amount": 1.12},
    {"type": "fx", "effect": "sc_number-line", "at": "two seconds", "dur": 1.5, "meaning": "number",
     "params": {"value": 2, "min": 0, "max": 10, "label": "Seconds to decide", "meta": "Stay or scroll"}},
    {"type": "fx", "effect": "sc_word-ladder", "at": "10 times better", "dur": 1.6, "meaning": "growth",
     "params": {"words": ["Same video", "Edited right", "10× better"]}}
  ],
  "output": {"name": "nobody-tells-you"}
}
```

## Top-level keys
| key | values |
|---|---|
| `format` | `"9:16"` (Reels/Shorts; VIBE FX effects render only here), `"16:9"`, `"1:1"`, `"4:5"` |
| `hook` | Hook Title at 0 s: `text` (`*word*` italic), `kicker`, `tone` auto/light/dark, `dur` 1.8 |
| `endcard` | End Card after the last word (last frame held): `keyword`, `handle`, `before`, `after`, `dm`, `follow`, `dur` 2.6 |
| `reframe` | Set by prep from the kind of video. `mode`: `crop` (fill; `x`/`y` 0–1 choose the part of a landscape video to keep), `track` (podcast: `keys: [[source_seconds, x], …]`, a camera cut to each speaker; edit a key to change who is on screen), `fit-blur`, `fit`; `zoom` 1.0–1.3 |
| `template` | template id (`templates <job>`): its pack and its effects come first in `fx-pick` |
| `look` | a look name (below; `clean-neutral` default: effects are designed on true colours), a user LUT in `looks/`, or `{"filter": "…"}` |
| `cuts` | `remove_pauses`, `max_pause` (0.3 tight … 0.7 relaxed), `remove_fillers`, `drop_words` [[from,to]], `drop` [[start,end]] source secs, `start`/`end`, `pad_before`/`pad_after` |
| `captions` | `enabled`, `style`, `emphasis` [words], `position`, `max_words`, `uppercase`, `highlight`, `font`, `size`, `anim`, `emphasis_color`, `emphasis_font`, `emphasis_scale`, `outline_w`, `shadow`, `box` |
| `audio` | `denoise`, `loudness` (-14), `music` {file, volume 0.08–0.2, duck} |
| `fx` | defaults for every effect: `{"accent": "match"|"brand"|"pack"|"#RRGGBB", "sfx_volume": 1.0}` |
| `auto_sfx` | `false` = no automatic sounds |
| `brand_override` | e.g. `{"colors": {"accent": "#C9A46A"}}` |
| `output` | `{"name": "file-name"}` |

Colour: the brand accent defaults to `"match"`: effects AND caption highlights take the accent `prep` matched to the
footage. A brand colour in `brand.json` → `colors.accent` replaces it everywhere.

## VIBE FX effects (`fx`)

```json
{"type": "fx", "effect": "<id>", "at": "<spoken phrase>", "dur": 1.5, "meaning": "<meaning>", "params": {…}}
```

| key | values |
|---|---|
| `effect` | id from `fx-pick <job> <meaning>` · `list fx --id <id>` · `fx-index.md` |
| `at`, `dur` / `until` | on the phrase it illustrates; designed for 1.2 s, good from 0.9 to 2 s |
| `meaning` | the idea of this beat (see `vibe-fx.md`); `check` refuses the same meaning twice within 8 s |
| `params` | the speaker's own words/numbers; omitted keys keep the defaults; `check` flags unknown keys |
| `accent` | `"match"` (default) · `"brand"` · `"pack"` (the pack's designed accent) · `"#RRGGBB"` |
| `sfx` | `false` = mute its designed sounds · `sfx_volume` 0–2 |

How they behave:
- An effect window owns the whole picture (footage + effect); captions hide during it. One effect at a time.
- Fit: effects labelled full-body only render on a head-to-toe shot; still-camera effects only on a still camera.
  `check` refuses a misfit and the render skips it (`"force": true` overrides, only if the stills prove it works).
- The render checks every graphic against the speaker's face: ❌ "covers the face" → swap it.
- Vertical 9:16 only; each effect adds ~15–40 s to a render.

## Basic edit events

| type | what / options |
|---|---|
| `zoom` | Camera zoom. `style` push/punch/slow/pull, `amount` 1.05–1.25 (keep it gentle), `focus` [x,y] |
| `broll` | Cut away to the user's own clip/image from `broll/`. `file`, `from`, `mode` full/pip/split-top/split-bottom, `size`, `y` |
| `image` | The user's logo / PNG / transparent video. `file` (default brand logo), `position`, `size` |
| `blur` | Blur a moment (privacy). `dur`, `amount` |
| `sfx` | One sound. `name` (below or a file in `sounds/`), `volume` |

Every event: `type`, `at`, `dur`/`until`, `disabled`.

## Caption styles (34)

| style | look |
|---|---|
| `vibe` | The VIBE FX default: clean white sentence-case words with a soft shadow; key words take the colour matched to your footage. (anim `fade`, font `inter-extrabold`) |
| `white` | Plain white captions with a soft shadow, no colour accents. Quiet and universal. (anim `fade`, font `inter-extrabold`) |
| `vibe-serif` | Clean sans words; key words switch to an italic serif in the footage-matched colour. Editorial and premium. (anim `serif`, font `inter-extrabold`) |
| `clean` | Calm sentence-case captions with a soft shadow. Good for explainers and professionals. (anim `fade`, font `inter-extrabold`) |
| `karaoke` | Whole line shown, words fill with colour as they are spoken. (anim `karaoke`, font `archivo-black`) |
| `single-word` | One huge word at a time, centred. High-energy, fast-paced edits. (anim `single`, font `anton`) |
| `boxed` | Black text on a white box, like a sticker label. (anim `fade`, font `inter-extrabold`) |
| `minimal` | Small, low, subtle captions that stay out of the way. (anim `fade`, font `inter-bold`) |
| `elegant` | Serif captions with gold emphasis. Luxury, lifestyle, storytelling. (anim `fade`, font `serif`) |
| `typewriter` | Wide techy caps that type on word by word. (anim `typewriter`, font `archivo-expanded`) |
| `hindi-bold` | Devanagari (Hindi script) captions, yellow pop on the spoken word. (anim `pop`, font `devanagari`) |
| `serif-mix` | Clean sans words; key words switch to an elegant italic serif (the 'aesthetic' look). (anim `serif`, font `inter-extrabold`) |
| `aesthetic` | Lowercase italic serif, soft fade. Lifestyle, vlogs, aesthetic edits. (anim `fade`, font `instrument-serif-italic`) |
| `stack` | Words stacked line by line, emphasis words big in accent (the 'digital zoom' look). (anim `stack`, font `poppins-black`) |
| `fill-sweep` | Each word fills smoothly with colour as it is spoken. (anim `fill`, font `montserrat-black`) |
| `underline` | Clean captions; the spoken word gets underlined in colour. (anim `underline`, font `inter-extrabold`) |
| `outline-fill` | Hollow outlined words that fill solid when spoken. (anim `outline`, font `anton`) |
| `blur-in` | The spoken word sharpens from a soft blur. Smooth and premium. (anim `blur`, font `montserrat-bold`) |
| `slide-up` | Each caption slides up into place. (anim `slide`, font `barlow-black`) |
| `rise` | Sentence-case captions that rise gently with a soft focus pull. (anim `rise`, font `inter-extrabold`) |
| `mono-code` | Monospace 'terminal' captions that type on. Tech, AI, coding. (anim `typewriter`, font `space-mono`) |
| `tall-single` | One tall condensed word at a time, huge. Hype edits. (anim `single`, font `barlow-condensed-black`) |
| `lowercase` | Minimal lowercase captions, no outline. Calm and modern. (anim `fade`, font `inter-bold`) |
| `magazine` | Big editorial serif headlines word by word. Luxury, fashion, food. (anim `fade`, font `abril`) |
| `hinglish-bold` | Mukta ExtraBold: perfect for Hinglish (Roman + Devanagari mixed). (anim `pop`, font `mukta`) |
| `hindi-clean` | Clean Devanagari captions (Hind), soft fade. (anim `fade`, font `hind`) |
| `hindi-headline` | Display Devanagari serif (Rozha One) for dramatic Hindi. (anim `pop`, font `rozha`) |
| `tamil-bold` | Tamil script captions, pop highlight. (anim `pop`, font `tamil-hind`) |
| `telugu-bold` | Telugu script captions, pop highlight. (anim `pop`, font `telugu`) |
| `bengali-bold` | Bengali script captions, pop highlight. (anim `pop`, font `bengali-hind`) |
| `gujarati-bold` | Gujarati script captions, pop highlight. (anim `pop`, font `gujarati-hind`) |
| `punjabi-bold` | Punjabi (Gurmukhi) captions, pop highlight. (anim `pop`, font `gurmukhi-mukta`) |
| `kannada-bold` | Kannada script captions, pop highlight. (anim `pop`, font `kannada`) |
| `malayalam-bold` | Malayalam script captions, pop highlight. (anim `pop`, font `malayalam`) |

## Looks (36)
`natural` Barely touched: a little contrast, true colours. · `punchy` Crisp contrast and richer colour. Safe default for talking heads. · `warm` Golden, cosy skin tones. · `cool` Clean blue-ish tech look. · `cinematic` Teal shadows, warm skin, soft vignette. Film-like. · `moody` Darker, desaturated, dramatic. · `vintage` Faded film with warm cast and grain. · `bw` High-contrast black and white. · `airy` Bright, light, soft. Lifestyle, beauty, food. · `matte` Lifted blacks, flat modern creator look. · `vivid` Loud, saturated, colourful. Gaming, kids, fun. · `neon-night` Magenta-cyan night-time vibe. · `clean-neutral` Neutral, true-to-life with gentle clarity. Works on anything. · `soft-neutral` Soft, slightly lifted, low contrast. Calm talking heads. · `creator-pop` Bright, clean, saturated creator look. · `teal-orange` Hollywood teal shadows + orange skin. · `warm-film` Warm Kodak-style film: golden mids, soft roll-off, grain. · `fuji-green` Fuji-style film: cool greens, gentle contrast. · `golden-hour` Sunset-gold glow on skin and highlights. · `nordic` Cold, clean Scandinavian blue-grey. · `muted-earth` Desaturated earthy tones. Documentary, travel. · `pastel` Faded pastel: lifted shadows, soft colours. · `high-key` Very bright, airy, white backgrounds. · `low-key` Dark, contrasty, dramatic. · `bleach-bypass` Gritty silver film look, low saturation, high contrast. · `sepia` Old-photo sepia. · `noir` Film-noir black & white with deep shadows and vignette. · `cyberpunk` Neon magenta/cyan city vibe. · `vhs` 90s VHS tape: soft, colour bleed, noise. · `chrome` Crisp metallic, punchy blues and whites. · `rose` Soft rose/pink tint. Beauty, fashion. · `mint` Fresh mint-teal highlights. · `night-blue` Moonlit blue night. · `desert` Hot dusty orange-beige. · `forest` Rich deep greens. · `matte-black` Modern matte: lifted blacks, crushed highlights, muted.

## Sounds (50)
`whoosh` · `whoosh-fast` · `swipe` · `pop` · `bubble` · `click` · `mouse-click` · `typing` · `ding` · `notification` · `success` · `error` · `riser` · `impact` · `bass-drop` · `shutter` · `glitch` · `tick` · `tick-tock` · `cash` · `heartbeat` · `sparkle` · `boing` · `record-stop` · `zoom` · `tap` · `toggle` · `swish` · `whoosh-long` · `reverse-whoosh` · `coin` · `level-up` · `alarm` · `kick` · `clap` · `snap` · `laser` · `beep` · `countdown-beep` · `enter-key` · `paper` · `camera-flash` · `magic` · `bubble-pop` · `transition-hit` · `ding-dong` · `message-sent` · `heart-pop` · `drum-roll` · `swoosh-up`

VIBE FX effects bring their own designed sound cues; use these only for a basic `sfx` event (e.g. a soft whoosh on a b-roll cut). User sounds in `sounds/` by file name.

## Fonts (73 + the user's own in `fonts/`)
`poppins-black` · `poppins-extrabold` · `poppins-bold` · `poppins-semibold` · `montserrat-black` · `montserrat-extrabold` · `montserrat-bold` · `montserrat-black-italic` · `inter-extrabold` · `inter-bold` · `barlow-black` · `barlow-extrabold` · `barlow-semibold` · `barlow-condensed` · `barlow-condensed-black` · `kanit-black` · `kanit-semibold` · `anton` · `bebas` · `archivo-black` · `archivo-expanded` · `russo-one` · `chakra-petch` · `black-ops` · `bowlby` · `rubik-mono` · `bungee` · `lilita` · `luckiest` · `bangers` · `righteous` · `monoton` · `ultra` · `abril` · `serif` · `dm-serif` · `serif-italic` · `instrument-serif` · `instrument-serif-italic` · `shrikhand` · `pacifico` · `satisfy` · `caveat` · `marker` · `gloria` · `shadows` · `special-elite` · `space-mono` · `space-mono-regular` · `plex-mono` · `plex-mono-medium` · `pixel` · `vt323` · `noto-black` · `noto-bold` · `devanagari` · `devanagari-bold` · `hind` · `mukta` · `rozha` · `kalam` · `yatra` · `tamil` · `tamil-hind` · `telugu` · `bengali` · `bengali-hind` · `gujarati` · `gujarati-hind` · `kannada` · `malayalam` · `gurmukhi` · `gurmukhi-mukta`

All fonts render at the same visual size for the same `size` (auto-normalised). Native-script text needs a script font (devanagari/hind/mukta/rozha/kalam/yatra · tamil · telugu · bengali · gujarati · kannada · malayalam · gurmukhi).

## Note → change cheat sheet
| user says | change |
|---|---|
| "captions lower/higher/smaller" | `captions.position` 0.78/0.6, `captions.size` |
| "white captions" / "no colour" | `captions.style: "white"` |
| "faster/tighter" | `cuts.max_pause` 0.3 |
| "slower/natural" | `cuts.max_pause` 0.7 |
| "remove the part where…" | word indices from transcript → `drop_words` |
| "keep my pauses" | `cuts.remove_pauses: false` |
| "more effects" | find more real beats in the script; never repeat a meaning |
| "fewer / calmer" | keep the strongest 2–3 beats |
| "swap that effect" | `fx-pick` the same meaning, another effect |
| "other template" | `template`, then re-pick the beats |
| "warmer / cooler" | `look` `warm`/`warm-film` · `cool`/`nordic` |
| "my face is cut off" | `reframe.x`/`y` or `fit-blur` |
| "show both of us" / "keep it wide" (podcast) | `reframe: {"mode": "fit-blur"}` |
| "stay on me longer" (podcast) | edit or remove that speaker's `track` key |
| "music too loud" | `music.volume` 0.08 |
| "noisy audio" | `audio.denoise: true` |
| "no sounds" | `auto_sfx: false` and `"fx": {"sfx_volume": 0}` |
| "effects in my brand colour" | `"fx": {"accent": "brand"}` |

## Engine commands
```
install · doctor · init "<folder>" · fonts · list [captions|looks|sounds|fonts|basics|fx]
prep <video> [--lang hi] [--name x] [--model medium] [--format 16:9] [--reset]   (also runs shot + colour + templates)
shot <job|video> · templates [<job>] [--id <template>] · fx-pick <job> <meaning> [--template id] [--packs 2]
list fx [--meaning number] [--pack studio] [--cat ui] [--find word] [--id <effect>] · fx-match <job|video>
fix <job> '{"12":"word","3-4":"merged"}' · timeline <job>
check <job> [--edit plan.json] · render <job> [--preview] [--format 16:9] [--edit plan.json]
stills <job> [--times 1,4.5] · cover <job> --title "…" [--at phrase] [--position top|center|bottom] [--sub "…"]
peek <any-video> [--n 12] [--start s --end s --width 540]
save caption|look <name> '<json>'
```
