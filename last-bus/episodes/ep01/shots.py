"""Night 1: The Rule - shot list. Every story beat has its own picture; the coin, the fee notice, the rule and the
milestone are shown big enough to read."""
from shotlib import *
from cine import *

RAIN = rain_overlay()
CAB = dict(clock="11:40", rain=True, milestone=0.0, fog=0.6)
CAB13 = dict(clock="11:47", rain=True, milestone=1.0, fog=0.7, waver="woman")

SHOTS = [
    # cold open: the rule, then the stone it is about
    shot("rule_painted", set="cab", st=CAB, cam=push("cab_rule", 0.10),
         cast=[at(CAB_T, "tukaram", "c2", "stern", "tap")]),
    shot("stone_13", at="Never stop at milestone thirteen.", set="road", st=dict(fog=0.9), cam=push("road_stone", 0.15),
         overlay=RAIN, trans="dip"),
    # who Kishan is: 1996, widower, Pinu, the fees
    shot("ghat_1996", at="Sonwadi, nineteen", set="ghat", cam=drift("ghat_wide", 0, -20), cast=[BusOnGhat(0.02, 0.10, 0.7)],
         overlay=RAIN, trans="dip"),
    shot("wife_photo", at="My wife was gone,", set="home", st=dict(), cam=push((2.2, 420, 560), 0.08),
         cast=[at(HOME_K, "kishan", "c2", "grief", "rest", pos=(700, 700))]),
    shot("pinu_table", at="and my daughter", set="home", st=dict(), cam=push("home_pinu", 0.06),
         cast=[at(HOME_PINU, "pinu", "c1", "smile", "draw")]),
    shot("fee_notice", at="Her school fees", set="insert", st=dict(obj="fees", surface="wood"), cam=push("ins_close", 0.12)),
    shot("kishan_worry", at="So I took", set="home", st=dict(), cam=push("home_k", 0.08),
         cast=[at(HOME_K, "kishan", "c2", "tired", "rest"), at(HOME_PINU, "pinu", "c1", "neutral", "draw")]),
    shot("conductor_job", at="Conductor, on the last", set="depot", st=dict(), cam=push("depot_wide", 0.08),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "stern", "fold"), at(DEPOT_VISITOR, "kishan", "c2", "tired", "rest")]),
    # bus 4417, the night run
    shot("bus_climbs", at="Bus forty-four seventeen.", set="ghat", cam=push((1.35, 560, 1400), 0.08), cast=[BusOnGhat(0.12, 0.28, 0.7)],
         overlay=RAIN, trans="dip"),
    shot("clock_1140", at="Eleven-forty.", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_close", 0.1),
         cast=[Prop(lambda t, lt: __import__("set_insert").clock_hands("11:40"))]),
    shot("cab_intro", at="Sonwadi to Ghatmali,", set="cab", st=CAB, cam=pull("cab_two", 0.1),
         cast=[at(CAB_K, "kishan", "c1", "tired", "punch"), at(CAB_T, "tukaram", "c2", "neutral", "wheel")],
         overlay=RAIN),
    # the rule
    shot("tuk_taps", at="The driver, Tukaram", set="cab", st=CAB, cam=push("cab_t", 0.08),
         cast=[at(CAB_T, "tukaram", "c2", "stern", [(0, "wheel"), ("tapped the words", "tap")])]),
    shot("rule_close", at="painted above his seat.", set="cab", st=CAB, cam=push("cab_rule", 0.12),
         cast=[at(CAB_T, "tukaram", "c2", "stern", "tap")]),
    shot("tuk_warns", at=("Never stop at milestone thirteen.", 2), set="cab", st=CAB, cam=push("cab_t_tight", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "warning", "wheel", head_rot=-8,
                  talk=[(T("Never stop", 0, 2), "if someone waves.")])]),
    shot("k_laughs", at="I laughed.", set="cab", st=CAB, cam=still("cab_k"),
         cast=[at(CAB_K, "kishan", "c1", "smile", "punch")]),
    shot("tuk_not", at="He did not.", set="cab", st=CAB, cam=push("cab_t_tight", 0.05),
         cast=[at(CAB_T, "tukaram", "c2", "stern", "wheel", head_rot=-4)]),
    # the road empties
    shot("fog_rain", at="The ghat road", set="ghat", st=dict(fog=1.0), cam=drift((1.3, 620, 1150), 20, -20),
         cast=[BusOnGhat(0.45, 0.6, 0.7)], overlay=RAIN, trans="dip"),
    shot("three_pax", at="Three passengers.", set="aisle", st=dict(row=2), cam=still("aisle_wide"),
         cast=[aisle_seat("bhosle", "c2", 1, 2, 0.5, "sleep", show=[(0, True), ("Then two.", False)])]),
    shot("none_left", at="Then none.", set="aisle", st=dict(row=2), cam=push("aisle_wide", 0.08)),
    # milestone 13
    shot("barrier_gap", at="The barrier at the edge", set="road", st=dict(fog=0.8, milestone=False), cam=push("road_gap", 0.1),
         overlay=RAIN, trans="dip"),
    shot("stone_said", at="Right beside a stone", set="road", st=dict(fog=0.8), cam=push("road_stone", 0.15), overlay=RAIN),
    shot("windscreen_woman", at="And there, in the rain,", set="cab", st=CAB13, cam=push("cab_window", 0.15),
         cast=[at(CAB_T, "tukaram", "c2", "warning", "wheel")], overlay=RAIN),
    shot("woman_waves", at="a woman was waving.", set="road", st=dict(fog=0.8), cam=push("road_fig", 0.08),
         cast=[at(ROAD_FIG, "sakhu", "c1", "haunted", "wave", extra=baby)], overlay=RAIN),
    shot("baby_close", at="A baby in her arms.", set="road", st=dict(fog=0.8), cam=push((2.0, 560, 1100), 0.06),
         cast=[at(ROAD_FIG, "sakhu", "c1", "grief", "wave", extra=baby)], overlay=RAIN),
    # don't
    shot("dont", at="Don't, said Tukaram.", set="cab", st=CAB13, cam=push("cab_t_tight", 0.08),
         cast=[at(CAB_T, "tukaram", "c2", "warning", "wheel", head_rot=-14, talk=[("Don't,", "Don't,")])]),
    shot("father", at="I am a father.", set="cab", st=CAB13, cam=push("cab_k", 0.08),
         cast=[at(CAB_K, "kishan", "c1", "resolve", "punch")]),
    shot("pull_bell", at="I pulled the bell.", set="cab", st=dict(CAB13, story=True), cam=pull("cab_wide", 0.1),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "cord"), at(CAB_T, "tukaram", "c2", "warning", "wheel", head_rot=-6)],
         overlay=RAIN),
    # she boards; the coin
    shot("she_boards", at="She climbed in,", set="aisle", st=dict(row=1, puddles=3), cam=push("aisle_wide", 0.08),
         cast=[aisle_stand("sakhu", "c1", -0.1, 2.4, "haunted", "baby", extra=baby)]),
    shot("coin_given", at="and paid with one coin.", set="insert", st=dict(obj="coin", surface="palm_wet"),
         cam=push("ins", 0.12, dy=100)),
    shot("punch_ticket", at="I punched her ticket.", set="cab", st=CAB13, cam=still("cab_k"),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "punch")]),
    shot("look_coin", at="Then I looked at the coin.", set="insert", st=dict(obj="coin", surface="palm_wet"),
         cam=move(CAM["ins"], (1.0, 540, 1100))),
    shot("coin_1979", at="Nineteen seventy-nine.", set="insert", st=dict(obj="coin", surface="palm_wet"),
         cam=push((2.0, 540, 1250), 0.12)),
    # the mirror; the empty seat
    shot("look_up", at="I looked up,", set="cab", st=CAB13, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "punch", head_rot=8)]),
    shot("mirror_woman", at="into the mirror.", set="insert", st=dict(obj="mirror", view="woman", surface="dark"),
         cam=push("ins_close", 0.15)),
    shot("seat_empty", at="Her seat was empty.", set="seat", st=dict(outside="milestone"), cam=push("wide", 0.1)),
    shot("tuk_no_turn", at="Tukaram did not", set="cab", st=CAB13, cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "haunted", "wheel", talk=[("Now they know", "he said.")])]),
    shot("k_fear", at="he said.", set="cab", st=CAB13, cam=push("cab_k_tight", 0.08),
         cast=[at(CAB_K, "kishan", "c1", "fear", "punch")]),
    shot("empty_seat_cry", at="And from the empty seat", set="aisle", st=dict(row=2, puddles=4), cam=push("aisle_back", 0.25)),
    shot("seat_last", at="the baby was still crying.", set="seat", st=dict(outside="milestone"), cam=push("wide", 0.18),
         trans="cut"),
]
