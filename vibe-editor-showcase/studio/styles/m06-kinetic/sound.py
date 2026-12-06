"""M06 Kinetic Type sound: house / UKG bed, a tight percussive hit on every hero word, kicks + subs on the big
slams, closed hats on the counter and the typed prompt, a short swell into each slat wipe."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    W = {w["i"]: w["t"] for w in S["words"]}
    BP, PH = 60 / 123.0, 0.06
    end = M["LAST"] + 0.05
    # hook: tag ticks, then the two lines on the grid
    for k in range(5):
        mx.add(kit("hat", rate=1.1), 0.1 + k * 0.09, -24, 0.3)
    mx.add(kit("kick"), 0.04, -10)
    mx.add(kit("hit"), PH + BP, -12)
    mx.add(kit("stab", rate=1.05), PH + BP, -18)
    # DUBAI / MARINA
    mx.add(kit("hit"), M["DUBAI"] - 0.03, -12, -0.2)
    mx.add(kit("hit", rate=1.12), M["MARINA"] - 0.03, -13, 0.2)
    # shot on my phone
    mx.add(kit("hit", rate=0.94), M["SHOOT"] - 0.03, -13)
    mx.add(syn.bubble(500, 1200, 0.1), M["SHOOT"] + 0.05, -22, -0.4)
    mx.add(kit("stab"), M["PHONE"] - 0.03, -15, 0.2)
    # NO EDITOR / NO TIMELINE: kick + sub, strike swipes
    mx.add(kit("kick"), M["NOED"] - 0.03, -9)
    mx.add(kit("sub"), M["NOED"] - 0.03, -13)
    mx.add(kit("hit", rate=1.2), M["EDITOR"] - 0.05, -14)
    mx.add(kit("rise", rate=2.2, maxlen=0.25), M["EDITOR"] + 0.1, -22)
    mx.add(kit("kick", rate=1.05), M["NOTL"] - 0.03, -10)
    mx.add(kit("hit", rate=1.25), M["TIMELINE"] - 0.01, -14)
    mx.add(kit("rise", rate=2.2, maxlen=0.25), M["TIMELINE"] + 0.18, -22)
    # slat wipes on the cuts
    for c in cuts:
        mx.add(kit("rise", maxlen=0.5), c - 0.5, -21)
        mx.add(kit("kick", rate=1.1), c - 0.01, -12)
    # RAW / CLIP / CLAUDE
    mx.add(kit("hit"), M["RAW"] - 0.03, -12, -0.2)
    mx.add(kit("hit", rate=1.12), M["CLIP"] - 0.03, -13, 0.2)
    mx.add(kit("hit", rate=0.9), M["CLAUDE"] - 0.03, -14)
    mx.add(kit("stab", rate=1.1), M["CLAUDE"] + 0.05, -15)
    # prompt typed + sent
    for k in range(13):
        mx.add(syn.key(), M["TELL"] + k * 0.048, -24, 0.15)
    mx.add(kit("hit", rate=1.3), M["WANT"] + 0.3, -15)
    mx.add(syn.bubble(), M["WANT"] + 0.32, -19)
    # the list: a kick per word, a hat on each counter tick
    for j, m in enumerate(["CUTS", "CAPS", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("kick", rate=1.0 + 0.04 * j), M[m] - 0.03, -11, -0.3 + 0.15 * j)
        mx.add(kit("hat"), M[m] + 0.08, -20, 0.3)
    mx.add(kit("hit", rate=1.15), W[38] - 0.03, -15)
    mx.add(kit("stab"), M["ALL"] - 0.03, -13)
    mx.add(kit("hit"), W[40] - 0.03, -14)
    mx.add(kit("hit", rate=0.9), W[42] - 0.03, -15)
    mx.add(kit("kick"), M["CHAT"] - 0.03, -11)
    # VIBE EDITOR / plugin for Claude
    mx.add(kit("sub"), M["VE"] - 0.03, -10)
    mx.add(kit("kick"), M["VE"] - 0.03, -9)
    ed = PH + round((M["VE"] + 0.3 - PH) / BP) * BP
    mx.add(kit("stab"), ed, -13)
    mx.add(kit("hit"), M["PLUGIN"] - 0.03, -14, -0.2)
    mx.add(kit("hit", rate=1.1), M["CL2"] - 0.04, -13, 0.2)
    mx.add(kit("stab", rate=1.1), M["CL2"] - 0.04, -17)
    # raw version / watch what it turns into
    mx.add(kit("kick", rate=0.95), M["RAWW"] - 0.03, -11)
    mx.add(kit("hit"), M["VERSION"] - 0.02, -14)
    mx.add(kit("hit"), M["WATCH"] - 0.03, -13)
    mx.add(kit("hit", rate=1.1), W[64] - 0.03, -15)
    mx.add(kit("rise", maxlen=0.6), end - 0.62, -18)
    mx.add(kit("hit", rate=1.2), M["TURNS"] - 0.03, -14)
    # end card: beat-locked lines
    e0 = PH + round((end + 0.15 - PH) / BP) * BP
    mx.add(kit("kick"), end - 0.01, -10)
    mx.add(kit("sub"), e0, -12)
    mx.add(kit("hit"), e0 + BP, -12)
    mx.add(kit("stab"), e0 + 2 * BP, -12)
    mx.add(kit("hat"), e0 + 3 * BP, -18)
