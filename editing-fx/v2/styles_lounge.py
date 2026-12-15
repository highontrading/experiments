from dsl import S, fx, title, text, zoom, ev, cap

C = "lounge"
# Seated on a green sofa under a lamplit gallery wall. Head ≈ y 0.42; the wall of frames fills the top third.
# anchors (output s): hook 0.1 · "the best thing" 1.0 · "just take a moment" 2.4 · "step back" 3.3 · "really look" 4.5
#   "bigger picture" 5.1 · "We get so" 5.9 · "caught up" 6.5 · "daily rush" 7.1 · "we forget" 8.4 · "appreciate" 9.0
#   "where we are" 9.4 · "So just take" 10.4 · "take it easy" 11.1 · "and breathe" 12.3 · end ~13.3 (hold_end)
BT, MO, SB, RL, BP = "the best thing", "just take a moment", "step back", "really look", "bigger picture"
WG, CU, DR, WF, AP, WA = "We get so", "caught up", "daily rush", "we forget", "to appreciate", "where we are"
SJ, TE, BR = "So just take", "take it easy", "and breathe"

# ------------------------------------------------------------------ cosy & mindful
S("lamp-hour", "Lamp Hour", C, "cosy", "Tungsten lamplight: the lamp blooms on, a steam-script 'unwind', a candle timer and a slow breath.",
  "tungsten", cap("aesthetic", hl="#FFC58A"), "lofi", [
    fx("ls_lamp-bloom", 0.1, 2.1),
    title("take a *moment*", MO, 1.4, "blur", "instrument-serif-italic", 0.2, "l"),
    fx("ls_steam-script", BP, 1.5, word="step back"),
    zoom(DR, "slow", 1.08),
    fx("ls_candle-timer", AP, 1.3, **{"from": 60, "to": 5}, label="MIN TO YOURSELF"),
    fx("ls_velvet-script", BR, 1.8, word="breathe")],
  use="Wellness, slow living, evening routines.")

S("slow-sunday", "Slow Sunday", C, "cosy", "A Sunday-paper pace: a cushion-stitched word, a fortune cookie, a recipe card for calm and a throw-blanket close.",
  "portra-400", cap("lowercase", font="instrument-serif"), "piano", [
    fx("ls_cushion-stitch", 0.1, 2.1, word="slow"),
    text("just take a moment", MO, 1.6, "fade", "instrument-serif-italic", 0.2, "m"),
    fx("ls_fortune-cookie", BP, 1.5, line="The answer is in the <i>bigger picture.</i>", lucky="05 · 08 · 12 · 21"),
    fx("ls_recipe-card", DR, 1.3, title="a slower day", meta="SERVES 1 · READY IN ONE BREATH", items=["1 deep breath", "a step back", "a long look around", "no rush, ever"]),
    fx("ls_throw-blanket", TE, 2.0, tag="Take it easy", tag2="SUNDAY · Nº 01")],
  use="Self-care, Sunday resets, gentle advice.")

S("candle-confession", "Candle Confession", C, "cosy", "Low candlelight at 1850 K, voice ripples on the key line, a spotlight and an ember 'breathe'.",
  "espresso", cap("glow-word", hl="#FFB070"), "drone", [
    fx("ls_candlelight", 0.1, 2.1, kelvin=1700),
    zoom(MO, "push", 1.06),
    fx("ls_voice-ripples", BP, 1.5),
    ev("spotlight", DR, dur=1.4, x=0.5, y=0.42, size=0.42, darkness=0.6),
    fx("ls_shade-type", AP, 1.3, word="NOW"),
    title("and *breathe*", BR, 1.8, "glow", "instrument-serif-italic", 0.24, "xl")],
  use="Late-night thoughts, confessions, journaling.")

S("tea-ceremony", "Tea Ceremony", C, "cosy", "Sage-green calm: a timer for the steep, ice-cube 'chill', a library card and a wall decal.",
  "sage", cap("rise", font="dm-serif"), "pluck", [
    fx("ls_ice-cube", 0.1, 2.1, word="pause"),
    fx("pu_hourglass", SB, 1.0, label="Step back", **{"from": 60, "to": 0}),
    title("the bigger *picture*", BP, 1.3, "serif", "instrument-serif", 0.2, "l"),
    fx("ls_library-card", DR, 1.3, title="The Art of Stepping Back", call="158.1 BRE", stamps=["MON", "WED", "SUN"]),
    fx("ls_wall-decal", TE, 2.0, word="take it easy")],
  use="Mindfulness, tea rituals, wellness channels.")

S("rain-on-the-window", "Rain on the Window", C, "cosy", "Rain-streaked glass and a cool night-blue grade; breath-slow push-ins and a soft rack-focus finish.",
  "night-blue", cap("blur-in", font="instrument-serif"), "drone", [
    fx("rd_rain-glass", 0.1, 2.1),
    zoom(MO, "slow", 1.07),
    ev("rack_focus", SB, dur=1.0, direction="in", amount=8),
    text("we forget where we are", WF, 1.6, "blur", "instrument-serif-italic", 0.2, "m"),
    fx("ls_lamp-beam", SJ, 1.0),
    title("breathe", BR, 1.8, "blur", "instrument-serif-italic", 0.22, "xl")],
  use="Rainy-day vlogs, calm and sleep content.")

S("reading-nook", "Reading Nook", C, "cosy", "Dark-academia study: book spines spell the message, a hardcover chapter, an ex-libris plate and bookends.",
  "dark-academia", cap("elegant", hl="#D9B26F"), "piano", [
    fx("ls_hardcover", 0.1, 2.1, kicker="A short book on", title="Slowing Down", sub="Chapter One", spine="SLOWING DOWN · CH. 01"),
    fx("ls_book-spines", SB, 1.0, words=["STEP", "BACK", "LOOK", "UP"]),
    text("the *bigger* picture", BP, 1.3, "fade", "instrument-serif-italic", 0.2, "m"),
    fx("ls_ex-libris", DR, 1.3, name="The Daily Rush", line="Nº 07 · Returned unread"),
    fx("cs_bookends", TE, 2.0, title="Take it <i>easy</i>", vol="VOL. I")],
  use="Book talk, study vlogs, reflective essays.")

