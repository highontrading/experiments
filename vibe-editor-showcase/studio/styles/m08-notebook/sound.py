"""M08 Notebook sound: acoustic lo-fi ukulele bed; every doodle has its paper sound: sticky slaps, marker squeaks
for strokes, pencil scribbles for strike-outs, pen ticks on the checklist, page flip on cuts, ukulele plucks on reveals."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    end = M["LAST"] + 0.05
    # hook sticky
    mx.add(kit("slap"), 0.02, -12)
    mx.add(kit("marker", maxlen=0.35), 0.38, -18, -0.2)
    mx.add(kit("marker", rate=1.15, maxlen=0.3), 0.85, -17, -0.1)
    mx.add(kit("slap", rate=1.1), 1.1, -15, 0.4)
    mx.add(kit("marker", rate=0.9, maxlen=0.3), 1.45, -18, 0.3)
    # Dubai Marina label + arrow
    mx.add(kit("rustle"), M["DUBAI"] - 0.32, -15, -0.3)
    mx.add(kit("scribble", maxlen=0.4), M["DUBAI"], -20, -0.3)
    mx.add(kit("marker", rate=1.1, maxlen=0.35), M["MARINA"] + 0.25, -17, 0.3)
    mx.add(kit("pluck"), M["MARINA"] + 0.55, -18, 0.3)
    # phone card
    mx.add(kit("slap", rate=0.95), M["SHOOT"] - 0.12, -13, 0.4)
    mx.add(kit("scribble", maxlen=0.45), M["SHOOT"] + 0.05, -20, 0.4)
    mx.add(syn.mallet(syn.note(79)), M["PHONE"] - 0.3, -22, 0.4)
    # no editor / no timeline
    mx.add(kit("slap", rate=0.9), M["NOED"] - 0.12, -11)
    mx.add(kit("scribble", rate=1.1), M["EDITOR"] + 0.25, -13, -0.2)
    mx.add(kit("scribble", rate=0.95), M["TIMELINE"] + 0.45, -13, 0.2)
    for c in cuts:
        mx.add(kit("flip"), c - 0.12, -15)
    # flowchart
    mx.add(kit("slap"), M["GIVE"] - 0.1, -13)
    mx.add(kit("marker", maxlen=0.4), M["GIVE"] + 0.15, -19, -0.3)
    mx.add(kit("marker", rate=1.2, maxlen=0.4), M["CLIP"], -17)
    mx.add(kit("pluck", rate=1.12), M["CLAUDE"], -16, 0.3)
    for k in range(10):
        mx.add(kit("scribble", rate=1.3, maxlen=0.09), M["TELL"] + k * 0.1, -25, 0.1)
    # to-do list
    mx.add(kit("slap", rate=1.05), M["CUTS"] - 0.3, -13, -0.3)
    for j, m in enumerate(["CUTS", "CAPS", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("scribble", rate=1.2, maxlen=0.25), M[m] - 0.08, -22, -0.3)
        mx.add(kit("tick", rate=1.0 + 0.05 * j), M[m] + 0.3, -14, -0.35 + 0.1 * j)
        mx.add(kit("pluck", rate=[1.0, 1.12, 1.26, 1.335, 1.5][j]), M[m] + 0.32, -21, -0.3 + 0.15 * j)
    mx.add(kit("marker", rate=0.85), M["ALL"] - 0.05, -14)
    mx.add(kit("slap", rate=1.1), M["ALL"] + 0.05, -12, 0.4)
    # Vibe Editor
    mx.add(kit("flip", rate=0.9), M["VE"] - 0.3, -14)
    mx.add(kit("marker", rate=0.8), M["VE"], -14)
    mx.add(kit("marker", rate=1.1, maxlen=0.4), M["VE"] + 0.75, -17)
    for k, n in enumerate([72, 76, 79]):
        mx.add(kit("pluck", rate=2 ** ((n - 72) / 12)), M["VE"] + 0.45 + 0.09 * k, -18, -0.2 + 0.2 * k)
    mx.add(kit("scribble", maxlen=0.5), M["PLUGIN"] - 0.05, -20)
    mx.add(kit("pluck", rate=1.5), M["CL2"] + 0.15, -18, 0.3)
    # raw / watch
    mx.add(kit("slap"), M["SO"] - 0.1, -12, -0.3)
    mx.add(kit("marker", maxlen=0.35), M["VERSION"], -17, -0.2)
    mx.add(kit("slap", rate=1.1), M["WATCH"] - 0.1, -13, 0.3)
    mx.add(kit("scribble", maxlen=0.45), M["WATCH"] + 0.4, -20, 0.3)
    # end page
    mx.add(kit("rustle", rate=0.9), end - 0.05, -11)
    mx.add(kit("marker", rate=0.8), end + 0.4, -14)
    mx.add(kit("slap"), end + 0.9, -14)
    mx.add(kit("tick"), end + 1.65, -14)
    for k, n in enumerate([67, 72, 76, 79]):
        mx.add(kit("pluck", rate=2 ** ((n - 72) / 12)), end + 0.45 + 0.1 * k, -18, -0.3 + 0.2 * k)
