"""Night 12: Tukaram's Confession - shot list. 12:12 at milestone 13; Tukaram faces the mirror and tells the truth of
14 July 1979 (sepia flashback: young Tukaram at the wheel, the slide, the jump, Dattu holding the back door), gives Kishan
his cap, and climbs back in: 'Tonight, I don't jump.'"""
import os, importlib.util
from shotlib import *
from cine import *

_spec = importlib.util.spec_from_file_location("ep12_local", os.path.join(os.path.dirname(os.path.abspath(__file__)), "local.py"))
L = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(L)

RAIN = rain_overlay()
CAB12 = dict(clock="12:12", rain=True, milestone=1.0, fog=0.8)
CAB79 = dict(clock="12:13", rain=True, milestone=0.6, fog=0.6)
ROAD = dict(fog=0.9)
FULL79 = [("sakhu", -1, 2, 0.3, "blank"), ("masterji", 1, 2, 0.4, "blank"), ("soldier", -1, 3, 0.6, "blank"),
          ("bride", 1, 3, 0.2, "blank"), ("groom", 1, 3, 0.8, "blank"), ("drummer", -1, 4, 0.5, "blank"),
          ("photographer", 1, 4, 0.5, "blank")]
TUK = dict(pos=(560, 1000), s=0.62, facing=+1)       # Tukaram standing on the road by the stone
TUK_T = (2.2, 560, 860)