S("vinyl-evening", "Vinyl Evening", C, "cosy", "Warm-film living room on a Saturday night: radio tuner dial, cassette tracklist, a record spinning and a soft lamp beam.",
  "warm-film", cap("slide-up", font="dm-serif"), "tape", [
    fx("ls_radio-tuner", 0.1, 2.1, station="CALM", freq="88.1", stations=[["NEWS", 92.4], ["RUSH", 97.3], ["CALM", 88.1], ["JAZZ", 104.2]]),
    title("just take a *moment*", MO, 1.4, "rise", "dm-serif", 0.2, "l"),
    fx("sc_cassette", WG, 1.4, title="Side A · Slow down", tracks=["step back", "bigger picture", "the daily rush", "take it easy"], playing=1),
    fx("rd_vinyl", AP, 1.3, ring="SLOW DOWN · SIDE B · 33⅓ RPM · "),
    fx("ls_lamp-beam", TE, 2.0)],
  use="Music lovers, analog lifestyle, evening content.")

S("hygge-cushion", "Hygge Cushion", C, "cosy", "Nordic hygge: cushions bounce, the sofa sinks in, a wifi card for 'slow evenings' and a velvet wipe.",
  "nordic-film", cap("bounce"), "bouncy", [
    fx("ls_cushion-bounce", 0.1, 2.1, hop=80),
    title("step *back*", SB, 1.0, "bounce", "dm-serif", 0.2, "l"),
    fx("ls_sofa-sink", BP, 1.5, depth=180),
    fx("ls_wifi-card", DR, 1.3, network="NoRush_Guest", password="takeiteasy"),
    fx("ls_velvet-wipe", TE, 2.0)],
  use="Home and interiors, hygge, cosy lifestyle.")

S("night-in", "Night In", C, "cosy", "Matte-cocoa night in: an RSVP for an evening in, a focus-mode banner, screen time down and a calm close.",
  "matte-cocoa", cap("minimal"), "minimal", [
    fx("ls_rsvp", 0.1, 2.1, kicker="You're invited", title="A night", em="in", date="TONIGHT · NO PLANS", place="The sofa"),
    fx("ls_focus-mode", SB, 1.0, title="Step back", sub="Notifications silenced · all evening"),
    zoom(BP, "push", 1.06),
    fx("ls_screen-time", DR, 1.3, delta="62%"),
    title("take it *easy*", TE, 2.0, "fade", "instrument-serif-italic", 0.22, "xl")],
  use="Digital detox, introvert humour, home life.")

S("breathwork", "Breathwork", C, "cosy", "A guided-breath reel: ripples pulse with the voice, a pull-to-refresh 'reset', and an orbiting 'breathe in · breathe out' ring.",
  "cream-fade", cap("fill-sweep", hl="#7FA38A"), "drone", [
    fx("ls_voice-ripples", 0.1, 2.1),
    fx("ls_pull-to-refresh", SB, 1.0, kicker="Just now", head="Your mind is", em="refreshed."),
    zoom(BP, "slow", 1.05),
    fx("pk_ripple-drop", WF, 1.3),
    ev("orbit_text", TE, dur=2.4, text="breathe in • breathe out • ", radius=0.32, y=0.42, font="instrument-serif-italic", wrap=True)],
  use="Meditation, breathwork, anxiety relief.")

# ------------------------------------------------------------------ quiet luxury
S("members-lounge", "Members' Lounge", C, "luxury", "Private members' club: velvet rope, a reserved sign, a cocktail menu of virtues and a matchbook close.",
  "old-money", cap("elegant", hl="#C9A86A"), "piano", [
    fx("ls_velvet-rope", 0.1, 2.1, tag="MEMBERS"),
    title("really *look*", RL, 1.0, "serif", "instrument-serif", 0.2, "l"),
    fx("ls_reserved-sign", SB, 1.0, top="This moment is", word="Reserved", sub="For you"),
    fx("ls_cocktail-menu", DR, 1.3, house="The Slow Club", title="This evening", note="served without hurry", items=[["The Step Back", "—", "bitter rush, sweet finish"], ["Bigger Picture", "—", "aged, smooth"], ["Take It Easy", "—", "house pour"]]),
    fx("ls_matchbook", TE, 2.0, word="Unwind", club="The Slow Club", no="Nº 12")],
  use="Luxury lifestyle, hospitality, premium brands.")

S("grand-cru", "Grand Cru", C, "luxury", "Aged-to-perfection: a wine label 'Worth the Wait', gilded frame portrait, champagne title and gold signature.",
  "espresso", cap("serif-mix", hl="#D8B98A"), "piano", [
    fx("ls_wine-label", 0.1, 2.1, house="Domaine du Calme", line1="Take a", line2="Moment", year="2026", foot="GRAND CRU · SLOWLY AGED"),
    title("step *back*", SB, 1.0, "fade", "instrument-serif-italic", 0.2, "l"),
    fx("rd_gilded-frame", BP, 1.5, title="The Bigger Picture", meta="Oil on linen · 2026"),
    zoom(DR, "push", 1.06),
    fx("pk_champagne", AP, 1.3, title="Appreciate <i>it</i>", sub="BRUT · RÉSERVE"),
    fx("pk_gold-signature", TE, 2.0, label="TAKE IT EASY|Nº 01 · SIGNED")],
  use="Wine, fine living, luxury storytelling.")

S("velvet-and-walnut", "Velvet & Walnut", C, "luxury", "Furniture-catalogue luxury: walnut-veneer title, an ampersand pairing, a look-up spec card and a velvet wipe.",
  "mocha", cap("magazine"), "minimal", [
    fx("sc_walnut-type", 0.1, 2.1, word="Slow", caption="Hand-finished walnut"),
    fx("ls_ampersand", SB, 1.0, a="Step", b="Back", kicker="No. 01 — a pairing"),
    title("the bigger *picture*", BP, 1.3, "serif", "instrument-serif", 0.2, "l"),
    fx("ls_look-up", DR, 1.3, kicker="Look Up · Habit", title="Daily", em="Rush", sub="c. now · modern life", rows=[["Effect", "you forget where you are"], ["Cure", "a step back"]]),
    fx("ls_velvet-wipe", TE, 2.0)],
  use="Interior design, furniture, home brands.")

