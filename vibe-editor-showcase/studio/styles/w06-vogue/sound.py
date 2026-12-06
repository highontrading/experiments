"""W06 Vogue Runway sound: runway house bed, a flash burst (charge + pop) on every flash pop, a shutter burst for
the cover shoot, heel clicks on the cover lines, deep bass hits on the masthead, the splices and the name drop,
silk swishes on the looks."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    W = {w["i"]: w["t"] for w in S["words"]}
    end = M["LAST"] + 0.05
    # masthead + hook flashes
    mx.add(kit("bass"), 0.02, -10)
    mx.add(kit("flash"), 0.0, -12, 0.3)
    mx.add(kit("flash", rate=1.08), 0.36, -15, -0.4)
    for j in range(4):
        mx.add(kit("heel", rate=1.0 + 0.03 * j), 0.05 + 0.07 * j, -21, -0.3 + 0.2 * j)
    # cover lines: a heel click each
    for t0, pan in [(M["EVENING"] - 0.06, -0.3), (M["FILMING"] - 0.06, -0.3), (M["TOTALLY"] - 0.06, -0.3), (W[21] - 0.05, -0.2),
                    (M["HAND"] - 0.08, -0.3), (M["DESCRIBE"] - 0.06, -0.2), (M["TYPE"] - 0.08, -0.3), (M["PLUGIN"] - 0.08, -0.3),
                    (M["BEFORE"] - 0.3, -0.2), (M["STICK"] - 0.04, -0.3)]:
        mx.add(kit("heel"), t0, -16, pan)
        mx.add(kit("heel", rate=1.06), t0 + 0.24, -20, pan + 0.1)
    mx.add(kit("flash", rate=0.95), M["PHONE"] - 0.04, -14, 0.4)
    mx.add(kit("swish"), M["RAW"] - 0.06, -15, 0.4)
    mx.add(kit("flash"), M["NOEDITS"] - 0.04, -15, -0.4)
    mx.add(kit("burst"), 7.68, -13)
    for c in cuts:
        mx.add(kit("flash"), c - 0.03, -12)
        mx.add(kit("bass", rate=1.1), c - 0.01, -12)
    for k in range(10):
        mx.add(syn.key(), M["EDIT"] - 0.2 + k * 0.06, -26, 0.2)
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("swish", rate=1.0 + 0.05 * j), M[m] - 0.08, -15, -0.3 + 0.15 * j)
        mx.add(kit("flash", rate=1.1), M[m] - 0.04, -19, 0.4 - 0.2 * j)
    # name drop
    mx.add(kit("bass"), M["VE"] - 0.03, -9)
    mx.add(kit("burst", rate=1.05), M["VE"] - 0.05, -12)
    mx.add(kit("flash"), M["VE"] + 0.4, -15, 0.3)
    mx.add(kit("flash", rate=1.05), M["AFTER"] - 0.05, -15, -0.3)
    # the finished cover
    mx.add(kit("bass", rate=0.95), end, -10)
    mx.add(kit("flash"), end - 0.02, -11)
    mx.add(kit("flash", rate=1.1), end + 0.2, -16, 0.4)
    for j in range(5):
        mx.add(kit("heel", rate=1.0 + 0.02 * j), end + 0.25 + 0.14 * j, -20, -0.3 + 0.15 * j)
