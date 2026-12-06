"""Night 6 local helpers: the clock creep, the drawing camera spots, an 'almost full' aisle."""
import set_insert as INS
from cine import Prop

# camera spots on Pinu's drawing (set_insert.drawing coordinates)
WIN = [(236 + k * 112, 690) for k in range(6)]     # woman, teacher, soldier, bride, groom, empty
DOOR_MAN = (160, 900)
GIRL = (900, 1160)
NUMBER = (520, 960)


def clock_creep(m0=47, m1=53, rate=2.4):
    return Prop(lambda t, lt: INS.clock_hands(f"11:{min(m1, m0 + int(lt * rate)):02d}"))


# every seat taken but one (row 3, right side, by the window)
ALMOST_FULL = [("sakhu", -1, 1, 0.2, "blank"), ("masterji", 1, 1, 0.3, "blank"),
               ("soldier", -1, 2, 0.3, "blank"), ("photographer", 1, 2, 0.2, "blank"),
               ("bride", -1, 3, 0.2, "blank"), ("groom", -1, 3, 0.8, "blank"),
               ("drummer", -1, 4, 0.3, "blank"), ("bhosle", 1, 4, 0.3, "blank"),
               ("masterji", -1, 5, 0.4, "blank"), ("sakhu", 1, 5, 0.4, "blank")]
