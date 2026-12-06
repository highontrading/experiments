"""W07 Watercolor sound: calm lofi piano bed; each wash blooms on a water drop or a soft watery swell, ink lines are
pen scratches, paintbrush swishes carry the big washes, wind-chime tones mark the key words."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    end = M["LAST"] + 0.05
    mx.add(kit("bloom"), 0.0, -17)
    mx.add(kit("drop"), 0.12, -15)
    mx.add(kit("brush", maxlen=0.6), 0.55, -18, 0.2)
    mx.add(kit("pen", maxlen=0.45), 1.15, -21)
    # evening walk
    mx.add(kit("brush"), M["EVENING"] - 0.35, -17, -0.2)
    mx.add(kit("drop", rate=1.15), M["WALK"], -17, 0.4)
    mx.add(kit("pen", rate=0.9, maxlen=0.5), M["EVENING"] - 0.2, -22, -0.4)
    mx.add(kit("chime"), M["WALK"] + 0.1, -20, 0.3)
    # phone
    mx.add(kit("drop", rate=0.9), M["FILMING"] - 0.35, -16, 0.3)
    mx.add(kit("pen", maxlen=0.6), M["FILMING"] - 0.15, -21, 0.3)
    mx.add(syn.mallet(syn.note(81), 0.5), M["PHONE"] - 0.2, -23, 0.4)
    # raw / no edits
    mx.add(kit("bloom", rate=1.1), M["TOTALLY"] - 0.35, -18)
    mx.add(kit("drop", rate=1.25), M["RAW"] - 0.1, -16)
    mx.add(kit("brush", rate=1.2), M["NOEDITS"] + 0.3, -15, 0.2)
    # handover card
    mx.add(kit("page"), M["HAND"] - 0.6, -16)
    mx.add(kit("drop", rate=0.95), M["HAND"] - 0.3, -17, -0.3)
    mx.add(kit("pen", maxlen=0.5), M["HAND"] + 0.1, -21)
    mx.add(kit("chime", rate=1.12), M["CLAUDE"] - 0.1, -18, 0.3)
    mx.add(kit("drop", rate=1.1), M["CLAUDE"] - 0.12, -18, 0.3)
    mx.add(kit("pen"), M["DESCRIBE"] - 0.05, -19)
    mx.add(kit("pen", rate=1.1), M["DESCRIBE"] + 0.6, -21)
    for c in cuts:
        mx.add(kit("bloom", rate=0.9), c - 0.6, -22)
    # list
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("drop", rate=[1.0, 1.12, 1.26, 1.33, 1.5][j]), M[m] - 0.15, -15, -0.5 + 0.25 * j)
        mx.add(syn.felt(syn.note([72, 74, 76, 79, 81][j]), 1.2), M[m] - 0.05, -22, -0.4 + 0.2 * j)
    mx.add(kit("pen", rate=1.1, maxlen=0.6), M["TYPE"] - 0.35, -20)
    # Vibe Editor
    mx.add(kit("bloom"), M["VE"] - 0.5, -15)
    mx.add(kit("brush", rate=0.85), M["VE"] - 0.05, -15)
    mx.add(kit("chime", rate=0.89), M["VE"] + 0.1, -16)
    mx.add(kit("drop", rate=0.85), M["PLUGIN"] - 0.3, -17, 0.3)
    # before / after
    mx.add(kit("drop"), M["BEFORE"] - 0.45, -16, -0.3)
    mx.add(kit("pen", maxlen=0.5), M["BEFORE"] + 0.4, -21, -0.2)
    mx.add(kit("drop", rate=1.2), M["STICK"] - 0.3, -16, 0.3)
    mx.add(kit("chime", rate=1.19), M["AFTER"] - 0.2, -19, 0.3)
    # end
    mx.add(kit("page", rate=0.9), end - 0.15, -16)
    mx.add(kit("bloom", rate=0.85), end + 0.1, -15)
    mx.add(kit("brush", rate=0.9), end + 0.45, -16)
    for k, n in enumerate([67, 71, 74, 79]):
        mx.add(syn.felt(syn.note(n), 1.5), end + 0.5 + 0.11 * k, -20, -0.3 + 0.2 * k)
    mx.add(kit("chime"), end + 1.0, -18)
