"""THE LAST BUS - locked 5-colour palette.

Five base colours, each with one darker and one lighter tone. Every other fill is derived from them.
"""
BONE = "#E8DCC0"    # paper / bone: tickets, shirts, headlight haze, highlights
INK = "#1E1510"     # warm sepia-black: all line work, the dark
COOL = "#22404C"    # monsoon night: night air, bus interior paint, shadow side
WARM = "#D9A441"    # bulb amber: cabin bulb, kerosene lamp, brass, the glow
ACCENT = "#B3362C"  # milestone red: the top of milestone 13, the STOP lamp, the one red word

FINE = "#7E2A20"    # translucent dark red for the finest marks (~0.55 opacity)

_TONES = {
    BONE:   (BONE,    "#B9A887", "#F7EEDB"),
    INK:    ("#3A271B", "#24170F", "#5C4230"),
    COOL:   (COOL,    "#152C35", "#3F6470"),
    WARM:   (WARM,    "#9C6A22", "#F2CC7A"),
    ACCENT: (ACCENT,  "#741F19", "#D65E4C"),
}


def _t(c, d, l):
    _TONES[c] = (c, d, l)
    return c


# derived fills
SKIN = _t("#B07A52", "#7A4C30", "#D4A27A")          # Kishan: medium brown
SKIN_OLD = _t("#A06C48", "#6C4228", "#C8956E")      # Tukaram: weathered
SKIN_GIRL = _t("#BC855C", "#86583A", "#DDB088")     # Pinu
SKIN_PALE = _t("#C2946C", "#8C6244", "#E0B892")     # Shinde, some passengers
SKIN_DEAD = _t("#8E8A78", "#5E5C50", "#B2AE98")     # the 1979 passengers in cool light (drained, never green)
UMBER = _t("#3A271B", "#24170F", "#5C4230")
HAIR = _t("#2A1D16", "#15100C", "#4E3A2E")
GREY_HAIR = _t("#9A958A", "#6A665E", "#C8C4B8")
KHAKI = _t("#A38A5A", "#6E5A36", "#C8B07E")         # conductor / driver uniform
OLIVE = _t("#5E6440", "#3C4028", "#7E865A")         # soldier
WOOD = _t("#7A4A28", "#4E2D16", "#A26C3C")
BUSRED = _t("#8E2E26", "#5A1A16", "#B4483A")        # bus body paint (ACCENT darkened)
PANEL = _t("#3E5E64", "#29434A", "#5C7E82")         # bus interior paint (COOL lifted)
SEAT = _t("#2E5A5A", "#1C3C3C", "#4A7A76")          # rexine seats
STEEL = _t("#8C8A80", "#5A5850", "#C4C0B0")
RUBBER = _t("#2A2420", "#16120F", "#4A403A")
LEATHER = _t("#6A3E22", "#422412", "#8E5A34")
TIN = _t("#A8A496", "#6E6A5E", "#D6D2C2")
SAREE_G = _t("#4A6E48", "#2E4A2E", "#6E9466")
SAREE_R = _t("#9A2A24", "#621816", "#C04A3A")
NAVY = _t("#2C3550", "#1A2034", "#46506E")
WHITE = _t("#DCD4C2", "#A89E8A", "#F2ECDE")
GOLD = _t("#C89A3A", "#8A6420", "#EAC66E")
STONE = _t("#CFC6B0", "#958C78", "#ECE4D0")
ROAD = _t("#3A3A36", "#22221F", "#5A5A54")
FOLIAGE = _t("#2E3E30", "#1A261C", "#4A5E48")
LIP = _t("#8A4A3A", "#5E2C22", "#A8665A")
MOUTH = "#2A120E"
TEETH = "#E6DAC0"
TONGUE = "#A0504A"
NAIL = "#8E6A54"
GLASS = _t("#1D2E38", "#122029", "#33505E")

CAPTION = "#EEE6D2"
CAPTION_RED = "#C23A2E"


def tone(c):
    return _TONES.get(c, (c, c, c))


def dark(c):
    return tone(c)[1]


def light(c):
    return tone(c)[2]
