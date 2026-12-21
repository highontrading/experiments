# (look, theme, accent, pattern, [five in-scene beats], full-frame beat)
B = lambda e, **p: (e, p)
FR = lambda bg, gap=14, margin=16, radius=28, intro="rise", outro="scale", order=(0, 1, 3, 2): {"bg": bg, "gap": gap, "margin": margin, "radius": radius, "intro": intro, "outro": outro, "order": list(order)}
MU = lambda bed, start=0, tempo=1.0, semis=0, tone="": {"bed": bed, "start": start, "tempo": tempo, "semis": semis, "tone": tone}

# 01 focus: charcoal, cream, burnt orange
V["01"] = {"bpm": 100, "music": MU("bed_classy"), "frame": FR("#0E0C0B", 14, 16, 30, "rise", "scale"), "tiles": [
    (look("noir"), K, "FF6B2C", "P1", [
        B("flip-clock", value="05:00", label="before the world wakes"), B("focus-lock", word="Focus.", accent="FF8A4F"),
        B("dial-rings", to=90, unit="min", label="deep work"), B("ink-halo", note="in the zone", accent="FF6B2C"), B("spotlight", word="Flow.", accent="FFD9B8")],
        B("type-wall", a="LESS", b="NOISE", hot="FOCUS", line="one thing at a time", bg="14100E", accent="FF6B2C", enter="barn", exit="left")),
    (look("grey", "EFE5D6"), L, "E8562A", "Q1", [
        B("notify-stack", items=[{"app": "Messages", "time": "now", "title": "Muted", "body": "42 chats can wait", "icon": "bag", "color": "E8562A"}, {"app": "Calendar", "time": "now", "title": "Blocked", "body": "9:00 to 10:30, deep work", "icon": "card", "color": "1B1B1E"}, {"app": "Phone", "time": "now", "title": "Do not disturb", "body": "On until noon", "icon": "bag", "color": "2F6B5B"}]),
        B("day-switch", off="Loud", on="Quiet", colOn="E8562A"), B("weight-wave", word="BREATHE"),
        B("checklist", title="Today", items=["One big task", "One small win", "Phone away"]), B("sun-disc", text="SLOW IS SMOOTH · SMOOTH IS FAST · ", color="E8562A", c2="F6C79B")],
        B("wave-field", bg="1A0D08", accent="FF7A3D", c2="B5442A", l1="Protect the", l2="first hour", enter="up", exit="down")),
    (look("coral", "D9502B", zoom=1.08), K, "FFE3C2", "P2", [
        B("pop-frame", word="Deep", sub="work, no phone", color="1B1613"), B("streak-grid", days=30, title="day streak", accent="FFE3C2"),
        B("type-orbit", text="ONE THING AT A TIME · ", accent="FFFFFF"), B("keycaps", keys=["⌘", "D"], word="Quiet.", accent="1B1613"), B("stat-trio", items=[["1", "goal"], ["90", "minutes"], ["0", "tabs"]], accent="FFE3C2")],
        B("year-grid", l1="One year", l2="of deep work", bg="F3EADC", accent="E8562A", enter="up", exit="left")),
    (look("sand"), L, "E8562A", "Q2", [
        B("search-bar", query="how to get focus back", results=["Close every tab", "One task, one timer", "Walk, then start"], pick=2, accent="E8562A", theme="light"),
        B("voice-wave", title="Brown noise", time=90), B("giant-digits", value="01", unit="priority"),
        B("karaoke", lines=["Do less.", "Finish", "more."], accent="FFB07A"), B("player-card", title="Deep focus", sub="Ninety minutes", theme="light")],
        B("big-roll", value="1,440", label="minutes, spent well", bg="E8562A", enter="right", exit="right")),
]}

