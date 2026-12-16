from dsl import S, fx, title, text, zoom, ev, cap

C = "studio"
# Silent full-body take: off-white tee, black wide trousers, chain, dark concrete. Head ≈ y 0.24, gesture to lens ≈ 3–5 s.
# No speech, so every style is music-led: beats in seconds, the type carries the story. Clip runs 14.9 s.
NOC = cap("clean")  # unused: studio plans switch captions off in dsl.plan()

S("lookbook-ss27", "Lookbook SS27", C, "editorial", "A fashion-house lookbook: letterbox open, look number with credits, a triptych of face/figure/detail and a strip-shuffle close.",
  "silver-bw", NOC, "minimal", [
    fx("letterbox-reveal", 0.2, 2.2, title="The *Uniform*", kicker="LOOKBOOK · SS27"),
    title("LOOK 01", 2.6, 1.8, "fade", "instrument-serif", 0.14, "xl", behind=True),
    fx("pk_lookbook-number", 4.6, 2.0, season="SS / 27 · LOOKBOOK", credits="TEE|Ecru jersey;TROUSER|Wide black wool;CHAIN|Sterling curb"),
    fx("triptych", 7.2, 2.0, labels=["Face", "Figure", "Detail"]),
    text("off-white, on purpose.", 9.6, 1.8, "fade", "instrument-serif-italic", 0.84, "m"),
    fx("rd_strip-shuffle", 11.6, 1.6),
    title("SS27", 13.4, 1.4, "blur", "instrument-serif", 0.14, "xl")],
  use="Fashion brands, lookbooks, menswear drops.")

S("streetwear-drop", "Streetwear Drop", C, "street", "Hype-drop countdown: a day dial, price tag, add-to-bag, strobe clones and a SOLD OUT stamp.",
  "bleach-bypass", NOC, "trap", [
    fx("day-dial", 0.2, 2.0, day=5, label="DROP DAY"),
    title("DROP 01", 2.4, 1.6, "punch", "anton", 0.14, "huge", behind=True),
    fx("price-tag", 4.2, 1.8, brand="DROP 01", item="Boxy Tee", detail="ECRU · 280 GSM", price=85, currency="$", season="SS27"),
    fx("strobe-clones", 6.4, 1.8, hz=10, travel=300),
    fx("pk_add-to-bag", 8.6, 1.8, title="Boxy Tee", colour="Ecru", price="$ 85"),
    zoom(10.6, "punch", 1.18),
    ev("stamp", 11.0, dur=1.6, text="SOLD OUT", font="anton"),
    fx("blade-slice", 12.8, 2.0, ticker="DROP 01 — SOLD OUT — RESTOCK SOON — ")],
  use="Streetwear launches, merch, product drops.")

S("music-video-noir", "Music Video Noir", C, "cinema", "A black-and-white music video: rim light, strobing silhouette echoes, a slit-scan smear and a now-playing card.",
  "noir", NOC, "synthwave", [
    fx("rd_rim-light", 0.2, 2.2),
    title("SIDE A", 2.6, 1.6, "flicker", "bebas", 0.14, "huge", behind=True),
    fx("rd_silhouette-echo", 4.4, 2.0, rings=6),
    zoom(6.6, "pulse", 1.12),
    fx("rd_slit-scan", 7.6, 2.0),
    fx("rd_equalizer", 10.0, 1.8, label="Track 01", bpm=118),
    fx("rd_now-playing", 12.4, 2.2, title="Concrete <i>Hours</i>", artist="Track 01 · Side A", len=198)],
  use="Musicians, single releases, album teasers.")

S("red-carpet", "Red Carpet", C, "luxury", "Premiere night: red carpet unrolls, paparazzi flashes, a press badge and a crown drop.",
  "crimson-noir", NOC, "pulse", [
    fx("rd_red-carpet", 0.2, 2.2),
    fx("rd_paparazzi", 2.8, 2.0, label="Arrivals", sub="Premiere · live"),
    title("THE *ARRIVAL*", 5.0, 1.8, "serif", "dm-serif", 0.14, "xl", behind=True),
    fx("rd_press-badge", 7.0, 2.0, role="Talent", name="The Lead", event="Premiere · 2026", id="Nº 0001"),
    zoom(9.2, "push", 1.1),
    fx("rd_crown-drop", 10.4, 2.0, caption="Best dressed|Nº 01"),
    fx("pk_prize-rosette", 12.8, 2.0, top="BEST", bottom="DRESSED")],
  use="Celebrity, events, premieres, awards.")

