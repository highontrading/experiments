"""Night 7: The Drummer - shot list. The plea to drive past, 11:58, the drummer boards though Tukaram never braked,
the slow beat, the full bus seen only in the mirror, the empty seats when Kishan turns, and every face turned to the
driver."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import *
from cine import *
import local as LC

RAIN = rain_overlay()
MIRROR = LC.mirror_frame()
CAB = dict(clock="11:58", rain=True, milestone=0.0, fog=0.6)
CAB13 = dict(clock="11:58", rain=True, milestone=1.0, fog=0.7, stop_lamp=True)
ROAD = dict(fog=0.8)
DRAW = dict(obj="drawing", surface="wood")
SEAT_FIG = dict(pos=(640, 860), s=0.80, facing=-1)
FULLAISLE = dict(row=1, seated=LC.FULL, puddles=6)

SHOTS = [
    # hook / recap: the drawing, one empty window
    shot("drawing_full", set="insert", st=DRAW, cam=move((1.1, 560, 860), (1.3, 600, 800))),
    shot("one_window", at="One empty window.", set="insert", st=DRAW, cam=push((2.8, 796, 690), 0.08)),
    shot("just_drawing", at="I told myself", set="cab", st=CAB, cam=push("cab_k", 0.06), overlay=RAIN,
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "rest")]),
    # the plea
    shot("begged", at="That night, I begged Tukaram.", set="cab", st=CAB, cam=pull("cab_two", 0.08), overlay=RAIN, trans="dip",
         cast=[at(CAB_K, "kishan", "c1", "fear", "reach", talk=[("I begged", "Tukaram.")]),
               at(CAB_T, "tukaram", "c2", "stern", "wheel")]),
    shot("drive_past", at="Drive past it.", set="cab", st=CAB, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "terror", "reach", talk=[("Drive past", "Whatever happens.")])]),
    shot("whatever", at="Whatever happens.", set="cab", st=CAB, cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "resolve", "wheel", head_rot=-6)]),
    shot("grip_wheel", at="He gripped the wheel", set="cab", st=CAB, cam=push("cab_hands", 0.08),
         cast=[at(CAB_T, "tukaram", "c2", "resolve", "wheel",
                   head_rot=[(R(0), 0), ("nodded.", 8), (T("nodded.", 0.3), 0)])]),
    shot("clock_1158", at="The clock said", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_close", 0.10),
         cast=[LC.clock_at("11:58")]),
    # milestone 13: the drummer
    shot("stone_13", at="At milestone thirteen,", set="road", st=ROAD, cam=push("road_stone", 0.12), overlay=RAIN, trans="dip"),
    shot("drummer_waits", at="a man was waiting", set="road", st=ROAD, cam=push((1.25, 560, 1080), 0.08), overlay=RAIN,
         cast=[at(ROAD_FIG, "drummer", "c1", "haunted", "rest")]),
    shot("drum_neck", at="hanging from his neck.", set="road", st=ROAD, cam=push((1.9, 560, 1320), 0.06), overlay=RAIN,
         cast=[at(ROAD_FIG, "drummer", "c1", "haunted", "rest")]),
    shot("bus_stopped", at="The bus stopped.", set="cab", st=dict(CAB13, story=True), cam=pull("cab_wide", 0.08), overlay=RAIN,
         cast=[at(CAB_K, "kishan", "c1", "shock", "rest"), at(CAB_T, "tukaram", "c2", "terror", "wheel", head_rot=-8)]),
    shot("foot_on_gas", at="Tukaram's foot", set="cab", st=CAB13, cam=push("cab_t_tight", 0.08),
         cast=[at(CAB_T, "tukaram", "c2", "terror", "wheel", torso_rot=[(R(0), 0), (R(0.5), 4), (R(1.0), 0)])]),
    # he pays, sits, plays
    shot("drummer_pays", at="The drummer paid.", set="aisle", st=dict(row=2, puddles=4), cam=push("aisle_mid", 0.06),
         cast=[aisle_stand("drummer", "c1", 0.0, 2.5, "blank", "rest")]),
    shot("coin_1979", at="Nineteen seventy-nine.", set="insert", st=dict(obj="coin", surface="palm_wet", year="1979"),
         cam=push((1.6, 540, 1150), 0.10)),
    shot("sits_middle", at="He sat down", set="aisle", st=dict(row=3, puddles=4), cam=push("aisle_mid", 0.08),
         cast=[aisle_seat("drummer", "c2", 1, 3, 0.75, "blank", "fold")]),
    shot("slow", at=("Slow.", 2), set="seat", st=dict(outside="milestone"), cam=push((1.15, 600, 1000), 0.04),
         cast=[at(SEAT_FIG, "drummer", "c1", "blank", "fold")]),
    shot("dum1", at=("Dum.", 1), set="seat", st=dict(outside="milestone"), cam=push((1.6, 640, 1150), 0.03),
         cast=[at(SEAT_FIG, "drummer", "c1", "haunted", "fold")]),
    shot("dum3", at=("Dum.", 3), set="seat", st=dict(outside="milestone"), cam=push((2.4, 640, 780), 0.03),
         cast=[at(SEAT_FIG, "drummer", "c1", "blank", "fold", blink=0)]),
    # heavier
    shot("heavier", at="With every beat,", set="ghat", st=dict(fog=1.0), cam=drift((1.3, 620, 1150), 10, -10),
         cast=[BusOnGhat(0.58, 0.61, 0.7)], overlay=RAIN, trans="dip"),
    shot("engine_groans", at="The engine groaned", set="cab", st=CAB, cam=push("cab_t", 0.06), overlay=RAIN,
         cast=[at(CAB_T, "tukaram", "c2", "fear", "wheel", torso_rot=[(R(0), 0), (R(0.6), 3), (R(1.2), 0)])]),
    # the mirror: full
    shot("looked_mirror", at="I looked in the mirror.", set="cab", st=dict(CAB, mirror="full"), cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "rest", head_rot=8)]),
    shot("mirror_full", at="Every seat was full.", set="insert", st=dict(obj="mirror", view="full", surface="dark"),
         cam=push("ins_close", 0.12)),
    shot("m_woman", at="The woman and her baby.", set="aisle", st=FULLAISLE, cam=move((2.1, 190, 790), (2.1, 890, 790)),
         overlay=MIRROR, grade="cold"),
    shot("m_soldier", at="The soldier.", set="aisle", st=FULLAISLE, cam=push((2.6, 285, 790), 0.05),
         overlay=MIRROR, grade="cold"),
    shot("m_couple", at="The bride and groom.", set="aisle", st=FULLAISLE, cam=push((3.0, 360, 795), 0.05),
         overlay=MIRROR, grade="cold"),
    shot("m_strangers", at="Faces I had never seen.", set="aisle", st=FULLAISLE, cam=push((2.4, 560, 800), 0.06),
         overlay=MIRROR, grade="cold"),
    shot("m_swaying", at="Wet. Silent.", set="aisle", st=dict(FULLAISLE, row=2, seated=[p for p in LC.FULL if p[2] != 2]),
         cam=push((1.25, 540, 960), 0.05), overlay=MIRROR, grade="cold",
         cast=[aisle_seat("soldier", "c2", -1, 2, 0.3, "blank", "fold", torso_rot=LC.sway()),
               aisle_seat("stranger_old", "c3", 1, 2, 0.3, "blank", "fold", torso_rot=LC.sway(-4))]),
    # he turns: empty
    shot("turned_around", at="I turned around.", set="cab", st=CAB, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "fear", "rest", head_rot=6)]),
    shot("all_empty", at="Every seat was empty.", set="aisle", st=dict(row=2, puddles=8), cam=push("aisle_wide", 0.10)),
    shot("only_drum", at="Only the drum,", set="seat", st=dict(outside="milestone"), cam=push((1.25, 560, 1150), 0.08),
         cast=[LC.drum_on_seat()]),
    # back to the mirror: turned toward the driver
    shot("look_back", at="I looked back", set="cab", st=dict(CAB, mirror="turned"), cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "terror", "rest", head_rot=8)]),
    shot("mirror_turned", at="Every one of them had turned", set="insert", st=dict(obj="mirror", view="turned", surface="dark"),
         cam=push("ins_close", 0.12)),
    shot("not_at_me", at="Not at me.", set="cab", st=dict(CAB, mirror="turned"), cam=push("cab_k", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "terror", "rest")]),
    shot("at_driver", at="At the driver.", set="cab", st=dict(CAB, mirror="turned"), cam=push("cab_t_tight", 0.14),
         cast=[at(CAB_T, "tukaram", "c2", "haunted", "wheel", blink=0)]),
]
