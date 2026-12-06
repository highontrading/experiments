"""M02 Editorial sound: neo-soul lounge bed; paper slides, page turns, soft shutters and pen ticks for every panel."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    tEnd = M["LAST"] + 0.05
    mx.add(kit("thud"), 0.03, -11)                                 # the issue lands
    for k in range(4):                                             # masthead letters rise
        mx.add(syn.mallet(syn.note([62, 66, 69, 74][k])), 0.06 + 0.07 * k, -24, -0.3 + 0.2 * k)
    mx.add(kit("pen", maxlen=0.6), 0.62, -21, 0.2)                 # cover line
    mx.add(kit("slide"), 2.25, -17)                                # running head slides down
    mx.add(kit("slide", rate=1.1), M["DUBAI"] - 0.14, -15, -0.4)   # dateline card
    mx.add(kit("tick"), M["DUBAI"] + 0.25, -20, -0.4)
    mx.add(kit("slide", rate=0.95), M["SHOOT"] - 0.1, -16, 0.4)    # the kit card
    mx.add(kit("shutter"), M["PHONE"] - 0.02, -14, 0.3)
    mx.add(kit("slide", rate=0.9), M["NOED"] - 0.12, -14, 0.5)     # pull quote
    mx.add(kit("tick", rate=0.9), M["NOED"] + 0.02, -17)
    mx.add(kit("tick", rate=1.1), M["NOTL"] + 0.0, -17)
    for c in cuts:                                                 # page turns
        mx.add(kit("pageturn"), c - 0.4, -11)
    mx.add(kit("slide", rate=1.05), cuts[0] + 0.12, -17)           # memo drops in
    mx.add(kit("shutter", rate=1.1), M["RAW"] - 0.04, -15, 0.4)    # raw photo clipped on
    mx.add(kit("tick"), M["CLAUDE"] - 0.02, -17)
    mx.add(kit("pen"), M["TELL"] - 0.02, -16)                      # the note is written
    mx.add(kit("thud", rate=1.3), M["WANT"] + 0.25, -14)           # SENT seal
    for j, m in enumerate(["CUTS", "CAPS", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("tick", rate=0.95 + 0.05 * j), M[m] - 0.05, -16, -0.4 + 0.2 * j)
        mx.add(syn.mallet(syn.note([69, 71, 74, 76, 78][j])), M[m] - 0.04, -23, -0.4 + 0.2 * j)
    mx.add(kit("slide", rate=0.85), M["ALL"] - 0.1, -14)
    mx.add(kit("pen", maxlen=0.7), M["CHAT"] - 0.3, -19)
    mx.add(kit("thud", rate=0.9), M["VE"] - 0.05, -11)             # Vibe Editor
    for k, m in enumerate([62, 66, 69, 73, 76]):
        mx.add(syn.mallet(syn.note(m)), M["VE"] + 0.02 + 0.045 * k, -22, -0.4 + 0.2 * k)
    mx.add(kit("pen", maxlen=0.7), M["PLUGIN"] - 0.03, -18)
    mx.add(kit("shutter"), M["SO"] - 0.04, -13)                    # Fig. 1 plate
    mx.add(kit("slide", rate=1.15), M["WATCH"] - 0.05, -17, -0.3)
    mx.add(kit("pageturn", rate=0.95), tEnd + 0.08 - 0.4, -10)     # into the back cover
    mx.add(kit("thud", rate=0.85), tEnd + 0.25, -13)
    for k, m in enumerate([57, 62, 66, 69, 74]):
        mx.add(syn.mallet(syn.note(m)), tEnd + 0.35 + 0.06 * k, -21, -0.3 + 0.15 * k)
