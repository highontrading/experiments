"""W01 Clean Girl sound: dreamy bedroom-pop bed; soft pops for pills, bubbles for stickers, light chimes for the hero,
gentle taps for typing, a soft send swoop, airy swishes on exits."""


def cues(mx, S, kit, syn):
    M = S["M"]
    tEnd = M["LAST"] + 0.05
    mx.add(kit("chime"), 0.02, -15)                                   # hook
    mx.add(kit("pop"), 0.06, -17)
    mx.add(kit("bubble"), 0.74, -16, 0.2)                            # "i just asked claude"
    mx.add(kit("swish"), 1.62, -21)
    mx.add(kit("bubble", rate=0.9), M["EVENING"] - 0.1, -15, -0.3)   # evening walk sticker
    mx.add(kit("pop", rate=1.15), M["SOCIETY"] - 0.08, -17, 0.4)
    mx.add(kit("bubble", rate=1.1), M["FILMING"] - 0.08, -15, 0.4)   # phone sticker
    mx.add(kit("pop", rate=0.95), M["PHONE"] - 0.1, -17, -0.3)
    mx.add(kit("swish", rate=1.1), M["TOTALLY"] - 0.12, -21)
    mx.add(kit("pop", rate=0.85), M["RAW"] - 0.05, -14)              # 100% raw
    mx.add(kit("bubble"), M["NOEDITS"] - 0.06, -15)                  # no edits card
    for j in range(3):
        mx.add(kit("pop", rate=1.1 + 0.08 * j), M["NOEDITS"] + 0.55 + 0.45 * j, -20, -0.2 + 0.2 * j)
    mx.add(kit("chime", rate=1.2), 8.25, -19, 0.3)                   # "yet"
    mx.add(kit("swish"), M["HAND"] - 0.55, -20)
    mx.add(kit("bubble", rate=0.95), M["HAND"] - 0.4, -15)           # chat card
    mx.add(kit("pop", rate=1.05), M["CLAUDE"] - 0.1, -16, 0.3)       # attachment
    for k in range(16):                                              # typing
        mx.add(kit("tap", rate=0.95 + 0.1 * ((k * 7) % 3)), M["DESCRIBE"] + k * 0.075, -24, 0.25)
    mx.add(kit("send"), M["WANT"] + 0.08, -14, 0.3)
    mx.add(kit("bubble", rate=1.2), M["WANT"] + 0.25, -18, -0.3)
    notes = [72, 76, 79, 83, 84]
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("pop", rate=1.0 + 0.07 * j), M[m] - 0.08, -15, -0.4 + 0.2 * j)
        mx.add(syn.mallet(syn.note(notes[j])), M[m] + 0.27, -23, -0.4 + 0.2 * j)
    for k in range(6):
        mx.add(kit("tap"), M["TYPE"] - 0.2 + k * 0.08, -24)
    mx.add(kit("chime", rate=0.9), M["VE"] - 0.1, -13)               # vibe editor
    mx.add(kit("swish", rate=0.9), M["VE"] - 0.15, -21)
    mx.add(kit("pop", rate=0.9), M["PLUGIN"] - 0.1, -16, 0.2)
    mx.add(kit("bubble", rate=0.9), M["BEFORE"] - 0.25, -15, -0.4)
    mx.add(kit("pop", rate=1.1), M["STICK"] - 0.08, -16, 0.4)
    mx.add(kit("swish", rate=0.8), tEnd, -18)                         # end screen
    mx.add(kit("chime"), tEnd + 0.35, -14)
    for j, m in enumerate([67, 71, 74, 79]):
        mx.add(syn.mallet(syn.note(m)), tEnd + 0.4 + 0.09 * j, -22, -0.3 + 0.2 * j)
