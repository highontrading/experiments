from dsl import S, fx, title, text, zoom, ev, cap

C = "terrace"
# anchors: 0.1 hook · "It only does" 2.6 · "That's what you think" 3.8 · "Then explain" 4.9 · "Claude edited" 5.9 · "Not me" 8.3 · "Claude#3" 9.1
A1, A2, A3, A4, A5 = "It only does", "That's what you think", "Then explain", "Claude edited", "Not me"

S("quiet-luxury-cover", "Quiet Luxury Cover", C, "luxury", "Old-money grade, her claim set huge behind her, then she becomes the cover star of a luxury magazine.",
  "old-money", cap("aesthetic", hl="#F3E9D8"), "piano", [
    fx("text-behind", 0.1, 2.3, word="LIE", left="Nº 01|THE HONEST ISSUE", right="SS / 27|DUBAI"),
    zoom(A1, "push", 1.06, 1.1),
    title("only *basics?*", A2, 1.0, "serif", "instrument-serif-italic", 0.2, "l"),
    fx("light-leak", A3, 0.9, warmth=1.1),
    fx("magazine-cover", A4, 2.1, masthead="CLAUDE", star="The Edit", issue="No. 01", date="DEC 2026", tagline="THE ENTIRE VIDEO ISSUE"),
    fx("letterbox-reveal", A5, 1.6, title="Edited by *Claude.*", kicker="NOT ME")],
  use="Fashion, lifestyle and luxury talking heads.")

S("chrome-myth-buster", "Chrome Myth Buster", C, "digital", "Cold chrome grade, an airport departure board for the myth, liquid-metal body and an AI prompt that does the edit.",
  "y2k-chrome", cap("kinetic", hl="#D7E3FF", up=True), "synth", [
    zoom("biggest", "punch", 1.16),
    fx("split-flap", A1, 1.1, word="BASICS?", status="Myth detected", flight="CL 01 · Gate 00", destination="Reality"),
    fx("rd_liquid-chrome", A3, 1.0, label="Nº 01|Edited by Claude"),
    fx("prompt-bar", A4, 2.1, prompt="Edit this entire video", reply="Done. Every cut, every frame."),
    fx("word-stamp", A5, 1.6, word="CLAUDE", top="EDITED BY", bottom="Not me · No. 001", seal="EDITED BY CLAUDE · NOT ME · ")],
  use="Tech takes, AI tools, myth-busting.")

S("perfume-campaign", "Perfume Campaign", C, "luxury", "A fragrance-ad opener, soft star-filter glints and a gold signature, like a maison campaign.",
  "cream-fade", cap("elegant", hl="#E9D8B4"), "minimal", [
    fx("pk_perfume-campaign", 0.1, 2.3, top="Maison Claude · Dubai", word="Eau de Claude", sub="Eau de Edit · 15 sec"),
    zoom(A1, "slow", 1.05, 1.1),
    title("*basics,* they said", A2, 1.0, "blur", "instrument-serif-italic", 0.2, "l"),
    fx("pk_star-filter", A3, 1.0, label="Then explain this", sub="star filter · 6 point"),
    fx("pk_gold-signature", A4, 2.1, label="EDITED BY CLAUDE|Nº 0001 · DUBAI"),
    fx("pk_champagne", A5, 1.6, title="Not me.", sub="Claude.")],
  use="Beauty, fragrance, premium brand stories.")

S("gold-leaf-truth", "Gold Leaf Truth", C, "luxury", "Warm Gold 200 film, a gilded word for the lie, glass type and a foil-embossed name card.",
  "gold-200", cap("serif-mix", hl="#E8C77A"), "piano", [
    fx("cs_gold-leaf", 0.1, 2.3, word="Lie", top="THE BIGGEST", sub="right now"),
    title("It only does *basics.*", A1, 1.1, "rise", "dm-serif", 0.2, "l"),
    fx("glass-text", A3, 1.0, word="Explain"),
    fx("rd_foil-emboss", A4, 2.1, word="Claude", meta="Hot foil|edited this entire video"),
    fx("rd_gilded-frame", A5, 1.6, title="Not me.", meta="Claude · 2026 · Dubai")],
  use="Premium personal brands, coaches, jewellery.", vol=0.1)

S("tabloid-front-page", "Tabloid Front Page", C, "editorial", "Breaking-news energy: her claim on a front page, a punch on 'basics', a score card and a correction stamp.",
  "punchy", cap("boxed", up=True), "pulse", [
    fx("press-front", 0.1, 2.3, paper="THE DAILY EDIT", headline="Biggest|*Lie*|Right Now", kicker="BREAKING", deck="Is Claude editing all hype?"),
    zoom("basics", "punch", 1.15),
    fx("rd_news-ticker", A2, 1.0, headline="It only does basics?", kicker="LIVE"),
    fx("versus", A4, 2.1, left="Me", leftVal=0, right="Claude", rightVal=100, metric="OF THIS VIDEO EDITED"),
    fx("rd_strike-replace", A5, 1.6, old="Me", word="Claude", label="CORRECTION")],
  use="Hot takes, news-style commentary, debunks.")

