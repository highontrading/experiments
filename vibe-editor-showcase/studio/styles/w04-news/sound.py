"""W04 Breaking News sound: news theme bed; a stinger on the BREAKING open and the EXCLUSIVE, swooshes on graphic
wipes, a flip click on every headline change, ticker clicks, teletype for the request, data blips on the rundown."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    tEnd = M["LAST"] + 0.05
    mx.add(kit("sting"), 0.0, -9)
    mx.add(kit("swoosh"), 0.42, -16, 0.3)
    mx.add(kit("swoosh", rate=1.15), 1.75, -18, -0.3)          # ticker + lower third arrive
    mx.add(kit("hit", rate=1.1), 1.9, -15)
    flips = [M["FILMING"] - 0.05, M["RAW"] - 0.05, M["HAND"] - 0.05, M["CAPS"] - 0.1, M["TYPE"] - 0.3, M["BEFORE"] - 0.3]
    for f in flips:
        mx.add(kit("flip"), f, -17, -0.2)
    mx.add(kit("swoosh"), M["EVENING"] - 0.1, -16, -0.4)
    for k in range(3):
        mx.add(kit("blip", rate=1.0 + 0.1 * k), M["SOCIETY"] + 0.3 * k, -24, -0.4)
    mx.add(kit("swoosh", rate=0.95), M["FILMING"] - 0.05, -16, -0.4)
    mx.add(kit("blip"), M["FILMING"] + 0.1, -20, -0.4)
    mx.add(kit("hit"), M["RAW"] - 0.06, -13)
    mx.add(kit("hit", rate=0.9), M["NOEDITS"] - 0.06, -12)
    for k in range(7):
        mx.add(syn.click(0.8), M["NOEDITS"] + k * 0.065, -25)
    mx.add(kit("swoosh", rate=0.85), 8.45, -14)                   # split screen
    mx.add(kit("swoosh", rate=1.1), 8.6, -17, 0.5)
    mx.add(kit("blip", rate=0.8), M["CLAUDE"] - 0.05, -16, 0.4)
    req = "Cut it like a news package: lower thirds, a ticker, a stinger."
    for k, ch in enumerate(req):
        if ch != " " and k % 2 == 0:
            mx.add(kit("type", rate=0.95 + 0.05 * (k % 3)), M["DESCRIBE"] - 0.1 + k * 1.3 / len(req), -25, 0.4)
    mx.add(kit("swoosh", rate=1.2, rev=True), cuts[0] - 0.42, -18)
    for c in cuts:
        mx.add(kit("hit", rate=1.25), c - 0.01, -18)
    mx.add(kit("swoosh"), M["CAPS"] - 0.12, -16, -0.4)
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("blip", rate=1.0 + 0.08 * j), M[m] - 0.08, -15, -0.4)
        mx.add(syn.click(1.0), M[m] + 0.14, -21, -0.4)
    mx.add(kit("swoosh", rate=1.05), M["TYPE"] - 0.32, -16)
    mx.add(kit("sting", rate=1.05), M["VE"] - 0.1, -10)
    mx.add(kit("swoosh"), M["PLUGIN"] - 0.1, -16)
    mx.add(kit("swoosh", rate=0.9), M["BEFORE"] - 0.3, -17, -0.4)
    mx.add(kit("swoosh", rate=1.1), M["STICK"] - 0.1, -17, -0.4)
    for k in range(3):
        mx.add(kit("blip", rate=1.2), M["STICK"] + 0.4 * k, -23)
    mx.add(kit("hit"), M["AFTER"] - 0.03, -14)
    mx.add(kit("sting", rate=0.95), tEnd, -9)
    mx.add(kit("swoosh"), tEnd + 0.6, -16)