# 02 launch: electric blue, lime, white, black
V["02"] = {"bpm": 120, "music": MU("bed"), "frame": FR("#0A0B10", 10, 10, 18, "cross", "zoom", (0, 1, 2, 3)), "tiles": [
    (look("cobalt"), K, "E4FF3A", "Q1", [
        B("marquee-behind", a="NEW DROP", b="OUT NOW"), B("giant-digits", value="10", unit="days", accent="E4FF3A"), B("ribbon-path", text="IT IS LIVE", accent="E4FF3A"),
        B("drop-badges", colors=["E4FF3A", "FFFFFF", "0D0E11", "9DB4FF", "2440E6"], seed=4), B("stat-trio", items=[["2.4k", "signups"], ["31%", "opens"], ["9", "sold out"]])],
        B("tile-mosaic", colors=["2440E6", "E4FF3A", "FFFFFF", "0D0E11", "9DB4FF"], word="Live.", band="0D0E11", enter="diag", exit="doors")),
    (look("white"), L, "2440E6", "P1", [
        B("title-behind", lead="something new", word="Launch", accent="2440E6"), B("phone-behind", small="Day one", big="Sold out", accent="2440E6"),
        B("sticker-slap", items=[["New", "2440E6", 190, 470, -12, 1], ["1st", "E4FF3A", 880, 430, 10, 2], ["Hot", "FF5B2E", 190, 800, 8, 0], ["Go!", "0D0E11", 900, 830, -9, 2]]),
        B("comment-rise", items=[[1, "Finally!"], [8, "Take my money"], [4, "Ordered two"], [6, "So clean"], [10, "Restock when?"]], accent="2440E6"), B("card-ring", cards=[["Launch", "bolt", "2440E6"], ["Email", "mail", "E4FF3A"], ["Reels", "play", "FF5B2E"], ["Offer", "star", "0D0E11"], ["Site", "globe", "9DB4FF"], ["Live", "mic", "2FC6A0"]])],
        B("card-deck", cards=[["Tease", "play", "2440E6"], ["Email", "mail", "FF5B2E"], ["Drop", "bolt", "E4FF3A"], ["Live", "mic", "7C5CFF"], ["Proof", "star", "2FC6A0"]], line="Five plays.", sub="One launch.", bg="0C1030", enter="doors", exit="iris")),
    (look("lilac", "DDF23C"), L, "2440E6", "P2", [
        B("sticker-cut", c1="2440E6", c2="3D5BFF", word="Hello."), B("design-select", word="Bigger", accent="2440E6"),
        B("curve-behind", to=318, accent="2440E6"), B("chat-bubbles", a="Is it live yet?", b="Go look.", **{"from": 9}), B("ink-halo", note="that's her", accent="2440E6")],
        B("orb-burst", bg="0A0F2E", accent="E4FF3A", label="THE MOMENT", line1="Built quietly", line2="Launched loudly", ink="0B0D08")),
    (look("navy", "16181F", flip=1), K, "E4FF3A", "Q2", [
        B("flip-clock", value="09:00", label="doors open", accent="E4FF3A"), B("dot-matrix", word="READY"), B("keycaps", keys=["⌘", "S"], word="Shipped.", accent="E4FF3A"),
        B("weight-wave", word="MOMENTUM"), B("pay-card", amount=12400, label="day one", name="NORTHFIELD", c2="2440E6")],
        B("type-tunnel", colors=["E4FF3A", "2440E6", "FFFFFF", "0D0E11"], end="2440E6", l1="Doors", l2="are open", enter="iris", exit="barn")),
]}

# 03 creator studio: violet, rose, ink
V["03"] = {"bpm": 110, "music": MU("bed_30"), "frame": FR(["#1B1030", "#0C0716"], 16, 20, 40, "spread", "center"), "tiles": [
    (look("sage", "EFA9C4"), L, "5B3BE8", "P1", [
        B("palette-fan", chips=[["5B3BE8", "Violet"], ["EFA9C4", "Rose"], ["FFD9E6", "Blush"], ["FFB23F", "Honey"], ["1B1030", "Ink"], ["F4EFFB", "Milk"], ["FF5B7A", "Lip"]]), B("before-after", a="Raw", b="Graded"),
        B("comment-rise", accent="5B3BE8", items=[[5, "The colours!"], [2, "Tutorial please"], [11, "How is this one take"], [3, "Saved"], [7, "Obsessed"]]), B("player-card", title="Episode 24", sub="Making it look easy", accent="5B3BE8"), B("sticker-cut", c1="5B3BE8", c2="7557F2", word="Cut.")],
        B("brand-panels", name="Muse", letter="M", colors=["5B3BE8", "FFE3EC", "EFA9C4", "BBA9FF", "1B1030"], tag="Made to be watched", enter="up", exit="barn")),
    (look("navy", "4A2FA0", zoom=1.1), K, "FF9EC2", "Q1", [
        B("film-strip", label="1 shoot. 30 clips.", accent="FF9EC2"), B("karaoke", lines=["Hook them", "in one", "second."], accent="FF9EC2"), B("focus-lock", word="Action.", accent="FF9EC2"),
        B("giant-digits", value="30", unit="clips", accent="FF9EC2"), B("type-orbit", text="FILM ONCE · POST ALL MONTH · ", accent="FF9EC2")],
        B("editor-timeline", title="final_v1", bg="120B24", accent="FF9EC2", c2="7C5CFF", c3="FFB23F", enter="card", exit="left")),
    (look("lilac"), L, "5B3BE8", "Q2", [
        B("voice-wave", title="Voiceover", time=38), B("design-select", word="Taller", accent="5B3BE8"), B("spotlight", word="You.", accent="FFE0EE"),
        B("callouts", items=[{"at": "head", "kick": "HOST", "text": "One take"}, {"at": "shoulderL", "kick": "LIGHT", "text": "Soft key, left"}, {"at": "knee", "kick": "SET", "text": "One chair"}]), B("drop-badges", colors=["5B3BE8", "EFA9C4", "FFB23F", "FFFFFF", "1B1030"], seed=9)],
        B("tile-mosaic", colors=["5B3BE8", "FFE3EC", "1B1030", "FFB23F", "EFA9C4"], word="Roll.", band="1B1030", enter="down", exit="up")),
    (look("coral", "1C1430", flip=1), K, "B79CFF", "P2", [
        B("marquee-behind", a="CAMERA", b="ROLLING", accent="EFA9C4", second="5B3BE8", icon="play"), B("streak-grid", days=30, title="posts in a row", icon="flame", accent="B79CFF"),
        B("stat-trio", items=[["30", "clips"], ["1", "hour"], ["4x", "reach"]], accent="EFA9C4"), B("prompt-box", prompt="Turn this into 12 reels", steps=["Cuts and captions", "Motion graphics", "Ready to post"], accent="B79CFF"), B("echo-clones", word="On repeat.", accent="7C5CFF")],
        B("big-roll", value="1,000,000", label="views, one chair", bg="EFA9C4", enter="left", exit="right")),
]}