S("film-noir-verdict", "Film Noir Verdict", C, "cinema", "Black-and-white noir: letterboxed title, venetian-blind shadows, a case dossier and a spotlight on the culprit.",
  "noir", cap("clean", font="special-elite", hl="#F2F2F2"), "drone", [
    fx("letterbox-reveal", 0.1, 2.3, title="The Biggest *Lie*", kicker="A TERRACE MYSTERY"),
    fx("rd_venetian-blinds", A1, 1.1, title="Only basics?", num="02", kicker="EXHIBIT", foot="That's what you think"),
    fx("card-flip", A3, 1.0, title="Case closed", sub="exhibit A", caption="the editor did it", brand="CLAUDE", number="0927"),
    title("Claude *edited* this.", A4, 2.0, "typewriter", "special-elite", 0.2, "l"),
    fx("spotlight-isolate", A5, 1.6)],
  use="Storytelling, reveals, mystery hooks.", vol=0.12)

S("portra-diary", "Portra Diary", C, "film", "Kodak Portra tones, a film-leader count-in, a handwritten diary page and a polaroid keepsake ending.",
  "portra-400", cap("handwritten", hl="#FFE7C2"), "lofi", [
    fx("cs_film-leader", 0.1, 1.8, title="the biggest lie"),
    fx("pk_diary-entry", A1, 2.1, day="Monday", date="Dec 15", line1="it only does basics,", line2="that's what you think"),
    fx("film-burn", A3, 0.9),
    fx("polaroid", A4, 2.1, caption="edited by claude"),
    fx("cs_photo-corners", A5, 1.6, caption="not me. claude.")],
  use="Vlogs, diaries, personal stories.")

S("disposable-camera", "Disposable Camera", C, "film", "Flash-lit disposable look: viewfinder REC, a freeze-frame 'think again', a contact sheet and a photo-booth strip.",
  "disposable", cap("lowercase"), "tape", [
    fx("pu_viewfinder-rec", 0.1, 2.0),
    zoom("basics", "punch", 1.12),
    fx("freeze-frame", A2, 1.0, label="THINK AGAIN"),
    fx("rd_contact-sheet", A4, 2.1, note="all edited by claude", roll="ROLL 01"),
    fx("polaroid", A5, 1.6, caption="not me — claude, dec '26")],
  use="Casual vlogs, behind the scenes, friends content.")

S("swiss-grid", "Swiss Grid", C, "art", "International-style typography: a stacked headline, Bauhaus shapes, type that wraps the frame and a bento stat grid.",
  "clean-neutral", cap("minimal", font="inter-bold", up=True), "minimal", [
    fx("sc_headline-stack", 0.1, 2.3, lines=["Claude editing.", "The biggest lie.", "Right now."], deck="A rooftop statement", dateline="Dubai, 12.15"),
    fx("pu_bauhaus-shapes", A1, 1.1, word="BASICS", caption="It only does basics."),
    text("that's what you think, right?", A2, 1.0, "fade", "inter-bold", 0.2, "m"),
    fx("rd_letter-window", A4, 2.1, word="EDITED", foot="Claude|this entire video"),
    fx("sc_bento-grid", A5, 1.6, stat="100%", statLabel="edited by Claude", word="Not me.", wordSub="Claude.", swatch="#E4572E", swatchName="Vermilion")],
  use="Design, architecture, clean explainers.")

S("blush-editorial", "Blush Editorial", C, "soft", "Blush film tones, a vertical magazine title, pro-mist glow, lace frame and a wax-seal sign-off.",
  "blush-film", cap("aesthetic", hl="#F7D9D9"), "piano", [
    fx("pk_vertical-title", 0.1, 2.3, title="The|Lie", spine="THE HONEST ISSUE — Nº 01"),
    title("it only does *basics*", A1, 1.1, "blur", "instrument-serif-italic", 0.2, "l"),
    fx("pk_pro-mist", A3, 1.0, steps=["1/8", "1/4", "1/2"]),
    fx("pk_lace-frame", A4, 2.1, tag="edited by Claude"),
    fx("pk_wax-seal", A5, 1.6, mono="C", ring="EDITED BY CLAUDE · NOT ME · ", caption="Not me.|Claude.")],
  use="Beauty, soft lifestyle, feminine brands.")

S("mood-board-muse", "Mood Board Muse", C, "craft", "Pinterest mood board come alive: pinned notes, washi tape, a sticky note and a paper-collage cut-out of her.",
  "cream-fade", cap("serif-mix"), "pluck", [
    fx("pk_mood-board", 0.1, 2.3, note1="the biggest lie", note2="right now", card="Claude|edit Nº 01"),
    fx("pk_washi-tape", A1, 1.1, words=["only", "basics?", "Nº 01 — the big lie"]),
    fx("pk_sticky-note", A2, 1.0, line1="that's what", line2="you think,", line3="right?"),
    fx("cs_paper-collage", A4, 2.1),
    fx("pk_postage-stamp", A5, 1.6, value="01", caption="Edited by Claude", city="Dubai")],
  use="Creators, designers, inspiration content.")