S("liquid-chrome", "Liquid Chrome", C, "digital", "Chrome Y2K: liquid metal body, wireframe scan, hologram flicker and a gloss-sweep logo moment.",
  "y2k-chrome", NOC, "synth", [
    fx("rd_liquid-chrome", 0.2, 2.2, label="Nº 01|Liquid metal · Ag 925"),
    title("CHROME", 2.6, 1.6, "3d", "archivo-expanded", 0.14, "xl", behind=True),
    fx("pu_wireframe-scan", 4.4, 2.0),
    fx("hologram", 6.8, 2.0),
    text("future uniform", 9.0, 1.4, "glitch", "chakra-petch", 0.84, "m"),
    fx("extruded-3d", 10.6, 2.0, word="2027"),
    fx("rd_gloss-sweep", 12.8, 2.0, label="Lacquer · mirror finish")],
  use="Tech fashion, futurism, Y2K aesthetics.")

S("gallery-sculpture", "Gallery Sculpture", C, "art", "He becomes the exhibit: marble statue, turntable product view, museum placard and a shadow box.",
  "warm-bw", NOC, "piano", [
    fx("pk_marble-statue", 0.2, 2.2, title="Figure in Ecru", meta="Concrete · 2026"),
    title("STUDY Nº 1", 2.6, 1.8, "fade", "instrument-serif", 0.14, "xl", behind=True),
    fx("pu_turntable", 4.6, 2.0),
    fx("rd_gallery-placard", 7.0, 2.0, artist="Unknown", year="2026", medium="Cotton, wool,|silver", lot="Room 04"),
    zoom(9.2, "slow", 1.08),
    fx("pk_shadow-box", 10.4, 2.0, plaque="Nº 01 · Study in Ecru"),
    text("one of one.", 12.8, 2.0, "fade", "instrument-serif-italic", 0.84, "l")],
  use="Art direction, galleries, conceptual fashion.")

S("magazine-cover-noir", "Magazine Cover", C, "editorial", "A monthly cover shoot: masthead frame, text behind him, a pull-quote and a newspaper front page.",
  "matte-black", NOC, "minimal", [
    ev("frame", 0.2, dur=2.2, style="magazine", masthead="FORM", text="The quiet uniform", sub="ISSUE 01 · SS27"),
    fx("text-behind", 2.8, 2.2, word="FORM", left="Nº 01|THE UNIFORM ISSUE", right="SS / 27|BERLIN"),
    fx("quote-card", 5.4, 2.0, quote="Dress like you've *already arrived.*", by="THE UNIFORM ISSUE — Nº 01"),
    zoom(7.6, "push", 1.08),
    fx("press-front", 8.8, 2.0, paper="The Daily Form", headline="Man In Ecru|Stops The|Show", kicker="EXCLUSIVE", deck="Sources confirm the tee was 280 GSM."),
    title("ISSUE 01", 11.4, 1.6, "serif", "abril", 0.14, "xl", behind=True),
    fx("film-burn", 13.2, 1.6)],
  use="Magazines, editorial shoots, press features.")

S("perfume-ad", "Perfume Campaign", C, "luxury", "A fragrance spot: perfume campaign title, slow push, smoke, a glass vitrine and a gold signature.",
  "teal-noir", NOC, "drone", [
    fx("pk_perfume-campaign", 0.2, 2.2, top="Maison Béton · Studio", word="Eau de Béton", sub="Pour homme · 50 ml"),
    fx("smoke-fog", 2.8, 2.0),
    title("*Concrete*", 5.0, 2.0, "blur", "instrument-serif-italic", 0.14, "xl", behind=True),
    fx("sc_glass-vitrine", 7.2, 2.0, no="EXHIBIT N° 01", title="Concrete", meta="Pour homme · 2026"),
    zoom(9.4, "slow", 1.1),
    fx("pk_star-filter", 10.6, 2.0, label="STAR × 6", sub="CROSS FILTER"),
    fx("pk_gold-signature", 12.8, 2.0, label="CONCRETE|Nº 0001 · EDITION")],
  use="Fragrance, beauty, luxury campaigns.")

S("anime-impact", "Anime Impact", C, "street", "Manga energy: speed lines, impact frame, cel-shaded body and a power-up shockwave.",
  "high-key", NOC, "trap", [
    fx("speed-lines", 0.2, 2.0),
    title("ENTER", 2.4, 1.4, "punch", "bangers", 0.14, "huge", behind=True),
    fx("impact-frame", 4.0, 1.6),
    fx("rd_cel-shade", 5.8, 2.0),
    ev("impact", 8.0, dur=1.4, text="POWER UP"),
    fx("shockwave", 9.8, 1.8),
    fx("pk_comic-bubble", 12.0, 2.2, word="SAY|LESS")],
  use="Anime fans, gaming, hype and humour.")

