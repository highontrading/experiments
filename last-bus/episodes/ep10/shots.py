"""Night 10: Dattu - shot list. A night at home holding Pinu's hand; the bell rope rings by itself; Kishan's father
walks down the aisle, punches one more ticket, and holds it out: POOJA MORE, age 10, single journey."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import *
from cine import *
from body import punch_prop
from local import swinging_bell, FULL, press_photo

RAIN = rain_overlay()
CAB13 = dict(clock="12:10", rain=True, milestone=1.0, fog=0.7)
PHOTO = dict(obj="photo1979", surface="dark")
TK = dict(obj="ticket", name="POOJA MORE", age="Age 10", single=True, punched=2, surface="dark")
PINU_BED = dict(pos=(760, 1130), s=0.5, facing=+1)
K_BED = dict(pos=(560, 720), s=0.64, facing=+1)
D_NEAR = (0.4, 2.3)
import set_aisle as _AIS
AIS_SP = lambda X, Z, hy: _AIS.stand_pos(X, Z, hy)[0]

def dattu_near(ex="tired", pose="rest", **kw):
    return aisle_stand("dattu", "c1", D_NEAR[0], D_NEAR[1], ex, pose, **kw)

SHOTS = [
    # recap
    shot("recap_photo", set="road", st=dict(rain=True, fog=0.7), cam=push("road_fig", 0.1), grade="sepia",
         cast=[at(ROAD_FIG, "young_tukaram", "c1", "terror", "rest", head_rot=-18)], overlay=press_photo),
    shot("recap_father", at="My father stayed,", set="aisle", st=dict(row=1, seated=FULL), cam=push("aisle_back", 0.1),
         grade="sepia", cast=[aisle_stand("dattu", "c1", 0.05, 6.8, "resolve", "grip")]),
    # a night at home
    shot("home_night", at="The next night", set="home", st=dict(cot=True), cam=push("home_wide", 0.05),
         cast=[at(PINU_BED, "pinu", "c3", "sleep", "rest", torso_rot=-80),
               at(HOME_K, "kishan", "c2", "tired", "rest")], trans="dip"),
    shot("lock_door", at="I locked the door,", set="home", st=dict(cot=True), cam=push("home_door", 0.08),
         cast=[at(HOME_K, "kishan", "c2", "resolve", "point", pos=(330, 700), facing=-1)]),
    shot("lit_lamp", at="lit the lamp,", set="home", st=dict(cot=True), cam=push("home_table", 0.1)),
    shot("by_bed", at="and sat by Pinu's bed", set="home", st=dict(cot=True), cam=push("home_cot", 0.06),
         cast=[at(PINU_BED, "pinu", "c3", "sleep", "rest", torso_rot=-80),
               at(K_BED, "kishan", "c2", "tired", "reach")]),
    shot("hand_hold", at="holding her hand.", set="home", st=dict(cot=True), cam=push((2.3, 720, 1100), 0.06),
         cast=[at(PINU_BED, "pinu", "c3", "sleep", "rest", torso_rot=-80),
               at(K_BED, "kishan", "c2", "grief", "reach")]),
    shot("nothing", at="Nothing came.", set="home", st=dict(cot=True, dawn=True), cam=push("home_wide", 0.06),
         cast=[at(PINU_BED, "pinu", "c3", "sleep", "rest", torso_rot=-80),
               at(K_BED, "kishan", "c2", "tired", "reach")], trans="dip"),
    shot("no_prints", at="No footprints.", set="home", st=dict(cot=True, dawn=True), cam=push((1.7, 360, 1400), 0.08)),
    shot("no_knock", at="No knock.", set="home", st=dict(cot=True, dawn=True), cam=push("home_door", 0.08)),
    # back to work
    shot("fees", at="But her fees", set="insert", st=dict(obj="fees", surface="wood"), cam=push("ins_close", 0.12)),
    shot("went_back", at="So the night after,", set="ghat", cam=drift("ghat_wide", 0, -20), cast=[BusOnGhat(0.5, 0.64, 0.7)],
         overlay=RAIN, trans="dip"),
    shot("clock_1210", at="Twelve-ten.", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_close", 0.1),
         cast=[Prop(lambda t, lt: __import__("set_insert").clock_hands("12:10"))]),
    shot("stone", at="Milestone thirteen.", set="road", st=dict(fog=0.8), cam=push("road_stone", 0.15), overlay=RAIN),
    shot("nobody", at="Nobody was waiting.", set="road", st=dict(fog=0.8), cam=push("road_wide", 0.06), overlay=RAIN),
    # the bell rope rings by itself
    shot("bell_moved", at="Then the bell rope moved.", set="insert", st=dict(surface="dark"), cam=still("ins_close"),
         cast=[Prop(swinging_bell)]),
    shot("ting", at="Ting.", set="insert", st=dict(surface="dark"), cam=push("ins_tight", 0.08, dy=60),
         cast=[Prop(lambda t, lt: swinging_bell(t, lt + 0.3))]),
    shot("only_cond", at="The way only", set="cab", st=CAB13, cam=push("cab_two", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "fear", "rest", head_rot=8), at(CAB_T, "tukaram", "c2", "haunted", "wheel")],
         overlay=RAIN),
    # a thin man at the back
    shot("at_back", at="At the back of the bus,", set="aisle", st=dict(row=2), cam=push("aisle_back", 0.08)),
    shot("stood_up", at="a thin man", set="aisle", st=dict(row=8), cam=push("aisle_back", 0.1),
         cast=[actor("dattu", "c2", glide([(R(0), AIS_SP(-0.55, 7.2, 1.05)), (R(1.0), AIS_SP(-0.25, 7.2, 1.62))]),
                     _AIS.stand_pos(0, 7.2)[1], +1, ex="tired", pose=POSE["rest"])]),
    shot("bag", at="A leather bag.", set="aisle", st=dict(row=2), cam=push((2.2, 700, 960), 0.06),
         cast=[dattu_near("tired", "rest")]),
    shot("punch", at="A tin ticket punch.", set="aisle", st=dict(row=2), cam=push((2.3, 700, 930), 0.06),
         cast=[dattu_near("tired", "punch")]),
    shot("scar", at="A scar through", set="aisle", st=dict(row=2), cam=push((3.4, 690, 650), 0.06),
         cast=[dattu_near("tired", "rest")]),
    shot("like_mine", at="Like mine.", set="cab", st=CAB13, cam=push((3.0, 470, 790), 0.05),
         cast=[at(CAB_K, "kishan", "c1", "shock", "rest", head_rot=8)]),
    shot("papa", at="Papa.", set="cab", st=CAB13, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "grief", "rest", head_rot=8, talk=[("Papa.", "Papa.")])]),
    # he walks to his son
    shot("walks", at="He walked down", set="aisle", st=dict(row=2), cam=still("aisle_wide"),
         cast=[aisle_walk("dattu", "c1", 6.5, 2.4, R(0), R(2.2), X=0.3, ex="tired")]),
    shot("kind_face", at="His face was kind,", set="aisle", st=dict(row=2), cam=push((2.4, 690, 700), 0.08),
         cast=[dattu_near([(0, "smile"), ("and tired,", "tired")])]),
    shot("seventeen", at="Seventeen years", set="aisle", st=dict(row=2), cam=push((1.9, 660, 760), 0.06),
         cast=[dattu_near("tired", "punch", talk=[("Seventeen years", "he said.")])]),
    shot("until_full", at="Nobody can get off", set="aisle", st=dict(row=1, seated=FULL), cam=push("aisle_wide", 0.06),
         cast=[dattu_near("stern", "punch", talk=[("Nobody can", "until it is full.")])]),
    # one more ticket
    shot("punches", at="He punched one more", set="aisle", st=dict(row=2), cam=push((2.2, 700, 900), 0.06),
         cast=[dattu_near("tired", "punch")]),
    shot("twice", at=T("He punched one more", 1.0), set="insert", st=TK, cam=push((2.8, 620, 650), 0.06)),
    shot("always", at="The way he always did.", set="aisle", st=dict(row=2), cam=push((2.4, 690, 700), 0.06),
         cast=[dattu_near("smile", "punch")]),
    shot("holds_out", at="And he held it out", set="aisle", st=dict(row=2), cam=push((1.8, 640, 840), 0.08),
         cast=[dattu_near("tired", "reach")]),
    shot("read_name", at="I read the name.", set="cab", st=CAB13, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "punch", head_rot=10)]),
    # the ticket
    shot("pooja", at="Pooja More.", set="insert", st=TK, cam=push((2.2, 540, 1040), 0.08)),
    shot("age", at="Age ten.", set="insert", st=TK, cam=push((2.2, 540, 1110), 0.06)),
    shot("route", at="Sonwadi to Ghatmali.", set="insert", st=TK, cam=push((2.0, 540, 840), 0.06)),
    shot("single", at="Single journey.", set="insert", st=TK, cam=push("ins_close", 0.1), trans="cut"),
]