S("creator-receipts", "Creator Receipts", C, "creator", "The comment-section edit: a doubter's comment, a question box, a DM thread and a like burst.",
  "creator-pop", cap("blob-white"), "bouncy", [
    fx("comment-drop", 0.1, 2.2, word="lie", handle="@everyone", avatarText="E"),
    fx("question-box", A1, 1.1, prompt="does Claude only do basics?", answer="watch this", handle="@terrace.talks"),
    fx("dm-chat", A3, 2.4, name="Skeptic", msg1="it only does basics", msg2="explain this then", reply="Claude edited this entire video."),
    zoom("video", "punch", 1.12),
    fx("like-burst", A5, 1.6, count=100000)],
  use="Replying to comments, creator debates.")

S("pixel-dream", "Pixel Dream", C, "digital", "Cool digital grade, a pixel-build reveal, a cipher decoding 'BASICS', a dynamic-island alert and a code editor.",
  "cool", cap("pixel", hl="#9FE2FF"), "synthwave", [
    fx("pu_pixel-reveal", 0.1, 1.8),
    fx("pu_cipher-decode", A1, 1.1, word="BASICS", key="C1·A0·DE"),
    fx("ls_software-update", A3, 1.0, app="Claude", ver="explain this", size="1 video"),
    fx("pu_code-editor", A4, 2.1, file="entire_video.edit", color="#9FE2FF"),
    fx("pu_lock-screen", A5, 1.6, date="Monday, December 15", app="Claude", msg="Edited this entire video. Not me.")],
  use="Tech, gaming, AI and coding content.")

S("riviera-boarding", "Riviera Boarding", C, "luxury", "Riviera summer tones, a first-class boarding pass, a plane-window view and a ticket-stub reveal.",
  "riviera", cap("elegant"), "pluck", [
    fx("rd_boarding-pass", 0.1, 2.3, **{"from": "DXB"}, fromCity="Dubai", to="LIE", toCity="The Biggest Lie", flight="CL 001", date="15 DEC", gate="NOW", seat="1A"),
    title("only *basics?*", "basics", 1.2, "slide", "dm-serif", 0.2, "l"),
    fx("pk_plane-window", A3, 1.0, seat="1A", label="Then explain · this"),
    fx("cs_unboxing-title", A4, 2.1, kicker="NEW IN", title="Claude Edited", foot="THIS ENTIRE VIDEO"),
    fx("pk_roller-shutter", A5, 1.6, line1="not me.", word="Claude", line3="now open")],
  use="Travel, holiday, luxury lifestyle.")

S("dark-academia", "Dark Academia", C, "art", "Library-lamp grade, a dictionary definition of 'lie', a borrowed library card, a book page and an ex-libris stamp.",
  "dark-academia", cap("elegant", font="dm-serif"), "piano", [
    fx("pu_definition", 0.1, 2.3, word="lie", phon="/laɪ/", pos="noun", **{"def": "Claude editing, right now."}),
    fx("ls_library-card", A1, 1.1, title="Only Basics", call="CL-001"),
    fx("cs_book-page", A3, 1.0, head="Then explain this.", folio="p. 47", caption="Chapter II"),
    fx("rd_drop-cap", A4, 2.1, cap="C"),
    fx("ls_ex-libris", A5, 1.6, name="Claude", line="edited this entire video")],
  use="Education, books, thoughtful essays.")

S("opening-credits", "Opening Credits", C, "cinema", "Teal-orange feature grade with studio credits, an anamorphic squeeze, a focus pull and a velvet-curtain finale.",
  "teal-orange", cap("rise"), "drone", [
    fx("rd_opening-credits", 0.1, 2.3, studio="Terrace Pictures", presents="presents", by="a film edited by", name="Claude"),
    fx("cs_anamorphic-squeeze", A1, 1.1, lens="2x", ratio="2.39:1"),
    fx("rack-focus", A3, 1.0),
    title("Claude edited *this entire video.*", A4, 2.0, "serif", "instrument-serif", 0.2, "l"),
    fx("rd_velvet-curtain", A5, 1.6, kicker="NOT ME", title="Claude.")],
  use="Trailers, launches, cinematic intros.", vol=0.12)

S("zine-ransom", "Zine Ransom Note", C, "craft", "Photocopied zine aesthetic: cut-out ransom letters, a xerox pass, scrawled words and a label-maker strip.",
  "polaroid", cap("marker"), "tape", [
    fx("ransom-cut", 0.1, 2.2, line1="BIGGEST", line2="LIE"),
    fx("cs_photocopy", A1, 1.1, label="COPY 1 OF 1"),
    fx("sketch-words", A3, 1.0, line1="explain", line2="this."),
    fx("cs_scribble-out", A4, 2.1),
    fx("rd_label-maker", A5, 1.6, word="NOT ME")],
  use="Punk, music, alt and indie creators.")

