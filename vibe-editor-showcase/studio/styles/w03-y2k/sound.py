"""W03 Y2K sound: bubblegum hyperpop-lite bed; bubbly window pops, sparkle twinkles on chrome words, retro UI beeps
for progress bars and buttons, an error chime, IM sent swoosh, glitter rise into the name."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    tEnd = M["LAST"] + 0.05
    mx.add(kit("bloop"), 0.05, -14, -0.2)
    mx.add(kit("sparkle"), 0.3, -15, 0.2)
    mx.add(kit("window"), M["EVENING"] - 0.12, -14)
    mx.add(kit("sparkle", rate=1.15), M["SOCIETY"] - 0.05, -18, 0.3)
    for k in range(4):
        mx.add(kit("beep", rate=1.0 + 0.12 * k), M["WALK"] + 0.3 * k, -25, -0.2)
    mx.add(kit("bloop", rate=0.85), M["FILMING"] - 0.08, -14, -0.3)
    mx.add(syn.switch(), M["FILMING"] + 0.2, -18, -0.3)
    mx.add(kit("bloop", rate=1.2), M["PHONE"] - 0.25, -16, 0.3)
    mx.add(kit("window", rate=1.1), M["TOTALLY"] - 0.08, -14)
    mx.add(kit("sparkle", rate=0.9), M["RAW"] - 0.04, -15)
    mx.add(kit("error"), M["NOEDITS"] - 0.04, -12)
    mx.add(kit("bloop", rate=1.3), M["NOEDITS"] + 0.5, -19, -0.2)
    mx.add(kit("bloop", rate=1.45), M["NOEDITS"] + 0.62, -19, 0.2)
    mx.add(kit("window", rate=0.95), 8.4, -14)
    mx.add(syn.glide(400, 1200, 0.9), M["HAND"] - 0.25, -22)
    mx.add(kit("bloop", rate=0.9), M["CLAUDE"] - 0.05, -14, 0.4)
    for k in range(5):
        mx.add(kit("beep", rate=1.0 + 0.1 * k), M["CLAUDE"] + 0.26 * k, -25, 0.3)
    mx.add(kit("beep", rate=1.6), M["CLAUDE"] + 1.3, -18, 0.3)
    mx.add(kit("window", rate=1.05), 11.6, -14)
    for k in range(18):
        mx.add(syn.key(), M["DESCRIBE"] + k * 0.06, -24, 0.1)
    mx.add(kit("sent"), M["WANT"] - 0.02, -13)
    for c in cuts:
        mx.add(kit("bloop", rate=0.75), c - 0.01, -17)
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("bloop", rate=1.0 + 0.09 * j), S["M"][m] - 0.08, -13, -0.4 + 0.2 * j)
        mx.add(kit("sparkle", rate=1.0 + 0.08 * j), S["M"][m] + 0.05, -22, -0.4 + 0.2 * j)
    mx.add(kit("sparkle", rate=0.85), M["TYPE"] - 0.32, -15)
    for k in range(6):
        mx.add(syn.key(), M["TYPE"] - 0.2 + k * 0.07, -25)
    mx.add(kit("bloop", rate=0.95), M["CALLED"] - 0.1, -16)
    mx.add(kit("glitter"), M["VE"] - 1.2, -17)
    mx.add(kit("sparkle"), M["VE"] - 0.06, -10)
    mx.add(kit("bloop", rate=0.8), M["VE"] - 0.04, -13)
    mx.add(kit("bloop", rate=1.1), M["PLUGIN"] - 0.1, -15, 0.2)
    mx.add(kit("window"), 22.3, -14)
    for k in range(4):
        mx.add(kit("beep", rate=0.9 + 0.15 * k), M["STICK"] + 0.25 * k, -24)
    mx.add(kit("beep", rate=1.7), M["AFTER"] - 0.05, -16)
    mx.add(kit("bloop", rate=1.2), M["AFTER"] - 0.05, -15)
    mx.add(kit("glitter", rate=1.1), tEnd - 0.4, -17)
    mx.add(kit("sparkle"), tEnd + 0.25, -11)
    mx.add(kit("bloop"), tEnd + 0.4, -14, -0.2)
    mx.add(kit("bloop", rate=1.2), tEnd + 0.55, -14, 0.2)
    mx.add(kit("bloop", rate=1.4), tEnd + 0.75, -16)