# 04 money: forest, mint, cream, gold
V["04"] = {"bpm": 104, "music": MU("bed_classy", 0, 1.04, 3), "frame": FR("#F3EEE2", 14, 18, 34, "curtain", "scale"), "tiles": [
    (look("emerald"), K, "F2C45A", "Q1", [
        B("pay-card", amount=4800, label="received", name="OLIVE STUDIO", c1="0F2A22", c2="2FA57A", accent="F2C45A"), B("iso-bars", tag="+318%", accent="F2C45A"), B("chat-bubbles", a="Invoice sent?", b="Already paid.", accent="2FA57A", **{"from": 1}),
        B("dial-rings", to=92, unit="%", label="paid on time", pct=.92, accent="F2C45A"), B("weight-wave", word="PROFIT", accent="F2C45A")],
        B("area-chart", to=48200, l1="One system.", l2="Compounding.", bg="07130E", accent="3BE38A", enter="left", exit="iris")),
    (look("grey", "BFE3C8", flip=1), L, "12694A", "P1", [
        B("title-behind", lead="know your", word="Margin", accent="12694A"), B("stat-trio", items=[["68%", "margin"], ["$4.8k", "a day"], ["3", "offers"]], accent="12694A"),
        B("checklist", title="Friday", items=["Send invoices", "Chase one", "Pay yourself"], accent="12694A"), B("curve-behind", to=48, prefix="$", suffix="k", accent="12694A"), B("sticker-slap", items=[["Paid", "12694A", 200, 360, -12, 1], ["$$$", "F2C45A", 880, 380, 10, 2], ["Yes", "FF7A59", 170, 720, 9, 0], ["Net", "0F2A22", 915, 740, -8, 2]])],
        B("bento-dashboard", bg="0A1A14", accent="7FE3B0", title="Money, sorted", revenue=48210, ring=.82, ringLabel="Collected", toggles=["Invoices", "Reminders", "Taxes"], feed=["Invoice #318 paid", "New client · Maya L.", "Taxes set aside"])),
    (look("amber", "0E3A2C", zoom=1.12), K, "F2C45A", "P2", [
        B("giant-digits", value="40", unit="% more", accent="F2C45A"), B("search-bar", query="how to raise my prices", results=["Raise them for new clients", "Sell the outcome", "Say it, then stop talking"], pick=2, accent="2FA57A"),
        B("type-orbit", text="CHARGE MORE · DO LESS · ", band=True, accent="F2C45A"), B("dot-matrix", word="PRICE", accent="F2C45A"), B("ink-halo", note="worth it", accent="F2C45A")],
        B("card-deck", cards=[["Audit", "check", "F2C45A"], ["Setup", "bolt", "2FA57A"], ["Retain", "heart", "FF7A59"], ["Course", "play", "BFE3C8"], ["Call", "bell", "12694A"]], line="One offer.", sub="Priced right.", bg="0B2119", enter="doors", exit="iris")),
    (look("white", "F1E7CF"), L, "12694A", "Q2", [
        B("notify-stack", items=[{"app": "Payments", "time": "now", "title": "Payment received", "body": "$240.00 from Maya L.", "icon": "card", "color": "12694A"}, {"app": "Payments", "time": "now", "title": "Payment received", "body": "$1,180.00 from Northfield", "icon": "card", "color": "12694A"}, {"app": "Store", "time": "now", "title": "New order", "body": "3 items, $86.00", "icon": "bag", "color": "E0902F"}]),
        B("kinetic-stack", lines=[{"t": "Stop", "f": "grot", "s": 190}, {"t": "trading time", "f": "serif", "s": 150}, {"t": "for money.", "f": "grot", "s": 150, "hi": True}], accent="F2C45A"), B("keycaps", keys=["+", "$"], word="Raise it.", accent="12694A"),
        B("phone-behind", small="Paid while", big="Sleeping", accent="12694A"), B("day-switch", off="Hourly", on="Value", colOn="12694A")],
        B("big-roll", value="48,210", label="dollars, zero late nights", bg="12694A", enter="right", exit="right")),
]}

