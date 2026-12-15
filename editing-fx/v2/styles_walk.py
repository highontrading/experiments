from dsl import S, fx, title, text, zoom, ev, cap

C = "walk"
# anchors: 0.1 hook · "Dubai Marina" 2.3 · "shooting" 3.3 · "my phone" 4.3 · "no editor" 5.0 · "no timeline" 5.9
#          "I'm going" 6.7 · "raw clip" 7.9 · "to Claude" 8.8 · "and just tell" 9.5 · end ~11.4
DM, SH, PH, NE, NT, IG, RC, TC, JT = "Dubai Marina", "shooting", "my phone", "no editor", "no timeline", "I'm going", "raw clip", "to Claude", "and just tell"

S("marina-postcard", "Marina Postcard", C, "film", "Kodachrome travel film: a map pin drops on the Marina, a twin-lens viewfinder, a film strip and an anamorphic flare.",
  "kodachrome", cap("handwritten", hl="#FFE9B8"), "lofi", [
    fx("map-pin", 0.1, 2.1, place="Dubai Marina", area="Dubai, UAE", coords="25.08° N · 55.14° E", street="Marina Walk", river="Arabian Gulf"),
    title("shot on my *phone*", SH, 1.4, "rise", "instrument-serif-italic", 0.2, "l"),
    fx("cs_tlr-viewfinder", NE, 0.9, label="NO EDITOR"),
    fx("film-strip", RC, 0.9, stock="PORTRA 400"),
    fx("pu_anamorphic-flare", JT, 1.9, label="what I want")],
  use="Travel vlogs, city guides, holidays.")

S("spinning-globe", "Spinning Globe", C, "editorial", "Atlas editorial: a spinning globe lands on Dubai, flight arcs, a compass heading and a weather widget.",
  "riviera", cap("clean", font="montserrat-bold"), "pluck", [
    fx("ls_spinning-globe", 0.1, 2.1, place="Dubai Marina", country="UAE", lon=55.14, lat=25.08, km=0),
    fx("pu_flight-arcs", SH, 1.5, route="DXB → everywhere", km="0"),
    fx("pu_compass", NE, 0.9, heading="NO EDITOR", label="N 25°"),
    title("raw clip → *Claude*", RC, 0.9, "slide", "dm-serif", 0.2, "l"),
    fx("rd_weather-widget", JT, 1.9, city="Dubai", **{"from": "28°"}, to="31°", cond="Sunny", sub="perfect for filming", hi="31°", lo="24°")],
  use="Travel, geography, expat life.")

S("phone-first", "Phone First", C, "creator", "Shot-on-phone honesty: a phone frame with likes, an aspect-ratio switch, a crop-handle reframe and a share sheet.",
  "creator-pop", cap("bold-pop"), "bouncy", [
    zoom("walking", "punch", 1.12),
    fx("phone-frame", SH, 1.6, handle="@marina.walks", likes="12.4K", comments="318", caption="shot on my phone"),
    fx("sc_aspect-switch", NE, 0.9),
    fx("pu_crop-handles", IG, 1.1, ratio="9:16"),
    fx("pk_share-sheet", JT, 1.9, title="Send to Claude", link="raw_clip.mov", pick="Claude")],
  use="Creator tips, phone filmmaking, workflows.")

S("no-editor-checklist", "No Editor Checklist", C, "creator", "Clean creator explainer: a checklist of what you don't need, a struck-through timeline icon and a prompt hand-off.",
  "clean-girl", cap("underline", hl="#0A84FF"), "pluck", [
    fx("cascade-type", 0.1, 2.1, word="MARINA"),
    fx("checklist", SH, 1.5, title="You need", items=["A phone", "One take", "Claude"]),
    fx("icon-strike", NE, 1.8, label="EDITOR · TIMELINE", note="not needed"),
    fx("loading-bar", RC, 0.9, file="raw_clip.mov", stages=["Uploading", "Cutting", "Done"]),
    fx("prompt-bar", JT, 1.9, prompt="Edit this like a pro", reply="On it. Cutting, grading, captioning.")],
  use="How-to, productivity, AI workflows.")

S("super-8-memory", "Super 8 Memory", C, "film", "Grainy Super 8 home movie: gate jumps, a sun patch, a projector-style frame and a gate-weave ending.",
  "super-8", cap("lowercase", font="special-elite"), "tape", [
    fx("cs_gate-jump", 0.1, 2.0),
    fx("cs_sun-patch", DM, 0.9, **{"from": 0.2}, to=0.8),
    text("shot on my phone", SH, 1.4, "fade", "special-elite", 0.82, "m"),
    fx("cs_push-process", NE, 1.8),
    fx("sc_film-gate", RC, 0.9, stock="KODAK 7219"),
    fx("cs_pinhole", JT, 1.9, label="what I want")],
  use="Nostalgia, memories, travel montages.")