S("neon-rooftop", "Neon Rooftop", C, "digital", "Daylight turned to neon: glowing tube words around her, a traced glow outline, marquee bulbs and searchlights.",
  "cyberpunk", cap("neon", hl="#FF4FD8"), "synthwave", [
    fx("neon-sign", 0.1, 2.2, left="biggest", right="lie"),
    zoom("basics", "pulse", 1.1),
    fx("glow-outline", A2, 1.0),
    fx("rd_marquee-bulbs", A4, 2.1, word="CLAUDE", top="EDITED BY", bottom="THIS ENTIRE VIDEO"),
    fx("pu_searchlights", A5, 1.6)],
  use="Nightlife, music, bold launches.")

S("old-hollywood", "Old Hollywood", C, "cinema", "Warm black-and-white with a projector title, an iris-out, a clapperboard and a 'FIN' chapter card.",
  "warm-bw", cap("elegant", hl="#EADBB8"), "piano", [
    fx("rd_projector", 0.1, 2.2, title="The Biggest|Lie", sub="Right now"),
    fx("pk_iris-out", A1, 1.1, title="Only basics?", slate="SCENE 2"),
    fx("rd_clapperboard", A3, 1.0, prod="THE EDIT", roll="01", scene="3", take="1", director="CLAUDE", camera="A", date="12.15.26"),
    title("edited by *Claude*", A4, 2.0, "fade", "serif-italic", 0.2, "l"),
    fx("rd_chapter-card", A5, 1.6, numeral="FIN", title="Not me. Claude.", kicker="THE END")],
  use="Story-led reels, nostalgia, film lovers.")

S("fashion-week-press", "Fashion Week Press", C, "street", "Front-row energy: a press badge, paparazzi flashes, a fitting room, a red-carpet sweep and lookbook credits.",
  "airy", cap("stack"), "pulse", [
    fx("rd_press-badge", 0.1, 2.2, role="PRESS", name="The Biggest Lie", event="Dubai Edit Week", id="001"),
    fx("rd_paparazzi", A1, 1.1, label="ONLY BASICS?", sub="flash · flash"),
    fx("pk_fitting-room", A3, 1.0, plaque="Explain this"),
    fx("rd_red-carpet", A4, 2.1),
    fx("pk_lookbook-number", A5, 1.6, look="01", season="SS / 27 · EDITED BY CLAUDE", credits="TOP|Ivory bustier;TROUSER|White wide-leg;EDIT|Claude;NOT|Me")],
  use="Fashion, events, outfit reels.")

S("mint-explainer", "Mint Explainer", C, "creator", "Fresh mint grade and a clean Q&A: interview card, a compare table, a raw-vs-edit slider and a verified tick.",
  "mint", cap("underline", hl="#2EC4A6"), "pluck", [
    fx("sc_interview-qa", 0.1, 2.3, kicker="Q&A", q="Is Claude editing a lie?", a="The biggest one, right now."),
    fx("pk_compare-table", A1, 1.1, them="Basics", us="This"),
    text("that's what you think, right?", A2, 1.0, "rise", None, 0.2, "m"),
    fx("pu_before-after", A4, 2.1, before="Raw", after="Claude", beforeMeta="unedited", afterMeta="entire video"),
    fx("pk_verified", A5, 1.6, name="Claude", sub="Editor of this video")],
  use="Explainers, tutorials, product demos.")

S("impact-certified", "Impact Certified", C, "street", "Loud and urgent: a number slam, a manga impact frame, spray-stencil type, kinetic words and a blade slice.",
  "bleach-bypass", cap("red-hot"), "trap", [
    fx("number-slam", 0.1, 2.0, value="#1", caption="biggest lie", sub="right now"),
    fx("impact-frame", A1, 1.1),
    fx("rd_scratch-off", A2, 1.0, word="THINK", sub="that's what you", top="CERTIFIED", hint="scratch"),
    fx("kinetic-type", A4, 2.1, words=["Claude", "EDITED", "this", "ENTIRE"]),
    fx("blade-slice", A5, 1.6, ticker="NOT ME — CLAUDE — ")],
  use="Hype, hot takes, sports and fitness.", vol=0.13)

S("golden-hour-sunday", "Golden Hour Sunday", C, "soft", "Sunset gold on skin, a golden-hour timer, light rays, drifting butterflies and a blooming peony.",
  "golden-hour", cap("aesthetic", hl="#FFE2B0"), "lofi", [
    fx("pk_golden-hour", 0.1, 2.0, label="golden hour", **{"from": "17:42"}, to="18:10"),
    title("only *basics?*", A1, 1.1, "rise", "instrument-serif-italic", 0.2, "l"),
    fx("light-rays", A3, 1.0, warmth=1.2),
    fx("pk_butterflies", A4, 2.1),
    fx("pk_peony-bloom", A5, 1.6, label="not me", sub="claude.")],
  use="Lifestyle, wellness, slow living.")

