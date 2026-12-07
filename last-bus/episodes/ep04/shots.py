"""Night 4: The Logbook - shot list. Recap (the boot prints to Pinu's bed), the theft of Shinde's key at lunch, the red
logbook read line by line in readable inserts (14 July 1979, bus 4417, the twelve passengers shown as sepia portraits,
Dattu More, the scratched-out driver, the red line), then passenger thirteen: Pooja More, age ten, the ink still wet,
and Shinde behind him."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import *
from cine import *
import local as LC

RAIN = rain_overlay()
PINU_BED = dict(pos=(860, 1150), s=0.5, facing=-1)
LOG = dict(obj="logbook", surface="wood", stage="list")
LOGP = dict(LOG, stage="pooja")
LOGW = dict(LOG, stage="wet")
SEP = "sepia"


def sleeping_pinu():
    return at(PINU_BED, "pinu", "c3", "sleep", "rest", torso_rot=-80)


def portrait(name, side, ex="blank", extra=None, pose="fold", place=0.6):
    """a 1979 passenger in a seat, sepia memory (row 1)"""
    return aisle_seat(name, "c2", side, 1, place, ex, pose, extra=extra)


SHOTS = [
    # recap: the prints from the doorstep to Pinu's bed
    shot("recap_prints", set="home", st=dict(dawn=True, door_open=True, footprints=True), cam=push((1.6, 300, 1450), 0.08)),
    shot("recap_bed", at="to my daughter's bed.", set="home", st=dict(dawn=True, door_open=True, footprints=True, cot=True),
         cam=push("home_cot", 0.08), cast=[sleeping_pinu()]),
    shot("dried", at="They dried by morning.", set="home", st=dict(dawn=True, door_open=True, cot=True),
         cam=push("home_wide", 0.05), cast=[sleeping_pinu()]),
    shot("pinu_safe", at="Pinu was safe.", set="home", st=dict(dawn=True), cam=push("home_pinu", 0.06),
         cast=[at(HOME_PINU, "pinu", "c1", "smile", "draw")]),
    shot("pinu_forgot", at="She remembered nothing.", set="home", st=dict(dawn=True), cam=push((2.2, 470, 840), 0.05),
         cast=[at(HOME_PINU, "pinu", "c1", "neutral", "draw", head_rot=4)]),
    shot("they_knew", at="But now they knew", set="home", st=dict(door_open=True), cam=push((1.3, 450, 900), 0.08),
         cast=[at(HOME_K, "kishan", "c2", "fear", "rest", pos=(560, 700))]),
    shot("must_know", at="I had to know", set="road", st=dict(fog=0.8), cam=push("road_stone", 0.12), overlay=RAIN,
         trans="dip"),
    # the depot: Shinde and the drawer
    shot("depot_shinde", at="Shinde Saheb kept", set="depot", st=dict(), cam=push("depot_wide", 0.05), trans="dip",
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "stern", "fold")]),
    shot("red_logbook", at="red logbook locked", set="depot", st=dict(), cam=push("depot_drawer", 0.10), cast=[Prop(LC.open_drawer)]),
    shot("coin_fear", at="The coin had frightened", set="insert", st=dict(obj="coin", surface="wood"),
         cam=push((1.5, 540, 1150), 0.1)),
    shot("knew_something", at="He knew something.", set="depot", st=dict(), cam=push((2.3, 500, 820), 0.06),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "uneasy", "fold", head_rot=-6)]),
    shot("lunch_sleep", at="At lunch,", set="depot", st=dict(), cam=push("depot_shinde", 0.06), trans="dip",
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "sleep", "fold", head_rot=12)]),
    shot("take_key", at="I took the key", set="depot", st=dict(), cam=push((1.5, 640, 900), 0.06),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "sleep", "fold", head_rot=12),
               at(DEPOT_VISITOR, "kishan", "c2", "fear", "reach", pos=(800, 780))]),
    shot("open_drawer", at="and opened the drawer.", set="depot", st=dict(), cam=push("depot_drawer", 0.14), cast=[Prop(LC.open_drawer)]),
    # the page
    shot("log_date", at="Fourteenth of July,", set="insert", st=LOG, cam=push((2.0, 330, 420), 0.08)),
    shot("log_lastbus", at="The last bus.", set="insert", st=LOG, cam=push((2.0, 760, 420), 0.06)),
    shot("bus_4417", at="Bus forty-four seventeen.", set="depot", st=dict(), cam=push("depot_window", 0.08)),
    shot("same_bus", at="The same bus I work", set="ghat", cam=push((1.35, 560, 1400), 0.08), cast=[BusOnGhat(0.12, 0.28, 0.7)],
         overlay=RAIN),
    shot("log_list", at="Under it, a list.", set="insert", st=LOG, cam=move((1.25, 540, 760), (1.3, 540, 780))),
    # the twelve: sepia portraits
    shot("p_sakhu", at="A woman and her baby.", set="aisle", st=dict(row=1), cam=push((1.6, 330, 900), 0.06), grade=SEP,
         cast=[portrait("sakhu", -1, "grief", extra=baby, pose="baby")]),
    shot("p_masterji", at="A schoolteacher.", set="aisle", st=dict(row=1), cam=push((1.6, 750, 900), 0.06), grade=SEP,
         cast=[portrait("masterji", +1, "neutral")]),
    shot("p_soldier", at="A soldier.", set="aisle", st=dict(row=1), cam=push((1.6, 330, 900), 0.06), grade=SEP,
         cast=[portrait("soldier", -1, "neutral", extra=LC.letter_only)]),
    shot("p_couple", at="A bride and groom.", set="aisle", st=dict(row=1), cam=push((1.4, 540, 900), 0.05), grade=SEP,
         cast=[aisle_seat("bride", "c2", -1, 1, 0.75, "smile", "fold"), aisle_seat("groom", "c3", +1, 1, 0.75, "smile", "fold")]),
    shot("p_drummer", at="A drummer.", set="aisle", st=dict(row=1), cam=push((1.6, 750, 900), 0.06), grade=SEP,
         cast=[portrait("drummer", +1, "smile")]),
    shot("twelve", at="Twelve passengers.", set="insert", st=LOG, cam=push((1.6, 540, 680), 0.06)),
    # conductor, driver, the red line
    shot("log_dattu", at="Conductor:", set="insert", st=LOG, cam=push((2.3, 400, 1000), 0.08)),
    shot("dattu_sepia", at="My father.", set="aisle", st=dict(row=1), cam=push((1.6, 540, 920), 0.08), grade=SEP,
         cast=[aisle_stand("dattu", "c1", 0.0, 2.6, "smile", "punch")]),
    shot("log_driver", at="Driver:", set="insert", st=LOG, cam=push((2.5, 360, 1080), 0.10)),
    shot("scratched", at="with a blade.", set="insert", st=LOG, cam=push((3.4, 390, 1080), 0.06)),
    shot("not_found", at="Someone did not want", set="depot", st=dict(), cam=push((2.0, 520, 860), 0.05),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "sleep", "fold", head_rot=12)]),
    shot("log_bottom", at="At the bottom,", set="insert", st=LOG, cam=push((2.1, 420, 1225), 0.06)),
    shot("gap_13", at="Bus fell at milestone", set="road", st=dict(fog=0.8, milestone=False), cam=push("road_gap", 0.1),
         overlay=RAIN),
    shot("no_survivors", at="No survivors found.", set="insert", st=LOG, cam=push((2.6, 380, 1250), 0.06)),
    # passenger thirteen
    shot("one_more", at="And under the twelve", set="insert", st=LOGP, cam=move((1.6, 540, 1000), (1.7, 480, 1300))),
    shot("p13", at="Passenger thirteen.", set="insert", st=LOGP, cam=push((1.7, 420, 1300), 0.06)),
    shot("pooja", at="Pooja More.", set="insert", st=LOGP, cam=push((2.0, 360, 1360), 0.12)),
    shot("pinu_real", at="Pooja is my daughter's", set="home", st=dict(), cam=push("home_pinu", 0.06), trans="dip",
         cast=[at(HOME_PINU, "pinu", "c1", "smile", "draw")]),
    shot("pinu_ten", at="Pinu is ten.", set="home", st=dict(), cam=push((2.3, 470, 830), 0.06),
         cast=[at(HOME_PINU, "pinu", "c1", "smile", "draw", head_rot=6)]),
    shot("ink_wet", at="The ink was still wet.", set="insert", st=LOGW, cam=push((2.3, 360, 1400), 0.08), trans="dip"),
    shot("k_turns", at="Behind me,", set="depot", st=dict(), cam=push("depot_wide", 0.05),
         cast=[Prop(LC.open_drawer), at(DEPOT_SHINDE, "shinde", "c1", "haunted", "fold"),
               at(DEPOT_VISITOR, "kishan", "c2", "terror", "rest", head_rot=-10)]),
    shot("shinde_says", at="That name was not", set="depot", st=dict(), cam=push((2.4, 500, 800), 0.1),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "haunted", "fold", talk=[("That name", "yesterday.")])]),
]