S("palm-shadow-editorial", "Palm Shadow Editorial", C, "editorial", "Airy resort magazine: a headline deck, window-light palm shadows, a gallery split and a hairline caption.",
  "airy", cap("serif-mix", hl="#2F4F4F"), "minimal", [
    fx("rd_window-light", 0.1, 2.1, label="Marina, 4 pm"),
    title("Dubai *Marina*", DM, 0.9, "serif", "instrument-serif", 0.18, "xl"),
    fx("ls_gallery-split", SH, 1.5, tone="warm"),
    text("no editor · no timeline", NE, 1.6, "fade", "inter-bold", 0.2, "s"),
    fx("cs_book-page", RC, 0.9, head="The raw clip", folio="p. 01", caption="Marina Walk"),
    fx("sc_footnote", JT, 1.9, note="Edited by Claude, from one phone take.", source="1")],
  use="Travel editorials, resorts, hospitality.")

S("vlog-chapters", "Vlog Chapters", C, "creator", "Structured vlog: an agenda panel of chapters, a stepper, a skip-intro button and an up-next card.",
  "punchy", cap("classic-yellow"), "pulse", [
    ev("list_panel", 0.1, dur=4.8, items=["The Marina", "The phone", "The edit"], times=[0.1, SH, NE], title="IN THIS VIDEO"),
    fx("sc_stepper", NE, 1.8, steps=["Shoot", "Send", "Done"]),
    fx("ls_skip-intro", IG, 1.1, label="Skip editing", jump="→ Claude"),
    zoom("Claude", "punch", 1.14),
    fx("ls_up-next", JT, 1.9, title="What I want", meta="edited by Claude · 0:11")],
  use="Vlogs, multi-part stories, series.")

S("y2k-chrome-city", "Y2K Chrome City", C, "digital", "Glossy Y2K: chrome extruded 3D type, a pixel sort, a chrome bubble outline of him and a lens reflection.",
  "y2k-chrome", cap("glow-word", hl="#B9C9FF"), "synthwave", [
    fx("extruded-3d", 0.1, 2.1, word="MARINA"),
    fx("rd_pixel-sort", SH, 1.4, threshold=0.6),
    zoom("editor", "punch", 1.12),
    fx("pk_lens-reflection", RC, 0.9, word="RAW", foot="clip 001"),
    fx("pk_colourway", JT, 1.9, colours=["#C9D6FF", "#F2F2F2", "#9AA7C7"])],
  use="Fashion-tech, music, Y2K revival.")

S("golden-promenade", "Golden Promenade", C, "soft", "Late-sun promenade: a golden-hour glow, drifting bokeh, sparkles around him and a soft rack focus.",
  "golden-hour", cap("aesthetic", hl="#FFDDA1"), "lofi", [
    fx("pk_pro-mist", 0.1, 2.1, steps=["1/4", "1/2", "1"]),
    title("just *walking*", DM, 0.9, "blur", "instrument-serif-italic", 0.2, "l"),
    fx("rd_bokeh-drift", SH, 1.5, count=30, seed=4),
    fx("sparkles", NE, 0.9),
    fx("push-in", RC, 0.9),
    fx("pk_sequin-shimmer", JT, 1.9, label="what I want")],
  use="Lifestyle vlogs, couples, golden-hour content.")

S("street-cast", "Street Cast", C, "street", "Street-style casting: a lineup board, outfit callouts, a strobe of clones and a barcode scan.",
  "bleach-bypass", cap("tall-single"), "trap", [
    fx("rd_lineup", 0.1, 2.1, number="001", dept="MARINA DEPT.", date="12.15.26", height="6'0\""),
    zoom("Marina", "punch", 1.15),
    fx("rd_outfit-callouts", SH, 1.5),
    fx("impact-frame", NE, 0.9),
    fx("rd_barcode-scan", RC, 0.9, code="RAW-0001", item="raw clip"),
    fx("camera-shake", JT, 1.9, intensity=0.8, label="CLAUDE")],
  use="Streetwear, outfit reels, hype.", vol=0.13)

S("blueprint-route", "Blueprint Route", C, "art", "Architect's blueprint: him as a blueprint drawing, dimension lines, a floor plan of the route and a flowchart.",
  "nordic-film", cap("mono-code", hl="#8FD3FF"), "minimal", [
    fx("pu_blueprint", 0.1, 2.1, height="183 cm", title="MARINA WALK"),
    fx("rd_dimension-lines", SH, 1.5, height="183", span="phone", head="eye line", unit="cm"),
    fx("ls_floor-plan", NE, 1.8, title="Marina Walk", sub="no timeline required", here="YOU ARE HERE"),
    fx("sc_flowchart", RC, 0.9, start="Raw clip", ask="Edit?", result="Claude"),
    fx("pu_lower-third", JT, 1.9, first="Edited", last="by Claude", role="from one phone take", index="01")],
  use="Architecture, engineering, planning content.")

