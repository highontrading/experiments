"""M03 Swiss sound: minimal techno pulse; clean UI blips for module wipes, mechanical clicks and ticks for counters,
tight kicks on the big type, a filtered sweep on every block wipe."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    tEnd = M["LAST"] + 0.05
    mx.add(kit("kick"), 0.02, -10)                                  # red poster module
    mx.add(kit("blip"), 0.17, -17, -0.2)
    mx.add(kit("blip", rate=1.12), 0.39, -17, 0.2)
    for j in range(5):                                              # section rule ticks in
        mx.add(kit("tick", rate=1 + 0.04 * j), 0.05 + 0.06 * j, -24, -0.6 + 0.3 * j)
    mx.add(kit("wipe", rate=1.2), 1.72, -20)
    mx.add(kit("click"), M["DUBAI"] - 0.1, -14, -0.4)               # location module
    mx.add(kit("counter"), M["DUBAI"] + 0.1, -21, -0.4)             # coordinates roll
    mx.add(kit("click", rate=0.9), M["SHOOT"] - 0.06, -14, 0.4)     # device module
    mx.add(kit("blip", rate=0.9), M["PHONE"] - 0.1, -17, 0.4)
    mx.add(kit("wipe"), M["NOED"] - 0.12, -17)
    mx.add(kit("kick"), M["NOED"] - 0.01, -10)
    mx.add(kit("kick", rate=1.06), M["NOTL"] - 0.02, -11)
    for j in range(6):                                              # timeline blocks collapse
        mx.add(kit("tick", rate=1.3 - 0.05 * j), M["TIMELINE"] + 0.12 + 0.07 * j, -22, -0.5 + 0.2 * j)
    for c in cuts:                                                  # block wipes
        mx.add(kit("wipe"), c - 0.3, -14)
        mx.add(kit("kick", rate=1.1), c - 0.02, -13)
    mx.add(kit("click"), M["GIVE"] - 0.05, -15, -0.4)               # raw clip module
    mx.add(kit("counter", maxlen=0.6), M["GIVE"] + 0.05, -22, -0.4)
    mx.add(kit("blip", rate=1.1), M["RAW"] - 0.04, -18, -0.4)
    mx.add(kit("tick"), M["CLIP"], -19)
    mx.add(kit("click", rate=0.92), M["CLAUDE"] - 0.08, -15, 0.4)   # engine module
    mx.add(kit("click", rate=1.1), M["TELL"] - 0.12, -17)
    for k in range(12):                                             # typing the prompt
        mx.add(syn.key(), M["TELL"] + 0.05 + k * 0.055, -24, 0.1)
    mx.add(kit("blip", rate=1.25), M["WANT"] + 0.2, -15)
    mx.add(kit("click"), M["CUTS"] - 0.1, -18)
    for j, m in enumerate(["CUTS", "CAPS", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("blip", rate=1.0 + 0.06 * j), M[m] - 0.06, -15, -0.5 + 0.25 * j)
        mx.add(kit("tick", rate=1.0 + 0.05 * j), M[m] + 0.1, -21, -0.5 + 0.25 * j)
    mx.add(kit("wipe", rate=0.9), M["ALL"] - 0.08, -16)
    mx.add(kit("kick"), M["ALL"] - 0.01, -10)
    mx.add(kit("click", rate=1.15), M["CHAT"] - 0.35, -18)
    mx.add(kit("kick", rate=0.92), M["VE"] - 0.05, -8)              # giant type
    mx.add(kit("kick", rate=1.0), M["VE"] + 0.07, -14)
    mx.add(kit("click"), M["PLUGIN"] - 0.06, -15, 0.4)
    mx.add(kit("blip", rate=1.15), M["CL2"] - 0.06, -16, 0.5)
    mx.add(kit("click", rate=0.9), M["SO"] + 0.02, -15, -0.3)       # raw spec sheet
    for k in range(4):
        mx.add(kit("tick", rate=1.1 + 0.05 * k), M["RAWW"] - 0.2 + 0.1 * k, -21, -0.4)
    mx.add(kit("blip"), M["WATCH"] - 0.05, -15, 0.4)
    mx.add(kit("wipe", rate=0.85), tEnd - 0.05, -14)                # end poster
    mx.add(kit("kick", rate=0.9), tEnd + 0.25, -10)
    mx.add(kit("click"), tEnd + 0.65, -16)
    mx.add(kit("blip", rate=0.8), tEnd + 1.0, -17)
