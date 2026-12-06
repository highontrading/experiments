"""Night 9: The Newspaper - shot list. A dry old man, a 1979 newspaper read line by line, the photograph of the
driver running, and the photographer's testimony told in sepia."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import *
from cine import *
from local import FULL, press_photo

RAIN = rain_overlay()
CAB = dict(clock="12:07", rain=True, milestone=0.0, fog=0.6)
CAB13 = dict(clock="12:07", rain=True, milestone=1.0, fog=0.7)
NEWS = dict(obj="newspaper", surface="wood")
PHOTO = dict(obj="photo1979", surface="dark")
OLD = dict(rain=True, fog=0.6)

SHOTS = [
    # recap
    shot("recap_sorry", set="cab", st=CAB13, cam=push("cab_t_tight", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "grief", "wheel", head_rot=-8)], overlay=RAIN),
    shot("wont_tell", at="He would not tell me why.", set="cab", st=CAB, cam=still("cab_two"),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "punch", head_rot=6), at(CAB_T, "tukaram", "c2", "stern", "wheel")],
         overlay=RAIN),
    # night nine, 12:07
    shot("night9", at="Night nine.", set="ghat", cam=drift("ghat_wide", 0, -20), cast=[BusOnGhat(0.45, 0.58, 0.7)],
         overlay=RAIN, trans="dip"),
    shot("clock_1207", at="Twelve-oh-seven.", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_close", 0.1),
         cast=[Prop(lambda t, lt: __import__("set_insert").clock_hands("12:07"))]),
    shot("stone", at="At milestone thirteen,", set="road", st=dict(fog=0.8), cam=push("road_stone", 0.15), overlay=RAIN),
    shot("old_man", at="an old man in a white kurta", set="road", st=dict(fog=0.7), cam=push("road_fig", 0.08),
         cast=[at(ROAD_FIG, "photographer", "c1", "blank", "fold")], overlay=RAIN),
    shot("climbs_in", at="climbed in,", set="aisle", st=dict(row=2), cam=still("aisle_wide"),
         cast=[aisle_walk("photographer", "c1", 4.5, 2.4, R(0), R(2.2), ex="blank", pose="fold")]),
    shot("folded_paper", at="holding a folded newspaper.", set="insert", st=NEWS, cam=push((1.1, 540, 560), 0.06)),
    # dry
    shot("dry", at="He was dry.", set="aisle", st=dict(row=2), cam=push("aisle_mid", 0.08),
         cast=[aisle_stand("photographer", "c1", 0.4, 2.4, "blank", "fold")]),
    shot("no_drop", at="Not one drop", set="cab", st=CAB13, cam=push("cab_window", 0.1),
         cast=[at(CAB_T, "tukaram", "c2", "uneasy", "wheel")], overlay=RAIN),
    # the coin
    shot("paid", at="He paid.", set="insert", st=dict(obj="coin", surface="palm"), cam=push("ins", 0.1, dy=100)),
    shot("coin_1979", at="Nineteen seventy-nine.", set="insert", st=dict(obj="coin", surface="palm"),
         cam=push((2.0, 540, 1250), 0.1)),
    # the newspaper, read line by line
    shot("opens", at="Then he opened", set="insert", st=NEWS, cam=move((2.0, 540, 600), (1.0, 540, 960))),
    shot("k_reads", at="so that I could", set="cab", st=CAB13, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "punch", head_rot=10)]),
    shot("date", at="Fifteenth of July,", set="insert", st=NEWS, cam=push((2.5, 540, 400), 0.05)),
    shot("headline", at="Bus falls at", set="insert", st=NEWS, cam=push((1.1, 540, 560), 0.06)),
    shot("missing", at="Twelve passengers", set="insert", st=NEWS, cam=move((2.6, 360, 670), (2.6, 470, 670))),
    shot("alive", at="Driver found alive.", set="insert", st=NEWS, cam=push((2.8, 800, 670), 0.06)),
    shot("photo_under", at="Under the headline,", set="insert", st=NEWS, cam=push((1.55, 540, 1040), 0.08)),
    shot("photo_full", at="A young driver", set="road", st=dict(OLD, fog=0.7), cam=push("road_fig", 0.08), grade="sepia",
         cast=[at(ROAD_FIG, "young_tukaram", "c1", "terror", "rest", head_rot=-14)], overlay=press_photo),
    shot("barrier", at="running up the road,", set="insert", st=PHOTO, cam=move((1.6, 463, 1100), (1.6, 760, 900))),
    # the face
    shot("face_young", at="The face was young.", set="road", st=dict(OLD, fog=0.7), cam=push((2.2, 580, 990), 0.06),
         grade="sepia", cast=[at(ROAD_FIG, "young_tukaram", "c1", "terror", "rest", head_rot=-14)], overlay=press_photo),
    shot("young_tuk", at="Thin.", set="road", st=dict(OLD, fog=0.7), cam=push("road_fig", 0.08), grade="sepia",
         cast=[at(ROAD_FIG, "young_tukaram", "c1", "terror", "rest", head_rot=-10)], overlay=RAIN),
    shot("knew_it", at="But I knew it.", set="cab", st=CAB13, cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "haunted", "wheel")], overlay=RAIN),
    shot("was_tukaram", at="It was Tukaram.", set="cab", st=CAB13, cam=push("cab_t_tight", 0.12),
         cast=[at(CAB_T, "tukaram", "c2", "haunted", "wheel", head_rot=-12)], overlay=RAIN),
    # the photographer
    shot("who_are_you", at="Who are you,", set="cab", st=CAB13, cam=push("cab_k", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "fear", "punch", talk=[("Who are you,", "the old man.")])]),
    shot("i_took", at="I took this photograph,", set="aisle", st=dict(row=2), cam=push((1.7, 640, 780), 0.06),
         cast=[aisle_stand("photographer", "c1", 0.4, 2.2, "stern", "fold",
                           talk=[("I took this", "photograph,"), ("I was on", "with my camera.")])]),
    shot("road_1979", at="I was on the road", set="road", st=OLD, cam=push("road_wide", 0.08), grade="sepia",
         overlay=RAIN, trans="dip"),
    shot("bus_slides", at="I saw the bus slide", set="ghat", st=dict(fog=0.6), cam=push("ghat_top", 0.08), grade="sepia",
         cast=[BusOnGhat(0.86, 0.93, 0.7)], overlay=RAIN),
    shot("door_opens", at="And I saw the driver", set="cab", st=dict(CAB13, clock="12:13"), cam=push("cab_two", 0.08),
         grade="sepia", cast=[at(CAB_T, "young_tukaram", "c2", "terror", "wheel", head_rot=-20)], overlay=RAIN),
    # he jumped
    shot("folds", at="He folded the newspaper.", set="insert", st=NEWS, cam=move((1.0, 540, 960), (0.92, 540, 960)),
         trans="dip"),
    shot("jumped", at="He jumped, he said.", set="road", st=dict(OLD, fog=0.7), cam=push((1.6, 570, 1080), 0.14),
         grade="sepia", cast=[at(ROAD_FIG, "young_tukaram", "c1", "terror", "rest", head_rot=-20)], overlay=press_photo),
    shot("left_inside", at="And he left them all", set="aisle", st=dict(row=1, seated=FULL), cam=push("aisle_mid", 0.1),
         grade="sepia"),
    # all except one
    shot("looked_at_me", at="Then he looked at me.", set="aisle", st=dict(row=2), cam=push((2.6, 700, 720), 0.06),
         cast=[aisle_stand("photographer", "c1", 0.4, 2.2, "stern", "fold")]),
    shot("except_one", at="All except one.", set="cab", st=CAB13, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "shock", "punch")]),
    shot("father_stayed", at="Your father stayed.", set="aisle", st=dict(row=1, seated=FULL), cam=push("aisle_back", 0.1),
         grade="sepia", cast=[aisle_stand("dattu", "c1", 0.05, 6.8, "resolve", "grip")]),
    shot("holding_door", at="Holding the back door", set="aisle", st=dict(row=2), cam=push((2.8, 540, 760), 0.12),
         grade="sepia", cast=[aisle_stand("dattu", "c1", 0.05, 6.8, "resolve", "grip")]),
    shot("for_others", at="open for the others.", set="aisle", st=dict(row=1, seated=FULL), cam=push("aisle_wide", 0.1),
         grade="sepia", cast=[aisle_stand("dattu", "c1", 0.05, 6.8, "resolve", "grip")], trans="cut"),
]
