"""THE THIRTEENTH DOOR - locked 5-colour horror palette.
The engine's colour names are kept so the drawing code works unchanged:
PAPER = bone, INK = ink, OCHRE = candle amber, BRICK = dried blood, TEAL = mould green."""

PAPER = "#E8DCC0"   # bone: nightgowns, paper, moonlight
INK = "#1E1510"     # ink black: line work, the dark
OCHRE = "#C98A2E"   # candle amber: flame, brass, lamplight
BRICK = "#7E2A20"   # dried blood: the door's stain, accents, the red caption word
TEAL = "#4F6B4A"    # mould green: wallpaper, the light behind the door

CAPTION = "#EDE3CC"  # bone captions (UI layer only)
CAPTION_RED = "#C0392B"

_TONES = {
    #        base       shadow     highlight
    PAPER: (PAPER, "#BFAF8E", "#F7EFDC"),
    INK:   ("#4A3628", "#2E2018", "#6B5040"),   # 'umber' fill: wood, hair, boots
    OCHRE: (OCHRE, "#946222", "#EDB65C"),
    BRICK: (BRICK, "#561A13", "#A8473A"),
    TEAL:  (TEAL, "#34492F", "#71906A"),
}
SKIN = "#D9B38E"
_TONES[SKIN] = (SKIN, "#AF8763", "#EDD1B1")
UMBER = "#4A3628"
_TONES[UMBER] = _TONES[INK]


def tone(c):
    return _TONES.get(c, (c, c, c))


def shadow(c):
    return tone(c)[1]


def light(c):
    return tone(c)[2]
