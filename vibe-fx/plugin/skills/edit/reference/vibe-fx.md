# VIBE FX: choosing effects

722 premium effects in 7 colour packs. Event: `{"type": "fx", "effect": "<id>", "at": "<phrase>", "dur": 1.2, "params": {…}, "accent": "match"}}`. Options and rules: `edit-plan.md` → *VIBE FX*.

Browse with previews: the VIBE FX Effects Library (https://claude.ai/artifact/LQHfWVGg1RyTqTddK24x8h). Find effects here with `list fx --find <word>`, `list fx --cat <cat> --pack <pack>`, `list fx --id <id>`, or grep `fx-index.md`.

## 1. Match the footage first

Run `fx-match <job folder or video>` once per video. It prints the footage colour, the packs ranked by how close their designed backdrop is, and the accent that `"accent": "match"` (the default) will use. Pick most effects from the **top 2 packs**; `noir` (dark glass, ivory type) also sits well on most dark or busy footage. Light packs (`studio`, `pink`) want light footage; dark packs (`noir`, `red`, `purple`, `lounge`) want dark or mid footage.

| pack | name | designed for | look | accent | effects |
|---|---|---|---|---|---|
| `noir` | Noir Concrete | dark charcoal / concrete room, low light | dark luxury: ink, ivory glass, one ember hit | #FF5A1F | 122 |
| `studio` | Daylight Studio | light grey / white seamless studio, daylight | paper white, graphite-navy ink, walnut copper | #B8703F | 100 |
| `creative-studio` | Darkroom Studio | warm mid-tone studio, wood, plants, window light | espresso, cream paper, film-leader vermilion | #E4572E | 100 |
| `lounge` | Lamplit Lounge | warm dim living room, wood and lamps | walnut, parchment and sage, lamp-amber hit | #FF9A3C | 100 |
| `pink` | Blush Editorial | light blush pink backdrop | cream paper, bordeaux ink, ember on blush | #FF5A1F | 100 |
| `purple` | Violet Hour | deep violet / indigo backdrop, neon-night rooms | aubergine glass, pearl type, saffron hit | #FFB547 | 100 |
| `red` | Rouge Noir | deep red / crimson backdrop | lacquer red with ivory and champagne | #E6CF9F | 100 |

## 2. Pick by what is being said

- a number or money → data effects (counters, gauges, charts) · an app, search, DM or AI prompt → UI effects
- a list → checklist / cascade effects · one big word → text effects (`params.word`) · a reveal → camera / frame effects
- an ending or exit → person effects that remove or transform the speaker (need a clear, full person in shot)
- 2–5 effects per 15–30 s reel, each 1–2 s on the phrase it illustrates, ≥1.5 s apart.

**needs**: `cut` AI person cut-out · `head` follows the head · `plate` rebuilds the empty room behind the person · none = works on any shot (screen recordings, b-roll, no person). Effects with `cut`/`plate` want one person, clearly visible, not cropped at the head.

**params**: put the speaker's own words in (titles, numbers, app text). Omitted keys keep the defaults in `fx-index.md`.

## 3. Counts

| category | noir | studio | creative-studio | lounge | pink | purple | red | all |
|---|---|---|---|---|---|---|---|---|
| Person · AI cut-out | 21 | 11 | 15 | 15 | 10 | 14 | 10 | 96 |
| Camera & video | 21 | 13 | 13 | 4 | 9 | 10 | 12 | 82 |
| Text & titles | 20 | 14 | 17 | 19 | 20 | 12 | 18 | 120 |
| UI mockups | 20 | 17 | 12 | 25 | 18 | 19 | 15 | 126 |
| Data & infographics | 14 | 17 | 11 | 15 | 10 | 15 | 12 | 94 |
| Decor & graphics | 16 | 16 | 19 | 12 | 16 | 14 | 17 | 110 |
| Frames & transitions | 10 | 12 | 13 | 10 | 17 | 16 | 16 | 94 |

**Beta** (36): rendered fine on test footage but lean on the original reel's framing; check them in the preview stills: `arrows-circles`, `burst`, `cs_paper-plane`, `cs_studio-cat`, `ls_book-spines`, `ls_cushion-stitch`, `ls_dominoes`, `ls_drawer-reveal`, `ls_living-frames`, `ls_palm-orb`, `ls_pin-and-string`, `ls_shelf-letters`, `ls_stack-chart`, `ls_steam-script`, `ls_velvet-script`, `ls_voice-ripples`, `orbit-ring`, `pk_butterflies`, `pu_histogram`, `pu_scatter-plot`, `pu_spirograph`, `rd_hand-held-text`, `rd_heart-monitor`, `rd_rose-line`, `sc_bird-perch`, `sc_calder-mobile`, `sc_contour-type`, `sc_floating-shelf`, `sc_gaffer-marks`, `sc_hairline-border`, `sc_ink-bleed-type`, `sc_plinth`, `sc_side-table`, `sc_speech-trail`, `sc_subtext`, `sparkles`
