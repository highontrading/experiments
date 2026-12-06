"""W08 Terminal sound: lo-fi hip-hop bed; every typed command is a burst of mechanical keys ending on an enter clack,
windows open on a CRT thunk, log lines and [ok]s are terminal beeps and chirps, progress bars run on soft data chatter."""


def cues(mx, S, kit, syn):
    M, cuts = S["M"], S["cuts"]
    end = M["LAST"] + 0.05

    def cmd(t0, dur, db=-20, pan=0.0):
        mx.add(kit("keys", maxlen=dur), t0, db, pan)
        mx.add(kit("enter"), t0 + dur + 0.02, db + 3, pan)

    mx.add(kit("hum"), 0.0, -16)
    cmd(0.12, 0.62, -19)
    mx.add(kit("ok"), 1.15, -17, 0.2)
    mx.add(kit("beep", rate=0.8), 1.45, -22, 0.2)
    # location log
    mx.add(kit("hum", rate=1.1, maxlen=0.5), M["EVENING"] - 0.2, -19, -0.2)
    for k, tt in enumerate([M["EVENING"], M["WALK"] + 0.1, M["SOCIETY"] - 0.1, M["SOCIETY"] + 0.3]):
        mx.add(kit("beep", rate=1.0 + 0.08 * k), tt, -23, -0.3 + 0.15 * k)
    # device
    mx.add(kit("hum", rate=1.15, maxlen=0.5), M["FILMING"] - 0.2, -19, 0.3)
    cmd(M["FILMING"] - 0.1, 0.4, -21, 0.3)
    mx.add(kit("beep", rate=1.3), M["PHONE"] + 0.2, -21, 0.4)
    # RAW
    mx.add(kit("hum", maxlen=0.6), M["TOTALLY"] - 0.15, -18)
    cmd(M["TOTALLY"] - 0.1, 0.3, -21)
    mx.add(kit("beep", rate=0.7), M["RAW"] - 0.05, -15)
    mx.add(kit("beep", rate=0.6), M["NOEDITS"], -16)
    mx.add(kit("keys", maxlen=0.25), M["NOEDITS"] + 0.2, -22)
    # handover
    mx.add(kit("hum", rate=1.05, maxlen=0.6), M["HAND"] - 0.75, -18)
    cmd(M["HAND"] - 0.7, 0.65, -20)
    mx.add(kit("data"), M["HAND"], -22)
    mx.add(kit("ok"), M["CLAUDE"] + 0.2, -15, 0.2)
    mx.add(kit("keys", maxlen=1.2), M["DESCRIBE"] + 0.15, -21, 0.1)
    mx.add(kit("keys", maxlen=0.4), M["DESCRIBE"] + 1.35, -22, 0.1)
    for c in cuts:
        mx.add(kit("enter", rate=0.85), c - 0.22, -16)
    # edit command + [ok]s
    mx.add(kit("hum", rate=0.95, maxlen=0.6), M["CAPS"] - 0.3, -18)
    for j, m in enumerate(["CAPS", "BROLL", "ZOOMS", "MUSIC", "COLOR"]):
        mx.add(kit("keys", maxlen=0.18), M[m] - 0.14, -22, -0.3 + 0.15 * j)
        mx.add(kit("data", maxlen=0.4), M[m] + 0.15, -26, -0.3 + 0.15 * j)
        mx.add(kit("ok", rate=1.0 + 0.06 * j), M[m] + 0.55, -18, -0.3 + 0.15 * j)
    mx.add(kit("keys", maxlen=0.55), M["TYPE"] - 0.15, -18)
    mx.add(kit("enter"), M["TYPE"] + 0.45, -15)
    # Vibe Editor
    mx.add(kit("hum", rate=0.9), M["CALLED"] - 0.15, -16)
    cmd(M["CALLED"] - 0.1, 0.35, -21)
    for k in range(11):
        mx.add(kit("beep", rate=1.0 + 0.04 * k, maxlen=0.06), M["VE"] + k * 0.041, -24, -0.4 + 0.08 * k)
    mx.add(kit("ok", rate=0.9), M["VE"] + 0.48, -14)
    mx.add(kit("keys", maxlen=0.55), M["PLUGIN"] - 0.1, -21)
    # diff / before / after
    mx.add(kit("hum", rate=1.1, maxlen=0.6), M["BEFORE"] - 0.4, -18)
    mx.add(kit("beep", rate=0.75), M["BEFORE"] - 0.1, -17, -0.2)
    mx.add(kit("beep", rate=1.5), M["STICK"], -19, 0.2)
    mx.add(kit("data"), M["AFTER"], -21)
    # end
    mx.add(kit("hum"), end - 0.05, -14)
    cmd(end + 0.15, 0.45, -19)
    mx.add(kit("ok"), end + 1.0, -14)
    mx.add(kit("keys", maxlen=0.6), end + 1.5, -20)