S("swiss-poster", "Swiss Poster", C, "art", "International typographic style: Bauhaus shapes, letter dive, a type specimen and a ruler-guides grid.",
  "nordic-film", NOC, "pluck", [
    fx("pu_bauhaus-shapes", 0.2, 2.2, word="FORM", caption="N°01 — FIGURE"),
    title("FIGURE", 2.6, 1.6, "slide", "inter-extrabold", 0.14, "xl", behind=True),
    fx("letter-dive", 4.4, 2.0, word="NOW", letterIndex=1, line="is the uniform", chapter="LOOK 01", brand="SS27"),
    fx("sc_ruler-guides", 6.8, 2.0, eye="eye line", seat="hem line"),
    fx("cs_type-specimen", 9.0, 2.0),
    text("form follows figure", 11.2, 1.6, "fade", "inter-bold", 0.84, "m"),
    fx("pu_dot-wipe", 13.0, 1.8, label="01 / 01")],
  use="Graphic designers, posters, design studios.")

S("fit-check-ui", "Fit Check", C, "creator", "Creator fit-check: story frame, photo tags on each piece, outfit callouts and a verified badge.",
  "creator-pop", NOC, "bouncy", [
    fx("pk_story-frame", 0.2, 2.2, handle="the.uniform", time="now", sticker="fit check"),
    fx("pk_photo-tag", 2.8, 2.0, tags="@ecru.tee|@wide.wool|@curb.chain|@black.lens"),
    title("fit *check*", 5.0, 1.6, "bounce", "poppins-black", 0.14, "xl", behind=True),
    fx("rd_outfit-callouts", 6.8, 2.0, items=[["01 · Eyewear", "Black acetate"], ["02 · 280 g", "Ecru tee"], ["03 · Wool", "Wide trouser"]]),
    fx("poll", 9.0, 2.0, question="Rate the fit", a="10/10", b="Iconic", pa=64, votes=8240),
    fx("pk_verified", 11.4, 1.8, name="the.uniform", sub="CERTIFIED FIT"),
    zoom(13.4, "punch", 1.12)],
  use="Fit checks, OOTD, style creators.")

S("vhs-tape-90s", "VHS 90s", C, "film", "A 90s camcorder tape: VHS timestamp, rewind, retro TV frame and a tracking glitch.",
  "vhs", NOC, "tape", [
    fx("vhs", 0.2, 2.2, date="JUN 14 1996"),
    title("PLAY ▶", 2.6, 1.4, "flicker", "vt323", 0.14, "xl"),
    fx("rewind", 4.2, 1.8),
    fx("retro-tv", 6.2, 2.0),
    text("tape 03 · side B", 8.4, 1.6, "typewriter", "vt323", 0.84, "m"),
    fx("glitch", 10.2, 1.4),
    fx("sc_film-gate", 11.8, 2.0, stock="TAPE 03"),
    ev("blackout", 13.8, dur=1.1, text="STOP ■")],
  use="Nostalgia, 90s fashion, retro edits.")

S("cyber-hud", "Cyber HUD", C, "digital", "Sci-fi HUD: target lock, radar ping, x-ray scan, laser grid and a face unlock.",
  "cyberpunk", NOC, "synthwave", [
    fx("rd_target-lock", 0.2, 2.2, label="TARGET", subject="SUBJECT 01", conf="98%"),
    fx("rd_radar-ping", 2.8, 2.0, label="Contact 01", brg="000°", rng="3.2 M"),
    title("IDENTIFIED", 5.0, 1.6, "glitch", "chakra-petch", 0.14, "xl", behind=True),
    fx("xray-scan", 6.8, 2.0),
    fx("pu_laser-grid", 9.0, 2.0),
    fx("rd_face-unlock", 11.2, 1.8, label="Face ID", done="Access granted"),
    zoom(13.2, "through", 1.4)],
  use="Tech, gaming, sci-fi, cyberpunk.")

S("film-set-call", "Call Sheet", C, "cinema", "Behind the shoot: clapperboard, call sheet, a camera-back readout and a zebras exposure check.",
  "cinestill-800", NOC, "pulse", [
    fx("rd_clapperboard", 0.2, 2.2, prod="The Uniform", roll="A01", scene="01", take="1", director="—", camera="A-CAM", date="15 · 12 · 26"),
    fx("sc_call-sheet", 2.8, 2.0, talent="Lead", rows=[["Scene", "01"], ["Take", "01"], ["Location", "Concrete stage"], ["Wardrobe", "Ecru tee, wide wool"]]),
    fx("sc_camera-back", 5.0, 2.0, shutter="1/50", f="F2.0", iso="ISO 800"),
    title("TAKE ONE", 7.2, 1.6, "typewriter", "plex-mono", 0.14, "xl", behind=True),
    fx("sc_zebras", 9.0, 2.0, ire=95, specs="F2.0 · 1/50 · ISO 800"),
    fx("cs_film-leader", 11.2, 1.8, title="that's a wrap"),
    zoom(13.2, "pull", 1.1)],
  use="Filmmakers, BTS, production companies.")