S("concierge", "Concierge", C, "luxury", "Five-star concierge: a doorbell at the door, a brass nameplate, a wax seal and an embossed gold close.",
  "gold-200", cap("clean", font="instrument-serif"), "pluck", [
    fx("ls_doorbell", 0.1, 2.1, place="Front Door", title="A moment is at the door", sub="Let it in", time="now"),
    fx("cs_brass-nameplate", SB, 1.0, name="Step Back", sub="Suite 01"),
    text("really look at the bigger picture", RL, 1.4, "fade", "instrument-serif-italic", 0.2, "m"),
    fx("pk_wax-seal", DR, 1.3, mono="TE", ring="TAKE IT EASY · EST. TODAY · ", caption="SEALED|Nº 01"),
    fx("rd_foil-emboss", TE, 2.0, word="Easy", meta="Hot foil|24 ct")],
  use="Hospitality, hotels, premium service brands.")

S("cigar-room", "Cigar Room", C, "luxury", "Smoky library low-key: smoke fog rolls in, a deboss 'CALM', a chess move and a lamp-beam spotlight.",
  "low-key", cap("tall-single", hl="#D7A35C"), "drone", [
    fx("smoke-fog", 0.1, 2.1),
    title("step back", SB, 1.0, "slide", "barlow-condensed-black", 0.2, "xl"),
    fx("rd_deboss", BP, 1.5, word="CALM", note="Blind deboss|the bigger picture"),
    fx("ls_chess-move", DR, 1.3, notation="Kh1", word="Pause"),
    fx("ls_lamp-beam", TE, 2.0)],
  use="Strategy, leadership, gentlemen's lifestyle.")

S("monogram-house", "Monogram House", C, "luxury", "Heritage-house branding: a locket monogram, vertical title, envelope 'you're in' and a peony bloom.",
  "blush-film", cap("serif-mix", hl="#B36A6A"), "piano", [
    fx("pk_locket", 0.1, 2.1, monogram="S", inscription="slow down"),
    fx("pk_vertical-title", SB, 1.0, title="Step|Back", spine="THE SLOW ISSUE — Nº 01"),
    text("the bigger picture", BP, 1.3, "fade", "instrument-serif-italic", 0.18, "m"),
    fx("pk_envelope", AP, 1.3, label="ADMIT ONE · TODAY", word="you're <i>here.</i>"),
    fx("pk_peony-bloom", TE, 2.0, label="Take it easy", sub="PEONY · Nº 01")],
  use="Beauty, fashion houses, romantic brands.")

# ------------------------------------------------------------------ art & gallery
S("salon-hang", "Salon Hang", C, "art", "The gallery wall comes alive: frames swing into a salon hang, a bevel-mat edition and a gallery print placard.",
  "kodachrome", cap("serif-mix", hl="#E6B35A"), "piano", [
    fx("ls_salon-hang", 0.1, 2.1),
    title("step back and *look*", SB, 1.0, "fade", "instrument-serif-italic", 0.2, "l"),
    fx("ls_bevel-mat", BP, 1.5, edition="1/1", title="The Bigger Picture", signature="you, today"),
    zoom(DR, "pull", 1.08),
    fx("sc_gallery-print", AP, 1.3, title="Where We <i>Are</i>", meta="Pigment print · 2026", ed="Ed. 1/1")],
  use="Art, galleries, collectors, design content.")

S("oil-study", "Oil Study", C, "art", "He turns into a painted oil study, framed with a golden ratio, then a pointillist close.",
  "warm-film", cap("aesthetic", hl="#E1B27A"), "piano", [
    fx("ls_oil-study", 0.1, 2.1),
    fx("ls_golden-ratio", SB, 1.0, width=560),
    title("the bigger *picture*", BP, 1.3, "serif", "instrument-serif", 0.2, "l"),
    fx("cs_pointillism", AP, 1.3, title="Man on a Sofa, Breathing", credit="AFTER SEURAT · OIL, 2026"),
    title("take it easy", TE, 2.0, "blur", "instrument-serif-italic", 0.22, "l")],
  use="Painting, art history, creative inspiration.")

S("stained-glass", "Stained Glass", C, "art", "Cathedral light: he becomes leaded stained glass, a prism split and a kaleidoscope breath.",
  "ektachrome", cap("elegant", hl="#E2C26A"), "drone", [
    fx("ls_stained-glass", 0.1, 2.1, label="Cathedral glass · a quiet moment"),
    zoom(MO, "push", 1.06),
    fx("pu_prism", BP, 1.5),
    text("we forget to appreciate where we are", WF, 1.8, "fade", "instrument-serif-italic", 0.2, "m"),
    fx("pu_kaleidoscope", BR, 1.8)],
  use="Spiritual, reflective, art-house edits.")

S("string-art", "String Art", C, "art", "Thread-and-nail portrait: a string-art outline, pin-and-string idea board and a network of thoughts.",
  "cream-fade", cap("handwritten", hl="#B4513A"), "pluck", [
    fx("ls_string-art", 0.1, 2.1),
    title("step back", SB, 1.0, "marker", "caveat", 0.2, "l"),
    fx("ls_pin-and-string", BP, 1.5, tags=["STEP", "LOOK", "SEE", "BREATHE"]),
    fx("ls_network-graph", DR, 1.3, hubs=["Rush", "Work", "Phone", "Noise", "You", "Now"], count=96),
    title("connect the *dots*", TE, 2.0, "fade", "instrument-serif-italic", 0.22, "l")],
  use="Craft art, connecting ideas, thoughtful explainers.")