# 05 agents: ice, ink, signal violet
V["05"] = {"bpm": 115.2, "music": MU("bed", 0, .96, -3), "frame": FR("#05070C", 8, 8, 22, "wipe", "center"), "tiles": [
    (look("noir", flip=1), K, "7FE7FF", "Q1", [
        B("code-window", lines=["agent.watch(inbox)", "agent.reply(leads)", "agent.book(calls)"], out="3 calls booked", accent="7FE7FF"), B("dot-matrix", word="AGENT", accent="7FE7FF"), B("echo-clones", word="Five of you.", accent="3E7BFF", deep="050B1E"),
        B("iso-bars", tag="+240%", accent="7FE7FF", skip=[1]), B("spotlight", word="Awake.", accent="CFEFFF")],
        B("node-graph", bg="070B14", accent="7FE7FF", title="Runs itself", enter="down", exit="down")),
    (look("white", "DCE7F6"), L, "3E5BFF", "P1", [
        B("prompt-box", prompt="Handle my inbox today", steps=["Read 214 emails", "Replied to leads", "Booked 3 calls"], accent="3E5BFF"), B("day-switch", off="Manual", on="Auto", colOn="3E5BFF"),
        B("title-behind", lead="it never", word="Sleeps", accent="3E5BFF"), B("card-ring", cards=[["Leads", "user", "3E5BFF"], ["Email", "mail", "0D1330"], ["Calls", "bell", "00A6C8"], ["Notes", "check", "8B7CFF"], ["Tasks", "bolt", "FF6B4A"], ["Time", "clock", "7FE7FF"]]), B("word-wheel", words=["Emails", "Calls", "Quotes", "Invoices", "Follow-ups"], note="handled", accent="3E5BFF")],
        B("wave-field", bg="050A1C", accent="7FE7FF", c2="3E5BFF", l1="Work happens", l2="without you", enter="up", exit="down")),
    (look("cobalt", "101B4A", zoom=1.12), K, "7FE7FF", "P2", [
        B("chat-bubbles", a="Did you reply yet?", b="All 214 of them.", accent="3E7BFF", **{"from": 6}), B("ink-halo", note="already did", accent="7FE7FF"),
        B("checklist", title="Overnight", items=["Sort the inbox", "Chase invoices", "Prep tomorrow"], theme="dark", accent="3E7BFF"), B("film-strip", label="It edits, too.", accent="7FE7FF"), B("type-orbit", text="ALWAYS ON · NEVER TIRED · ", band=True, accent="7FE7FF")],
        B("globe-arcs", bg="050B1E", accent="7FE7FF", value=24, unit="hours a day", line="every time zone", enter="iris", exit="up")),
    (look("lilac", "151A2C", flip=1), K, "A99BFF", "Q2", [
        B("search-bar", query="what can an agent do", results=["Answer every lead", "Fill your calendar", "Write the first draft"], pick=2, accent="8B7CFF"), B("dial-rings", to=87, unit="%", label="handled for you", pct=.87, accent="A99BFF"), B("voice-wave", title="Calling a lead", time=64, accent="A99BFF"),
        B("notify-stack", theme="dark", items=[{"app": "Agent", "time": "now", "title": "Lead answered", "body": "Replied in 9 seconds", "icon": "bag", "color": "8B7CFF"}, {"app": "Agent", "time": "now", "title": "Call booked", "body": "Friday, 11:00", "icon": "card", "color": "3E7BFF"}, {"app": "Agent", "time": "now", "title": "Invoice sent", "body": "Paid 4 minutes later", "icon": "card", "color": "00A6C8"}]), B("weight-wave", word="AUTOPILOT", accent="A99BFF")],
        B("bento-dashboard", bg="090B16", accent="A99BFF", title="While you slept", revenue=9640, ring=.87, ringLabel="Automated")),
]}