S("tarot-figure", "The Fool", C, "art", "Occult editorial: tarot card, a rose line, a constellation of stars and candle-dark moonrise.",
  "lavender-haze", NOC, "drone", [
    fx("rd_tarot-card", 0.2, 2.2, numeral="0", title="The Fool"),
    title("*the fool*", 2.6, 1.8, "glow", "instrument-serif-italic", 0.14, "xl", behind=True),
    fx("pu_moonrise", 4.6, 2.0),
    fx("rd_rose-line", 7.0, 2.0),
    fx("pu_mirror-ball", 9.2, 2.0),
    text("a new beginning", 11.4, 1.4, "fade", "instrument-serif-italic", 0.84, "m"),
    fx("pu_spirograph", 12.8, 2.0)],
  use="Mystic fashion, astrology, editorial art.")

S("dossier-wanted", "Wanted Poster", C, "cinema", "Noir crime board: police lineup, redacted file, a pin board and a dutch-angle reveal.",
  "teal-noir", NOC, "drone", [
    fx("rd_lineup", 0.2, 2.2, number="01", dept="Studio Dept.", date="15 · 12 · 26", height="6′1″"),
    fx("rd_redacted", 2.8, 2.0, file="CASE Nº 01", lines=["Subject wore ecru.", "No further comment."]),
    title("SUSPECT", 5.0, 1.6, "stamp", "black-ops", 0.14, "xl", behind=True),
    fx("pk_dutch-angle", 6.8, 2.0),
    fx("ls_pin-and-string", 9.0, 2.0, tags=["WHO", "WORE", "IT", "BEST"]),
    fx("arrows-circles", 11.2, 1.8, note1="the lenses", note2="the chain"),
    fx("freeze-frame", 13.2, 1.6, label="CASE CLOSED")],
  use="Mystery, true crime parody, noir fashion.")

S("y2k-messenger", "Y2K Messenger", C, "digital", "Early-2000s internet: browser window, search suggest, predictive keys, a lock-screen push and pixel reveal.",
  "y2k-chrome", NOC, "synth", [
    fx("browser-window", 0.2, 2.2, url="the.uniform/look-01", label="Look 01 · Menswear", title="The *Uniform*", caption="Ecru tee · wide wool · curb chain", button="Add to bag", tag="NEW"),
    fx("search-suggest", 2.8, 2.0, query="the uniform", suggestions=[["fit", "2.4M"], ["ecru tee", "880K"], ["wide trousers", "1.1M"]]),
    title("ONLINE", 5.0, 1.4, "glitch", "pixel", 0.14, "l", behind=True),
    fx("predict-keys", 6.6, 2.0, prefix="Make it", typed=" time", pick="timeless", alts=["timely", "time"]),
    fx("pu_lock-screen", 8.8, 2.0, date="Monday, 15 December", h="9", m0="41", m1="42", app="THE UNIFORM", msg="Look 01 just dropped."),
    fx("pu_pixel-reveal", 11.0, 1.8),
    zoom(13.0, "punch", 1.14)],
  use="Y2K, internet culture, e-commerce launches.")

S("architect-blueprint", "Blueprint", C, "craft", "Pattern-cutter's drafting table: blueprint body, dimension lines, sewing pattern and stitch type.",
  "nordic-film", NOC, "minimal", [
    fx("pu_blueprint", 0.2, 2.2, height="1 860"),
    fx("rd_dimension-lines", 2.8, 2.0),
    title("PATTERN 01", 5.0, 1.6, "fade", "plex-mono", 0.14, "l", behind=True),
    fx("pk_sewing-pattern", 6.8, 2.0, code="Nº 01", size="M"),
    fx("rd_stitch-type", 9.0, 2.0, word="Tailored", label="Hand-finished · Nº 01"),
    text("made to measure", 11.2, 1.6, "typewriter", "plex-mono", 0.84, "m"),
    fx("cs_tape-measure", 13.0, 1.8)],
  use="Tailoring, fashion design, made-to-measure.")

S("pop-art-warhol", "Pop Art", C, "art", "Warhol-pop: four-colour quad, halftone portrait, screenprint pull and a comic burst.",
  "sunset-pop", NOC, "bouncy", [
    fx("pu_pop-art-quad", 0.2, 2.2),
    title("POP", 2.6, 1.4, "pop", "bowlby", 0.14, "huge", behind=True),
    fx("pk_halftone-portrait", 4.2, 2.0, label="POP 01 · PLATE A"),
    fx("rd_screenprint", 6.4, 2.0, label="Pull 01 / 40|Ecru + ink on crimson"),
    fx("burst", 8.6, 1.6),
    fx("pu_duotone", 10.4, 2.0, label="2-COLOUR RISO · RED / BLUE", proof="PROOF 01 / 40"),
    text("15 minutes", 12.6, 2.0, "pop", "bowlby", 0.84, "l")],
  use="Pop culture, art-print brands, bold edits.")

