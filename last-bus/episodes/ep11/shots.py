"""Night 11: Pinu on the Road - shot list. The torn ticket, the steady hands, Bhosle's jeep with the news, then milestone
13 with nobody waiting, Pinu's shoe in the headlights, her voice from the fog, and the clock at 12:12."""
import os, importlib.util
from shotlib import *
from cine import *

_spec = importlib.util.spec_from_file_location("ep11_local", os.path.join(os.path.dirname(os.path.abspath(__file__)), "local.py"))
L = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(L)

RAIN = rain_overlay()
CAB = dict(clock="12:11", rain=True, milestone=0.0, fog=0.7)
CAB13 = dict(clock="12:11", rain=True, milestone=1.0, fog=0.8)
CAB12 = dict(clock="12:12", rain=True, milestone=1.0, fog=0.8)
ROAD = dict(fog=0.8)
SHOE = dict(fog=0.8, shoe=True)
TEA = dict(t=None)

SHOTS = [
    # the ticket Dattu wrote for Pinu, and what Kishan did with it
    shot("ticket_pooja", set="insert", st=dict(obj="ticket", surface="palm_wet", name="POOJA MORE", age="age 10", single=True,
                                               punched=1), cam=push("ins_close", 0.10)),
    shot("single_journey", at="Single journey.", set="insert",
         st=dict(obj="ticket", surface="palm_wet", name="POOJA MORE", age="age 10", single=True, punched=1),
         cam=push((2.0, 540, 1180), 0.08)),
    shot("torn", at="I tore it", set="insert", st=dict(surface="road"), cam=hold((1.0, 540, 960)),
         cast=[Prop(L.torn_ticket)], overlay=RAIN),
    shot("pinu_asleep", at="I told myself", set="home", st=dict(), cam=push("home_wide", 0.08),
         cast=[at(HOME_K, "kishan", "c2", "grief", "rest"), at(HOME_PINU, "pinu", "c1", "sleep", "draw", head_rot=-18)], trans="dip"),
    # the next night: no leave
    shot("depot_beg", at="The next night,", set="depot", st=dict(), cam=push("depot_wide", 0.08),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "stern", "fold"), at(DEPOT_VISITOR, "kishan", "c2", "grief", "fold")],
         trans="dip"),
    shot("k_begs", at="I begged", set="depot", st=dict(), cam=push("depot_visitor", 0.06),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "stern", "fold"), at(DEPOT_VISITOR, "kishan", "c2", "grief", "reach")]),
    shot("shinde_no", at="He refused.", set="depot", st=dict(), cam=push("depot_shinde", 0.06),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "stern", "fold", head_rot=6)]),
    # Tukaram: silent, steady
    shot("tuk_silent", at="Tukaram said nothing.", set="cab", st=CAB, cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "haunted", "wheel")], overlay=RAIN, trans="dip"),
    shot("tea_given", at="He only gave me", set="cab", st=CAB, cam=pull("cab_two", 0.08),
         cast=[at(CAB_K, "kishan", "c1", "grief", "rest"),
               at(CAB_T, "tukaram", "c2", "resolve", "tea", head_rot=-10, extra=L.tumbler)], overlay=RAIN),
    shot("steady_hands", at="And for the first time,", set="cab", st=CAB, cam=push((2.3, 760, 1250), 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "resolve", "wheel")]),
    shot("tuk_resolve", at="his hands were steady.", set="cab", st=CAB, cam=push("cab_t_tight", 0.05),
         cast=[at(CAB_T, "tukaram", "c2", "resolve", "wheel")]),
    shot("clock_1211", at="Twelve-eleven.", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_close", 0.10),
         cast=[Prop(lambda t, lt: __import__("set_insert").clock_hands("12:11"))]),
    # the jeep
    shot("ghat_night", at="On the ghat,", set="ghat", st=dict(fog=0.9), cam=drift((1.3, 600, 1150), 20, -20),
         cast=[BusOnGhat(0.50, 0.58, 0.7)], overlay=RAIN, trans="dip"),
    shot("jeep_comes", at="a jeep came down", set="road", st=dict(fog=0.7, milestone=False), cam=hold((1.0, 540, 960)),
         cast=[L.Jeep(0.35, 0.9, 1.9, y0=1020, y1=1300)], overlay=RAIN),
    shot("jeep_horn", at="horn blaring.", set="road", st=dict(fog=0.7, milestone=False), cam=push((1.2, 540, 1200), 0.08),
         cast=[L.Jeep(0.9, 1.5, 1.2, y0=1300, y1=1560)], overlay=RAIN),
    shot("bhosle", at="Our neighbour,", set="road", st=dict(fog=0.7, milestone=False), cam=push("road_fig", 0.05),
         cast=[at(ROAD_FIG, "bhosle", "c1", "fear", "point", talk=[("Kishan,", "Kishan,")])], overlay=RAIN),
    shot("k_hears", at="he shouted.", set="cab", st=CAB, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "shock", "rest", head_rot=10)]),
    shot("bhosle_news", at="Pinu is not", set="road", st=dict(fog=0.7, milestone=False), cam=push((2.0, 560, 900), 0.06),
         cast=[at(ROAD_FIG, "bhosle", "c1", "terror", "point", talk=[("Pinu is not", "door is open.")])], overlay=RAIN),
    shot("home_empty", at="Your door", set="home", st=dict(door_open=True, drawing=True), cam=push("home_door", 0.10)),
    # Tukaram drives on, up toward 13
    shot("tuk_drives", at="Tukaram did not stop.", set="cab", st=CAB, cam=push("cab_t_tight", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "resolve", "wheel")], overlay=RAIN, trans="dip"),
    shot("faster", at="He drove faster.", set="ghat", st=dict(fog=0.9), cam=push((1.5, 640, 1000), 0.10),
         cast=[BusOnGhat(0.60, 0.80, 0.7)], overlay=RAIN),
    shot("up", at="Up.", set="cab", st=dict(CAB, milestone=0.5), cam=push("cab_window", 0.12),
         cast=[at(CAB_T, "tukaram", "c2", "resolve", "wheel")], overlay=RAIN),
    # milestone 13: nobody
    shot("ms13", at="Milestone thirteen.", set="road", st=ROAD, cam=push("road_stone", 0.12), overlay=RAIN, trans="dip"),
    shot("gap", at="The broken barrier.", set="road", st=ROAD, cam=push("road_gap", 0.10), overlay=RAIN),
    shot("tamarind", at="The dead tamarind.", set="road", st=ROAD, cam=push((1.5, 820, 720), 0.08), overlay=RAIN),
    shot("no_waver", at="Nobody was waving.", set="cab", st=CAB13, cam=push("cab_window", 0.10),
         cast=[at(CAB_T, "tukaram", "c2", "uneasy", "wheel")], overlay=RAIN),
    shot("nobody", at="Nobody was waiting.", set="road", st=ROAD, cam=push("road_wide", 0.06), overlay=RAIN),
    shot("stone_alone", at=("For the first time,", 2), set="road", st=ROAD, cam=push((2.3, 700, 1150), 0.10), overlay=RAIN),
    # the shoe
    shot("road_shoe", at="But on the road,", set="road", st=SHOE, cam=push((1.15, 560, 1250), 0.08), overlay=RAIN),
    shot("shoe_close", at="one small black", set="road", st=SHOE, cam=push((2.5, 560, 1520), 0.10), overlay=RAIN),
    shot("pinus_shoe", at="Pinu's.", set="insert", st=dict(obj="shoe", surface="road"), cam=push("ins_close", 0.14),
         overlay=RAIN),
    shot("k_jumps", at="I jumped down", set="road", st=SHOE, cam=push("road_fig", 0.06),
         cast=[at(ROAD_FIG, "kishan", "c1", "terror", "reach", pos=(380, 1020))], overlay=RAIN),
    shot("shoe_palm", at="It was wet.", set="insert", st=dict(obj="shoe", surface="palm_wet"), cam=push("ins", 0.08),
         overlay=RAIN),
    shot("warm", at="And warm.", set="road", st=ROAD, cam=push((2.2, 420, 860), 0.06),
         cast=[at(ROAD_FIG, "kishan", "c1", "terror", "rest", pos=(380, 1020))], overlay=RAIN),
    # her voice from the fog
    shot("beyond", at="Beyond the barrier", set="road", st=dict(fog=1.0), cam=push((1.8, 640, 1080), 0.10), overlay=RAIN,
         trans="dip"),
    shot("k_listens", at="And from the fog,", set="road", st=dict(fog=1.0), cam=push((2.0, 420, 880), 0.06),
         cast=[at(ROAD_FIG, "kishan", "c1", "fear", "rest", pos=(380, 1020), head_rot=[(0, 0), ("I heard her.", 14)])],
         overlay=RAIN),
    shot("papa", at="Papa?", set="road", st=dict(fog=1.0), cam=push((2.0, 760, 1080), 0.10),
         cast=[Prop(L.child_in_fog(0.55, 800, 1190, 1.3))], overlay=RAIN),
    shot("cant_find", at="I can't find", set="road", st=dict(fog=1.0), cam=push((2.3, 410, 860), 0.06),
         cast=[at(ROAD_FIG, "kishan", "c1", "terror", "reach", pos=(380, 1020), head_rot=14)], overlay=RAIN),
    # the clock
    shot("clock_ticks", at="Behind me,", set="cab", st=CAB12, cam=push("cab_clock", 0.10)),
    shot("clock_1212", at="Twelve-twelve.", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_tight", 0.08),
         cast=[Prop(lambda t, lt: __import__("set_insert").clock_hands("12:12"))]),
    shot("one_minute", at="One minute left.", set="road", st=dict(fog=1.0), cam=pull((1.6, 620, 1100), 0.25),
         cast=[Prop(L.child_in_fog(0.35, 800, 1190, 1.3))], overlay=RAIN, trans="cut"),
]
