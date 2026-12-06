"""M07 Comic Pop sound: funk bed, cartoon pops for bubbles and boxes, comic hits on the bursts and panel slams,
a scissors snip / zip / splat for the onomatopoeia, a brass ta-da on the logo and the last page."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    W = {w["i"]: w["t"] for w in S["words"]}
    end = M["LAST"] + 0.05
    # hook cover
    mx.add(kit("pow"), 0.02, -11)
    mx.add(kit("pop"), 0.12, -15, -0.2)
    mx.add(kit("boing"), 0.5, -16, 0.2)
    # narration box + phone
    mx.add(kit("pop", rate=0.9), M["DUBAI"] - 0.08, -15, -0.3)
    mx.add(kit("boing", rate=1.15), M["SHOOT"] - 0.03, -17, -0.3)
    mx.add(kit("pop", rate=1.1), M["PHONE"] - 0.1, -15, 0.3)
    # NO EDITOR / NO TIMELINE bursts
    mx.add(kit("pow"), M["NOED"] - 0.04, -9)
    mx.add(kit("pow", rate=1.12), M["NOTL"] - 0.04, -10)
    # panel slams on the cuts
    for c in cuts:
        mx.add(kit("zip", rate=1.1), c - 0.16, -19)
        mx.add(kit("pow", rate=0.85), c, -12)
    # inset panel: raw clip -> Claude, then the ask
    mx.add(kit("pop"), M["GIVE"] - 0.1, -15, -0.3)
    mx.add(kit("boing", rate=1.2), M["RAW"], -17, -0.4)
    mx.add(kit("pop", rate=1.2), M["CLIP"] + 0.1, -16, 0.4)
    mx.add(kit("zip"), M["CLAUDE"] - 0.1, -14)
    mx.add(kit("pop", rate=0.8), M["TELL"] - 0.05, -16)
    for k in range(12):
        mx.add(syn.key(), M["TELL"] + k * 0.042, -25, 0.15)
    mx.add(kit("pop", rate=1.3), M["WANT"] + 0.28, -13)
    # the list: one sound per burst
    mx.add(kit("snip"), M["CUTS"] - 0.05, -10)
    mx.add(kit("pop"), M["CUTS"] - 0.05, -18)
    mx.add(kit("boing"), M["CAPS"] - 0.05, -14)
    mx.add(kit("zip", rate=0.9), M["ZOOMS"] - 0.08, -11)
    mx.add(kit("pow", rate=1.2), M["MUSIC"] - 0.05, -12)
    mx.add(kit("splat"), M["COLOR"] - 0.05, -10)
    mx.add(kit("pow"), M["ALL"] - 0.04, -10)
    mx.add(kit("pop", rate=1.1), W[42] - 0.03, -15, 0.3)
    # logo moment
    mx.add(kit("tada"), M["VE"] - 0.05, -11)
    mx.add(kit("pow", rate=0.8), M["VE"] - 0.05, -12)
    mx.add(kit("zip", rate=1.2), M["PLUGIN"] - 0.1, -17, 0.3)
    # raw version / to be continued
    mx.add(kit("pop", rate=0.9), M["SO"] - 0.02, -15, -0.3)
    mx.add(kit("zip", rate=1.05), M["WATCH"] - 0.12, -15, 0.4)
    mx.add(kit("boing", rate=0.9), M["WATCH"] + 0.15, -18, 0.4)
    # last page
    mx.add(kit("pow"), end + 0.05, -10)
    mx.add(kit("pow", rate=1.1), end + 0.18, -13)
    mx.add(kit("tada", rate=1.05), end + 0.35, -11)
    mx.add(kit("pop"), end + 0.6, -14, -0.3)
    mx.add(kit("pop", rate=1.2), end + 0.9, -14, 0.3)