S("clone-army", "Clone Army", C, "street", "AI cut-out multiplication: clone row, mirror twin, giant scale and a shadow double.",
  "matte-black", NOC, "trap", [
    fx("clone-row", 0.2, 2.2),
    title("ONE OF *MANY*", 2.6, 1.6, "slide", "anton", 0.14, "xl", behind=True),
    fx("mirror-twin", 4.4, 2.0),
    fx("giant-scale", 6.6, 2.0, peak=18),
    zoom(8.8, "punch", 1.16),
    fx("shadow-double", 9.6, 2.0, delayFrames=10),
    fx("rd_label-maker", 11.8, 2.0, word="ONE OF ONE"),
    ev("flash", 13.9, dur=0.3)],
  use="Identity, personal branding, viral cut-out edits.")

S("levitation", "Levitation", C, "soft", "Weightless surrealism: he levitates, soap bubbles drift, fireflies glow and an ink dissolve exits.",
  "lavender-haze", NOC, "synth", [
    fx("pu_levitate", 0.2, 2.2, height=140),
    title("*weightless*", 2.6, 1.8, "blur", "instrument-serif-italic", 0.14, "xl", behind=True),
    fx("pu_soap-bubbles", 4.6, 2.0),
    fx("pu_origami-cranes", 7.0, 2.0),
    text("float", 9.2, 1.4, "blur", "instrument-serif-italic", 0.84, "l"),
    fx("pu_lava-lamp", 10.8, 2.0),
    fx("pu_ink-dissolve", 13.0, 1.8)],
  use="Dreamy fashion, surreal art, music visuals.")

S("concrete-brutalist", "Brutalist", C, "editorial", "Raw concrete brutalism: typewall behind him, knockout captions, a deboss and a glass shatter.",
  "bleach-bypass", NOC, "pulse", [
    ev("typewall", 0.2, dur=2.4, text="CONCRETE", behind=True, style="outline", font="archivo-black"),
    fx("knockout-captions", 2.8, 2.0, lines="RAW. / UNFINISHED."),
    title("RAW", 5.0, 1.4, "punch", "archivo-black", 0.14, "huge", behind=True),
    fx("rd_deboss", 6.6, 2.0, word="RAW", note="Blind deboss|Concrete · Nº 01"),
    fx("pu_fold", 8.8, 2.0),
    text("built, not bought", 11.0, 1.6, "fade", "inter-bold", 0.84, "m"),
    fx("rd_glass-shatter", 12.8, 2.0, zoom=1.8)],
  use="Architecture, brutal design, raw aesthetics.")

S("thermal-heat", "Thermal Heat", C, "digital", "Heat-map couture: thermal vision, heart monitor, a speed gauge and a datamosh melt.",
  "neon-night", NOC, "trap", [
    fx("rd_thermal-vision", 0.2, 2.2, temp=37.2, tag="IR-01"),
    title("HEAT", 2.6, 1.4, "glow", "kanit-black", 0.14, "huge", behind=True),
    fx("rd_heart-monitor", 4.2, 2.0, bpm=118),
    fx("rd_speed-gauge", 6.4, 2.0, value=7.6, max=8, red=6.4, label="Heat index", unit="× 1000"),
    zoom(8.6, "pulse", 1.12),
    fx("rd_datamosh-melt", 9.4, 2.0, label="I-frame dropped|melting"),
    fx("pu_aurora", 11.8, 2.4)],
  use="Fitness fashion, energy, music drops.")

S("polaroid-wall", "Polaroid Wall", C, "film", "Instant-film fan: polaroid, contact sheet, slide mount and an interior-tile moodboard.",
  "polaroid", NOC, "lofi", [
    fx("polaroid", 0.2, 2.2, caption="look 01 — dec '26"),
    fx("rd_contact-sheet", 2.8, 2.0, note="this one.", roll="Roll 01 · 36 exp."),
    title("frame 12", 5.0, 1.6, "fade", "caveat", 0.14, "xl"),
    fx("pu_slide-mount", 6.8, 2.0, stock="ECRU 64", note="keeper"),
    fx("interior-tile", 9.0, 2.2),
    fx("cs_photo-corners", 11.4, 1.8, caption="the uniform."),
    fx("light-leak", 13.4, 1.4, warmth=1.1)],
  use="Photographers, film lovers, moodboards.")

S("nine-grid", "Nine Grid", C, "creator", "Feed-grid takeover: nine-grid split, reel cascade, post wall and a phone-in-hand.",
  "clean-neutral", NOC, "bouncy", [
    fx("rd_nine-grid", 0.2, 2.2),
    fx("reel-cascade", 2.8, 2.0, count=24),
    title("THE GRID", 5.0, 1.4, "pop", "montserrat-black", 0.14, "xl", behind=True),
    fx("post-wall", 6.6, 2.0, total=120, label="LOOKS POSTED", weekLabel="THIS WEEK", week="+12"),
    fx("phone-in-hand", 8.8, 2.0, handle="the.uniform"),
    fx("post-card", 11.0, 2.0, handle="the.uniform", location="Concrete stage", likes=9120, caption="ecru, on repeat."),
    zoom(13.2, "punch", 1.12)],
  use="Instagram strategy, feeds, content creators.")