S("tarot-reading", "Tarot Reading", C, "art", "Mystic espresso grade: the lie drawn as a tarot card, a crossword clue, dice and a constellation of her name.",
  "espresso", cap("magazine"), "drone", [
    fx("rd_tarot-card", 0.1, 2.3, numeral="XVI", title="The Lie"),
    fx("pk_crossword", A1, 1.1, word="BASICS", clue="A rosy glow (5)", num="7"),
    fx("rd_dice-roll", A3, 1.0, a=6, b=6, word="EXPLAIN"),
    fx("pu_constellation", A4, 2.1, name="Claude", meta="edited this entire video"),
    fx("rd_halo", A5, 1.6)],
  use="Astrology, spirituality, playful storytelling.")

S("gallery-placard", "Gallery Placard", C, "art", "Museum-white restraint: a gallery placard, an archival print, a marble statue and a plinth label.",
  "natural", cap("minimal"), "minimal", [
    fx("rd_gallery-placard", 0.1, 2.3, artist="Claude", year="2026", medium="The biggest lie,|right now", lot="Nº 01"),
    fx("sc_gallery-print", A1, 1.1, title="Only Basics", meta="Archival pigment print", ed="1/1"),
    fx("pk_marble-statue", A3, 1.0, title="Explain This", meta="Marble, 2026"),
    fx("sc_hairline-border", A4, 2.1, fig="Fig. 3", caption="Claude edited this entire video."),
    fx("sc_plinth", A5, 1.6, placard="Not me. — Claude")],
  use="Art, design, curated personal brands.")

S("vhs-confession", "VHS Confession", C, "film", "Home-video confession tape: VHS date stamp, a rewind, rolling-shutter REC and an old CRT TV.",
  "vhs", cap("mono-code", hl="#FFFFFF"), "tape", [
    fx("vhs", 0.1, 2.2, date="DEC 15 2026"),
    fx("rewind", A1, 1.1),
    fx("rd_rolling-shutter", A2, 1.0, label="REC"),
    fx("retro-tv", A4, 2.1),
    fx("cs_projector-stall", A5, 1.6)],
  use="Throwbacks, confessions, storytimes.")

S("kinetic-poster", "Kinetic Poster", C, "street", "Poster typography in motion: cascading 'LIE', an outline-to-fill word, a speed ramp, echo type and sliced letters.",
  "vivid", cap("single-word", hl="#FF5A1F"), "trap", [
    fx("cascade-type", 0.1, 2.0, word="LIE"),
    fx("outline-fill", A1, 1.1, word="BASICS?"),
    fx("speed-ramp", A3, 1.0, fast=3.2),
    fx("rd_echo-type", A4, 2.1, word="CLAUDE", echoes=6),
    fx("rd_slice-type", A5, 1.6, word="NOT ME")],
  use="Music, sport, high-energy ads.", vol=0.13)

S("fluted-glass-spa", "Fluted Glass Spa", C, "luxury", "Ice-luxe grade seen through fluted glass, frosted panes, a glass figure, a museum vitrine and a vanity mirror.",
  "ice-luxe", cap("blur-in"), "minimal", [
    fx("pk_fluted-glass", 0.1, 2.0, ribs=24),
    fx("pu_frosted-glass", A1, 1.1),
    fx("pu_glass-figure", A3, 1.0, label="explain this"),
    fx("sc_glass-vitrine", A4, 2.1, no="Nº 01", title="Claude Edited", meta="This entire video · 2026"),
    fx("pk_vanity-mirror", A5, 1.6, plaque="Not me.")],
  use="Skincare, spa, interiors, premium tech.")

S("comic-strip", "Comic Strip", C, "craft", "Pop-comic pages: a speech bubble 'LIE!', a halftone portrait, a pop-art quad and a bubble-gum pop.",
  "kodachrome", cap("comic"), "bouncy", [
    fx("pk_comic-bubble", 0.1, 2.0, word="BIG|LIE!"),
    zoom("basics", "punch", 1.15),
    fx("pk_halftone-portrait", A2, 1.0, label="THINK?"),
    fx("pu_pop-art-quad", A4, 2.1, labels=["CLAUDE", "EDITED", "THIS", "VIDEO"]),
    fx("pk_gum-pop", A5, 1.6, word="NOT ME")],
  use="Comedy, kids, playful brands.")

S("crimson-alert", "Crimson Alert", C, "cinema", "Thriller red grade: a negative split, a target lock on the myth, thermal vision and a system alert ending.",
  "crimson-noir", cap("clean", up=True, hl="#E63946"), "drone", [
    fx("rd_negative-split", 0.1, 1.8),
    fx("rd_target-lock", A1, 1.1, label="MYTH", subject="BASICS", conf="0.02"),
    fx("rd_thermal-vision", A3, 1.0, temp=41, tag="HOT TAKE"),
    fx("rd_silhouette", A4, 2.1),
    fx("rd_system-alert", A5, 1.6, title="Not me.", body="Claude edited this entire video.", no="Deny", yes="Accept")],
  use="Thrillers, exposés, dramatic reveals.")