S("marina-cinema", "Marina Cinema", C, "cinema", "Feature-film opener on the promenade: anamorphic letterbox, a split diopter, a long exposure and title credits.",
  "teal-orange", cap("rise", hl="#F6C177"), "drone", [
    fx("letterbox-reveal", 0.1, 2.1, title="Dubai *Marina*", kicker="A FILM SHOT ON A PHONE"),
    fx("pu_split-diopter", SH, 1.5, near="phone", far="marina"),
    fx("pu_long-exposure", NE, 1.8),
    title("the *raw* clip", RC, 0.9, "serif", "instrument-serif", 0.2, "l"),
    fx("rd_opening-credits", JT, 1.9, studio="Marina Pictures", presents="presents", by="edited by", name="Claude")],
  use="Cinematic travel, trailers, short films.", vol=0.12)

S("sticky-note-plan", "Sticky Note Plan", C, "craft", "Hand-made planning wall: notes pop around him, a napkin sketch of the workflow and a crossed-out editor.",
  "cream-fade", cap("marker"), "pluck", [
    ev("notes_wall", 0.1, dur=2.1, items=["walk", "talk", "*Marina*", "phone"], count=4),
    fx("ls_napkin-sketch", SH, 1.5, title="the plan", steps=["shoot", "send", "done"]),
    fx("grease-pencil", NE, 1.8, word="NO EDITOR", note="nope"),
    fx("pk_sticky-note", RC, 0.9, line1="raw clip", line2="→ Claude", line3="✓"),
    ev("doodle", JT, dur=1.9, shape="arrow", x=0.72, y=0.3)],
  use="Planning, productivity, study and work content.")

S("travel-pass", "Travel Pass", C, "luxury", "First-class travel kit: a boarding pass, a passport stamp, a postage stamp and a luggage-tag farewell.",
  "riviera", cap("elegant", hl="#E6CF9F"), "piano", [
    fx("rd_boarding-pass", 0.1, 2.1, **{"from": "PHN"}, fromCity="My Phone", to="DXB", toCity="Dubai Marina", flight="RAW 001", date="15 DEC", gate="A1", seat="1A"),
    title("no editor, *no timeline*", NE, 1.6, "fade", "dm-serif", 0.2, "l"),
    fx("pk_postage-stamp", RC, 0.9, value="1", caption="Raw clip", city="Dubai"),
    fx("cs_luggage-tag", JT, 1.9, word="CLAUDE", sub="edit → what I want")],
  use="Travel, aviation, luxury trips.")

S("glass-ui-walk", "Glass UI Walk", C, "digital", "iOS glass interface: a frosted notification, a dynamic-island upload, a volume slider and an AI listening card.",
  "clean-neutral", cap("blur-in"), "synth", [
    ev("notification", 0.1, dur=2.0, app="Camera", title="Recording", body="Dubai Marina · 4K", time="now"),
    fx("ls_focus-mode", SH, 1.5, title="Shooting", sub="on my phone · no editor"),
    fx("pk_settings-toggle", NE, 1.8, rows=[["Editor", False], ["Timeline", False], ["Claude", True]]),
    fx("sc_upload-queue", RC, 0.9, files=["raw_clip.mov"]),
    fx("ls_app-switcher", JT, 1.9, app="Claude", note="just tell it what you want", track="raw clip")],
  use="Tech, apps, product demos.")

S("marina-magazine", "Marina Magazine", C, "editorial", "Glossy city-life magazine: a cover with Marina cover lines, a drop cap and a pull-quote card.",
  "ektachrome", cap("magazine"), "pulse", [
    fx("magazine-cover", 0.1, 2.1, masthead="MARINA", star="The Walk", issue="No. 07", date="DEC 2026", tagline="THE PHONE-ONLY ISSUE"),
    zoom("phone", "push", 1.08, 1.0),
    text("no editor · no timeline", NE, 1.6, "fade", "abril", 0.18, "m"),
    fx("quote-card", RC, 2.3, quote="Give this raw clip to Claude and just tell it what I want.", by="On the Marina"),
    zoom("want", "punch", 1.1)],
  use="City guides, lifestyle editorials.")

S("seaside-blueprint-mint", "Seaside Mint", C, "soft", "Fresh mint and sea air: soft ripple drop, a breeze, a cloud drift and a yacht-white end card.",
  "mint", cap("lowercase", hl="#2EC4A6"), "pluck", [
    fx("pk_ripple-drop", 0.1, 2.0, x=0.5, y=0.6),
    title("dubai marina", DM, 0.9, "fade", "inter-bold", 0.2, "m"),
    fx("pk_cloud-drift", SH, 1.5),
    fx("pk_balance-scale", NE, 1.8, left="Editor", right="Phone"),
    fx("pk_business-card", JT, 1.9, name="Claude", role="Editor", handle="for this clip", mono="C")],
  use="Wellness travel, coastal lifestyle.")

