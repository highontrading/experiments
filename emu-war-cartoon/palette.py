"""Locked 5-colour palette. Every colour has exactly one shadow and one highlight tone."""

PAPER = "#EFDDB4"   # aged cream paper: skies, skin highlights, newsprint
INK = "#2A1A10"     # warm sepia-black: all line work, emu feathers (via its light tone)
OCHRE = "#D3973A"   # wheat, khaki, dust
BRICK = "#B4442C"   # red earth, noses, the truck, medals
TEAL = "#4E8577"    # eucalyptus scrub, emu necks, the army flag

CAPTION = "#FFD23A"  # caption yellow (UI layer only, burned in last)

_TONES = {
    #        base       shadow     highlight
    PAPER: (PAPER, "#D2B98A", "#FBF1D8"),
    INK:   ("#5A3F2C", "#3A281B", "#7A5A40"),   # used as 'umber' fill (emu feathers, boots)
    OCHRE: (OCHRE, "#A9702A", "#EDBE66"),
    BRICK: (BRICK, "#86301F", "#D86A4C"),
    TEAL:  (TEAL, "#33615A", "#78AE98"),
}
# skin uses paper/ochre mix tones (still inside the locked family)
SKIN = "#E9B98A"
_TONES[SKIN] = (SKIN, "#C98E62", "#F7D7B1")
UMBER = "#5A3F2C"
_TONES[UMBER] = _TONES[INK]


def tone(c):
    return _TONES.get(c, (c, c, c))


def shadow(c):
    return tone(c)[1]


def light(c):
    return tone(c)[2]