S("luggage-tag-travel", "Luggage Tag Travel", C, "craft", "Superia travel film with a luggage tag, a sealed envelope, a passport page, an origami fold and a pop-up card.",
  "superia", cap("handwritten"), "pluck", [
    fx("cs_luggage-tag", 0.1, 2.0, word="LIE", sub="DXB → right now"),
    fx("pk_envelope", A1, 1.1, label="only basics?", word="Open"),
    fx("pk_plane-window", A2, 1.0, seat="1A", label="that's what · you think"),
    fx("rd_origami-fold", A4, 2.1, word="CLAUDE", caption="edited this entire video"),
    fx("pk_pop-up-card", A5, 1.6, cover="Not me", inside="Claude.", note="with love")],
  use="Travel diaries, gifting, wanderlust.")

S("hologram-future", "Hologram Future", C, "digital", "Sci-fi interface: she turns hologram, a wireframe scan, face unlock, an x-ray pass and a 3D-printed rebuild.",
  "cool", cap("glow-word", hl="#7FE9FF"), "synth", [
    fx("hologram", 0.1, 2.0),
    fx("pu_wireframe-scan", A1, 1.1),
    fx("rd_face-unlock", A3, 1.0, label="Explain this", done="Verified"),
    fx("xray-scan", A4, 2.1),
    fx("pu_3d-print", A5, 1.6, layers=40)],
  use="Future tech, AI, product launches.")

S("ballet-pastel", "Ballet Pastel", C, "soft", "Pastel ballet softness: iced script, a daisy chain, pearl type, a heart locket and falling petals.",
  "pastel", cap("aesthetic", hl="#F4C6D7"), "piano", [
    fx("ls_velvet-script", 0.1, 2.0, word="lie"),
    fx("pk_daisy-chain", A1, 1.1, count=14),
    fx("pk_cast-shadow-type", A2, 1.0, word="think"),
    fx("pk_locket", A4, 2.1, monogram="C", inscription="edited this entire video"),
    fx("pk_petal-fall", A5, 1.6)],
  use="Soft girl, beauty, weddings.")

S("directors-monitor", "Director's Monitor", C, "cinema", "A cinematographer's monitor: call sheet, timecode jog, focus peaking, raw-vs-cut split screen and a matte box.",
  "cinematic", cap("clean", font="plex-mono-medium"), "pulse", [
    fx("sc_call-sheet", 0.1, 2.2, talent="Her"),
    fx("sc_timecode-jog", A1, 1.1),
    fx("sc_focus-peaking", A3, 1.0, dist="2.4 m", lens="50 mm"),
    fx("split-screen", A4, 2.1, labelA="RAW", labelB="CLAUDE CUT"),
    fx("sc_matte-box", A5, 1.6)],
  use="Filmmakers, BTS, gear and craft content.")

S("lipstick-confession", "Lipstick Confession", C, "luxury", "Rose beauty grade, the lie written in lipstick, a compact mirror, a brush stroke, wax drips and a gift box.",
  "rose", cap("serif-mix", hl="#C2185B"), "lofi", [
    fx("pk_lipstick-script", 0.1, 2.0, word="lie", shade="Nº 01 Truth"),
    fx("pk_compact-mirror", A1, 1.1, monogram="C"),
    fx("pk_brush-stroke", A3, 1.0, word="explain", label="this."),
    fx("rd_wax-drip", A4, 2.1, word="Claude", label="edited this entire video"),
    fx("pk_gift-box", A5, 1.6, tag="not me. claude.")],
  use="Beauty, makeup, fashion confessions.")

S("riso-screenprint", "Riso Screenprint", C, "art", "Two-colour print shop: a screenprint pass, a duotone proof, a dot wipe, a paint drip and a stripe wipe.",
  "sunset-pop", cap("kinetic", font="archivo-black"), "bouncy", [
    fx("rd_screenprint", 0.1, 2.0, label="LIE · 01|Ink on ivory"),
    fx("pu_duotone", A1, 1.1, label="BASICS", proof="PROOF 2"),
    fx("pu_dot-wipe", A3, 1.0, label="EXPLAIN"),
    fx("pk_paint-drip", A4, 2.1, word="CLAUDE", label="edited this"),
    fx("pk_stripe-wipe", A5, 1.4, angle=30)],
  use="Artists, posters, bold creative brands.")

S("typewriter-letter", "Typewriter Letter", C, "editorial", "A typed letter in matte tones: typewriter lines, a telegram, a highlighter pass, redacted file and a fortune cookie.",
  "matte", cap("typewriter", font="special-elite"), "piano", [
    fx("typewriter", 0.1, 2.2, line1="Claude editing:", line2="the biggest lie.", tag="DRAFT 1"),
    fx("ls_telegram", A1, 1.1, to="EVERYONE", no="001"),
    fx("marker-highlight", A3, 1.0, line1="then explain", line2="this.", mark1="explain", mark2="this"),
    fx("rd_redacted", A4, 2.1, file="WHO EDITED THIS"),
    fx("ls_fortune-cookie", A5, 1.6, line="Not me. Claude.", lucky="1 · 15 · 26")],
  use="Writers, newsletters, storytelling.")

