"""Night 6: Pinu Draws a Bus - shot list. Recap of the passengers so far, the quiet Sunday at home, the drawing read
window by window, Dadaji, and the last empty window with the little girl waving outside it."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import *
from cine import *
import local as LC

RAIN = rain_overlay()
ROAD = dict(fog=0.8)
DRAW = dict(obj="drawing", surface="wood")
HOME_DOOR_K = dict(pos=(190, 660), s=0.62, facing=-1)
SEAT_FIG = dict(pos=(640, 900), s=0.80, facing=-1)


def dz(spot, z=2.6, amt=0.06):
    return push((z, spot[0], spot[1]), amt)


SHOTS = [
    # hook: later every night, counting down
    shot("ghat_climb", set="ghat", cam=drift("ghat_wide", 0, -20), cast=[BusOnGhat(0.35, 0.55, 0.7)], overlay=RAIN),
    shot("clock_count", at="a little later.", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_close", 0.10),
         cast=[LC.clock_creep(47, 53, 2.6)]),
    # recap: who has boarded so far
    shot("recap_woman", at="Two passengers.", set="road", st=ROAD, cam=push("road_fig", 0.06), overlay=RAIN, trans="dip",
         cast=[at(ROAD_FIG, "sakhu", "c1", "haunted", "wave", extra=baby, pos=(420, 1000)),
               at(ROAD_FIG, "masterji", "c2", "haunted", "rest", pos=(320, 940), s=0.55)]),
    shot("recap_soldier", at="Then a soldier.", set="seat", st=dict(outside="milestone"), cam=push((1.4, 620, 900), 0.06),
         cast=[at(SEAT_FIG, "soldier", "c1", "blank", "fold")]),
    shot("recap_couple", at="Then a bride and groom.", set="road", st=ROAD, cam=push((1.35, 500, 1040), 0.06), overlay=RAIN,
         cast=[at(ROAD_FIG, "bride", "c1", "haunted", "fold", pos=(600, 1020)),
               at(ROAD_FIG, "groom", "c2", "haunted", "fold", pos=(330, 960), s=0.64)]),
    shot("recap_logbook", at="And my daughter's name,", set="insert", st=dict(obj="logbook", stage="pooja", surface="wood"),
         cam=push("ins_close", 0.10)),
    # home: he keeps it from her
    shot("told_none", at="I told Pinu none of it.", set="home", st=dict(cot=True), cam=push("home_cot", 0.06), trans="dip",
         cast=[at(HOME_K, "kishan", "c2", "grief", "rest"),
               actor("pinu", "c3", (760, 1180), 0.5, -1, ex="sleep", pose=POSE["rest"], torso_rot=-80)]),
    shot("not_scared", at="I did not want her scared.", set="home", st=dict(cot=True), cam=push("home_k", 0.06),
         cast=[at(HOME_K, "kishan", "c2", "tired", "rest", head_rot=10)]),
    shot("sunday_home", at="Sunday, I came home", set="home", st=dict(door_open=True, drawing=True), cam=pull("home_wide", 0.06),
         cast=[at(HOME_DOOR_K, "kishan", "c2", "tired", "rest"), at(HOME_PINU, "pinu", "c1", "neutral", "draw")]),
    shot("pinu_drawing", at="drawing at the table,", set="home", st=dict(drawing=True), cam=push("home_pinu", 0.06),
         cast=[at(HOME_PINU, "pinu", "c1", "smile", "draw")]),
    shot("red_bus", at="A red bus.", set="insert", st=DRAW, cam=push("ins", 0.06)),
    shot("number_4417", at="Number forty-four", set="insert", st=DRAW, cam=dz(LC.NUMBER, 2.2, 0.08)),
    shot("never_seen", at="She had never seen my bus.", set="home", st=dict(drawing=True), cam=push("home_k", 0.08),
         cast=[at(HOME_K, "kishan", "c2", "uneasy", "rest", head_rot=12)]),
    # the faces in the windows
    shot("faces", at="In the windows", set="insert", st=DRAW, cam=move((1.6, 520, 760), (1.75, 520, 720))),
    shot("win_woman", at="A woman with a baby.", set="insert", st=DRAW, cam=dz(LC.WIN[0])),
    shot("win_teacher", at="A man with a cane.", set="insert", st=DRAW, cam=dz(LC.WIN[1])),
    shot("win_soldier", at=("A soldier.", 2), set="insert", st=DRAW, cam=dz(LC.WIN[2])),
    shot("win_couple", at=("A bride and groom.", 2), set="insert", st=DRAW, cam=dz(((LC.WIN[3][0] + LC.WIN[4][0]) / 2, 690), 2.2)),
    shot("back_door", at="And at the back door,", set="insert", st=DRAW, cam=move((1.6, 330, 860), (2.4, 170, 900))),
    shot("ticket_punch", at="with a ticket punch.", set="insert", st=DRAW, cam=dz((170, 880), 3.0, 0.08)),
    # who showed you
    shot("who_showed", at="Who showed you this bus,", set="home", st=dict(drawing=True), cam=push("home_k", 0.06),
         cast=[at(HOME_K, "kishan", "c2", "fear", "rest", talk=[("Who showed", "this bus,")])]),
    shot("dadaji", at="Dadaji, she said.", set="home", st=dict(drawing=True), cam=push((2.4, 470, 800), 0.08),
         cast=[at(HOME_PINU, "pinu", "c1", "smile", "draw", talk=[("Dadaji,", "Dadaji,")], head_rot=-8)]),
    shot("my_father", at="Her grandfather.", set="aisle", st=dict(row=2), cam=push("aisle_mid", 0.08), grade="sepia",
         cast=[aisle_stand("dattu", "c1", 0.0, 2.6, "neutral", "punch")]),
    shot("went_missing", at="He went missing", set="road", st=dict(fog=0.9, milestone=True), cam=push("road_gap", 0.10),
         grade="sepia", overlay=RAIN),
    # he visits
    shot("pinu_tells", at="He comes when you are at work,", set="home", st=dict(drawing=True), cam=push("home_pinu", 0.06),
         cast=[at(HOME_PINU, "pinu", "c1", "talk", "draw", talk=[("He comes", "Papa.")])]),
    shot("dattu_window", at="He sits by the window.", set="seat", st=dict(outside="milestone"), cam=push((1.4, 620, 900), 0.06),
         grade="cold", cast=[at(SEAT_FIG, "dattu", "c1", "grief", "fold")]),
    shot("sorry_late", at="He says sorry", set="seat", st=dict(outside="milestone"), cam=push((2.2, 640, 760), 0.06),
         grade="cold", cast=[at(SEAT_FIG, "dattu", "c1", "grief", "fold", talk=[("sorry", "late.")])]),
    shot("almost_full", at="And he says the bus", set="aisle", st=dict(row=1, seated=LC.ALMOST_FULL), cam=push("aisle_wide", 0.10)),
    # the drawing again: the last window
    shot("holds_up", at="She held up her drawing.", set="home", st=dict(drawing=True), cam=push("home_pinu", 0.06),
         cast=[at(HOME_PINU, "pinu", "c1", "blank", "reach")]),
    shot("empty_window", at="There was one", set="insert", st=DRAW, cam=move((1.2, 600, 860), (2.9, LC.WIN[5][0], 690))),
    shot("outside_it", at="And outside it,", set="insert", st=DRAW, cam=move((2.0, 800, 900), (2.0, 880, 1100))),
    shot("little_girl", at="a little girl,", set="insert", st=DRAW, cam=dz(LC.GIRL, 2.6, 0.08)),
    shot("waving", at="Waving.", set="insert", st=DRAW, cam=push((3.4, 930, 1080), 0.14)),
    shot("pinu_last", at=T("Waving.", 1.4), set="home", st=dict(drawing=True), cam=push((2.4, 470, 800), 0.06),
         cast=[at(HOME_PINU, "pinu", "c1", "blank", "draw", blink=0)]),
]