# 06 brand and design: tomato, butter, sage, ink on cream
V["06"] = {"bpm": 110, "music": MU("bed_30", 8.727, 1.0, 3), "frame": FR("#F4EEE3", 0, 0, 0, "slide", "wipe", (0, 1, 2, 3)), "tiles": [
    (look("sand", "F3C63B"), L, "E2452B", "P1", [
        B("design-select", word="Bolder", accent="E2452B"), B("palette-fan", chips=[["E2452B", "Tomato"], ["F3C63B", "Butter"], ["F4EEE3", "Oat"], ["9DB79A", "Sage"], ["2F4A36", "Pine"], ["1C1C22", "Ink"], ["F2A9B8", "Rose"]]),
        B("sun-disc", text="FORM FOLLOWS FEELING · ", color="E2452B", c2="F4EEE3"), B("callouts", items=[{"at": "head", "kick": "ROLE", "text": "Art director"}, {"at": "shoulderL", "kick": "RULE", "text": "Less"}, {"at": "knee", "kick": "TOOL", "text": "Taste"}]), B("serif-statement", label="THE ONLY RULE", word="Restraint.", size=210)],
        B("brand-panels", name="Olive", letter="O", colors=["2F4A36", "F4EEE3", "E2452B", "9DB79A", "1C1C22"], tag="Slow made well", enter="up", exit="barn")),
    (look("sage"), L, "E2452B", "Q1", [
        B("type-orbit", text="LESS BUT BETTER · ", accent="E2452B"), B("weight-wave", word="CONTRAST", accent="E2452B"), B("before-after", a="Template", b="Taste"),
        B("sticker-slap", items=[["Good", "E2452B", 210, 330, -12, 1], ["Aa", "F3C63B", 870, 400, 10, 2], ["Grid", "2F4A36", 185, 700, 8, 0], ["Yes", "F2A9B8", 905, 760, -9, 1]]), B("ink-halo", note="on brand", accent="E2452B")],
        B("tile-mosaic", colors=["E2452B", "F4EEE3", "2F4A36", "F3C63B", "F2A9B8"], word="Shape.", band="1C1C22", enter="diag", exit="doors")),
    (look("crimson"), K, "F3C63B", "Q2", [
        B("ribbon-path", text="MAKE IT MOVE", accent="F3C63B"), B("pop-frame", word="Taste", sub="cannot be templated", color="F3C63B"), B("dot-matrix", word="LOGO", accent="F3C63B"),
        B("spotlight", word="Look.", accent="FFE9C2"), B("marquee-behind", a="TYPE", b="COLOUR", accent="F3C63B", second="F4EEE3")],
        B("type-tunnel", colors=["E2452B", "F3C63B", "9DB79A", "2F4A36"], end="F4EEE3", l1="Hello", l2="new identity", enter="iris", exit="left")),
    (look("coral", "2F4A36", zoom=1.1, flip=1), K, "F2A9B8", "P2", [
        B("focus-lock", word="Detail.", accent="F2A9B8", readout="f/2.0"), B("card-ring", cards=[["Logo", "star", "E2452B"], ["Type", "grid", "F3C63B"], ["Colour", "sun", "F2A9B8"], ["Motion", "play", "F4EEE3"], ["Voice", "mic", "9DB79A"], ["Print", "check", "1C1C22"]]),
        B("title-behind", lead="design is a", word="Feeling", accent="F2A9B8"), B("giant-digits", value="01", unit="typeface", accent="F2A9B8"), B("karaoke", lines=["Take one", "thing", "away."], accent="F2A9B8", theme="light")],
        B("type-wall", a="KERN", b="SPACE", hot="REPEAT", line="until it feels right", bg="F4EEE3", accent="E2452B", enter="right", exit="up")),
]}