S("darkroom-print", "Darkroom Print", C, "art", "Safelight darkroom: the image develops in the tray, a contact sheet circles 'the one', a slide mount and a film-lab scan.",
  "crimson-noir", cap("mono-code", hl="#FF5A4A"), "drone", [
    fx("ls_darkroom", 0.1, 2.1, label="DEVELOPER · TAKE A MOMENT"),
    fx("rd_contact-sheet", SB, 1.0, note="the bigger picture.", roll="Roll 01 · 36 exp."),
    text("caught up in the daily rush", CU, 1.4, "typewriter", "plex-mono", 0.2, "s"),
    fx("pu_slide-mount", AP, 1.3, stock="SLOW 64", note="keep"),
    fx("cs_film-lab", TE, 2.0, name="ROLL 01 · EASY", note="Scans ready", sub="12 frames · take your time")],
  use="Film photography, process, nostalgia.")

S("light-painting", "Light Painting", C, "art", "Long-exposure light painting loops around him, a long-exposure trail and a sparkle close.",
  "teal-noir", cap("neon", hl="#7FE3FF"), "synth", [
    fx("ls_light-painting", 0.1, 2.1, loops=1.8),
    title("step *back*", SB, 1.0, "neon", "monoton", 0.2, "l"),
    fx("pu_long-exposure", BP, 1.5),
    zoom(DR, "pulse", 1.08),
    ev("sparkles", AP, dur=1.6, count=16),
    title("breathe", BR, 1.8, "glow", "instrument-serif-italic", 0.24, "xl")],
  use="Night photography, creative tutorials, music.")

S("pattern-repeat", "Pattern Repeat", C, "art", "Warhol-style repetition: he tiles into a wallpaper pattern, the wallpaper changes colour and a pop-art duotone.",
  "sunset-pop", cap("kinetic", hl="#FF6F3C"), "bouncy", [
    fx("ls_pattern-repeat", 0.1, 2.1, scale=0.18),
    title("the *bigger* picture", BP, 1.3, "stack", "archivo-black", 0.2, "l"),
    fx("ls_wallpaper", DR, 1.3, ground="#E9784A", line="#FFF1DC"),
    fx("pu_duotone", AP, 1.3, label="2-COLOUR RISO · ORANGE / CREAM", proof="PROOF 01 / 12"),
    title("take it *easy*", TE, 2.0, "pop", "archivo-black", 0.22, "l")],
  use="Pop art, fashion, playful design.")

S("paper-diorama", "Paper Diorama", C, "craft", "Paper-theatre storytelling: the room folds into a paper diorama, a napkin sketch plan and a shadow-puppet close.",
  "polaroid", cap("handwritten", hl="#E07A4F"), "pluck", [
    fx("ls_paper-diorama", 0.1, 2.1),
    fx("ls_napkin-sketch", SB, 1.0, title="the plan", steps=["step back", "look", "breathe"]),
    text("really look at the bigger picture", RL, 1.4, "marker", "caveat", 0.2, "m"),
    fx("ls_shadow-puppet", WF, 1.4),
    title("take it *easy*", TE, 2.0, "sketch", "caveat", 0.22, "l")],
  use="Storytelling, craft, kids and family content.")

S("pyrography", "Pyrography", C, "craft", "Wood-burned and hand-made: a pyrography signature, cross-stitch portrait and a shelf-letters word.",
  "matte-cocoa", cap("handwritten", font="caveat"), "lofi", [
    fx("ls_pyrography", 0.1, 2.1, signature="slow down '26"),
    title("step *back*", SB, 1.0, "fade", "dm-serif", 0.2, "l"),
    fx("sc_cross-stitch", DR, 1.3, count="14 ct"),
    fx("ls_shelf-letters", TE, 2.0, word="EASY")],
  use="Makers, handmade businesses, slow craft.")

# ------------------------------------------------------------------ film & cinema
S("chapter-two", "Chapter Two", C, "cinema", "Feature-film structure: opening credits, a chapter card, letterbox bars and an end title.",
  "cinestill-800", cap("clean", font="instrument-serif"), "drone", [
    fx("rd_opening-credits", 0.1, 2.1, studio="Slow Pictures", presents="presents", by="a moment with", name="You"),
    ev("letterbox", MO, dur=2.6, size=0.12),
    fx("rd_chapter-card", BP, 1.5, numeral="II", title="The Bigger Picture", kicker="Chapter"),
    zoom(DR, "slow", 1.08),
    fx("letterbox-reveal", TE, 2.0, title="Take It *Easy*", kicker="THE END · FOR NOW")],
  use="Storytelling, docu-style, cinematic vlogs.")

S("film-noir-lounge", "Film Noir Lounge", C, "cinema", "Black-and-white noir: venetian-blind shadows, a projector title, a dolly zoom realisation and a film burn.",
  "silver-bw", cap("typewriter", font="special-elite"), "drone", [
    fx("rd_venetian-blinds", 0.1, 2.1, title="Pause", num="01", kicker="Scene one", foot="A slow picture · 2026"),
    title("step back", SB, 1.0, "typewriter", "special-elite", 0.2, "l"),
    fx("dolly-zoom", BP, 1.5),
    fx("rd_projector", DR, 1.3, title="The Daily|Rush", sub="Reel two · a film about hurry"),
    fx("film-burn", TE, 2.0)],
  use="Moody storytelling, mystery, cinematic edits.")

S("arthouse-a24", "Arthouse", C, "cinema", "Indie-arthouse pacing: pinhole vignette, a tlr viewfinder, a long hold and a split-diopter double focus.",
  "portra-400", cap("lowercase", font="inter-bold"), "minimal", [
    fx("cs_pinhole", 0.1, 2.1, label="a moment · f/220"),
    text("just take a moment", MO, 1.6, "fade", "inter-bold", 0.84, "s"),
    fx("cs_tlr-viewfinder", BP, 1.5, label="the bigger picture"),
    zoom(DR, "slow", 1.05),
    text("we forget to appreciate where we are", WF, 1.8, "fade", "inter-bold", 0.84, "s"),
    fx("cs_anamorphic-squeeze", TE, 2.0, lens="40 mm anamorphic", ratio="2.39:1")],
  use="Indie film looks, essays, art-house reels.")