S("documentary-field-notes", "Documentary Field Notes", C, "cinema", "Observational doc: a lower third, a coordinates tag, a teleprompter of his words and a timecode.",
  "muted-earth", cap("clean", font="plex-mono-medium"), "drone", [
    ev("lower_third", 0.1, dur=2.1, text="Dubai Marina", sub="25.08° N · 55.14° E"),
    fx("sc_teleprompter", SH, 1.5, lines=["shooting this", "on my phone", "no editor", "no timeline"], wpm=150),
    fx("sc_timecode-jog", NE, 1.8),
    fx("rd_target-lock", RC, 0.9, label="SUBJECT", subject="RAW CLIP", conf="0.98"),
    fx("sc_interview-qa", JT, 1.9, kicker="FIELD NOTE", q="And the edit?", a="Just tell Claude what you want.")],
  use="Documentary, journalism, explainers.", vol=0.1)

S("city-pop-sticker", "City Pop Sticker", C, "creator", "Bright city-pop: story stickers for location, a poll on editing, emoji rain and a word sticker.",
  "vivid", cap("bounce", hl="#FF4F9A"), "bouncy", [
    ev("story_sticker", 0.1, dur=2.1, style="location", text="Dubai Marina"),
    fx("poll", SH, 1.5, question="Editor or phone?", a="Editor", b="Phone", pa=12, votes="2.4K"),
    fx("emoji-rain", NE, 0.9),
    ev("word_sticker", RC, dur=0.9, text="RAW", x=0.72, y=0.2),
    fx("pk_reaction-bar", JT, 1.9, message="what I want", **{"from": "Claude"}, label="sent")],
  use="Stories, Gen-Z creators, fun vlogs.")

S("tintype-portrait", "Tintype Portrait", C, "art", "Victorian wet-plate: a tintype portrait, a scratchboard pass, a linocut and a gilded frame label.",
  "warm-bw", cap("elegant", font="dm-serif"), "piano", [
    fx("cs_tintype", 0.1, 2.1),
    title("Dubai Marina, *2026*", DM, 0.9, "fade", "dm-serif", 0.2, "l"),
    fx("cs_scratchboard", SH, 1.5),
    fx("ls_oil-study", NE, 1.8, strokes=900),
    fx("ls_bevel-mat", JT, 1.9, edition="1/1", title="The Raw Clip", signature="Claude")],
  use="Art, history, portrait storytelling.")

S("hyperlapse-hype", "Hyperlapse Hype", C, "street", "Fast city energy: speed ramps, a whip pan, speed lines and a barrel-roll transition.",
  "sunset-pop", cap("single-word", hl="#FF6B00"), "trap", [
    fx("speed-ramp", 0.1, 2.0, fast=3.6),
    fx("whip-pan", SH, 1.0),
    fx("speed-lines", NE, 0.9),
    zoom("timeline", "through", 1.4),
    fx("rd_barrel-roll", RC, 0.9, turns=1),
    fx("zoom-through", JT, 1.2)],
  use="Sport, cars, city hype.", vol=0.14)

S("contact-sheet-walk", "Contact Sheet Walk", C, "film", "Photographer's contact sheet: shutter clicks, a nine-grid, exposure bracket and a printed proof.",
  "silver-bw", cap("minimal", font="space-mono"), "minimal", [
    fx("rd_nine-grid", 0.1, 2.0),
    fx("pu_exposure-bracket", SH, 1.5),
    fx("sc_camera-back", NE, 1.8, shutter="1/250", f="f/2", iso="100"),
    fx("cs_print-dialog", RC, 0.9, copies="1", paper="Baryta", finish="Matte"),
    fx("rd_contact-sheet", JT, 1.9, note="edited by claude", roll="ROLL 02")],
  use="Photographers, gear, monochrome stories.")

S("watercolour-walk", "Watercolour Walk", C, "art", "Painted travel journal: he dissolves to watercolour, an ink spill, paint-by-numbers and a canvas stretch.",
  "pastel", cap("handwritten", hl="#5B7DB1"), "piano", [
    fx("sc_watercolour", 0.1, 2.1),
    fx("cs_ink-spill", SH, 1.5),
    fx("cs_paint-by-numbers", NE, 1.8),
    fx("cs_canvas-stretch", RC, 0.9),
    fx("pk_paint-roller", JT, 1.9, colour="#F2C6A0", name="Marina Sand", code="DXB-01")],
  use="Artists, travel journals, calm storytelling.")