# 07 global community: sunset, navy, cream
V["07"] = {"bpm": 120, "music": MU("bed", 10, 1.0, 4), "frame": FR(["#2A1022", "#0B1026"], 12, 14, 999 // 28, "zoom", "slide"), "tiles": [
    (look("coral"), L, "E8364F", "Q1", [
        B("community-orbit", count=2418, label="members", accent="E8364F"), B("comment-rise", items=[[1, "Hi from Lisbon"], [8, "Hi from Lagos"], [4, "Hi from Seoul"], [6, "Hi from Bogotá"], [10, "Hi from Mumbai"]], accent="E8364F"), B("sticker-cut", c1="E8364F", c2="F2566B", word="Hey."),
        B("curve-behind", to=2418, prefix="", suffix="", accent="E8364F"), B("sun-disc", text="COME AS YOU ARE · ", color="E8364F", c2="FFD9A0")],
        B("orb-burst", bg="1C0A14", accent="FF9A5B", label="THE POINT", line1="Not followers", line2="A community", ink="1C0A14")),
    (look("navy"), K, "FF9A5B", "P1", [
        B("type-orbit", text="EVERYONE IS INVITED · ", band=True, accent="FF9A5B"), B("giant-digits", value="42", unit="cities", accent="FF9A5B"),
        B("chat-bubbles", a="Can anyone join?", b="You just did.", accent="E8364F", **{"from": 11}), B("drop-badges", colors=["FF9A5B", "E8364F", "FFD9A0", "FFFFFF", "24356E"], seed=21, faces=9), B("dial-rings", to=98, unit="%", label="come back", pct=.98, accent="FF9A5B")],
        B("globe-arcs", bg="0A1030", accent="FF9A5B", value=142, unit="countries", line="one group chat", enter="iris", exit="up")),
    (look("sand", "F08A5D", flip=1), L, "1D2A5E", "P2", [
        B("marquee-behind", a="HELLO", b="WORLD", accent="1D2A5E", second="FFE9D2", icon="globe"), B("player-card", title="Live call", sub="312 people listening", accent="E8364F", theme="light"),
        B("stat-trio", items=[["42", "cities"], ["2.4k", "people"], ["1", "room"]], accent="1D2A5E"), B("ink-halo", note="say hi", accent="1D2A5E"), B("word-wheel", words=["Mentors", "Friends", "Clients", "Partners", "People"], note="find your", accent="1D2A5E")],
        B("year-grid", l1="One year", l2="of meeting up", bg="FFE9D2", accent="E8364F", enter="up", exit="left")),
    (look("emerald", "14305A", zoom=1.08), K, "FFB46B", "Q2", [
        B("echo-clones", word="Together.", accent="E8364F", deep="1A0B1E"), B("voice-wave", title="Group call", time=128, accent="FFB46B"), B("day-switch", off="Alone", on="Together", colOn="E8364F", size=200),
        B("card-ring", cards=[["Chat", "mail", "E8364F"], ["Calls", "mic", "FFB46B"], ["Meet", "globe", "FFFFFF"], ["Learn", "star", "7FA8FF"], ["Share", "heart", "FF7AB6"], ["Help", "user", "2FC6A0"]]), B("notify-stack", theme="dark", items=[{"app": "Community", "time": "now", "title": "Maya joined", "body": "Lisbon, 2 minutes ago", "icon": "bag", "color": "E8364F"}, {"app": "Community", "time": "now", "title": "Ade joined", "body": "Lagos, just now", "icon": "bag", "color": "FFB46B"}, {"app": "Community", "time": "now", "title": "Meet-up on Friday", "body": "24 people are going", "icon": "card", "color": "3E7BFF"}])],
        B("card-deck", cards=[["Lisbon", "sun", "E8364F"], ["Lagos", "heart", "FFB46B"], ["Seoul", "star", "FFE9D2"], ["Bogotá", "bolt", "3E7BFF"], ["Mumbai", "globe", "FF7AB6"]], line="Five cities.", sub="One table.", bg="120C24", enter="doors", exit="iris")),
]}