SHOTS = [
    # where we are: 12:12, the shoe, her voice, one minute
    shot("clock_1212", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_close", 0.10),
         cast=[Prop(lambda t, lt: __import__("set_insert").clock_hands("12:12"))]),
    shot("shoe_hand", at="Pinu's shoe", set="insert", st=dict(obj="shoe", surface="palm_wet"), cam=push("ins", 0.08),
         overlay=RAIN),
    shot("voice_fog", at="Her voice", set="road", st=ROAD, cam=push((2.0, 760, 1080), 0.10),
         cast=[Prop(L.child_in_fog(0.55, 800, 1190, 1.3))], overlay=RAIN),
    shot("one_minute", at="One minute left.", set="cab", st=CAB12, cam=push("cab_clock", 0.10), overlay=RAIN),
    # Tukaram climbs down and faces the mirror
    shot("tuk_down", at="Tukaram climbed down", set="road", st=ROAD, cam=push("road_wide", 0.06),
         cast=[at(TUK, "tukaram", "c1", "haunted", "rest", pos=(400, 1060), s=0.5)], overlay=RAIN, trans="dip"),
    shot("seventeen", at="And for the first time", set="road", st=ROAD, cam=push("road_fig", 0.06),
         cast=[at(TUK, "tukaram", "c1", "haunted", "rest", head_rot=[(0, 0), ("he looked", -10)])], overlay=RAIN),
    shot("mirror_full", at="he looked into the mirror.", set="insert", st=dict(obj="mirror", view="full", surface="dark"),
         cam=push("ins_close", 0.15)),
    shot("not_away", at="He did not look away.", set="road", st=ROAD, cam=push(TUK_T, 0.06),
         cast=[at(TUK, "tukaram", "c1", "grief", "rest", head_rot=-10)], overlay=RAIN),
    shot("it_was_me", at="It was me,", set="road", st=ROAD, cam=push((2.6, 560, 840), 0.05),
         cast=[at(TUK, "tukaram", "c1", "grief", "rest", talk=[("It was me,", "me,")])], overlay=RAIN),
    # 1979: sepia
    shot("logbook79", at="Fourteenth of July.", set="insert", st=dict(obj="logbook", stage="list", surface="wood"),
         cam=push("ins_close", 0.10), grade="sepia", trans="dip"),
    shot("young_tuk", at="I was twenty-four.", set="cab", st=CAB79, cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "young_tukaram", "c2", "smile", "wheel")], overlay=RAIN, grade="sepia"),
    shot("hurry", at="Late, and in a hurry.", set="cab", st=CAB79, cam=pull("cab_two", 0.08),
         cast=[at(CAB_K, "dattu", "c1", "neutral", "punch"), at(CAB_T, "young_tukaram", "c2", "tired", "wheel")],
         overlay=RAIN, grade="sepia"),
    shot("too_fast", at="I took this curve", set="ghat", st=dict(fog=0.7), cam=drift((1.35, 600, 1100), 30, 10),
         cast=[BusOnGhat(0.55, 0.85, 0.7)], overlay=RAIN, grade="sepia"),
    shot("slid", at="and the bus slid.", set="road", st=dict(fog=0.7, tyre=True), cam=push("road_gap", 0.18),
         overlay=RAIN, grade="sepia"),
    shot("wheels_edge", at="I felt the wheels", set="cab", st=dict(CAB79, milestone=1.0), cam=push("cab_t_tight", 0.08),
         cast=[at(CAB_T, "young_tukaram", "c2", "terror", "wheel", head_rot=-6)], overlay=RAIN, grade="sepia"),
    shot("opened_door", at="And I opened my door.", set="cab", st=dict(CAB79, milestone=1.0), cam=push("cab_t", 0.10),
         cast=[at(CAB_T, "young_tukaram", "c2", "terror", "reach", head_rot=10)], overlay=RAIN, grade="sepia"),
    shot("jumped", at="And I jumped.", set="road", st=dict(fog=0.7, tyre=True), cam=push((1.9, 420, 1000), 0.12),
         cast=[at(ROAD_FIG, "young_tukaram", "c1", "terror", "reach", pos=(400, 1040), torso_rot=22, head_rot=10)],
         overlay=RAIN, grade="sepia"),
    # Dattu at the back door
    shot("dattu_door", at="Your father held", set="aisle", st=dict(row=2, seated=FULL79), cam=push("aisle_wide", 0.06),
         cast=[aisle_stand("dattu", "c1", 0.0, 4.2, "resolve", "grip")], grade="sepia", trans="dip"),
    shot("pushing", at="He was pushing", set="aisle", st=dict(row=2, seated=FULL79[1:]), cam=push("aisle_mid", 0.06),
         cast=[aisle_stand("dattu", "c1", 0.15, 4.0, "resolve", "reach"),
               aisle_walk("sakhu", "c2", 6.2, 7.6, R(0.0), R(1.4), X=-0.1, ex="terror", pose="baby")],
         grade="sepia"),
    shot("jumped_first", at="He could have", set="aisle", st=dict(row=2, seated=FULL79[1:]), cam=push("aisle_back", 0.08),
         cast=[aisle_stand("dattu", "c1", 0.0, 3.2, "resolve", "reach")], grade="sepia"),
    shot("didnt", at="He didn't.", set="aisle", st=dict(row=2, seated=FULL79[1:]), cam=push((1.8, 540, 760), 0.06),
         cast=[aisle_stand("dattu", "c1", 0.0, 3.0, "grief", "grip")], grade="sepia"),
    shot("ran", at="I ran up the road.", set="road", st=dict(fog=0.8, tyre=True), cam=pull("road_wide", 0.08),
         cast=[at(ROAD_FIG, "young_tukaram", "c1", "terror", "rest", pos=(360, 1120), s=0.5, facing=-1)],
         overlay=RAIN, grade="sepia", trans="dip"),
    # back to the present
    shot("never_back", at="I never looked back.", set="road", st=ROAD, cam=push(TUK_T, 0.06),
         cast=[at(TUK, "tukaram", "c1", "grief", "rest", talk=[("I never", "back.")])], overlay=RAIN, trans="dip"),
    shot("drove_road", at="Seventeen years I drove", set="ghat", st=dict(fog=0.9), cam=drift("ghat_wide", 0, -20),
         cast=[BusOnGhat(0.40, 0.55, 0.7)], overlay=RAIN),
    shot("the_rule", at="so no one else would stop", set="cab", st=CAB12, cam=push("cab_rule", 0.12)),
    shot("painted_mirror", at="So no one else would see", set="insert", st=dict(obj="mirror", view="full", painted=True,
                                                                               surface="dark"), cam=push("ins_close", 0.12)),
    # the cap
    shot("cap_off", at="He took off", set="road", st=ROAD, cam=push("road_fig", 0.06),
         cast=[at(TUK, "tukaram_bare", "c1", "grief", "tea")], overlay=RAIN),
    shot("cap_hands", at="and put it in my hands.", set="insert", st=dict(obj="cap", surface="palm_wet"),
         cam=push("ins", 0.10), overlay=RAIN),
    shot("eyes_wet", at="His eyes were wet.", set="road", st=ROAD, cam=push((2.6, 560, 840), 0.05),
         cast=[at(TUK, "tukaram_bare", "c1", "grief", "rest")], overlay=RAIN),
    shot("not_your_girl", at="They don't want", set="road", st=ROAD, cam=push(TUK_T, 0.05),
         cast=[at(TUK, "tukaram_bare", "c1", "warning", "rest", talk=[("They don't want", "never did.")])], overlay=RAIN),
    shot("k_listens", at="They never did.", set="road", st=ROAD, cam=push((2.1, 420, 880), 0.05),
         cast=[at(ROAD_FIG, "kishan", "c1", "uneasy", "tea", pos=(380, 1020))], overlay=RAIN),
    shot("left_them", at="They want the one", set="road", st=ROAD, cam=push((2.6, 560, 840), 0.06),
         cast=[at(TUK, "tukaram_bare", "c1", "haunted", "rest", talk=[("They want the one", "left them.")])], overlay=RAIN),
    # back to the wheel
    shot("climbs_back", at="He climbed back", set="cab", st=CAB12, cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "tukaram_bare", "c2", "resolve", "wheel")], overlay=RAIN, trans="dip"),
    shot("engine", at="and started the engine.", set="road", st=ROAD, cam=push("road_wide", 0.08),
         cast=[BusFront(x=540, y=1500, s0=1.15, s1=1.2, dur=2.0)], overlay=RAIN),
    shot("go_get", at="Go get your daughter,", set="cab", st=CAB12, cam=push("cab_t_tight", 0.05),
         cast=[at(CAB_T, "tukaram_bare", "c2", "resolve", "wheel", head_rot=-14, talk=[("Go get", "daughter,")])],
         overlay=RAIN),
    shot("dont_jump", at="Tonight, I don't jump.", set="cab", st=CAB12, cam=push((2.8, 820, 1030), 0.08),
         cast=[at(CAB_T, "tukaram_bare", "c2", "resolve", "wheel", talk=[("Tonight,", "jump.")])], overlay=RAIN, trans="cut"),
]