S("mirror-twin-city", "Mirror Twin City", C, "cinema", "Surreal doubles: a mirror twin, a shadow double, a droste loop and a vortex exit.",
  "moody", cap("clean", up=True, font="barlow-condensed"), "drone", [
    fx("mirror-twin", 0.1, 2.1),
    fx("shadow-double", SH, 1.5, delayFrames=8),
    title("no editor", NE, 0.9, "fade", "barlow-condensed-black", 0.2, "xl"),
    fx("rd_droste", RC, 0.9, ratio=0.7, twist=12),
    fx("rd_vortex", JT, 1.9, degrees=200, radius=0.6)],
  use="Surreal edits, music, psychological hooks.")

S("bento-explainer", "Bento Explainer", C, "creator", "Apple-style bento grid: stat tiles, a layers panel, drag-and-drop to Claude and a pricing card that says free.",
  "clean-girl", cap("clean"), "minimal", [
    fx("sc_bento-grid", 0.1, 2.1, stat="1", statLabel="phone", word="Marina", wordSub="Dubai", swatch="#7FB7BE", swatchName="Marina Teal"),
    fx("sc_layers-panel", SH, 1.5, top="Captions", under="Raw clip"),
    fx("sc_drag-drop", RC, 0.9, label="raw_clip.mov → Claude", dx=0.4),
    fx("pk_split-bar", JT, 1.9, kicker="THE EDIT", title="who does what", data="You 10, Claude 90")],
  use="Product, SaaS, tech explainers.")

S("aurora-night-drive", "Aurora Night", C, "digital", "Day turned into blue night: an aurora sky, a moonrise, fireflies and searchlights over the towers.",
  "night-blue", cap("glow-word", hl="#9EE6FF"), "synthwave", [
    fx("pu_aurora", 0.1, 2.1),
    title("dubai *marina*", DM, 0.9, "glow", "instrument-serif-italic", 0.2, "l"),
    fx("pu_moonrise", SH, 1.5),
    fx("pu_laser-grid", NE, 1.8),
    fx("pu_mirror-ball", JT, 1.9)],
  use="Night life, music, dreamy edits.")

S("tourist-receipt", "Tourist Receipt", C, "creator", "Itemised and honest: a receipt of the shoot, a tap-to-pay for zero, a split bill and a punch card.",
  "superia", cap("boxed", up=True), "pulse", [
    fx("pu_receipt", 0.1, 2.1, store="MARINA WALK CO."),
    fx("cs_tip-jar", SH, 1.5, currency="$", label="editor fee: 0"),
    fx("ls_split-the-bill", NE, 1.8, place="The edit", total="0", people=1),
    fx("pk_punch-card", JT, 1.9, brand="CLAUDE", sub="edits", line="10th edit free")],
  use="Budget travel, money tips, value content.")

S("miniature-marina", "Miniature Marina", C, "art", "Toy-town world: tilt-shift miniature, a stop-motion step, a snow globe and a paper diorama.",
  "ektachrome", cap("slide-up", hl="#FFB000"), "bouncy", [
    fx("pk_tilt-shift-miniature", 0.1, 2.1),
    fx("pu_stop-motion", SH, 1.5, fps=8),
    fx("rd_snow-globe", NE, 1.8, plaque="Dubai Marina"),
    fx("ls_paper-diorama", JT, 1.9)],
  use="Playful travel, kids, miniature lovers.")

S("linen-mocha", "Linen Mocha", C, "luxury", "Mocha mousse quiet luxury: soft focus pull, a brass nameplate, a woven tag and a monogram seal.",
  "mocha", cap("serif-mix", hl="#C8A27A"), "piano", [
    fx("rack-focus", 0.1, 2.0),
    title("just *walking around*", DM, 0.9, "blur", "instrument-serif-italic", 0.2, "l"),
    fx("cs_brass-nameplate", SH, 1.5, name="Marina Walk", sub="shot on a phone"),
    fx("pk_wax-seal", RC, 0.9, mono="M", ring="DUBAI MARINA · RAW CLIP · ", caption="raw clip"),
    fx("cs_bookends", JT, 1.9, title="edited by Claude", vol="I")],
  use="Menswear, quiet luxury, lifestyle.")

S("signal-scanner", "Signal Scanner", C, "digital", "Tech HUD: a radar ping locks onto him, a face scan, focus peaking and a code editor running the edit.",
  "cool", cap("mono-code", hl="#4DFFB0"), "synth", [
    fx("rd_radar-ping", 0.1, 2.1, label="DUBAI MARINA", brg="087°", rng="0.4 km"),
    fx("sc_focus-peaking", SH, 1.5, dist="1.8 m", lens="phone 24 mm"),
    fx("pu_passcode", NE, 1.8, code="0000", title="Unlock the edit"),
    fx("pu_code-editor", RC, 1.8, file="raw_clip.edit", color="#4DFFB0"),
    fx("sc_marching-ants", JT, 1.9, chip="Claude · selected")],
  use="Tech, AI, cyber, gadgets.")

