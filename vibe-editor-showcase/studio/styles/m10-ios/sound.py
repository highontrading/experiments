"""M10 iOS UI Story sound: indie-electronic bed, phone UI sounds only (pings, keyboard clicks, send swoosh, switches,
success chimes), no impacts or whooshes: everything feels like it comes out of the phone."""


def cues(mx, S, kit, syn):
    M, cuts, W = S["M"], S["cuts"], S["words"]
    tEnd = M["LAST"] + 0.05
    # hook: Dynamic Island expands, export completes
    mx.add(kit("expand"), 0.04, -15)
    mx.add(kit("success", rate=1.1), 1.72, -19, 0.2)
    # iMessage bubbles: a tiny soft blip per new message bubble
    last = -9
    for w in W:
        if w["t"] - last > 0.9:
            mx.add(syn.bubble(520, 900, 0.07), w["t"] - 0.03, -29, 0.35)
            last = w["t"]
    # Maps banner, camera
    mx.add(kit("ping"), M["DUBAI"] - 0.12, -14)
    mx.add(kit("expand", rate=1.15), M["SHOOT"] - 0.08, -21)
    mx.add(syn.shutter(), M["SHOOT"] + 0.02, -15)
    for k in range(3):
        mx.add(syn.click(0.8), M["PHONE"] + k * 0.07, -23)
    # home screen icons: pop in, tap, poof, toast
    mx.add(kit("receive", rate=0.9), M["NOED"] - 0.06, -16, -0.2)
    mx.add(kit("receive", rate=1.0), M["NOED"] + 0.03, -17, 0.2)
    for tk, pan in ((M["EDITOR"] + 0.1, -0.25), (M["TIMELINE"] + 0.1, 0.25)):
        mx.add(syn.click(1.2), tk - 0.12, -17, pan)
        mx.add(kit("poof"), tk, -14, pan)
    mx.add(syn.mallet(syn.note(81), 0.4), M["TIMELINE"] + 0.36, -21)
    # share sheet -> Claude
    mx.add(kit("expand", rate=0.95), cuts[0] + 0.1, -18)
    for k in range(5):
        mx.add(syn.bubble(400 + 60 * k, 800 + 80 * k, 0.06), cuts[0] + 0.12 + k * 0.06, -27, -0.4 + 0.2 * k)
    mx.add(syn.click(0.9), M["RAW"], -21)
    mx.add(syn.click(1.3), M["CLAUDE"] - 0.1, -15, -0.15)
    mx.add(kit("receive", rate=1.2), M["CLAUDE"] + 0.02, -19, -0.15)
    for k in range(18):                                     # typing the request
        mx.add(syn.key(), M["TELL"] + k * 0.036, -24, 0.1 + 0.02 * (k % 3))
    mx.add(kit("send"), M["WANT"] + 0.2, -13)
    mx.add(kit("receive"), 12.86, -15, -0.3)                 # Claude: "On it."
    # settings toggles
    mx.add(kit("expand", rate=1.05), cuts[1] + 0.05, -19)
    for j, m in enumerate(["CUTS", "CAPS", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(syn.switch(), M[m] - 0.06, -14, -0.3 + 0.15 * j)
        mx.add(syn.mallet(syn.note(72 + [0, 2, 4, 7, 9][j]), 0.5), M[m] - 0.02, -22, -0.3 + 0.15 * j)
    mx.add(kit("success"), M["ALL"] - 0.05, -12)
    mx.add(kit("receive"), 18.16, -16, -0.3)                 # Claude: "Done."
    # Spotlight + App Store
    mx.add(kit("expand", rate=1.1), cuts[2] + 0.06, -19)
    for k in range(11):
        mx.add(syn.key(), M["VE"] - 0.12 + k * 0.056, -23, 0.1)
    mx.add(syn.bubble(500, 1100, 0.09), M["VE"] + 0.1, -20)
    mx.add(kit("ping", rate=1.12), M["PLUGIN"] - 0.15, -16)
    mx.add(syn.click(1.2), M["CL2"] - 0.06, -15)
    mx.add(kit("success", rate=1.25), M["CL2"] + 0.38, -16)
    # camera RAW toggle, notification
    mx.add(kit("expand", rate=1.2), M["SO"] - 0.05, -20)
    mx.add(syn.switch(), M["RAWW"] - 0.04, -13)
    mx.add(kit("ping"), M["WATCH"] - 0.05, -12)
    mx.add(syn.click(1.0), M["TURNS"] + 0.12, -19)
    # end card: the app opens
    mx.add(kit("expand", rate=0.85), tEnd - 0.02, -13)
    mx.add(kit("receive", rate=0.8), tEnd + 0.27, -15)
    mx.add(kit("success", rate=0.9), tEnd + 0.5, -14)
