"""KATHPUTLI - locked 5-colour palette (desert night).
The engine's colour names are kept so the drawing code works unchanged:
PAPER = desert bone, INK = ink, OCHRE = lamp turmeric, BRICK = lac red, TEAL = indigo night."""

PAPER = "#E6D3A8"   # desert bone: sand, paper, lamplit walls, cloth
INK = "#1D1410"     # ink: line work, the dark
OCHRE = "#C98A2E"   # lamp turmeric: oil lamps, footlights, brass bells
BRICK = "#8E2A1E"   # lac red: the booth curtain, string marks, the red caption word
TEAL = "#2E3A5C"    # indigo night: sky, odhni, shadow side of every set

CAPTION = "#EEE2C6"  # bone captions (UI layer only)
CAPTION_RED = "#C0392B"

_TONES = {
    #        base       shadow     highlight
    PAPER: (PAPER, "#BCA77E", "#F6EAD0"),
    INK:   ("#4A3426", "#2D1F16", "#6B5040"),   # 'umber' fill: wood, hair, sandals
    OCHRE: (OCHRE, "#946222", "#EDB65C"),
    BRICK: (BRICK, "#621B12", "#B4483A"),
    TEAL:  (TEAL, "#1F2840", "#4D5C82"),
}
SKIN = "#B07C52"     # warm brown skin
_TONES[SKIN] = (SKIN, "#86583A", "#CF9C6E")
UMBER = "#4A3426"
_TONES[UMBER] = _TONES[INK]
WOOD = "#8A5A30"     # carved puppet wood (derived from turmeric + umber)
_TONES[WOOD] = (WOOD, "#5A3A14", "#A87A3A")


def tone(c):
    return _TONES.get(c, (c, c, c))


def shadow(c):
    return tone(c)[1]


def light(c):
    return tone(c)[2]
