"""W09 Game UI Quest sound: chiptune bed; every game event has its 8-bit cue (menu blips for windows and text,
coins for items, power-up for item get, achievement jingle, level-up fanfare, warp sweeps on screen changes)."""


def cues(mx, S, kit, syn):
    M, (c1, c2), W = S["M"], S["cuts"], S["words"]
    tEnd = M["LAST"] + 0.05
    # dialogue box: a tiny blip per word as the text types
    for w in W:
        mx.add(kit("select", rate=1.7, maxlen=0.06), w["t"] - 0.02, -29, 0.2)
    # HUD + NEW QUEST
    mx.add(kit("select"), 0.0, -17)
    mx.add(kit("warp", rate=1.2), 0.05, -17)
    for k in range(13):
        mx.add(kit("select", rate=2.0, maxlen=0.04), 0.3 + k * 0.062, -27)
    mx.add(kit("coin", rate=0.9), 1.15, -18)
    # area title
    mx.add(kit("warp"), M["EVENING"] - 0.05, -16)
    for k in range(10):
        mx.add(kit("select", rate=1.5, maxlen=0.05), M["SOCIETY"] - 0.15 + k * 0.04, -25)
    # item get, raw stats, achievement
    mx.add(kit("powerup"), M["FILMING"] - 0.1, -13)
    mx.add(kit("coin"), M["FILMING"], -19, 0.3)
    mx.add(kit("select", rate=1.2), M["RAW"] - 0.05, -19)
    mx.add(kit("select", rate=1.3), M["RAW"] + 0.25, -20)
    mx.add(kit("achieve"), M["NOEDITS"] - 0.06, -11)
    mx.add(kit("coin", rate=1.1), M["NOEDITS"] + 0.1, -17, 0.3)
    # pixel dissolve on the cuts
    for c in (c1, c2):
        mx.add(syn.glide(900, 220, 0.22), c - 0.12, -21)
    # trade with Claude
    mx.add(kit("warp", rate=1.05), 8.72, -17)
    mx.add(kit("select", rate=0.9), M["HAND"] - 0.1, -19)
    sel = M["CLAUDE"] + 0.3
    mx.add(kit("select"), sel, -13)
    mx.add(syn.glide(400, 1200, 0.3), sel + 0.05, -21)
    mx.add(kit("coin", rate=1.2), sel + 0.5, -14, -0.2)
    # quest log
    mx.add(kit("warp", rate=1.1), M["DESCRIBE"] - 0.22, -18)
    mx.add(kit("select", rate=1.1), M["DESCRIBE"] - 0.02, -20)
    mx.add(kit("select", rate=1.2), M["DESCRIBE"] + 0.13, -20)
    mx.add(kit("powerup", rate=1.3), M["WANT"] + 0.02, -15)
    # inventory fills
    mx.add(kit("warp", rate=0.95), c1 + 0.04, -18)
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("coin", rate=1.0 + 0.07 * j), M[m] - 0.03, -14, -0.4 + 0.2 * j)
    mx.add(kit("powerup", rate=1.1), M["TYPE"] - 0.02, -13)
    # level up -> new skill
    mx.add(kit("levelup"), c2 + 0.05, -10)
    mx.add(kit("achieve", rate=0.9), M["VE"] - 0.04, -12)
    mx.add(kit("select", rate=0.95), M["PLUGIN"] - 0.05, -17)
    mx.add(kit("coin", rate=1.15), M["CL2"], -17, 0.2)
    # save files
    mx.add(kit("warp", rate=1.15), M["BEFORE"] - 0.3, -17)
    mx.add(kit("select", rate=1.1), M["STICK"] - 0.1, -19)
    mx.add(kit("select"), M["AFTER"] - 0.04, -14)
    mx.add(kit("powerup", rate=1.2), M["AFTER"], -16)
    # end card: quest complete
    mx.add(kit("warp", rate=0.85), tEnd, -15)
    mx.add(kit("achieve", rate=0.8), tEnd + 0.3, -12)
    mx.add(kit("select"), tEnd + 0.9, -18)
    mx.add(kit("select"), tEnd + 1.7, -20)