S("risograph-zine-walk", "Riso Zine Walk", C, "craft", "Two-ink zine: a misprint headline, a halftone hit, torn paper and a stencil end tag.",
  "disposable", cap("marker", hl="#FF4F9A"), "tape", [
    fx("sc_misprint", 0.1, 2.1, word="MARINA", sub="issue 01 · shot on a phone"),
    fx("pk_halftone-portrait", SH, 1.5, label="PHONE"),
    fx("ls_wall-decal", NE, 1.8, word="no editor"),
    fx("cs_paint-tube-type", JT, 1.9, word="CLAUDE", colour="marina blue")],
  use="Zines, music, DIY creators.")

S("haute-silhouette", "Haute Silhouette", C, "luxury", "Couture campaign: his silhouette filled with the city, a rim light, a gilded frame and a luxury product card.",
  "matte-cocoa", cap("elegant"), "minimal", [
    fx("rd_silhouette-echo", 0.1, 2.1, rings=4),
    fx("rd_rim-light", SH, 1.5),
    title("no editor. *no timeline.*", NE, 1.6, "fade", "dm-serif", 0.2, "l"),
    fx("pk_add-to-bag", RC, 0.9, title="The Raw Clip", colour="Sand", price="free"),
    fx("rd_gilded-frame", JT, 1.9, title="Edited by Claude", meta="Dubai Marina · 2026")],
  use="Fashion campaigns, menswear, luxury.")

S("stained-glass-pilgrim", "Stained Glass", C, "art", "Jewel-tone art pieces: a stained-glass portrait, pointillism, a kaleidoscope and a Bauhaus finish.",
  "kodachrome", cap("aesthetic"), "piano", [
    fx("ls_stained-glass", 0.1, 2.1, label="Marina"),
    fx("cs_pointillism", SH, 1.5, title="On my phone", credit="after Seurat"),
    fx("pu_kaleidoscope", NE, 1.8, wedges=10),
    fx("pu_bauhaus-shapes", JT, 1.9, word="CLAUDE", caption="just tell it what I want")],
  use="Art lovers, museums, creative channels.")

S("live-stream-walk", "Live Stream Walk", C, "creator", "Going live on the walk: a go-live overlay, comments flying in, a follower counter and a live cursor.",
  "creator-pop", cap("fill-sweep", hl="#FF3B5C"), "bouncy", [
    fx("pu_go-live", 0.1, 2.1, viewers="2.1K", comments=["Marina!!", "shot on phone?", "no way"]),
    fx("comment-reply", SH, 1.5, handle="@viewer", comment="what did you edit this with?", creator="@marina.walks", reply="nothing, it's raw"),
    fx("like-burst", NE, 0.9, count="24K"),
    fx("live-cursor", RC, 0.9),
    fx("follower-counter", JT, 1.9, handle="@marina.walks", **{"from": 9800}, to=12000, week="this week", label="followers")],
  use="Live streams, creator growth, Q&A.")

S("cinestill-dusk", "Cinestill Dusk", C, "film", "Cinestill 800T halation look, a light-painting trail, a rolling projector stall and a red rim halo.",
  "cinestill-800", cap("rise", hl="#FF8A65"), "drone", [
    fx("ls_light-painting", 0.1, 2.1, loops=3),
    title("dubai marina", DM, 0.9, "fade", "instrument-serif-italic", 0.2, "l"),
    fx("cs_cross-process", SH, 1.5, edge="CROSS", stock="E-6 → C-41"),
    fx("pu_prism", NE, 1.8),
    fx("rd_halo", RC, 0.9),
    fx("film-burn", JT, 1.5)],
  use="Night photography, moody travel, film lovers.")

S("swiss-transit", "Swiss Transit", C, "editorial", "Transit-signage design: wayfinding arrows, a split-flap board, a word ladder and a bar reveal.",
  "clean-neutral", cap("minimal", font="archivo-expanded", up=True, hl="#E30613"), "minimal", [
    fx("pu_wayfinder", 0.1, 2.1, left="Marina", leftSub="you are here", right="Claude", rightSub="the edit"),
    fx("split-flap", SH, 1.5, word="PHONE", status="Now shooting", flight="RAW 001", destination="Claude"),
    fx("sc_word-ladder", NE, 1.8, words=["NO", "EDITOR", "NO", "TIMELINE"]),
    fx("sc_bar-reveal", JT, 1.9, lines=["Just tell it", "what I want."], kicker="CLAUDE")],
  use="Design, transport, clean brand edits.")