S("super-8-living-room", "Super 8 Living Room", C, "film", "Home-movie Super 8: gate weave, sun patch drifting across the wall, a projector stall and a light leak.",
  "super-8", cap("lowercase", font="special-elite"), "tape", [
    fx("cs_gate-jump", 0.1, 2.1),
    fx("cs_sun-patch", SB, 1.0, **{"from": 0.2}, to=0.8),
    text("the bigger picture", BP, 1.3, "fade", "special-elite", 0.84, "m"),
    fx("cs_projector-stall", DR, 1.3),
    fx("light-leak", TE, 2.0, warmth=1.2)],
  use="Nostalgia, family memories, retro vlogs.")

S("cinestill-halation", "CineStill Halation", C, "film", "Tungsten-balanced CineStill: halation glow around the lamps, star filter on highlights and a pro-mist bloom.",
  "cinestill-800", cap("glow-word", hl="#FF8A5C"), "lofi", [
    fx("pk_pro-mist", 0.1, 2.1),
    title("take a *moment*", MO, 1.4, "glow", "instrument-serif-italic", 0.2, "l"),
    fx("pk_star-filter", BP, 1.5, label="STAR × 4", sub="the bigger picture"),
    zoom(DR, "push", 1.07),
    fx("ls_lamp-bloom", TE, 2.0)],
  use="Night film looks, city and cosy evenings.")

S("polaroid-afternoon", "Polaroid Afternoon", C, "film", "Instant-film afternoon: polaroids develop, a photo-corner album page, a live photo and memories.",
  "polaroid", cap("handwritten", hl="#E9824F"), "piano", [
    fx("polaroid", 0.1, 2.1, caption="a moment — dec '26"),
    fx("cs_photo-corners", SB, 1.0, caption="step back."),
    text("really look", RL, 1.0, "marker", "caveat", 0.2, "m"),
    fx("ls_live-photo", DR, 1.3, stamp="The daily rush · 08:14"),
    fx("ls_memories", TE, 2.0, a=["Where we are", "TODAY · 1 MOMENT"], b=["The rush", "EVERY DAY · TOO MANY"])],
  use="Memories, family, scrapbooking reels.")

S("ektachrome-slides", "Ektachrome Slides", C, "film", "Slide-projector evening: slide-mount frames click through, exposure bracket choice and a living-frames gallery.",
  "ektachrome", cap("clean", font="dm-serif"), "tape", [
    fx("pu_exposure-bracket", 0.1, 2.1),
    fx("pu_slide-mount", SB, 1.0, stock="EKTACHROME 64", note="step back"),
    title("the bigger *picture*", BP, 1.3, "serif", "dm-serif", 0.2, "l"),
    fx("ls_living-frames", WF, 1.4),
    title("take it *easy*", SJ, 1.6, "fade", "instrument-serif-italic", 0.2, "m")],
  use="Retro photography, family archives, travel memories.")

# ------------------------------------------------------------------ editorial
S("sunday-supplement", "Sunday Supplement", C, "editorial", "Weekend-paper editorial: a headline stack, an interview Q&A, a footnote and a hairline caption.",
  "clean-neutral", cap("serif-mix", hl="#8B2F2F"), "minimal", [
    fx("sc_headline-stack", 0.1, 2.1, lines=["Sit down.", "Step back.", "Look up.", "Breathe."], deck="The slow column", dateline="Sunday edition"),
    title("the bigger *picture*", BP, 1.3, "serif", "instrument-serif", 0.2, "l"),
    fx("sc_interview-qa", DR, 1.3, kicker="IN CONVERSATION · Nº 01", q=["Why do we", "forget where", "we are?"], a="The daily rush. Step back, and look."),
    fx("sc_footnote", TE, 2.0, note=["Take it easy.", "And breathe."], source="The slow column, p. 1")],
  use="Op-eds, thought leadership, commentary.")

S("quiet-issue", "The Quiet Issue", C, "editorial", "Glossy magazine cover: text behind him, a quote card pull-quote and a typewriter sign-off.",
  "old-money", cap("magazine"), "piano", [
    fx("text-behind", 0.1, 2.1, word="PAUSE", left="Nº 01|THE QUIET ISSUE", right="WINTER|AT HOME"),
    title("step back", SB, 1.0, "serif", "instrument-serif", 0.2, "l"),
    fx("quote-card", DR, 1.3, quote="We forget to appreciate *where we are.*", by="THE QUIET ISSUE — Nº 01"),
    fx("typewriter", TE, 2.0, line1="Take it easy.", line2="And breathe.", tag="NO. 01")],
  use="Lifestyle magazines, editorial brands.")

S("swiss-calm", "Swiss Calm", C, "editorial", "International-style grid: Bauhaus shapes, a weight-shift word, thirds-snap guides and a ruler-guides finish.",
  "nordic-film", cap("clean", font="inter-bold", up=False), "minimal", [
    fx("pu_bauhaus-shapes", 0.1, 2.1, word="PAUSE", caption="N°01 — COMPOSURE"),
    fx("sc_thirds-snap", SB, 1.0, label="Step back · reframe"),
    title("BIGGER PICTURE", BP, 1.3, "slide", "inter-extrabold", 0.2, "l"),
    fx("pu_weight-shift", DR, 1.3, word="RUSH"),
    fx("sc_ruler-guides", TE, 2.0, eye="eye line", seat="take it easy")],
  use="Design-minded creators, architects, studios.")

S("field-notes", "Field Notes", C, "editorial", "A journal page: diary entry, marker highlights, sketch words and a telegram send-off.",
  "cream-fade", cap("handwritten", hl="#C0532F"), "lofi", [
    fx("pk_diary-entry", 0.1, 2.1, day="Sunday", date="15 · 12 · 26", line1="took a moment today,", line2="stepped back, looked up."),
    fx("marker-highlight", BP, 1.5, line1="Look at the", line2="bigger picture.", mark1="Look", mark2="bigger picture."),
    fx("sketch-words", DR, 1.3, line1="daily", line2="rush."),
    fx("ls_telegram", TE, 2.0, lines=["TAKE IT EASY STOP", "AND BREATHE STOP"], to="YOU", no="Nº 0001")],
  use="Journaling, personal essays, notebooks.")