S("architectural-luxe", "Architectural Luxe", C, "luxury", "Nordic calm and architecture: an arch frame, a diagonal split, expanding tracking, a floating card and a wayfinding sign.",
  "nordic", cap("minimal", up=True, font="archivo-expanded"), "minimal", [
    fx("pu_arch-frame", 0.1, 2.0, caption="the biggest lie, right now"),
    fx("sc_diagonal-split", A1, 1.1),
    fx("pu_tracking-expand", A3, 1.0, word="EXPLAIN"),
    fx("sc_float-card", A4, 2.1),
    fx("pu_wayfinder", A5, 1.6, left="Me", leftSub="not this", right="Claude", rightSub="edited this")],
  use="Real estate, architecture, interiors.")

S("hype-strobe", "Hype Strobe", C, "street", "Gritty bleach grade with a camera shake, a zoom-through, a hype gauge, strobing clones and a shockwave.",
  "bleach-bypass", cap("tall-single"), "trap", [
    fx("camera-shake", 0.1, 1.6, intensity=1.2, label="LIE"),
    fx("zoom-through", A1, 1.0),
    fx("rd_speed-gauge", A2, 1.0, value=99, max=100, label="HYPE"),
    fx("strobe-clones", A4, 2.1),
    fx("shockwave", A5, 1.2)],
  use="Fitness, sport, hype edits.", vol=0.14)

S("linen-and-ink", "Linen and Ink", C, "craft", "Sage linen tones, brush calligraphy, a linocut print, charcoal, a gesture sketch with signature and a drying line.",
  "sage", cap("aesthetic", font="caveat"), "pluck", [
    fx("cs_calligraphy", 0.1, 2.0),
    fx("cs_linocut", A1, 1.1, edition="1/20", title="Only Basics"),
    fx("cs_charcoal", A3, 1.0),
    fx("cs_gesture-sketch", A4, 2.1, sig="Claude"),
    fx("cs_drying-line", A5, 1.6, mark="not me")],
  use="Illustrators, makers, slow craft.")

S("stage-show", "Stage Show", C, "cinema", "Showtime: an applause sign, a hanging marquee, a velvet rope, a reserved sign and a prize rosette.",
  "low-key", cap("karaoke"), "pulse", [
    fx("ls_applause-sign", 0.1, 1.8, word="LIE"),
    fx("pk_hanging-sign", A1, 1.1, kicker="TONIGHT", word="Basics?", foot="only"),
    fx("ls_velvet-rope", A2, 1.0, tag="VIP"),
    fx("ls_reserved-sign", A4, 2.1, top="RESERVED FOR", word="Claude", sub="editor of this video"),
    fx("pk_prize-rosette", A5, 1.6, top="BEST EDIT", bottom="CLAUDE")],
  use="Events, comedy, announcements.")

S("data-receipt", "Data Receipt", C, "creator", "Numbers do the talking: a receipt, one-star review, a progress ring, a KPI tile and a follower counter.",
  "clean-neutral", cap("boxed"), "minimal", [
    fx("pu_receipt", 0.1, 2.2, store="THE EDIT CO."),
    fx("rating-stars", A1, 1.1, score=1.0, reviews="“only basics”", product="Claude editing"),
    fx("progress-ring", A3, 1.0, value=100, label="edited", sub="by Claude"),
    fx("kpi-tile", A4, 2.1, label="VIDEO EDITED", value="100", unit="%", delta="+100"),
    fx("follower-counter", A5, 1.6, handle="@claude", **{"from": 0}, to=100000, label="believers")],
  use="Results, business, growth content.")

S("chalkboard-cafe", "Chalkboard Café", C, "craft", "Warm café board: a chalk menu special, a letter board, a mug label, latte art and a recipe card.",
  "warm", cap("handwritten", hl="#FFF3C4"), "lofi", [
    fx("cs_chalk-menu", 0.1, 2.0, header="Today's Special", word="The Lie", price="free"),
    fx("cs_letter-board", A1, 1.1, line1="ONLY", line2="BASICS?"),
    fx("cs_mug-label", A3, 1.0, word="explain", line="this.", num="01"),
    fx("cs_latte-art", A4, 2.1),
    fx("ls_recipe-card", A5, 1.6, title="The Edit", meta="serves 1 · by Claude")],
  use="Food, cafés, cosy brands.")

S("sticker-sheet", "Sticker Sheet", C, "creator", "Y2K sticker fun: a sticker pack, emoji rain, foil balloons, a sticker outline of her and a story frame.",
  "vivid", cap("bounce"), "bouncy", [
    fx("sticker-pack", 0.1, 2.0, star="LIE", pill="right now", seal="Nº1"),
    fx("emoji-rain", A1, 1.1),
    fx("pk_foil-balloons", A2, 1.0, word="THINK"),
    fx("sticker-outline", A4, 2.1, border=18),
    fx("pk_story-frame", A5, 1.6, handle="@claude", time="now", sticker="not me")],
  use="Gen-Z, stories, playful brands.")