# 08 habits: olive, clay, cream
V["08"] = {"bpm": 94, "music": MU("bed_classy", 0, .94, -2, "warm"), "frame": FR("#E9E2D0", 18, 22, 48, "fade", "drop"), "tiles": [
    (look("sage", "C9D3B0"), L, "3F5B34", "Q1", [
        B("sun-disc", text="START SMALL · STAY LONG · ", color="E0A53A", c2="3F5B34"), B("checklist", title="Morning", items=["Water first", "Walk outside", "No phone"], accent="3F5B34"), B("focus-lock", word="Calm.", accent="3F5B34"),
        B("giant-digits", value="21", unit="days in", accent="3F5B34"), B("karaoke", lines=["One percent", "better", "today."], accent="F2C45A")],
        B("year-grid", l1="365 days", l2="of small steps", bg="F1EBDA", accent="3F5B34", enter="up", exit="left")),
    (look("amber"), K, "FFE3A6", "P1", [
        B("streak-grid", days=30, title="day streak", accent="FFE3A6"), B("pop-frame", word="Again", sub="same time tomorrow", color="3F5B34"),
        B("dial-rings", to=30, unit="min", label="every morning", pct=.5, accent="FFE3A6"), B("before-after", a="Day 1", b="Day 100"), B("iso-bars", tag="Day 100", values=[.16, .22, .34, .48, .7, 1], accent="FFE3A6", base=1140, h=760)],
        B("type-wall", a="WALK", b="READ", hot="REST", line="then do it again", bg="22301C", accent="E0A53A", enter="barn", exit="left")),
    (look("lilac", "33472B", zoom=1.08), K, "E0A53A", "P2", [
        B("flip-clock", value="06:30", label="same time, every day", accent="E0A53A"), B("weight-wave", word="PATIENCE", accent="E0A53A"),
        B("notify-stack", theme="dark", items=[{"app": "Habit", "time": "now", "title": "Time to walk", "body": "Ten minutes is enough", "icon": "spark", "color": "E0A53A"}, {"app": "Habit", "time": "now", "title": "Write one page", "body": "Day 40 in a row", "icon": "mail", "color": "5F7F4C"}, {"app": "Habit", "time": "now", "title": "Lights out", "body": "Same time tomorrow", "icon": "spark", "color": "C9703A"}]), B("spotlight", word="Still.", accent="FFEBC2"), B("stat-trio", items=[["8", "hours"], ["10k", "steps"], ["1", "page"]], accent="E0A53A")],
        B("wave-field", bg="141C10", accent="E0A53A", c2="5F7F4C", l1="Go slow,", l2="go far", enter="up", exit="down")),
    (look("grey", "E3A77E", flip=1), L, "3F2A1C", "Q2", [
        B("title-behind", lead="show up", word="Daily", accent="3F5B34"), B("comment-rise", items=[[3, "Day 12 for me"], [9, "Day 40!"], [0, "Starting today"], [5, "Never missed one"], [7, "Same time tomorrow"]], accent="3F5B34"), B("type-orbit", text="TINY STEPS · EVERY DAY · ", band=True, theme="dark", accent="FFE3A6"),
        B("player-card", title="Evening walk", sub="Twenty quiet minutes", accent="3F5B34"), B("keycaps", keys=["1", "%"], word="Better.", accent="3F5B34")],
        B("big-roll", value="10,000", label="small steps", bg="E0A53A", enter="right", exit="right")),
]}

# 09 learning: indigo, sunflower, lilac
V["09"] = {"bpm": 114.4, "music": MU("bed_30", 0, 1.04, -3), "frame": FR("#FFFFFF", 12, 14, 26, "drop", "cross"), "tiles": [
    (look("white", "FFCB2E", zoom=1.05), L, "3A22C8", "P1", [
        B("search-bar", query="how do I learn faster", results=["Teach it to someone", "Test, then re-read", "Sleep on it"], pick=1, accent="3A22C8", theme="light"), B("sticker-slap", items=[["Quiz", "3A22C8", 200, 380, -12, 1], ["A+", "FF5B4A", 885, 380, 10, 2], ["Try", "FFFFFF", 175, 760, 8, 0], ["Aha", "0E8F6E", 910, 780, -9, 1]]),
        B("design-select", word="Learn", accent="3A22C8"), B("phone-behind", small="Lesson 12", big="Passed", accent="3A22C8"), B("curve-behind", to=94, prefix="", suffix="%", accent="3A22C8")],
        B("node-graph", nodes=[["Read it", "spark"], ["Try it", "bolt"], ["Break it", "heart"], ["Fix it", "check"], ["Teach it", "user"]], bg="0E0A2A", accent="FFCB2E", title="How it sticks", enter="down", exit="down")),
    (look("lilac", flip=1), L, "3A22C8", "Q1", [
        B("word-wheel", words=["What", "When", "Who", "How", "Why"], note="start with", accent="3A22C8"), B("callouts", items=[{"at": "head", "kick": "STEP 1", "text": "Get curious"}, {"at": "shoulderL", "kick": "STEP 2", "text": "Ask badly"}, {"at": "knee", "kick": "STEP 3", "text": "Ask again"}]), B("giant-digits", value="10", unit="minutes", accent="3A22C8"),
        B("chat-bubbles", a="I don't get it", b="Yet.", accent="3A22C8", **{"from": 2}), B("palette-fan", chips=[["3A22C8", "Read"], ["FFCB2E", "Try"], ["FF5B4A", "Fail"], ["0E8F6E", "Fix"], ["B79CFF", "Ask"], ["FFFFFF", "Teach"], ["17122E", "Rest"]])],
        B("card-deck", cards=[["Read", "star", "FFCB2E"], ["Quiz", "check", "3A22C8"], ["Notes", "mail", "FF5B4A"], ["Talk", "mic", "B79CFF"], ["Rest", "moon", "0E8F6E"]], line="Ten minutes.", sub="Every day.", bg="17122E", enter="doors", exit="iris")),
    (look("crimson", "2A1870", flip=1), K, "FFCB2E", "P2", [
        B("dot-matrix", word="LEARN", accent="FFCB2E"), B("prompt-box", prompt="Explain it like I'm ten", steps=["Simple words", "One example", "A quick quiz"], accent="B79CFF"),
        B("streak-grid", days=30, title="lessons done", icon="star", accent="FFCB2E"), B("marquee-behind", a="ASK WHY", b="AGAIN", accent="FFCB2E", second="FF5B4A"), B("echo-clones", word="Teach it.", accent="B79CFF", deep="140B38")],
        B("area-chart", to=94, prefix="", l1="It clicks.", l2="Then it compounds.", marks=["Day 1", "10", "30", "60", "90"], bg="0E0A2A", accent="FFCB2E", enter="left", exit="iris")),
    (look("cobalt", "0E7A62"), K, "FFCB2E", "Q2", [
        B("film-strip", label="Watch it once.", accent="FFCB2E"), B("weight-wave", word="PRACTICE", accent="FFCB2E"), B("ribbon-path", text="KEEP GOING", accent="FFCB2E"),
        B("card-ring", cards=[["Read", "star", "FFCB2E"], ["Try", "bolt", "FF5B4A"], ["Ask", "user", "FFFFFF"], ["Quiz", "check", "3A22C8"], ["Talk", "mic", "B79CFF"], ["Rest", "moon", "17122E"]]), B("dial-rings", to=94, unit="%", label="remembered", pct=.94, accent="FFCB2E")],
        B("tile-mosaic", colors=["3A22C8", "FFCB2E", "FFFFFF", "0E8F6E", "B79CFF"], word="Play.", band="17122E", enter="left", exit="doors")),
]}