S("museum-label", "Museum Label", C, "art", "He is the exhibit: glass vitrine, loupe detail, gallery placard and an audio-guide stop.",
  "clean-neutral", cap("minimal", font="inter-bold"), "minimal", [
    fx("sc_glass-vitrine", 0.1, 2.1, no="EXHIBIT N° 01", title="The Pause", meta="2026 · Linen, sofa, lamplight"),
    fx("rd_loupe", SB, 1.0, label="Step back", spec="Detail 01"),
    text("really look", RL, 1.0, "fade", "inter-bold", 0.2, "m"),
    fx("rd_gallery-placard", DR, 1.3, artist="Modern Life", year="2026", medium="The Daily Rush", lot="Room 2"),
    fx("ls_audio-guide", TE, 2.0, stop="01", title="Take It Easy")],
  use="Museums, curators, art explainers.")

# ------------------------------------------------------------------ soft & dreamy
S("lavender-dusk", "Lavender Dusk", C, "soft", "Lavender haze: soft fluted-glass reveal, a ripple drop, a pro-mist bloom and a glow title.",
  "lavender-haze", cap("blur-in", font="instrument-serif"), "synth", [
    fx("pk_fluted-glass", 0.1, 2.1),
    title("take a *moment*", MO, 1.4, "blur", "instrument-serif-italic", 0.2, "l"),
    fx("pk_ripple-drop", BP, 1.5),
    ev("light_leak", DR, dur=1.6, color="pink", intensity=0.8),
    fx("pk_golden-hour", TE, 2.0, label="TAKE IT EASY")],
  use="Dreamy aesthetics, beauty, self-care.")

S("soft-focus-memo", "Soft Focus Memo", C, "soft", "Gentle reminders: rack focus, a sticky voice note, a context-menu 'save this' and a calm cookie banner.",
  "soft-neutral", cap("rise", font="instrument-serif"), "pluck", [
    ev("rack_focus", 0.1, dur=1.8, direction="in", amount=10),
    fx("voice-note", SB, 1.0, **{"from": "You"}, time="0:12"),
    text("the bigger picture", BP, 1.3, "fade", "instrument-serif-italic", 0.2, "m"),
    fx("ls_context-menu", WF, 1.4, items=["Step back", "Look again", "Breathe"], pick=2, toast="Saved for later"),
    fx("ls_cookie-banner", TE, 2.0, title="We use", em="slow mornings.", body="And a few deep breaths, to keep the rush out. Change it anytime.")],
  use="Gentle advice, therapy-speak, wellness tips.")

S("peach-glow", "Peach Glow", C, "soft", "Warm peach glow: portrait lighting modes, a pull-cord light switch, a lamp bloom and sparkles.",
  "gold-200", cap("aesthetic", hl="#FFB38A"), "lofi", [
    fx("pk_portrait-lighting", 0.1, 2.1),
    title("step back", SB, 1.0, "blur", "instrument-serif-italic", 0.2, "l"),
    fx("pk_pull-cord", BP, 1.5, kelvin="2700 K"),
    zoom(DR, "slow", 1.06),
    ev("sparkles", AP, dur=1.4, count=14),
    title("and *breathe*", BR, 1.8, "glow", "instrument-serif-italic", 0.24, "xl")],
  use="Beauty, glow-ups, soft lifestyle.")

S("cloud-nine", "Cloud Nine", C, "soft", "Airy and weightless: high-key grade, a parallax drift, pearl orbs and an ice-cube 'chill'.",
  "high-key", cap("lowercase", font="instrument-serif"), "synth", [
    fx("pu_parallax-drift", 0.1, 2.1),
    text("just take a moment", MO, 1.6, "fade", "instrument-serif-italic", 0.2, "m"),
    fx("pu_pearl-orbs", BP, 1.5),
    zoom(DR, "pull", 1.06),
    fx("ls_ice-cube", TE, 2.0, word="easy")],
  use="Calm, airy, aesthetic channels.")

# ------------------------------------------------------------------ creator & social
S("podcast-studio", "Podcast Studio", C, "creator", "Video-podcast clip: podcast player, waveform print of the line, an up-next card and a lower third.",
  "matte", cap("karaoke", hl="#FF9A3C"), "pulse", [
    fx("ls_podcast-player", 0.1, 2.1, show="The Slow Show", ep="EP 01", title="Take a moment", chapters=["Step back", "The bigger picture", "The daily rush", "Breathe"]),
    ev("lower_third", MO, dur=2.0, text="The Slow Show", sub="Episode 01"),
    fx("ls_waveform-print", DR, 1.3, title="the daily rush", no="Nº 01", caption="VOICE STUDY · 0:07"),
    fx("ls_up-next", TE, 2.0, title="Take it easy", meta="EP 02 · 4 MIN")],
  use="Podcasts, interviews, talking-head clips.")

S("whos-watching", "Who's Watching", C, "creator", "Streaming-UI parody: who's watching profiles, skip intro, an app switcher and a software update for your calm.",
  "cinematic", cap("bold-pop", hl="#E50914"), "pulse", [
    fx("ls_whos-watching", 0.1, 2.1, title="Who's", em="resting?", names=["Rushed", "Calm", "Tired", "Present"], pick=1),
    fx("ls_skip-intro", SB, 1.0, label="Skip the rush"),
    zoom(BP, "punch", 1.12),
    fx("ls_app-switcher", DR, 1.3, app="Calm", note="closing the daily rush", track="now"),
    fx("ls_software-update", TE, 2.0, app="You", ver="2.0", notes=["Takes it easy", "Breathes more", "Fixed: the daily rush"], size="1 breath")],
  use="Relatable humour, tech parody, creator skits.")

S("pop-quiz-calm", "Pop Quiz", C, "creator", "Engagement-hook explainer: a pop quiz, a parliament vote, a calculator and a slider sticker.",
  "creator-pop", cap("bold-pop"), "bouncy", [
    fx("ls_pop-quiz", 0.1, 2.1, q="What's the best thing you can <i>do?</i>", options=["Rush harder", "Step back", "Scroll more"], correct=1, votes=[9, 83, 8]),
    zoom(SB, "punch", 1.14),
    fx("ls_parliament-chart", BP, 1.5, title="Who forgets to pause", verdict="Most of us"),
    fx("ls_calculator", DR, 1.3, keys=["1", "0", "×", "3", "6", "5", "="], result="3,650", caption="minutes a year to breathe"),
    fx("pk_slider-sticker", TE, 2.0, question="how easy are you taking it?")],
  use="Interactive reels, polls, engagement hooks.")