S("atelier", "Atelier", C, "luxury", "Couture atelier: a sewing pattern, hand-stitched type, a fabric flag, woven letters and a business card.",
  "matte-cocoa", cap("elegant"), "piano", [
    fx("pk_sewing-pattern", 0.1, 2.2, title="The Lie", code="Nº 001", size="ONE SIZE"),
    fx("rd_stitch-type", A1, 1.1, word="basics", label="hand-stitched"),
    fx("pk_hanging-sign", A3, 1.0, kicker="Then", word="explain", foot="this · atelier hours"),
    fx("cs_woven-type", A4, 2.1, word="CLAUDE"),
    fx("pk_business-card", A5, 1.6, name="Claude", role="Editor", handle="not me", mono="C")],
  use="Fashion design, tailoring, handmade luxury.")

S("dutch-angle-drama", "Dutch Angle Drama", C, "cinema", "Moody tension: a Dutch tilt, a vertigo dolly zoom, a double take, a clone trail and a blow-away exit.",
  "moody", cap("clean", up=True), "drone", [
    fx("pk_dutch-angle", 0.1, 2.0, angle=12),
    fx("dolly-zoom", A1, 1.1),
    fx("cs_double-take", A3, 1.0),
    fx("clone-trail", A4, 2.1, echoes=5, label="EDITED"),
    fx("blow-away", A5, 1.6, outro="Claude.")],
  use="Plot twists, drama, storytelling hooks.")

S("botanical-greenhouse", "Botanical Greenhouse", C, "soft", "Fuji greens among the olive trees: a growing plant, a soft breeze, fireflies, soap bubbles and drifting clouds.",
  "fuji-green", cap("aesthetic", hl="#DDEBC8"), "pluck", [
    fx("sc_plant-grow", 0.1, 2.0),
    fx("cs_breeze", A1, 1.1),
    fx("pu_fireflies", A3, 1.0, count=40),
    fx("pu_soap-bubbles", A4, 2.1),
    fx("pk_cloud-drift", A5, 1.6)],
  use="Nature, wellness, gardening, calm content.")

S("auction-house", "Auction House", C, "luxury", "Matte-black auction: a lot card, a luxury price tag, a banknote, a monogram wall and a gloss sweep.",
  "matte-black", cap("magazine"), "minimal", [
    fx("rd_auction-lot", 0.1, 2.2, lot="001", title="The Biggest Lie", sub="Claude editing, right now", cur="$"),
    fx("price-tag", A1, 1.1, brand="CLAUDE", item="Basics", detail="only", price="0", currency="$", season="SS27"),
    fx("banknote", A3, 1.0, value="1", words="ONE *Entire* VIDEO", serial="CL 0001 2026", bank="RESERVE OF EDITS", signature="Claude"),
    fx("rd_crown-drop", A4, 2.1, caption="Lot 1|Claude edited"),
    fx("rd_gloss-sweep", A5, 1.6, label="Claude.")],
  use="Luxury, collectibles, pricing and value.")

S("podcast-clip", "Podcast Clip", C, "creator", "Audio-first clip: a voice note, a podcast player, now-listening card, an equaliser and a now-playing ending.",
  "matte", cap("fill-sweep"), "pulse", [
    fx("voice-note", 0.1, 2.0, **{"from": "Her"}, total=15, time="now"),
    fx("ls_podcast-player", A1, 1.1, show="The Edit", ep="EP 01", title="It only does basics?"),
    fx("ls_waveform-print", A3, 1.0, title="Then explain", no="EP 01", caption="Claude, on the record"),
    fx("rd_equalizer", A4, 2.1, label="EDITED BY CLAUDE", bpm=120),
    fx("rd_now-playing", A5, 1.6, title="Not me.", artist="Claude", len=15)],
  use="Podcasts, interviews, voice-led clips.")

S("tilt-shift-world", "Tilt-Shift World", C, "art", "Ektachrome miniature world: tilt-shift, a tiny-me scale figure, a kaleidoscope, giant scale and a cube turn.",
  "ektachrome", cap("slide-up"), "bouncy", [
    fx("pk_tilt-shift-miniature", 0.1, 2.0),
    fx("pu_tiny-me", A1, 1.1, title="Only basics?", heightCm="2"),
    fx("pu_kaleidoscope", A3, 1.0, wedges=8),
    fx("giant-scale", A4, 2.1),
    fx("pu_cube-turn", A5, 1.6)],
  use="Travel, cities, surreal playful edits.")

S("anagram-wordplay", "Anagram Wordplay", C, "editorial", "Clever type games in a soft-neutral grade: an anagram, letter tiles, a word morph, synonyms and a font shuffle.",
  "soft-neutral", cap("serif-mix", hl="#1F3A5F"), "pluck", [
    fx("pk_anagram", 0.1, 2.0, **{"from": "CLAUDE"}, to="A CLUED"),
    fx("pk_letter-tiles", A1, 1.1, word="BASICS", score="12"),
    fx("pu_word-morph", A3, 1.0, **{"from": "basic"}, to="iconic"),
    fx("ls_synonyms", A4, 2.1, key="edited", words=["cut", "graded", "crafted", "finished"], chosen=2),
    fx("cs_composing-stick", A5, 1.6, word="CLAUDE")],
  use="Writers, brands, clever hooks.")
