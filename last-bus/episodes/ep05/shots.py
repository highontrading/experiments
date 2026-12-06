"""Night 5: The Newlyweds - shot list. The logbook name, the plan (never pull the bell), the clock creeping from
11:47 to 11:52, the couple at 13 with fresh garlands that turn out to be decades dry, the bride's request, the
road full of waiting people, and the clock ticking to 11:53."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import *
from cine import *
import local as LC

RAIN = rain_overlay()
CAB = dict(clock="11:52", rain=True, milestone=0.0, fog=0.6)
CAB13 = dict(clock="11:52", rain=True, milestone=1.0, fog=0.7, stop_lamp=True)
ROAD = dict(fog=0.8)
BRIDE_SEAT = dict(pos=(640, 900), s=0.80, facing=-1)
GROOM_SEAT = dict(pos=(600, 880), s=0.82, facing=-1)

SHOTS = [
    # hook: the logbook, Pinu's name
    shot("logbook_pooja", set="insert", st=dict(obj="logbook", stage="pooja", surface="wood"), cam=push("ins_close", 0.12)),
    shot("passenger_13", at="Passenger thirteen.", set="insert", st=dict(obj="logbook", stage="pooja", surface="wood"),
         cam=push((2.0, 360, 1390), 0.08)),
    # he wants to quit; the fees; the plan
    shot("want_quit", at="I wanted to quit.", set="home", st=dict(), cam=push("home_k", 0.08), trans="dip",
         cast=[at(HOME_K, "kishan", "c2", "grief", "rest"), at(HOME_PINU, "pinu", "c1", "neutral", "draw")]),
    shot("fees_5days", at="But her fees", set="insert", st=dict(obj="fees", surface="wood"), cam=push("ins_close", 0.12),
         cast=[LC.fees_fix()]),
    shot("made_plan", at="So I made a plan.", set="cab", st=CAB, cam=push("cab_k", 0.08), overlay=RAIN,
         cast=[at(CAB_K, "kishan", "c1", "resolve", "rest")]),
    shot("bell_rope", at="If I never pulled the bell,", set="insert", st=dict(obj="bell", surface="dark"),
         cam=push("ins_close", 0.10)),
    shot("nobody_on", at="nobody could get on.", set="aisle", st=dict(row=2), cam=push("aisle_wide", 0.08)),
    # night five: faster; the clock
    shot("ghat_night5", at="Night five.", set="ghat", cam=drift("ghat_wide", 0, -30), cast=[BusOnGhat(0.30, 0.55, 0.7)],
         overlay=RAIN, trans="dip"),
    shot("tuk_fast", at="Tukaram drove faster", set="cab", st=CAB, cam=push("cab_t", 0.10), overlay=RAIN,
         cast=[at(CAB_T, "tukaram", "c2", "stern", "wheel", head_rot=-4)]),
    shot("noticed_clock", at="And I noticed the clock.", set="cab", st=CAB, cam=push("cab_clock", 0.08)),
    shot("night_one", at="On my first night,", set="road", st=ROAD, cam=push("road_fig", 0.06), overlay=RAIN, grade="cold",
         cast=[at(ROAD_FIG, "sakhu", "c1", "haunted", "wave", extra=baby)]),
    shot("clock_1147", at="at eleven forty-seven.", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_close", 0.06),
         cast=[LC.clock_at("11:47")], grade="cold"),
    shot("clock_creeps", at="Every night since,", set="insert", st=dict(obj="clock", surface="dark"),
         cam=push("ins_close", 0.08), cast=[LC.clock_creep(47, 52, 2.4)]),
    shot("clock_1152", at="Tonight it was", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_tight", 0.08),
         cast=[LC.clock_at("11:52")]),
    # milestone 13: the newlyweds
    shot("stone_13", at="At milestone thirteen,", set="road", st=ROAD, cam=push("road_stone", 0.12), overlay=RAIN, trans="dip"),
    shot("couple_waits", at="a bride and groom", set="road", st=ROAD, cam=push((1.35, 500, 1040), 0.06), overlay=RAIN,
         cast=[at(ROAD_FIG, "bride_fresh", "c1", "haunted", "fold", pos=(600, 1020)),
               at(ROAD_FIG, "groom_fresh", "c2", "haunted", "fold", pos=(330, 960), s=0.64)]),
    shot("garlands", at="Wedding garlands", set="road", st=ROAD, cam=push((1.9, 500, 1260), 0.06), overlay=RAIN,
         cast=[at(ROAD_FIG, "bride_fresh", "c1", "haunted", "fold", pos=(600, 1020)),
               at(ROAD_FIG, "groom_fresh", "c2", "haunted", "fold", pos=(330, 960), s=0.64)]),
    shot("henna", at="Her hands red", set="insert", st=dict(obj=None, surface="dark"), cam=push((1.3, 545, 1330), 0.06),
         cast=[LC.henna_hand(), LC.henna_pattern()]),
    # the bus stops by itself
    shot("bus_stops", at="The bus stopped.", set="cab", st=dict(CAB13, story=True), cam=pull("cab_wide", 0.08), overlay=RAIN,
         cast=[at(CAB_K, "kishan", "c1", "shock", "rest"), at(CAB_T, "tukaram", "c2", "terror", "wheel", head_rot=-8)]),
    shot("not_touched", at="I had not touched", set="cab", st=CAB13, cam=push((1.9, 470, 760), 0.08),
         cast=[at(CAB_K, "kishan", "c1", "terror", "rest", head_rot=-10)]),
    # they board; two 1979 coins
    shot("they_board", at="They paid with two coins.", set="aisle", st=dict(row=3, puddles=4), cam=push("aisle_mid", 0.06),
         cast=[aisle_stand("bride_fresh", "c1", -0.18, 2.5, "haunted", "fold"),
               aisle_stand("groom_fresh", "c2", 0.22, 3.1, "haunted", "fold")]),
    shot("two_coins", at=("Nineteen seventy-nine.", 1), set="insert", st=dict(obj="coin", surface="palm_wet", year="1979"),
         cam=push("ins", 0.14, dy=60), cast=[LC.second_coin()]),
    # the garlands are dead
    shot("dry_garlands", at="Their garlands were not", set="aisle", st=dict(row=3, puddles=4), cam=push((1.6, 540, 840), 0.08),
         cast=[aisle_stand("bride", "c1", -0.18, 2.5, "blank", "fold"),
               aisle_stand("groom", "c2", 0.22, 3.1, "blank", "fold")]),
    shot("dry_stems", at="Just dry brown stems,", set="insert", st=dict(obj="garland", surface="seat"), cam=push((1.15, 540, 1060), 0.10)),
    shot("for_years", at="as if they had hung", set="insert", st=dict(obj="garland", surface="seat"), cam=push((1.9, 540, 1240), 0.10)),
    # the bride's request
    shot("bride_leans", at="The bride leaned close.", set="seat", st=dict(outside="milestone"), cam=push((1.3, 600, 960), 0.08),
         cast=[at(BRIDE_SEAT, "bride", "c1", "haunted", "fold")]),
    shot("thank_you", at="Thank you for stopping,", set="seat", st=dict(outside="milestone"), cam=push((2.0, 640, 760), 0.06),
         cast=[at(BRIDE_SEAT, "bride", "c1", "grief", "fold", talk=[("Thank you", "stopping,")])]),
    shot("late_wedding", at="We were late", set="seat", st=dict(outside="milestone"), cam=push((1.7, 600, 860), 0.06),
         cast=[at(GROOM_SEAT, "groom", "c1", "grief", "fold")]),
    shot("stop_again", at="Stop again tomorrow.", set="seat", st=dict(outside="milestone"), cam=push((2.1, 640, 760), 0.06),
         cast=[at(BRIDE_SEAT, "bride", "c1", "warning", "fold", talk=[("Stop again", "others.")])]),
    shot("for_the_others", at="For the others.", set="seat", st=dict(outside="milestone"), cam=push((2.6, 640, 720), 0.06),
         cast=[at(BRIDE_SEAT, "bride", "c1", "stern", "fold", talk=[("For the", "others.")], blink=0)]),
    shot("what_others", at="What others, I asked.", set="cab", st=CAB13, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "rest", talk=[("What others,", "What others,")])]),
    shot("she_points", at="She pointed out", set="seat", st=dict(outside="milestone"), cam=push((1.3, 560, 900), 0.06),
         cast=[at(BRIDE_SEAT, "bride", "c1", "blank", "point", head_rot=6)]),
    shot("window_fog", at="into the fog.", set="road", st=dict(fog=1.0), cam=push("road_wide", 0.08), overlay=RAIN),
    # the others
    shot("behind_bus", at="Behind the bus,", set="road", st=ROAD, cam=push("road_wide", 0.06), overlay=RAIN,
         cast=[LC.crowd(6)]),
    shot("people_rain", at="people stood in the rain.", set="road", st=ROAD, cam=push((1.25, 560, 1100), 0.08),
         overlay=RAIN, cast=[LC.crowd(14)]),
    shot("waiting_waving", at="Waiting. Waving.", set="road", st=ROAD, cam=push((1.5, 600, 980), 0.08),
         overlay=RAIN, cast=[LC.crowd(16), at(ROAD_FIG, "masterji", "c1", "blank", "wave", pos=(400, 1010), s=0.52),
                             at(ROAD_FIG, "sakhu", "c2", "blank", "wave", pos=(790, 930), s=0.44, extra=baby)]),
    # the clock moves
    shot("clock_moved", at="And the clock moved.", set="insert", st=dict(obj="clock", surface="dark"),
         cam=push("ins_close", 0.06), cast=[LC.clock_switch("11:52", "11:53", "fifty-three.")], trans="dip"),
    shot("clock_1153", at=T("Eleven fifty-three.", 0.7), set="insert", st=dict(obj="clock", surface="dark"),
         cam=push("ins_tight", 0.14), cast=[LC.clock_at("11:53")]),
]