S("split-the-bill", "Split the Bill", C, "creator", "Life-admin humour: the daily rush as a bill, split three ways, a magic eraser for stress and a drop request.",
  "clean-neutral", cap("boxed"), "bouncy", [
    fx("ls_drop-request", 0.1, 2.1, name="Your Mind", file="Take_a_moment.mov", meta="1 MOMENT · 0 MB"),
    title("step back", SB, 1.0, "pop", "poppins-black", 0.2, "l"),
    fx("ls_split-the-bill", BP, 1.5, place="The Daily Rush", total=24.0, people=["YOU", "WORK", "PHONE"]),
    fx("ls_magic-eraser", DR, 1.3, tool="Erase the rush"),
    title("take it *easy*", TE, 2.0, "bounce", "poppins-black", 0.22, "l")],
  use="Relatable humour, money, everyday life.")

S("smart-home-calm", "Smart Home Calm", C, "digital", "Glass-UI home control: a living-room scene, a thermostat dial, lights dimming via the pull cord and a focus banner.",
  "cool", cap("clean", font="inter-bold"), "synth", [
    fx("ls_smart-home", 0.1, 2.1, room="Living Room"),
    fx("sc_thermostat", SB, 1.0),
    text("the bigger picture", BP, 1.3, "fade", "inter-bold", 0.2, "m"),
    fx("ls_focus-mode", DR, 1.3, title="Do not rush", sub="Notifications silenced · tonight"),
    fx("pk_sound-on", TE, 2.0, off="the rush", on="your breath")],
  use="Smart home, tech lifestyle, productivity.")

# ------------------------------------------------------------------ street & bold
S("bold-statement", "Bold Statement", C, "street", "High-contrast poster typography: a typewall behind him, an impact frame, a stamp and a red-hot caption.",
  "bleach-bypass", cap("red-hot"), "trap", [
    ev("typewall", 0.1, dur=2.1, text="SLOW DOWN", behind=True, style="mixed", alpha="0x58"),
    title("STEP BACK", SB, 1.0, "punch", "anton", 0.2, "xl"),
    fx("impact-frame", BP, 1.5),
    fx("word-stamp", DR, 1.3, word="RUSH", top="THE DAILY", bottom="CANCELLED · Nº 01", seal="SLOW DOWN · TAKE IT EASY · "),
    title("BREATHE", BR, 1.8, "stamp", "anton", 0.24, "xxl")],
  use="Motivation, bold opinions, hype edits.")

S("neon-lounge", "Neon Lounge", C, "digital", "After-dark neon bar: a neon sign, marquee bulbs, an electric-arc pulse and a glow caption.",
  "neon-night", cap("neon", hl="#FF4FD8"), "synthwave", [
    fx("neon-sign", 0.1, 2.1, left="slow", right="down"),
    title("step *back*", SB, 1.0, "neon", "monoton", 0.2, "l"),
    fx("rd_marquee-bulbs", BP, 1.5, word="PAUSE", top="Now showing", bottom="The bigger picture"),
    zoom(DR, "pulse", 1.1),
    fx("rd_electric-arcs", TE, 2.0, label="charged · take it easy")],
  use="Nightlife, music, bold after-dark edits.")

S("tarot-pause", "Tarot Pause", C, "art", "Mystic reading: a tarot card turns, a crystal-ball spotlight, a fortune and candlelight.",
  "crimson-noir", cap("elegant", hl="#E8C27A"), "drone", [
    fx("rd_tarot-card", 0.1, 2.1, numeral="XIV", title="Temperance"),
    ev("spotlight", SB, dur=1.0, x=0.5, y=0.42, size=0.38, darkness=0.65),
    text("the bigger picture", BP, 1.3, "fade", "instrument-serif-italic", 0.2, "m"),
    fx("ls_fortune-cookie", DR, 1.3, line="You are exactly <i>where you are.</i>", lucky="03 · 09 · 14 · 27"),
    fx("ls_candlelight", TE, 2.0, kelvin=1600)],
  use="Astrology, spirituality, mystic aesthetics.")

S("chalk-menu-cafe", "Café Chalkboard", C, "craft", "Neighbourhood café: a chalk menu special, letter-board sign, mug label and steam script.",
  "mocha", cap("marker"), "lofi", [
    fx("cs_chalk-menu", 0.1, 2.1, header="TODAY'S SPECIAL", word="A moment", price="free"),
    fx("cs_letter-board", SB, 1.0, line1="BUT FIRST", line2="STEP BACK"),
    title("the bigger *picture*", BP, 1.3, "marker", "marker", 0.2, "l"),
    fx("cs_mug-label", DR, 1.3, word="Slow", line="HOUSE BLEND", num="Nº 01"),
    fx("ls_steam-script", TE, 2.0, word="breathe")],
  use="Cafés, coffee lovers, small businesses.")

S("drawer-of-secrets", "Drawer of Secrets", C, "craft", "Cabinet of curiosities: a drawer slides open with the secret, a palm-held glowing idea and dominoes chain.",
  "dark-academia", cap("serif-mix", hl="#D2A35B"), "piano", [
    fx("ls_drawer-reveal", 0.1, 2.1, label="Top drawer", line="The best", em="thing", no="Nº 01"),
    fx("ls_palm-orb", SB, 1.0),
    title("the bigger *picture*", BP, 1.3, "serif", "instrument-serif", 0.2, "l"),
    fx("ls_dominoes", DR, 1.3, word="Rush"),
    title("take it *easy*", TE, 2.0, "fade", "instrument-serif-italic", 0.22, "l")],
  use="Tips, secrets, 'the one thing' advice.")