S("cathedral-light", "Cathedral Light", C, "cinema", "Godrays and silence: searchlights sweep, a spotlight isolate, rim light and a slow tilt-up.",
  "low-key", NOC, "drone", [
    fx("pu_tilt-up", 0.2, 2.2),
    title("*presence*", 2.6, 1.8, "blur", "instrument-serif-italic", 0.14, "xl", behind=True),
    fx("pu_searchlights", 4.6, 2.0),
    fx("spotlight-isolate", 7.0, 2.0),
    ev("letterbox", 9.2, dur=3.4, size=0.13),
    text("stand still", 10.0, 1.8, "fade", "instrument-serif-italic", 0.84, "m"),
    fx("rd_window-light", 12.6, 2.2, label="North light · Stage 1")],
  use="Cinematic portraits, campaigns, dramatic edits.")

S("trading-card", "Collector Card", C, "street", "Sports-card culture: stat bars, a radar chart, a histogram of style and a bobble finish.",
  "vivid", NOC, "bouncy", [
    fx("stat-bars", 0.2, 2.2, stats=[["FIT", 96], ["AURA", 91], ["DRIP", 99]], name="The Lead", level=99),
    title("ROOKIE", 2.6, 1.4, "elastic", "russo-one", 0.14, "xl", behind=True),
    fx("pu_radar-chart", 4.2, 2.0, title="Style index", axes=["FIT", "TONE", "CUT", "FABRIC", "EDGE", "AURA"], values=[0.92, 0.8, 0.88, 0.7, 0.95, 0.9]),
    fx("pu_histogram", 6.4, 2.0, value=98, label="Fit score", n="10,240"),
    fx("pk_cardboard-standee", 8.6, 2.0, sticker="LIFE|SIZE"),
    zoom(10.8, "punch", 1.14),
    fx("pk_bobblehead", 11.6, 2.4)],
  use="Sports culture, collectibles, playful branding.")

S("fisheye-skate", "Fisheye Skate", C, "street", "90s skate video: fisheye lens, whip pan, pendulum swing and a sticker-pack slap.",
  "superia", NOC, "trap", [
    fx("rd_fisheye", 0.2, 2.2, amount=0.4),
    title("SKATE OR DIE", 2.6, 1.4, "punch", "bungee", 0.14, "xl"),
    fx("whip-pan", 4.2, 1.6),
    fx("rd_pendulum", 6.0, 2.0, amp=8),
    ev("word_sticker", 8.2, dur=1.4, text="RAD", x=0.72, y=0.22),
    fx("sticker-pack", 9.8, 2.0, star="NEW", pill="DROP · 01", seal="280 GSM", sealRing="HEAVYWEIGHT COTTON · ECRU · "),
    fx("camera-shake", 12.0, 1.6, label="IMPACT"),
    ev("flash", 13.8, dur=0.3)],
  use="Skate, street culture, youth brands.")

S("ink-sketch", "Ink Sketch", C, "craft", "Illustrator's sketchbook: ink line art, gesture sketch, linocut print and a motion-study plate.",
  "warm-bw", NOC, "piano", [
    fx("pk_ink-line-art", 0.2, 2.2, plate="PLATE I — INK ON COTTON", sign="study, dec ’26"),
    title("study Nº 1", 2.6, 1.6, "sketch", "caveat", 0.14, "xl"),
    fx("cs_gesture-sketch", 4.4, 2.0, sig="15.12 — study"),
    fx("cs_linocut", 6.6, 2.0, edition="1/12", title="Standing Man"),
    fx("cs_motion-study", 8.8, 2.0, title="MOTION STUDY · PLATE 01", sub="Man standing, gesturing"),
    text("drawn from life", 11.0, 1.6, "marker", "caveat", 0.84, "m"),
    fx("cs_crayon-redraw", 12.8, 2.0, label="redrawn")],
  use="Illustrators, art schools, sketch content.")

S("puppet-show", "Puppet Strings", C, "art", "Surreal control theme: puppet strings, a paper tunnel, droste loop and a vortex exit.",
  "crimson-noir", NOC, "drone", [
    fx("rd_puppet-strings", 0.2, 2.2, caption="Act I", line="Who pulls|the strings?"),
    title("CONTROL", 2.6, 1.4, "flicker", "bebas", 0.14, "huge", behind=True),
    fx("rd_paper-tunnel", 4.2, 2.0, layers=9),
    fx("rd_droste", 6.4, 2.0, ratio=0.42, twist=14),
    text("no one.", 8.6, 1.4, "fade", "instrument-serif-italic", 0.84, "l"),
    fx("rd_vortex", 10.2, 2.0, degrees=300, radius=360),
    fx("rd_cameo", 12.4, 2.2)],
  use="Conceptual art, music videos, surreal fashion.")