# 10 night: wine, ember, black
V["10"] = {"bpm": 90, "music": MU("bed_classy", 0, .9, -5, "warm"), "frame": FR("#000000", 6, 0, 0, "center", "curtain"), "tiles": [
    (look("crimson", zoom=1.12), K, "FFB37A", "Q1", [
        B("spotlight", word="Rare.", accent="FFD2A8"), B("type-orbit", text="AFTER MIDNIGHT · ", band=True, accent="FFB37A"), B("before-after", a="Before", b="After", filter="grayscale(1) contrast(.9) brightness(.9)"),
        B("dial-rings", to=100, unit="%", label="all in", pct=1, accent="FFB37A"), B("focus-lock", word="Night.", accent="FFB37A", readout="f/1.2")],
        B("wave-field", bg="14040A", accent="FF6A4D", c2="8A1F3C", l1="Slow burn,", l2="long run", enter="up", exit="down")),
    (look("noir", "1D080E", zoom=1.08, flip=1), K, "FF5B4A", "P1", [
        B("voice-wave", title="Late night take", time=214, accent="FF5B4A"), B("title-behind", lead="quiet", word="Power", accent="FF5B4A"),
        B("ink-halo", note="that one", accent="FF5B4A"), B("weight-wave", word="MIDNIGHT", accent="FF5B4A"), B("player-card", title="Side B", sub="Recorded in one take", accent="FF5B4A")],
        B("orb-burst", bg="12060A", accent="FF7A5B", label="AFTER DARK", line1="Everyone sleeps", line2="You build", ink="12060A")),
    (look("emerald", "101216", flip=1), K, "E9C9A0", "P2", [
        B("pop-frame", word="Noir", sub="one light, one chair", color="7A1428"), B("flip-clock", value="02:47", label="still going", accent="E9C9A0"),
        B("film-strip", label="Shot in the dark.", accent="E9C9A0"), B("giant-digits", value="24", unit="frames", accent="E9C9A0"), B("sun-disc", text="LAST LIGHT · FIRST LIGHT · ", color="B2263F", c2="E9C9A0", theme="dark")],
        B("type-tunnel", colors=["7A1428", "E9C9A0", "2B0B14", "FF6A4D"], end="0B0708", l1="Stay", l2="for the end", enter="iris", exit="barn")),
    (look("navy", "3A0F1C", zoom=1.1, flip=1), K, "FFB37A", "Q2", [
        B("echo-clones", word="Never alone.", accent="B2263F", deep="14040A"), B("pay-card", amount=9400, label="while you slept", name="AFTER DARK", c1="1A0A10", c2="B2263F", accent="FFB37A"), B("serif-statement", label="THE LAST WORD", word="Patience.", size=210),
        B("karaoke", lines=["Good things", "happen", "late."], accent="FFB37A"), B("design-select", word="Finer", accent="FF6A4D")],
        B("globe-arcs", bg="0E0508", accent="FFB37A", value=24, unit="hour city", line="someone is always up", enter="iris", exit="up")),
]}