S("pop-art-quad", "Pop Art Quad", C, "art", "Warhol-style repeats: a pop-art quad, a colour pop on him, a paint drip and a gum-pop exit.",
  "vivid", cap("comic", hl="#FFE600"), "bouncy", [
    fx("pu_pop-art-quad", 0.1, 2.1, labels=["DUBAI", "MARINA", "PHONE", "RAW"]),
    fx("color-pop", SH, 1.5),
    zoom("timeline", "punch", 1.14),
    fx("pk_elastic-type", RC, 0.9, word="RAW"),
    fx("pk_gum-pop", JT, 1.9, word="CLAUDE")],
  use="Pop culture, art, playful brands.")

S("old-film-explorer", "Old Film Explorer", C, "film", "Expedition reel: a projector title, a sepia moment, a hand-cranked step print and an explorer chapter card.",
  "sepia", cap("typewriter", font="special-elite"), "tape", [
    fx("rd_projector", 0.1, 2.1, title="The Marina Expedition", sub="Reel One"),
    fx("rd_step-print", SH, 1.5, fps=12, line="shot on a phone"),
    fx("cs_projector-stall", NE, 0.9),
    fx("rd_chapter-card", RC, 0.9, numeral="II", title="The Raw Clip", kicker="CHAPTER"),
    fx("cs_film-leader", JT, 1.9, title="edited by claude")],
  use="Adventure, history, retro travel.")

S("velvet-hour", "Velvet Hour", C, "luxury", "Deep violet dusk: a velvet wipe, glass text, pearl orbs and a velvet-rope VIP ending.",
  "lavender-haze", cap("serif-mix", hl="#D9B8FF"), "lofi", [
    fx("ls_velvet-wipe", 0.1, 1.6),
    fx("glass-text", SH, 1.5, word="Marina"),
    fx("pu_pearl-orbs", NE, 1.8, count=12),
    fx("ls_velvet-rope", JT, 1.9, tag="Claude · VIP")],
  use="Evening lifestyle, beauty, luxury nights.")

S("dossier-mission", "Mission Dossier", C, "cinema", "Spy-mission briefing: a dossier opens, a redacted file, a target lock and a self-destruct style system alert.",
  "teal-noir", cap("clean", font="plex-mono", up=True), "drone", [
    fx("ls_ex-libris", 0.1, 2.1, name="The Walker", line="Nº 07 · Dubai Marina file"),
    fx("rd_redacted", SH, 1.5, file="EQUIPMENT: ONE PHONE"),
    title("no editor", NE, 0.9, "typewriter", "plex-mono", 0.2, "l"),
    fx("rd_target-lock", RC, 0.9, label="TARGET", subject="RAW CLIP", conf="1.00"),
    fx("rd_system-alert", JT, 1.9, title="Hand-off", body="Send the raw clip to Claude?", no="Later", yes="Send")],
  use="Spy-style hooks, reveals, storytelling.")

S("paper-collage-city", "Paper Collage City", C, "craft", "Cut-paper collage: he becomes a paper cut-out, falling sheets, a jigsaw and a pop-up card ending.",
  "polaroid", cap("handwritten"), "pluck", [
    fx("sticker-outline", 0.1, 2.0, border=22),
    fx("cs_falling-sheets", SH, 1.5, title="shot on my phone"),
    fx("pk_jigsaw", NE, 1.8, cols=4, rows=6),
    fx("pk_pop-up-card", JT, 1.9, cover="The edit", inside="Claude did it.", note="from the Marina")],
  use="Crafty creators, kids, scrapbook stories.")

S("brutalist-type", "Brutalist Type", C, "art", "Raw concrete typography: a giant word behind him, a deboss, a slice and an outline fill.",
  "silver-bw", cap("tall-single", font="anton"), "trap", [
    fx("text-behind", 0.1, 2.1, word="MARINA", left="DXB|25.08 N", right="RAW|CLIP 01"),
    fx("rd_deboss", SH, 1.5, word="PHONE", note="shot on"),
    zoom("editor", "punch", 1.15),
    fx("rd_slice-type", RC, 0.9, word="RAW"),
    fx("outline-fill", JT, 1.9, word="CLAUDE")],
  use="Architecture, streetwear, bold statements.", vol=0.13)

S("morning-run-club", "Morning Run Club", C, "street", "Sporty run-club edit: a stopwatch, watch rings, a heart monitor and a leaderboard.",
  "punchy", cap("kinetic", hl="#C6FF00"), "pulse", [
    fx("pu_stopwatch", 0.1, 2.1, stopAt="0:15.00"),
    fx("pu_watch-rings", SH, 1.5, stat="1", unit="take"),
    fx("rd_heart-monitor", NE, 1.8, bpm=72),
    fx("rd_leaderboard", JT, 1.9, title="Best edit", me="Claude", rivals="@pace.club|@marina.runs|@early.miles|@dawn.crew")],
  use="Fitness, running, sport.")

