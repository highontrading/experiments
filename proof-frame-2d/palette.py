"""THE NIGHT EXCHANGE - locked 5-colour palette (proof frame).

Five base colours, each with exactly one darker and one lighter tone.
Everything else (skin, wood, brass, hair) is derived from these and listed below.
"""

BONE = "#E8DCC0"    # paper / bone: ivory jack labels, tickets, blouse, highlights
INK = "#1E1510"     # warm sepia-black: all line work, the dark
COOL = "#2E4652"    # river-night teal: walls, night, cardigan, shadow side
WARM = "#D39A3C"    # lamp amber: lamplight, brass, the glow
ACCENT = "#A8302A"  # signal red: the Line 13 lamp, lipstick, the one red word

FINE = "#7E2A20"    # translucent dark red for the finest marks (used at ~0.55 opacity)

_TONES = {
    #        base       darker     lighter
    BONE:   (BONE,    "#B9A887", "#F7EEDB"),
    INK:    ("#3A271B", "#24170F", "#5C4230"),  # 'umber' fill: hair, bakelite, deep wood
    COOL:   (COOL,    "#1B2C35", "#4C6C78"),
    WARM:   (WARM,    "#9C6A22", "#F2C877"),
    ACCENT: (ACCENT,  "#6E1C18", "#D45A48"),
}

# derived fills (each still gets exactly one darker / one lighter tone)
SKIN = "#E2AE84"
_TONES[SKIN] = (SKIN, "#A8714F", "#F7D2A8")
UMBER = "#3A271B"
_TONES[UMBER] = _TONES[INK]
WOOD = "#7A4A28"
_TONES[WOOD] = (WOOD, "#4E2D16", "#A26C3C")
BRASS = WARM
WALL = "#3E5A63"     # wallpaper ground: COOL lifted
_TONES[WALL] = (WALL, "#2A3F47", "#5A7A80")
KNIT = "#4F6F62"     # cardigan: COOL toward moss
_TONES[KNIT] = (KNIT, "#344B42", "#6E8E7E")
LIP = "#B4524A"      # lips: ACCENT softened by skin
_TONES[LIP] = (LIP, "#7E2E2A", "#D47C6C")
MOUTH = "#3A1712"
TEETH = "#EFE4CC"
TONGUE = "#B5574F"
NAIL = "#8E5A44"
GLASS = "#1D2E38"
_TONES[GLASS] = (GLASS, "#122029", "#33505E")

CAPTION = "#EEE6D2"      # off-white captions, dark outline
CAPTION_RED = "#C23A2E"  # the one red word


def tone(c):
    return _TONES.get(c, (c, c, c))


def dark(c):
    return tone(c)[1]


def light(c):
    return tone(c)[2]
