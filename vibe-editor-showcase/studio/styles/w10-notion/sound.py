"""W10 Notion Doc sound: lo-fi chill bed; soft workspace sounds only: trackpad taps, quiet keyboard, gentle pops for
blocks, wooden checkbox ticks, soft panel slides, one warm marimba chime for 'done' moments."""


def cues(mx, S, kit, syn):
    M, (c1, c2), W = S["M"], S["cuts"], S["words"]
    tEnd = M["LAST"] + 0.05
    # captions are typed: a very soft key per word
    for w in W:
        mx.add(syn.key(), w["t"] - 0.04, -29, 0.25)
    # A: page, title typed, hook callout, properties
    mx.add(kit("pop"), 0.02, -14)
    mx.add(kit("keys", maxlen=0.6), 0.06, -21, 0.1)
    mx.add(kit("slide"), 0.5, -17)
    for k, tt in enumerate([2.3, M["SOCIETY"] - 0.08, M["FILMING"] - 0.08, M["PHONE"] - 0.06]):
        mx.add(kit("pop", rate=1.0 + 0.07 * k), tt, -18, -0.2 + 0.15 * k)
    # B: to-do list, raw, no edits
    mx.add(kit("slide", rate=1.05), M["TOTALLY"] - 0.12, -17)
    mx.add(kit("check"), M["TOTALLY"] + 0.15, -13, -0.2)
    mx.add(kit("check", rate=1.08), M["RAW"] + 0.1, -13, 0.0)
    mx.add(kit("slide", rate=1.4, maxlen=0.3), M["NOEDITS"] + 0.08, -18, 0.2)
    mx.add(kit("pop", rate=0.9), M["NOEDITS"] + 0.18, -15, 0.25)
    mx.add(kit("pop", rate=1.15), 7.75, -20)
    # C: share popover, invite Claude
    mx.add(kit("slide", rate=0.95), 8.66, -17)
    mx.add(kit("pop", rate=1.1), M["HAND"] - 0.12, -18)
    mx.add(kit("keys", maxlen=0.32), M["CLAUDE"] - 0.32, -20, 0.1)
    mx.add(kit("pop", rate=1.25), M["CLAUDE"] + 0.02, -16)
    mx.add(kit("tap"), M["CLAUDE"] + 0.62, -12, 0.3)
    mx.add(kit("pop", rate=1.05), M["CLAUDE"] + 0.74, -17)
    mx.add(kit("chime", rate=1.2), M["CLAUDE"] + 1.0, -21)
    # D: slash command
    mx.add(kit("slide", rate=1.1), M["DESCRIBE"] - 0.22, -18)
    mx.add(syn.key(), M["DESCRIBE"], -15)
    mx.add(kit("pop", rate=1.3), M["DESCRIBE"] + 0.05, -16)
    t, end = M["DESCRIBE"] + 0.06, M["WANT"] + 0.25
    while t < end:
        mx.add(syn.key(), t, -24, 0.1)
        t += 0.052
    mx.add(syn.click(0.9), M["WANT"] + 0.3, -17)
    # E: edits checklist
    mx.add(kit("slide"), c1 + 0.06, -17)
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("check", rate=1.0 + 0.06 * j), M[m] - 0.02, -13, -0.3 + 0.15 * j)
    mx.add(kit("chime"), M["COLOR"] + 0.3, -16)
    mx.add(kit("pop", rate=0.95), M["TYPE"] - 0.1, -18)
    # F: Vibe Editor page
    mx.add(kit("slide", rate=0.9), c2 + 0.06, -17)
    mx.add(kit("pop", rate=0.85), c2 + 0.16, -15)
    mx.add(kit("keys", maxlen=0.5), M["VE"] - 0.05, -18, 0.1)
    mx.add(kit("pop", rate=1.1), M["PLUGIN"] - 0.08, -15, -0.15)
    mx.add(kit("pop", rate=1.25), M["CL2"] - 0.06, -15, 0.15)
    # G: before / after toggles
    mx.add(kit("slide", rate=1.05), M["BEFORE"] - 0.42, -17)
    mx.add(kit("tap"), M["BEFORE"] + 0.02, -13, -0.3)
    mx.add(kit("pop", rate=1.15), M["STICK"] - 0.1, -19)
    mx.add(kit("tap", rate=1.05), M["AFTER"] - 0.05, -13, -0.3)
    # end page
    mx.add(kit("slide", rate=0.8), tEnd, -14)
    mx.add(kit("pop", rate=0.8), tEnd + 0.3, -14)
    mx.add(kit("chime", rate=0.9), tEnd + 0.55, -13)
    for j in range(5):
        mx.add(kit("check", rate=1.0 + 0.05 * j), tEnd + 0.78 + 0.08 * j, -20, 0.2)
