"""W02 Scrapbook sound: indie folk-pop bed; tape rips for every taped scrap, rubber stamps, paper rustles, an instant
camera click for the polaroid, pencil scribbles for handwriting, sticker peels for stickers."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    tEnd = M["LAST"] + 0.05
    mx.add(kit("rustle"), 0.0, -15)                                   # headline scrap
    mx.add(kit("tape"), 0.12, -16, -0.4)
    mx.add(kit("tape", rate=1.1), 0.22, -18, 0.4)
    mx.add(kit("stamp"), 0.62, -10)                                   # BY TEXTING
    mx.add(kit("pencil", maxlen=0.45), 1.0, -19)
    mx.add(kit("click"), M["EVENING"] - 0.12, -12, 0.4)               # polaroid
    mx.add(kit("tape", rate=0.95), M["EVENING"] + 0.1, -18, 0.4)
    mx.add(kit("sticker"), M["SOCIETY"] - 0.1, -15, -0.4)
    mx.add(kit("sticker", rate=0.9), M["FILMING"] - 0.08, -14, -0.3)  # phone sticker
    mx.add(kit("pencil", maxlen=0.5), M["PHONE"] - 0.15, -18, 0.2)
    mx.add(kit("rustle", rate=1.2), M["TOTALLY"] - 0.12, -19)
    mx.add(kit("stamp", rate=0.95), M["RAW"] - 0.04, -9, -0.3)       # RAW
    mx.add(kit("stamp", rate=1.08), M["NOEDITS"] + 0.08, -10, 0.3)   # NO EDITS
    mx.add(kit("sticker", rate=1.1), 7.3, -16, 0.4)                   # filter note
    mx.add(kit("tape", rate=1.05), 7.42, -19, 0.4)
    mx.add(kit("rustle"), M["HAND"] - 0.35, -14)                      # letter to claude
    mx.add(kit("click", rate=1.25, maxlen=0.35), M["HAND"] + 0.05, -17, 0.5)
    mx.add(kit("pencil"), M["CLAUDE"] - 0.05, -17)
    mx.add(kit("pencil"), M["DESCRIBE"] - 0.1, -17)
    mx.add(kit("pencil", rate=0.95, maxlen=0.6), M["DESCRIBE"] + 0.9, -18)
    mx.add(kit("stamp", rate=1.1), M["WANT"] + 0.22, -11)             # SENT
    for c in cuts:                                                    # kraft sheet transitions
        mx.add(kit("rustle", rate=0.9), c - 0.3, -13)
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("tape", rate=0.95 + 0.05 * j), M[m] - 0.1, -15, -0.4 + 0.2 * j)
        mx.add(syn.mallet(syn.note([72, 74, 76, 79, 81][j])), M[m] - 0.08, -24, -0.4 + 0.2 * j)
    mx.add(kit("sticker"), M["TYPE"] - 0.3, -16, 0.4)
    mx.add(kit("rustle", rate=0.8), M["VE"] - 0.2, -14)                # collage page
    for k in range(10):                                               # ransom letters land
        mx.add(kit("sticker", rate=1.0 + 0.04 * k, maxlen=0.2), M["VE"] - 0.1 + 0.06 * k, -21, -0.5 + 0.1 * k)
    mx.add(kit("tape"), M["PLUGIN"] - 0.12, -15)
    mx.add(kit("stamp", rate=0.9), M["BEFORE"] - 0.06, -10)
    mx.add(kit("sticker", rate=1.05), M["BEFORE"] + 0.25, -17, 0.4)
    mx.add(kit("tape", rate=1.1), M["STICK"] - 0.1, -16, 0.3)
    mx.add(kit("rustle", rate=0.85), tEnd - 0.05, -13)                # end page
    mx.add(kit("click"), tEnd + 0.3, -15, 0.4)
    for k in range(10):
        mx.add(kit("sticker", rate=1.0 + 0.04 * k, maxlen=0.2), tEnd + 0.45 + 0.05 * k, -22, -0.5 + 0.1 * k)
    mx.add(kit("tape"), tEnd + 1.05, -16)
    mx.add(kit("stamp"), tEnd + 1.4, -10)
