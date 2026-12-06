"""M04 Cinematic Documentary sound: piano + strings bed; low booms when the letterbox closes, soft risers into the
big title, film-projector textures for the raw clip / countdown, typewriter for the prompt, felt-piano notes and
airy swishes for every title and credit."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    tEnd = M["LAST"] + 0.05
    # cold open: title in the band
    mx.add(kit("boom"), 0.02, -11)
    mx.add(kit("air"), 0.22, -17)
    mx.add(kit("air", rate=0.9), 0.8, -18, 0.2)
    mx.add(syn.felt(syn.note(62)), 1.05, -19)
    mx.add(kit("air", rate=1.1, rev=True), 2.0, -19)           # bars open
    # location lower third + coordinates resolving
    mx.add(kit("air"), M["DUBAI"] - 0.12, -17, -0.3)
    for k in range(6):
        mx.add(syn.click(0.6), M["DUBAI"] + 0.25 + k * 0.15, -27, -0.3)
    # viewfinder snaps in
    mx.add(syn.shutter(), M["SHOOT"] - 0.06, -17, 0.2)
    mx.add(syn.switch(), M["SHOOT"] + 0.05, -24)
    # II: bars close, No editor / No timeline
    mx.add(kit("riser"), 5.62 - 1.0, -21)
    mx.add(kit("boom"), M["NOED"] - 0.06, -9)
    mx.add(kit("boom", rate=1.12), M["NOTL"] - 0.06, -12)
    mx.add(kit("reel", rate=0.9), M["NOTL"] + 0.05, -20, 0.3)
    mx.add(kit("air", rev=True), M["NOTL"] + 0.7, -20)
    # soft cuts: a breath of air on each blend
    for c in cuts:
        mx.add(kit("air", rate=0.8), c - 0.2, -21)
    # III: chapter card, film strip, Claude, the typed prompt
    mx.add(syn.felt(syn.note(57)), 8.32, -18)
    mx.add(syn.felt(syn.note(64)), 8.6, -21, 0.2)
    mx.add(kit("reel"), M["RAW"] - 0.32, -15, -0.3)
    mx.add(kit("projector", maxlen=1.4), M["RAW"] - 0.1, -24, -0.3)
    mx.add(kit("air"), M["CLAUDE"] + 0.4, -17, 0.4)
    mx.add(syn.felt(syn.note(69)), M["CLAUDE"] + 0.55, -18, 0.4)
    for k, ch in enumerate("Make it feel like a film."):
        if ch != " ":
            mx.add(kit("type", rate=1.0 + 0.04 * (k % 3)), M["TELL"] + 0.0 + k * 0.034, -25, -0.1)
    # IV: credits, one felt-piano note per credit, rising
    mx.add(kit("air"), 12.98, -20)
    for j, (m, n) in enumerate(zip(["CUTS", "CAPS", "ZOOMS", "MUSIC", "COLOR"], [62, 64, 66, 69, 71])):
        mx.add(syn.felt(syn.note(n)), M[m] - 0.06, -17, -0.3 + 0.15 * j)
    mx.add(kit("boom", rate=1.2), M["ALL"] - 0.05, -14)
    mx.add(syn.felt(syn.note(74)), M["ALL"] + 0.12, -17)
    # V: bars close, riser into the title
    mx.add(kit("riser"), M["VE"] - 1.5, -16)
    mx.add(kit("boom"), M["VE"] - 0.08, -8)
    mx.add(kit("air", rate=0.85), M["PLUGIN"] - 0.12, -17)
    mx.add(syn.felt(syn.note(76)), M["CL2"], -19, 0.3)
    # Epilogue: card, raw lower third, academy leader countdown
    mx.add(kit("air", rev=True), 21.42, -20)
    mx.add(syn.felt(syn.note(57)), 21.95, -18)
    mx.add(kit("air"), M["RAWW"] - 0.1, -18, -0.3)
    mx.add(kit("projector"), M["WATCH"] - 0.05, -21)
    step = (M["LAST"] - M["WATCH"] + 0.05) / 3
    for k in range(3):
        mx.add(syn.mallet(syn.note(81), 0.25), M["WATCH"] - 0.05 + k * step, -22)
    # end card: bars shut, final boom + chord
    mx.add(kit("boom"), tEnd + 0.05, -9)
    mx.add(kit("reel", rate=0.8), tEnd + 0.4, -20)
    for k, n in enumerate([57, 64, 69, 73]):
        mx.add(syn.felt(syn.note(n)), tEnd + 0.65 + 0.09 * k, -19, -0.3 + 0.2 * k)