S("trend-ticker", "Market Ticker", C, "editorial", "Style as a stock: candlestick breakout, a funnel, news ticker and a line chart.",
  "chrome", NOC, "pulse", [
    fx("pu_candlestick", 0.2, 2.2, ticker="ECRU / USD · 1D", **{"from": 84.0}, to=126.0, badge="BREAKOUT  +50%"),
    title("BULLISH", 2.6, 1.4, "slide", "barlow-condensed-black", 0.14, "xl", behind=True),
    fx("pu_funnel", 4.2, 2.0, stages=[["SEEN", 2400000], ["STOPPED", 860000], ["SAVED", 112000], ["COPIED", 18400]], period="THIS SEASON"),
    fx("line-chart", 6.4, 2.0, label="Demand · 6 months", total=4.1, unit="×", peakLabel="+310%"),
    fx("rd_news-ticker", 8.6, 2.2, headline="Ecru tee <i>outperforms</i> the market", kicker="Style index · live"),
    zoom(11.0, "push", 1.1),
    fx("kpi-tile", 11.8, 2.0, label="SELL-THROUGH", value=98, unit="%", delta="+42%")],
  use="Business of fashion, finance humour, trend reports.")

S("ascii-terminal", "Terminal", C, "digital", "Code-drawn body: ASCII figure, cipher decode, a bayer dither and a wireframe exit.",
  "matte-black", NOC, "synth", [
    fx("rd_ascii-body", 0.2, 2.2, ramp=" .·:-=+*#%@", label="ASCII · MONO 10"),
    title("> render", 2.6, 1.4, "typewriter", "space-mono", 0.14, "l"),
    fx("pu_cipher-decode", 4.2, 2.0, word="UNIFORM", key="E7·C2·0F"),
    fx("sc_bayer-dither", 6.4, 2.0),
    fx("timeline", 8.6, 2.0, title="TIMELINE · LOOK 01", titleClip="Type", fxClip="FX · ASCII", music="MUSIC · SYNTH"),
    text("compiled", 10.8, 1.4, "typewriter", "space-mono", 0.84, "m"),
    fx("pu_band-shift", 12.4, 2.2)],
  use="Developers, tech brands, generative art.")

S("fitting-room", "Fitting Room", C, "luxury", "Atelier fitting: fitting-room plaque, vanity mirror, compact mirror monogram and a colour swatch.",
  "old-money", NOC, "piano", [
    fx("pk_fitting-room", 0.2, 2.2, plaque="FITTING · Nº 01"),
    title("the *fitting*", 2.6, 1.6, "serif", "instrument-serif", 0.14, "xl", behind=True),
    fx("pk_vanity-mirror", 4.4, 2.0, plaque="DRESSING ROOM · Nº 1"),
    fx("rd_colour-swatch", 6.6, 2.0, name="Ecru", code="11-0507", hex="#E8E1D1"),
    fx("pk_compact-mirror", 8.8, 2.0, monogram="U"),
    text("tailored in silence", 11.0, 1.6, "fade", "instrument-serif-italic", 0.84, "m"),
    fx("cs_brass-nameplate", 12.8, 2.0, name="The Uniform", sub="Fitting Nº 01")],
  use="Tailoring, luxury retail, private clients.")

S("tall-stretch", "Tall Stretch", C, "street", "Elastic body comedy: tall stretch, step-out of frame, frame break and a cushion bounce.",
  "creator-pop", NOC, "bouncy", [
    fx("rd_tall-stretch", 0.2, 2.2, amount=0.32, base=185),
    title("TALLER", 2.6, 1.4, "elastic", "lilita", 0.14, "xl", behind=True),
    fx("pu_step-out", 4.2, 2.0),
    fx("frame-break", 6.4, 2.0, caption="LOOK 01"),
    zoom(8.6, "punch", 1.18),
    fx("pk_gum-pop", 9.4, 2.0, word="Pop"),
    fx("layer-explode", 11.6, 2.2, word="Uniform", caption="Built in layers")],
  use="Comedy, playful brands, viral edits.")

S("double-exposure", "Double Exposure", C, "art", "Album-art double exposure: silhouette, double-exposed profile, prism split and a negative split.",
  "silver-bw", NOC, "drone", [
    fx("rd_silhouette", 0.2, 2.2),
    title("*inside*", 2.6, 1.6, "blur", "instrument-serif-italic", 0.14, "xl", behind=True),
    fx("rd_double-exposure", 4.4, 2.0),
    fx("pu_prism", 6.6, 2.0),
    fx("rd_negative-split", 8.8, 2.0, slant=10),
    text("two of me", 11.0, 1.4, "fade", "instrument-serif-italic", 0.84, "l"),
    fx("rd_silk-flow", 12.6, 2.2)],
  use="Album covers, poetry, introspective art.")