S("lens-wipe-luxe", "Lens Wipe Luxe", C, "cinema", "Lens-craft transitions: a lens wipe, a shutter-angle smear, a focal-length change and an iris close.",
  "cinematic", cap("blur-in", hl="#F4D9A6"), "drone", [
    fx("cs_lens-wipe", 0.1, 1.8),
    fx("cs_shutter-angle", SH, 1.5),
    fx("pu_focal-length", NE, 1.8, **{"from": "24mm"}, to="85mm"),
    title("raw clip, *to Claude*", RC, 0.9, "serif", "instrument-serif-italic", 0.2, "l"),
    fx("pk_iris-out", JT, 1.9, title="what I want", slate="FIN")],
  use="Filmmakers, cinematic B-roll, gear.")

S("sand-dune-desert", "Desert Warmth", C, "soft", "Dusty desert warmth: a sun patch sweep, a light-leak bloom, a sundial shadow and a heat shimmer ending.",
  "desert", cap("aesthetic", hl="#FFD59A"), "lofi", [
    fx("pk_golden-hour", 0.1, 2.1, label="Marina · golden", **{"from": "16:50"}, to="17:20"),
    fx("pu_sundial-shadow", SH, 1.5),
    title("no editor", NE, 0.9, "blur", "instrument-serif-italic", 0.2, "l"),
    fx("ls_lamp-bloom", RC, 0.9),
    fx("light-rays", JT, 1.9, warmth=1.4)],
  use="Middle East travel, warm lifestyle.")

S("ascii-signal", "ASCII Signal", C, "digital", "Terminal art: he renders as ASCII, a bayer dither, a datamosh melt and a point cloud.",
  "matte-black", cap("mono-code", hl="#00FF88"), "synth", [
    fx("rd_ascii-body", 0.1, 2.1, label="MARINA.EXE"),
    fx("sc_bayer-dither", SH, 1.5),
    fx("rd_datamosh-melt", NE, 1.8, label="NO TIMELINE"),
    fx("sc_point-cloud", JT, 1.9, step=6)],
  use="Coding, hacker aesthetic, electronic music.")

S("hello-marina-postcard", "Hello Marina", C, "soft", "Sweet souvenir edit: foil balloons, a heart-shaped iris, string lights and a hand-written signature.",
  "coquette", cap("aesthetic", hl="#FFC2D4"), "bouncy", [
    fx("pk_foil-balloons", 0.1, 2.0, word="MARINA"),
    fx("pk_string-lights", SH, 1.5),
    fx("pk_keyhole", NE, 1.8),
    fx("pk_gold-signature", JT, 1.9, label="edited by Claude")],
  use="Couples, birthdays, sweet travel memories.")

S("chess-move-strategy", "Strategy Move", C, "editorial", "Smart-move storytelling: a chess move, a quadrant chart, a balance and a calendar marked today.",
  "nordic", cap("clean", hl="#1F6FEB"), "minimal", [
    fx("ls_chess-move", 0.1, 2.1, notation="e4", word="the opening"),
    fx("sc_quadrant", SH, 1.5, up="Easy", down="Hard", left="Slow", right="Fast", tag="phone + Claude"),
    fx("versus", NE, 1.8, left="Editor", leftVal="hours", right="Claude", rightVal="seconds", metric="TIME TO EDIT"),
    fx("calendar", JT, 1.9, month="December", year=2026, firstWeekday=1, days=31, target=15, tag="EDITED")],
  use="Business, strategy, decision content.")

S("frame-hop-gallery", "Frame Hop Gallery", C, "art", "He hops between picture frames: a frame hop, crooked frames, a salon hang and a gallery print label.",
  "warm", cap("serif-mix"), "piano", [
    fx("ls_frame-hop", 0.1, 2.1, frame="gold"),
    fx("ls_crooked-frames", SH, 1.5, label="the walk"),
    fx("ls_salon-hang", NE, 1.8),
    fx("sc_gallery-print", JT, 1.9, title="Raw Clip, Edited", meta="Claude · pigment on phone", ed="1/1")],
  use="Galleries, photographers, interiors.")

S("press-pass-launch", "Launch Day", C, "creator", "Product-launch hype: a countdown, a confetti burst, a ticket stub and a verified badge.",
  "creator-pop", cap("stack", hl="#FF5A1F"), "pulse", [
    fx("rd_countdown", 0.1, 2.0, **{"from": 3}),
    zoom("Marina", "punch", 1.12),
    fx("ls_rsvp", SH, 1.5, kicker="YOU ARE INVITED", title="The Marina Walk", em="shot on a phone", date="15 DEC", place="Dubai Marina"),
    fx("confetti", NE, 0.9, count=90),
    fx("pk_verified", JT, 1.9, name="Edited by Claude", sub="from one raw clip")],
  use="Launches, announcements, milestones.")