S("seat-shift-trio", "Seat Shift", C, "digital", "Playful AI cut-out moves: he shifts seats, a pillow toss reframes, sofa sink and a frame-hop into the wall art.",
  "fuji-green", cap("stack", hl="#C6E27A"), "bouncy", [
    fx("ls_seat-shift", 0.1, 2.1, shift=220),
    title("step *back*", SB, 1.0, "elastic", "poppins-black", 0.2, "l"),
    fx("ls_pillow-toss", BP, 1.5, punch=1.28),
    zoom(DR, "punch", 1.12),
    fx("ls_frame-hop", WF, 1.6),
    title("take it *easy*", TE, 1.8, "pop", "poppins-black", 0.2, "l")],
  use="Playful creators, comedy, surreal edits.")

S("crooked-frames", "Crooked Frames", C, "craft", "The wall art tilts out of level, a spirit level rights it, crooked frames straighten and an applause sign.",
  "superia", cap("comic"), "bouncy", [
    fx("ls_crooked-frames", 0.1, 2.1, label="Off balance"),
    fx("cs_spirit-level", SB, 1.0),
    title("the *bigger* picture", BP, 1.3, "bounce", "lilita", 0.2, "l"),
    zoom(DR, "pulse", 1.08),
    fx("ls_applause-sign", TE, 2.0, word="BREATHE")],
  use="Balance, work-life content, light humour.")

S("data-of-a-day", "Data of a Day", C, "editorial", "Your day as data: a sunburst of an evening, a marimekko of time, stack chart and frame bars.",
  "soft-neutral", cap("underline", hl="#C9772E"), "pluck", [
    fx("ls_sunburst", 0.1, 2.1, title="A day, broken down", total="24h", pick="Stepping back", pickVal=4),
    title("step back", SB, 1.0, "slide", "inter-extrabold", 0.2, "l"),
    fx("ls_stack-chart", DR, 1.3, stacks=[["RUSH", 61], ["SCREENS", 27], ["PRESENT", 12]]),
    fx("ls_frame-bars", AP, 1.3, values=[12, 30, 58, 90], labels=["MON", "WED", "FRI", "SUN"], unit="%"),
    title("take it *easy*", TE, 2.0, "fade", "instrument-serif-italic", 0.22, "l")],
  use="Self-improvement data, habit tracking, explainers.")

S("hex-of-calm", "Arc of Calm", C, "editorial", "Minimal data poetry: an arc diagram, chord diagram between rush and rest, a hex map and a sheet-music line.",
  "nordic-film", cap("minimal", font="inter-bold"), "minimal", [
    fx("ls_arc-diagram", 0.1, 2.1, labels=["you", "know", "the", "best", "thing", "is", "to", "pause", "."]),
    fx("ls_chord-diagram", SB, 1.0, a="Rush", b="Rest", share=28),
    text("the bigger picture", BP, 1.3, "fade", "inter-bold", 0.2, "m"),
    fx("ls_hex-map", DR, 1.3, title="Where the rush lands", top=88),
    fx("ls_sheet-music", TE, 2.0, label="Voice, transcribed", tempo=60, words=["so", "just", "take", "it", "easy", "and", "breathe"])],
  use="Data-art, design explainers, quiet infographics.")

S("reupholster", "Reupholster", C, "craft", "Interior makeover: the sofa reupholsters through colourways, a paint roller swatch, colour swatch and a bead-curtain wipe.",
  "clean-neutral", cap("clean", font="dm-serif"), "pluck", [
    fx("ls_reupholster", 0.1, 2.1, ways=[["Terracotta", "#B5502C", 0.92], ["Ink", "#283046", 0.7], ["Mustard", "#C89A2E", 1.04]], base="Sage"),
    title("step *back*", SB, 1.0, "fade", "dm-serif", 0.2, "l"),
    fx("pk_paint-roller", BP, 1.5, name="Bigger Picture", code="Nº 05"),
    fx("rd_colour-swatch", DR, 1.3, name="Daily Rush Red", code="18-1662"),
    fx("ls_bead-curtain", TE, 2.0)],
  use="Interior design, makeovers, home décor.")

S("rotary-call", "Rotary Call", C, "film", "Retro telephone: a rotary dial calls 'calm', an incoming call from your future self and a voice-ripple answer.",
  "vintage", cap("typewriter"), "tape", [
    fx("ls_rotary-dial", 0.1, 2.1, code="0", label="Dial · a moment"),
    fx("incoming-call", SB, 1.0, caller="Your calmer self"),
    title("the bigger *picture*", BP, 1.3, "typewriter", "special-elite", 0.2, "l"),
    fx("ls_voice-ripples", DR, 1.3),
    title("take it easy", TE, 2.0, "fade", "special-elite", 0.22, "l")],
  use="Retro aesthetics, nostalgia, playful advice.")

S("magician-reveal", "Velvet Curtain", C, "cinema", "Theatre reveal: velvet curtains part, a projector beam, the bullet-time pause and an encore marquee.",
  "teal-orange", cap("elegant", hl="#E2A24A"), "drone", [
    fx("rd_velvet-curtain", 0.1, 2.1, kicker="Act I · tonight", title="The <i>pause</i>"),
    title("step back", SB, 1.0, "serif", "instrument-serif", 0.2, "l"),
    fx("pu_bullet-time", BP, 1.5),
    zoom(DR, "push", 1.08),
    fx("rd_marquee-bulbs", TE, 2.0, word="BREATHE", top="Now showing", bottom="One moment only")],
  use="Reveals, theatrical storytelling, announcements.")

S("telegram-lamplight", "Hand-Delivered", C, "craft", "A hand-delivered note: postage stamp, wax seal, envelope and the telegram message.",
  "warm-bw", cap("elegant", font="dm-serif"), "piano", [
    fx("pk_postage-stamp", 0.1, 2.1, value="1¢", caption="A moment", city="HOME"),
    title("step *back*", SB, 1.0, "fade", "dm-serif", 0.2, "l"),
    fx("ls_telegram", BP, 1.5, lines=["LOOK AT THE BIGGER PICTURE STOP"], to="YOU", no="Nº 0002"),
    zoom(DR, "slow", 1.06),
    fx("cs_unboxing-title", TE, 2.0, kicker="DELIVERED", title="Take it easy", foot="AND BREATHE")],
  use="Letters, gifts, heartfelt messages.")
