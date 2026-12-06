"""W05 35mm Film sound: warm guitar bed, a quiet projector purr underneath, typewriter strikes for every typed
graphic, film-advance + shutter on each splice, paper slides for the lab objects, a bell on the stamped order."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    end = M["LAST"] + 0.05

    def typing(t0, n, cps, db=-22, pan=0.2):
        for k in range(n):
            mx.add(kit("type", rate=0.92 + 0.16 * ((k * 7) % 5) / 4), t0 + k / cps, db, pan)

    # projector bed under the opening and the end of roll
    mx.add(kit("projector"), 0.0, -27)
    mx.add(kit("projector"), end - 0.2, -25)
    mx.add(kit("shutter"), 0.02, -14)
    typing(0.02, 6, 15, -22)
    typing(0.4, 8, 14, -21)
    # film-can label
    mx.add(kit("slide"), M["EVENING"] - 0.1, -15, -0.3)
    typing(M["EVENING"], 5, 14, -23, -0.2)
    # viewfinder + shutter on "phone"
    mx.add(kit("advance", rate=1.1), M["FILMING"] - 0.1, -17)
    typing(M["FILMING"] + 0.1, 6, 14, -23)
    mx.add(kit("shutter"), M["PHONE"] - 0.01, -11)
    # contact strip + grease pencil
    mx.add(kit("slide", rate=0.9), M["TOTALLY"] - 0.12, -15, 0.3)
    mx.add(syn.glide(900, 1400, 0.4), M["RAW"] + 0.05, -30, -0.2)
    typing(M["RAW"], 4, 14, -22)
    typing(M["NOEDITS"], 5, 14, -22)
    # envelope -> order slip
    mx.add(kit("slide"), M["HAND"] - 0.12, -14, -0.2)
    typing(M["CLAUDE"] - 0.1, 6, 14, -22)
    mx.add(kit("slide", rate=1.1), M["DESCRIBE"] - 0.1, -15, 0.2)
    typing(M["DESCRIBE"] + 0.3, 16, 14, -23)
    # splices
    for c in cuts:
        mx.add(kit("advance"), c - 0.12, -13)
        mx.add(kit("shutter", rate=0.9), c, -14)
    # processing list: a strike for each tick
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        typing(M[m] - 0.06, 3, 16, -22, -0.3 + 0.15 * j)
        mx.add(kit("type", rate=0.8), M[m] + 0.16, -15, -0.3 + 0.15 * j)
    mx.add(kit("bell"), M["TYPE"] + 0.12, -15)
    mx.add(syn.thock(110, 60, 0.3), M["TYPE"] + 0.12, -14)
    # film carton
    mx.add(kit("slide", rate=0.85), M["VE"] - 0.06, -13, 0.3)
    mx.add(kit("shutter"), M["VE"] + 0.02, -15)
    typing(M["PLUGIN"] - 0.06, 8, 14, -22)
    # print + academy leader
    mx.add(kit("slide"), M["BEFORE"] - 0.3, -14, 0.4)
    typing(M["BEFORE"], 3, 12, -22, 0.3)
    for k in range(3):
        mx.add(syn.mallet(syn.note(81)), M["STICK"] - 0.05 + 0.37 * k, -19)
    # end of roll
    mx.add(kit("advance", rate=0.9), end, -14)
    typing(end + 0.3, 7, 11, -21)
    typing(end + 0.9, 9, 15, -22)
    mx.add(kit("bell", rate=1.05), end + 1.55, -18)