S("subtitles-foreign", "Foreign Film", C, "cinema", "European art-house: multi-language subtitles, anamorphic flare, split-diopter and an iris-out.",
  "kodachrome", NOC, "piano", [
    fx("rd_subtitles", 0.2, 2.4, lines=[["EN", "I came for <i>the light.</i>"], ["FR", "Je suis venu pour <i>la lumière.</i>"], ["IT", "Sono venuto per <i>la luce.</i>"]]),
    title("*la lumière*", 2.8, 1.8, "serif", "instrument-serif-italic", 0.14, "xl", behind=True),
    fx("pu_anamorphic-flare", 4.8, 2.0, label="ANAMORPHIC · 50 MM"),
    fx("sc_pan-scan", 7.0, 2.0, ratio="2.39 : 1"),
    zoom(9.2, "slow", 1.08),
    fx("pk_iris-out", 10.4, 2.2, title="fin", slate="REEL 01 · SCENE 01"),
    text("un film sans paroles", 12.8, 1.8, "fade", "instrument-serif-italic", 0.84, "m")],
  use="Cinephiles, art-house, European style.")

S("roulette-luck", "Casino Royale", C, "luxury", "High-roller casino: roulette lands, a slot-machine jackpot, dice roll and gold confetti.",
  "gold-200", NOC, "pulse", [
    fx("rd_roulette", 0.2, 2.2, land=7, call="Sept · Impair"),
    title("ALL IN", 2.6, 1.4, "punch", "abril", 0.14, "xl", behind=True),
    fx("rd_slot-machine", 4.2, 2.0, win="7", payout=777, label="Lucky Nº 07"),
    fx("rd_dice-roll", 6.4, 2.0, a=6, b=1, word="Seven"),
    zoom(8.6, "push", 1.1),
    fx("banknote", 9.6, 2.0, value="100", words="ONE *Hundred* LOOKS", serial="UN 0001 2026", bank="RESERVE OF STYLE", signature="the lead"),
    fx("confetti", 11.8, 2.4, count=140)],
  use="Luck, giveaways, luxury nightlife.")

S("glass-frosted", "Frosted Glass", C, "soft", "Spa-clean glass: frosted glass figure, fluted reveal, caustics on the floor and a floor-gloss reflection.",
  "ice-luxe", NOC, "minimal", [
    fx("pu_frosted-glass", 0.2, 2.2),
    title("*clarity*", 2.6, 1.6, "blur", "instrument-serif-italic", 0.14, "xl", behind=True),
    fx("rd_caustics", 4.4, 2.0, scale=2.2, speed=1.2),
    fx("pk_fluted-glass", 6.6, 2.0),
    text("clean lines", 8.8, 1.4, "fade", "inter-bold", 0.84, "m"),
    fx("pk_floor-gloss", 10.4, 2.2, label="Polished concrete"),
    fx("rd_lenticular", 12.8, 2.0, word="Clear", pitch=24)],
  use="Skincare, minimal brands, spa and wellness.")

S("venn-taste", "Venn of Taste", C, "editorial", "Smart explainer graphics: Venn of taste and craft, a pictogram stat, waffle chart and a radial score.",
  "soft-neutral", NOC, "pluck", [
    fx("pu_venn", 0.2, 2.2, a="Taste", b="Restraint", both="Style"),
    title("STYLE =", 2.6, 1.4, "slide", "inter-extrabold", 0.14, "l", behind=True),
    fx("pu_pictogram", 4.2, 2.0, value=70, line="judge a look in the first <i>three seconds</i>", label="Street study · 2026"),
    fx("sc_waffle-chart", 6.4, 2.0, value=88, label="would wear it again", kicker="PER 100 PEOPLE"),
    fx("sc_radial-bars", 8.6, 2.0, value=96, label="Fit score", n=40),
    text("less, but better", 10.8, 1.6, "fade", "inter-bold", 0.84, "m"),
    fx("sc_bar-reveal", 12.6, 2.2, lines=["Less,", "but", "<i>better</i>."], kicker="THE UNIFORM")],
  use="Fashion explainers, style tips, data-driven creators.")

S("flip-book-motion", "Flip Book", C, "craft", "Hand-flipped animation: flip book pages, stop-motion step print, clock wipe and a page curl.",
  "cream-fade", NOC, "tape", [
    fx("rd_flip-book", 0.2, 2.2, pages=16),
    title("frame by frame", 2.6, 1.6, "typewriter", "special-elite", 0.14, "l"),
    fx("rd_step-print", 4.4, 2.0, fps=8, line="Every frame, on purpose."),
    fx("rd_clock-wipe", 6.6, 2.0),
    fx("cs_woven-type", 8.8, 2.0, word="MADE"),
    text("made slowly", 11.0, 1.4, "fade", "special-elite", 0.84, "m"),
    fx("page-curl", 12.6, 2.2, zoom=1.4)],
  use="Animation, handmade brands, process content.")
