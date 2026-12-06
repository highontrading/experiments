"""M09 Luxury sound: deep lounge house bed; every reveal gets a soft chime or glass ting, panels arrive on silk swishes,
the big words sit on a warm sub swell, the list is a run of crystal mallets. Quiet, sparse, expensive."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    end = M["LAST"] + 0.05
    mx.add(kit("boom"), 0.0, -14)
    mx.add(kit("silk"), 0.05, -17)
    mx.add(kit("shimmer"), 0.25, -20, 0.2)
    mx.add(kit("chime"), 0.75, -19, -0.2)
    # location / phone
    mx.add(kit("silk", rate=1.1), M["DUBAI"] - 0.35, -17, -0.2)
    mx.add(kit("ting"), M["DUBAI"] - 0.05, -18, -0.2)
    mx.add(syn.crystal(syn.note(88)), M["MARINA"] + 0.2, -24, 0.3)
    mx.add(kit("silk", rate=0.95), M["SHOOT"] - 0.3, -17, 0.3)
    mx.add(kit("ting", rate=1.12), M["PHONE"] - 0.4, -19, 0.4)
    # no editor / no timeline
    mx.add(kit("boom", rate=1.1), M["NOED"] - 0.15, -14)
    mx.add(kit("silk", rate=1.2, maxlen=0.5), M["EDITOR"] + 0.3, -19, -0.3)
    mx.add(kit("chime", rate=0.94), M["NOTL"] - 0.05, -19)
    mx.add(kit("silk", rate=1.3, maxlen=0.5), M["TIMELINE"] + 0.55, -19, 0.3)
    for c in cuts:
        mx.add(kit("shimmer", rate=1.1), c - 0.85, -24)
    # handover card
    mx.add(kit("silk"), M["GIVE"] - 0.2, -17)
    mx.add(kit("ting", rate=0.9), M["RAW"] - 0.2, -18, -0.3)
    mx.add(kit("silk", rate=1.4, maxlen=0.5), M["CLIP"], -20, 0.2)
    mx.add(kit("chime"), M["CLAUDE"], -17, 0.3)
    for k in range(16):
        mx.add(kit("key", rate=1.0 + 0.04 * (k % 3)), M["TELL"] + k * 0.069, -27, 0.1)
    # menu
    mx.add(kit("silk", rate=0.9), M["CUTS"] - 0.4, -17)
    for j, m in enumerate(["CUTS", "CAPS", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(syn.crystal(syn.note([76, 79, 83, 86, 88][j])), M[m] - 0.1, -21, -0.3 + 0.15 * j)
        mx.add(kit("ting", rate=1.0 + 0.06 * j), M[m] + 0.35, -24, -0.3 + 0.15 * j)
    mx.add(kit("boom", rate=0.95), M["ALL"] - 0.1, -13)
    mx.add(kit("shimmer"), M["ALL"] - 0.05, -19)
    # Vibe Editor
    mx.add(kit("shimmer", rate=0.9), M["VE"] - 1.2, -18)
    mx.add(kit("boom", rate=0.85), M["VE"] - 0.12, -11)
    mx.add(kit("chime", rate=0.89), M["VE"] + 0.05, -16)
    mx.add(kit("ting"), M["PLUGIN"] - 0.1, -18, 0.2)
    # raw / watch
    mx.add(kit("silk"), M["SO"] - 0.15, -17)
    mx.add(kit("ting", rate=0.84), M["RAWW"] - 0.3, -18, -0.2)
    mx.add(kit("chime", rate=1.12), M["WATCH"] - 0.1, -18, 0.2)
    # end card
    mx.add(kit("boom", rate=0.8), end - 0.05, -11)
    mx.add(kit("silk", rate=0.85), end, -17)
    mx.add(kit("shimmer", rate=0.95), end + 0.3, -18)
    for k, n in enumerate([69, 73, 76, 81]):
        mx.add(syn.crystal(syn.note(n + 12)), end + 0.5 + 0.12 * k, -22, -0.3 + 0.2 * k)
    mx.add(kit("chime"), end + 1.0, -17)
