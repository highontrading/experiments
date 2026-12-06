"""M05 Tech Keynote sound: ambient cinematic electronic bed; soft swells under every blur reveal, glassy clicks for
cards and UI, a deep shimmer reveal for "Introducing", taps for typing, a glass toggle for Before/After."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    tEnd = M["LAST"] + 0.05
    mx.add(kit("swell"), 0.0, -15)
    mx.add(kit("shimmer"), 0.5, -19, 0.2)
    mx.add(kit("glass"), M["DUBAI"] - 0.12, -15, -0.3)
    mx.add(kit("air"), M["DUBAI"] - 0.15, -21, -0.3)
    mx.add(kit("air", rate=1.1), M["SHOOT"] - 0.08, -20, 0.3)
    mx.add(kit("glass", rate=0.9), M["SHOOT"], -16, 0.3)
    mx.add(kit("swell", rate=1.05), M["NOED"] - 0.55, -17)
    mx.add(kit("reveal", maxlen=1.2), M["NOED"] - 0.04, -13)
    mx.add(kit("glass", rate=1.15), M["NOTL"] - 0.04, -14)
    mx.add(kit("air", rev=True), M["NOTL"] + 0.5, -21)
    for c in cuts:
        mx.add(kit("air", rate=0.85), c - 0.18, -22)
    mx.add(kit("glass"), cuts[0] + 0.05, -16)
    mx.add(kit("glass", rate=1.2), M["RAW"] - 0.12, -16, -0.3)
    mx.add(kit("shimmer", rate=1.1), M["CLAUDE"], -20, 0.4)
    for k in range(16):
        mx.add(kit("tap", rate=0.95 + 0.1 * (k % 3)), M["TELL"] - 0.05 + k * 0.056, -26, 0.1)
    mx.add(syn.bubble(500, 1300, 0.1), M["WANT"] + 0.15, -17)
    for j, m in enumerate(["CUTS", "CAPS", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("glass", rate=0.9 + 0.08 * j), M[m] - 0.1, -14, -0.4 + 0.2 * j)
        mx.add(syn.crystal(syn.note(76 + [0, 2, 4, 7, 9][j]), 0.08), M[m] - 0.05, -24, -0.4 + 0.2 * j)
    mx.add(kit("swell", rate=1.1), M["ALL"] - 0.5, -18)
    mx.add(kit("shimmer"), M["ALL"] - 0.04, -17)
    mx.add(kit("swell"), M["VE"] - 1.4, -15)
    mx.add(kit("reveal"), M["VE"] - 0.06, -9)
    mx.add(kit("glass", rate=0.85), M["PLUGIN"] - 0.1, -15)
    for i in range(4):
        mx.add(kit("tap", rate=1.0 + 0.08 * i), M["VE"] + 0.5 + i * 0.22, -21, [-0.5, -0.5, 0.5, 0.5][i])
    mx.add(kit("air", rev=True), M["SO"] - 0.6, -20)
    mx.add(kit("glass"), M["SO"] - 0.05, -15)
    mx.add(kit("tap"), M["WATCH"] - 0.05, -20)
    mx.add(kit("glass", rate=1.25), M["TURNS"] - 0.1, -13)
    mx.add(kit("shimmer", rate=0.9), M["TURNS"], -18)
    mx.add(kit("reveal", rate=1.05), tEnd + 0.1, -11)
    for k, n in enumerate([64, 71, 76, 83]):
        mx.add(syn.crystal(syn.note(n), 0.1), tEnd + 0.4 + 0.1 * k, -22, -0.3 + 0.2 * k)
