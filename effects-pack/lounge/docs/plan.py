# Lounge pack: the 100 effects (id, name, cat, mechanic). Run to (re)write reels/reels.json + docs/PLAN.md
P = [
# person
("frame-hop","Frame Hop","person","He blinks out of the sofa (plate shows the empty seat) and reappears as a living portrait inside the large gallery frame behind him, mat and glass included, then steps back to the sofa."),
("living-frames","Living Frames","person","The gallery-wall artworks come alive: 4-5 frames swap their prints for small moving cut-outs of him (different footage moments, warm-toned like the prints)."),
("seat-shift","Seat Shift","person","He glides from his seat to the empty end of the sofa (cut-out slides over the plate, motion-blurred, velvet dent left behind) and glides back."),
("cushion-bounce","Cushion Bounce","person","He drops into the cushion and bounces once with squash-and-stretch; the sofa seat compresses under him and springs back."),
("shadow-puppet","Shadow Puppet","person","As his hand gestures (1-7 s) a soft lamp-cast shadow of a bird forms on the wall behind him, flaps, and flies off across the gallery wall."),
("light-painting","Light Painting","person","Long-exposure ribbons of lamp-amber light trail his gesturing hand, write a short glowing loop in the air, and fade like a light-painting photo."),
("palm-orb","Palm Orb","person","A small glowing amber orb hovers above his open gesturing palm, lighting his fingers and shirt warm, then pops into fine sparks."),
("voice-ripples","Voice Ripples","person","Fine concentric parchment and amber arcs ripple out from his mouth, pulsing with his speech, like visible sound in the warm room."),
("stained-glass","Stained Glass","person","His figure is rebuilt as stained glass (sage, amber, walnut panes with dark leading); lamp light glows through it, then the glass melts back into him."),
("pyrography","Pyrography","person","A walnut panel slides in and his line portrait is burned into it by a glowing ember tip, smoke curling, before the panel slides away."),
("darkroom","Darkroom","person","Amber safelight: a sheet of photo paper in a developer tray slowly develops his image as the liquid ripples, then it's lifted out dripping."),
("oil-study","Oil Study","person","Thick oil-paint brush strokes in the room's palette sweep across him and resolve into a painterly portrait in a gilded-free canvas look, then dissolve to footage."),
("string-art","String Art","person","A ring of brass nails appears around him and a single amber thread winds nail to nail, weaving his portrait in string art."),
("pattern-repeat","Pattern Repeat","person","His cut-out tiles into an elegant repeating wallpaper pattern (William-Morris-style half-drop in sage and parchment) that fills the wall behind him."),
("sofa-sink","Sofa Sink","person","He slowly sinks into the velvet as if it were quicksand (cushion bulging around him), then pops back up with a spring."),
# camera
("lamp-bloom","Lamp Bloom","camera","The orange mushroom lamp swells in brightness; a soft warm halation blooms over the room and wraps him in amber, then settles."),
("lamp-beam","Lamp Beam","camera","A volumetric shaft of light falls from the table lamp across the room with drifting dust motes catching the light, crossing behind him."),
("candlelight","Candlelight","camera","The room drops to candlelight: exposure dims and flickers warm across the wall and his face, with a tiny flame glow on the sideboard."),
("paper-diorama","Paper Diorama","camera","The scene splits into layered paper cut-outs (wall, sideboard, sofa, him) with white paper edges and drop shadows, swaying in parallax like a diorama."),
# text
("picture-lights","Picture Lights","text","Brass picture lights click on above three gallery frames one by one; each lit frame now holds one word of a short phrase."),
("velvet-script","Velvet Script","text","A word is brushed into the sofa's velvet nap beside him (darker/lighter pile like a finger drawn through velvet), then smoothed away."),
("steam-script","Steam Script","text","A curl of steam rises in the warm light and writes a word in wispy script that drifts and dissipates."),
("shade-type","Shade Type","text","A word wraps around the table lampshade, glowing through the fabric and turning with the shade's curve."),
("book-spines","Book Spines","text","The book stack on the sideboard grows tall; the spines carry a phrase in embossed foil type, then sink back."),
("shelf-letters","Shelf Letters","text","Chunky 3D brass/walnut letters drop onto the sideboard top and stand there behind him, casting lamp shadows on the wall."),
("cushion-stitch","Cushion Stitch","text","A word is embroidered stitch by stitch onto the sofa cushion beside him in amber thread."),
("matchbook","Matchbook","text","A lounge matchbook flips open, a match strikes, and its flame warmly lights a word printed inside the cover."),
("cocktail-menu","Cocktail Menu","text","A letterpress lounge menu card slides in beside him listing three points like drinks, with dotted leaders and prices."),
("synonyms","Synonyms","text","A key word appears; its synonyms fan out from it like a hand of cards, then collapse back into the chosen one."),
("ampersand","Ampersand","text","A giant italic serif ampersand loops around him, passing behind his body and in front of his arm, joining two words."),
("ex-libris","Ex Libris","text","An engraved bookplate label (ornate border, 'Ex Libris' + his name) stamps in beside him like it was pasted into a book."),
("wall-decal","Wall Decal","text","Vinyl lettering is squeegeed onto the wall behind him and the transfer paper peels away to leave a crisp decal."),
("fortune-cookie","Fortune Cookie","text","A fortune cookie cracks open in front of him and a paper slip slides out with the line printed on it."),
("telegram","Telegram","text","Vintage telegram tape strips print out and paste onto a cream form one line at a time, ending in STOP."),
("library-card","Library Card","text","A library due-date card slides out of its pocket and three date stamps thump down, the last in amber."),
("napkin-sketch","Napkin Sketch","text","A cocktail napkin lands and a quick ink sketch-plan of the idea draws itself on it with handwritten labels."),
("wine-label","Wine Label","text","His words appear as a premium wine label (engraved crest, vintage year) wrapping onto a bottle silhouette."),
("recipe-card","Recipe Card","text","A handwritten recipe card slides in: 'ingredients' are the steps of the idea, ticked off in order."),
# ui
("magic-eraser","Magic Eraser","ui","A photo-edit brush paints over him in glowing amber; on release he vanishes (empty sofa), then an Undo tap brings him back."),
("smart-home","Smart Home","ui","A home-app scene panel slides up; tapping 'Evening' dims the room and warms the lamps for real, then resets."),
("doorbell","Doorbell","ui","A doorbell notification drops in with a fisheye live view of him on the sofa and Answer / Quick Reply buttons."),
("screen-time","Screen Time","ui","A weekly Screen Time summary card builds its bars day by day and a 'down 38%' amber delta."),
("focus-mode","Focus Mode","ui","A 'Focus' pill with a moon icon expands; the room softly defocuses and dims behind him while he stays crisp."),
("wifi-card","Wi-Fi Card","ui","A framed guest Wi-Fi card (network, password, QR) appears on the sideboard like a printed house card; QR scans with a tick."),
("podcast-player","Podcast Player","ui","A podcast player sheet with chapter markers scrubs forward as he talks, skip-15 button pressing, waveform ticking."),
("memories","Memories","ui","A 'Memories' card with a slow Ken Burns of him and a date title slides up, then flips to the next memory."),
("live-photo","Live Photo","ui","The frame freezes as a photo with a LIVE badge; a long-press makes the photo play for a beat and settle."),
("look-up","Look Up","ui","Visual Look Up: a sparkle badge on the mushroom lamp, tap, and an info card '1970s mushroom lamp' slides up."),
("drop-request","Drop Request","ui","A nearby-share request with his avatar pops; Accept is tapped and a file lands with a satisfying pulse."),
("context-menu","Context Menu","ui","Long-press: the frame of him lifts slightly, the room blurs, and a context menu fans out (Copy Idea, Save, Share)."),
("rsvp","RSVP","ui","An elegant event invite card (date, lounge address) appears; 'Going' is tapped and the guest count ticks up."),
("calculator","Calculator","ui","A calculator taps out a sum he's talking about and lands on an amber result that pops out of the display."),
("audio-guide","Audio Guide","ui","A museum audio-guide stop number appears beside a gallery frame; a handset UI plays track 12 with a waveform."),
("pop-quiz","Pop Quiz","ui","A quiz card with A/B/C options appears; a choice is tapped, the correct answer lights amber with a tick."),
("skip-intro","Skip Intro","ui","A streaming 'Skip Intro' button appears; it's pressed and the footage jump-cuts forward with a scrub blur."),
("up-next","Up Next","ui","An 'Up next' card with a countdown ring and thumbnail slides in at the corner; ring completes and it expands."),
("whos-watching","Who's Watching","ui","A profile picker screen of round avatars, each a different moment of him; one is chosen and zooms into the shot."),
("software-update","Software Update","ui","A system update card: 'Installing Confidence 2.0', progress bar fills, then 'Restart' and the frame blinks."),
("cookie-banner","Cookie Banner","ui","A tasteful cookie-consent sheet slides up ('We use good vibes'); 'Accept all' is tapped and it dismisses."),
("password-strength","Password Strength","ui","A password field types a phrase; the strength meter climbs from Weak to Strong in segments."),
("pull-to-refresh","Pull to Refresh","ui","The whole frame is pulled down like a feed, a spinner fills, and it snaps back with a fresh headline."),
("app-switcher","App Switcher","ui","The frame shrinks into an app-switcher card among other cards, swipes sideways, and expands back."),
("split-the-bill","Split the Bill","ui","A bill-splitting card divides a total between avatars with sliding amounts and a settled tick."),
# data
("frame-bars","Frame Bars","data","The gallery frames on the wall stretch vertically into bars of a bar chart, values counting in their mats, then shrink back."),
("pin-and-string","Pin and String","data","Brass pins pop into gallery frames and an amber thread strings between them like an investigation board, labels tagging each."),
("stack-chart","Stack Chart","data","The book stacks on the sideboard grow book by book into a stacked chart with values above each stack."),
("floor-plan","Floor Plan","data","A top-down architectural floor plan of the lounge (sofa, lamp, sideboard) draws itself in thin lines with a 'you are here' marker."),
("spinning-globe","Spinning Globe","data","A vintage desk globe on the sideboard spins and stops with a pin and a distance label."),
("waveform-print","Waveform Print","data","A gallery frame fills with an elegant print of his voice waveform drawing itself as he speaks."),
("candle-timer","Candle Timer","data","A taper candle burns down like a progress bar with time marks scored into the wax."),
("sunburst","Sunburst","data","A multi-ring sunburst chart grows ring by ring from the centre, one wedge highlighted in amber."),
("chord-diagram","Chord Diagram","data","Nodes around a circle connect with flowing ribbon chords, one amber ribbon dominating."),
("network-graph","Network Graph","data","Nodes spring out from a central portrait node of him and link up into a living network graph."),
("marimekko","Marimekko","data","A mosaic chart: columns of varying widths split into stacked segments, building left to right."),
("arc-diagram","Arc Diagram","data","Points along a baseline connect with nested arcs that draw upward like a rainbow of links."),
("hex-map","Hex Map","data","A hexagon tile map assembles tile by tile, shaded by value, with a top-value tile lifting in amber."),
("parliament-chart","Parliament Chart","data","A semicircle of seats fills dot by dot in party colours (sage, parchment, amber) with a majority line."),
("sheet-music","Sheet Music","data","A music staff scrolls past and notes land on it in time with his speech, like his voice transcribed as melody."),
# decor
("velvet-rope","Velvet Rope","decor","Brass stanchions rise and a sage velvet rope swings across in front of him, VIP style."),
("applause-sign","Applause Sign","decor","A vintage illuminated 'APPLAUSE' sign lights up on the wall behind him, bulbs blinking on in sequence."),
("dominoes","Dominoes","decor","A row of dominoes lined along the sideboard topples in sequence; the last one flips to reveal a word."),
("reserved-sign","Reserved Sign","decor","A folded 'Reserved' tent card lands on the sofa seat beside him with a little bounce."),
("ice-cube","Ice Cube","decor","An ice cube with a word frozen inside clinks into a crystal glass of amber drink."),
("rotary-dial","Rotary Dial","decor","A vintage rotary phone dial spins number by number in front of the frame, dialling a code."),
("radio-tuner","Radio Tuner","decor","A walnut radio's tuner needle sweeps across the dial, crackling, until it locks onto a station name."),
("chess-move","Chess Move","decor","A chessboard corner with a single piece slides in; the piece moves and 'check' lights amber."),
("drawer-reveal","Drawer Reveal","decor","The walnut sideboard drawer slides open and a card rises out of it, then drops back as it closes."),
("reupholster","Reupholster","decor","The sofa recolours through velvet colourways (rust, navy, ochre) with a swatch strip, then returns to sage."),
("salon-hang","Salon Hang","decor","The gallery frames lift off their nails and rearrange themselves into a new salon hang, then swap back."),
("crooked-frames","Crooked Frames","decor","Gallery frames tilt crooked one by one, then snap perfectly level on his gesture."),
# frame
("velvet-wipe","Velvet Wipe","frame","A swath of crushed sage velvet sweeps across the screen as a wipe, light catching its nap."),
("hardcover","Hardcover","frame","The frame closes like a cloth-bound hardcover book and reopens on the scene, spine and foil title visible."),
("wallpaper","Wallpaper","frame","A roll of patterned wallpaper unfurls down the wall behind him, papering over the gallery wall, then peels off."),
("bevel-mat","Bevel Mat","frame","A cream museum mat with a bevel cut frames him, a thin brass rim and a pencil signature appear."),
("salon-grid","Salon Grid","frame","The shot splits into an irregular salon-style grid of his moments, matching the gallery wall arrangement."),
("bead-curtain","Bead Curtain","frame","A curtain of amber glass beads sways across the frame as a transition, refracting the scene."),
("throw-blanket","Throw Blanket","frame","A knitted throw is tossed over the camera, draping with cloth folds, then pulled away."),
("pillow-toss","Pillow Toss","frame","A sofa cushion flies at the lens and hits it as a cut, bouncing away to reveal the scene."),
("gallery-split","Gallery Split","frame","One big portrait of him is split across all the gallery frames, each frame showing its slice of the image."),
("golden-ratio","Golden Ratio","frame","A golden-spiral composition guide draws itself and settles exactly on his face, with ratio labels."),
]
assert len(P) == 100 and len({p[0] for p in P}) == 100
if __name__ == "__main__":
    import json, os
    order = ["person", "text", "ui", "data", "decor", "frame", "camera"]
    deck = [p for c in order for p in P if p[2] == c]
    reels = [[] for _ in range(10)]
    for i, p in enumerate(deck):
        reels[i % 10].append(p)
    cats = {"person": "Person · AI cut-out", "camera": "Camera & video", "text": "Text & titles", "ui": "UI mockups",
            "data": "Data & infographics", "decor": "Decor & graphics", "frame": "Frames & transitions"}
    out = {"categories": cats, "reels": []}
    md = ["# Lounge pack plan (ls_)\n"]
    for r, items in enumerate(reels):
        # interleave so the same category never sits back to back
        groups = [[p for p in items if p[2] == c] for c in order]
        items = []
        while any(groups):
            for g in groups:
                if g: items.append(g.pop(0))
        rid = f"ls_r{r + 1:02d}"
        out["reels"].append({"id": rid, "bg": "lounge", "effects": [["ls_" + p[0], p[1], p[2]] for p in items]})
        md.append(f"\n## {rid} (builder {r // 2 + 1})\n")
        md += [f"- `ls_{p[0]}` **{p[1]}** ({p[2]}): {p[3]}" for p in items]
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    json.dump(out, open(os.path.join(root, "reels", "reels.json"), "w"), indent=1)
    open(os.path.join(root, "docs", "PLAN.md"), "w").write("\n".join(md) + "\n")
    print([len(x) for x in reels])
