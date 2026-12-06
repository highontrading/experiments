"""M01 Bold Authority sound: trap bed, hard impacts on slams and cuts, pops for every graphic, dings on the list."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    mx.add(kit("hit"), 0.04, -9)                       # hook slam
    mx.add(kit("pop"), 0.45, -14)
    mx.add(kit("pop", rate=1.15), M["DUBAI"] - 0.05, -15, -0.3)
    mx.add(kit("pop", rate=0.9), M["SHOOT"], -15, 0.4)
    mx.add(kit("hit"), M["NOED"] - 0.02, -8)
    mx.add(kit("scratch"), M["NOED"] + 0.28, -17)
    mx.add(kit("hit", rate=1.1), M["NOTL"] - 0.02, -9)
    mx.add(kit("scratch", rate=1.1), M["NOTL"] + 0.28, -17)
    for c in cuts:
        mx.add(kit("slam"), c - 0.01, -14)
    mx.add(kit("pop"), M["GIVE"] - 0.1, -15)
    mx.add(kit("pop", rate=1.2), M["RAW"], -16, -0.2)
    for k in range(14):                                # typing the request
        mx.add(syn.key(), M["TELL"] + k * 0.066, -24, 0.15)
    mx.add(syn.bubble(), M["WANT"] + 0.25, -15)
    for j, m in enumerate(["CUTS", "CAPS", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("pop", rate=1.0 + 0.06 * j), M[m] - 0.04, -14, -0.4 + 0.2 * j)
        mx.add(kit("ding", rate=1.0 + 0.05 * j), M[m] + 0.18, -19, -0.4 + 0.2 * j)
    mx.add(kit("stamp"), M["ALL"] - 0.03, -10)
    mx.add(kit("riser"), M["VE"] - 1.55, -17)
    mx.add(kit("hit"), M["VE"] - 0.05, -6)
    mx.add(kit("pop", rate=0.85), M["PLUGIN"], -15)
    mx.add(kit("stamp", rate=0.95), M["RAWW"] - 0.05, -10)
    mx.add(kit("pop", rate=1.1), M["WATCH"], -15, 0.4)
    end = M["LAST"] + 0.05
    mx.add(kit("hit", rate=0.9), end, -10)
    mx.add(kit("pop"), end + 0.55, -14)
