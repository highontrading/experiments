"""Night 3: Wet Footprints - shot list. Recap (two passengers, two 1979 coins), Tukaram's silence and the radio, Pinu
smelling rain on her father, a DRY clear night on the ghat (no rain overlay anywhere on the road), the soldier dripping
under the dead tamarind, his footprints down the aisle stopping at the last seat, the unposted letter, the mop, and
the boot prints at home leading to Pinu's bed."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import *
from cine import *
import local as LC

RAIN = rain_overlay()
DRY = dict(rain=False, stars=True, fog=0.15)
CAB = dict(clock="11:49", rain=False, milestone=0.0, fog=0.15)
CAB13 = dict(clock="11:49", rain=False, milestone=1.0, fog=0.2, stop_lamp=True)
SOLDIER_ROAD = dict(pos=(560, 1000), s=0.62, facing=+1)


def soldier_road(ex="blank", **kw):
    return at(SOLDIER_ROAD, "soldier", "c1", ex, "fold", extra=LC.trunk_letter, **kw)


SHOTS = [
    # recap: two passengers who should not exist, two 1979 coins
    shot("recap_sakhu", set="road", st=dict(fog=0.8), cam=push("road_fig", 0.08),
         cast=[at(ROAD_FIG, "sakhu", "c1", "haunted", "wave", extra=baby)], overlay=RAIN),
    shot("recap_mj", at="Two passengers", set="aisle", st=dict(row=1, puddles=3), cam=push((1.6, 540, 1000), 0.06),
         cast=[aisle_stand("masterji", "c1", -0.05, 2.3, "blank", "fold", extra=LC.cane_tiffin)]),
    shot("recap_coins", at="Both paid with coins", set="insert", st=dict(obj="coin", surface="palm_wet"),
         cam=push((1.6, 540, 1180), 0.12)),
    # Tukaram's silence
    shot("k_asks_tuk", at="I asked Tukaram about", set="cab", st=CAB, cam=pull("cab_two", 0.08),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "rest", talk=[("I asked", "of July.")]),
               at(CAB_T, "tukaram", "c2", "stern", "wheel")], trans="dip"),
    shot("tuk_radio", at="He turned up the radio", set="cab", st=CAB, cam=push("cab_t", 0.08),
         cast=[at(CAB_T, "tukaram", "c2", "stern", "wheel", head_rot=4), Prop(LC.radio(980, 1330, 0.9))]),
    shot("k_watches", at="and said nothing.", set="cab", st=CAB, cam=push("cab_k", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "rest", head_rot=6)]),
    # home: Pinu, the smell of rain
    shot("home_night3", at="Night three.", set="home", st=dict(), cam=push("home_wide", 0.05), trans="dip",
         cast=[at(HOME_PINU, "pinu", "c1", "tired", "draw"), at(HOME_K, "kishan", "c2", "tired", "rest")]),
    shot("pinu_waits", at="Pinu waited up", set="home", st=dict(), cam=push("home_pinu", 0.06),
         cast=[at(HOME_PINU, "pinu", "c1", "smile", "draw")]),
    shot("pinu_asks", at="Papa, she said,", set="home", st=dict(), cam=push((2.2, 470, 840), 0.05),
         cast=[at(HOME_PINU, "pinu", "c1", "uneasy", "draw", head_rot=6, talk=[("Papa,", "Papa,"), ("why do", "of rain?")])]),
    shot("k_smell", at="It had not rained", set="home", st=dict(door_open=True), cam=push("home_k", 0.06),
         cast=[at(HOME_K, "kishan", "c2", "uneasy", "rest", head_rot=-6)]),
    # a dry, clear night on the ghat
    shot("ghat_clear", at="On the ghat,", set="ghat", st=dict(fog=0.15, rain=False), cam=drift("ghat_wide", 0, -20),
         cast=[BusOnGhat(0.35, 0.5, 0.7)], trans="dip"),
    shot("dry_road", at="Dry road.", set="road", st=dict(DRY, milestone=False), cam=push("road_wide", 0.06)),
    shot("stars", at="Stars.", set="road", st=DRY, cam=move((1.25, 540, 760), (1.0, 540, 960))),
    shot("stone_13", at="Milestone thirteen.", set="road", st=DRY, cam=push("road_stone", 0.12)),
    shot("soldier_stands", at="A soldier stood", set="road", st=DRY, cam=push((1.2, 600, 1000), 0.06),
         cast=[soldier_road("blank")]),
    shot("soldier_trunk", at="A tin trunk", set="road", st=DRY, cam=push((1.5, 420, 1050), 0.06),
         cast=[soldier_road("blank")]),
    shot("soldier_letter", at="A letter in his hand.", set="road", st=DRY, cam=push((2.1, 520, 1300), 0.08),
         cast=[soldier_road("blank")]),
    shot("soldier_wet", at="And he was dripping", set="road", st=DRY, cam=push((2.2, 600, 880), 0.1),
         cast=[soldier_road("haunted")]),
    # the bus stops anyway
    shot("k_no_bell", at="I did not pull", set="cab", st=dict(CAB, milestone=1.0), cam=push("cab_k", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "resolve", "fold")]),
    shot("tuk_no_brake", at="Tukaram did not brake.", set="cab", st=dict(CAB, milestone=1.0), cam=push("cab_t_tight", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "fear", "wheel")]),
    shot("stops_anyway", at="The bus stopped anyway.", set="cab", st=CAB13, cam=pull("cab_wide", 0.08),
         cast=[at(CAB_K, "kishan", "c1", "fear", "rest"), at(CAB_T, "tukaram", "c2", "terror", "wheel", head_rot=-10)]),
    # he pays; the puddles; the footprints stop
    shot("soldier_pays", at="He paid.", set="aisle", st=dict(row=1, puddles=3), cam=push((1.5, 540, 980), 0.06),
         cast=[aisle_stand("soldier", "c1", -0.05, 2.3, "blank", "fold", extra=LC.trunk_letter)]),
    shot("coin_1979", at=("Nineteen seventy-nine.", 2), set="insert", st=dict(obj="coin", surface="palm_wet"),
         cam=push((2.0, 540, 1250), 0.12)),
    shot("soldier_walks", at="Every step he took", set="aisle", st=dict(row=1, puddles=6), cam=push("aisle_wide", 0.06),
         cast=[aisle_walk("soldier", "c1", 2.4, 6.0, R(0.0), R(2.4), ex="blank", pose="fold")]),
    shot("prints_aisle", at="The footprints went", set="aisle", st=dict(row=2, puddles=10), cam=push("aisle_mid", 0.12)),
    shot("prints_stop", at="and stopped.", set="aisle", st=dict(row=2, puddles=10), cam=push("aisle_back", 0.25)),
    shot("seat_empty", at="The seat was empty.", set="seat", st=dict(), cam=push("wide", 0.1),
         cast=[Prop(lambda t, lt: LC._letter(560, 1330, 1.3, rot=-8))]),
    shot("letter_close", at="Only his letter", set="insert", st=dict(obj="letter", surface="seat"),
         cam=push("ins", 0.10, dy=40)),
    shot("never_posted", at="Never posted.", set="insert", st=dict(obj="letter", surface="seat"),
         cam=push((2.0, 760, 760), 0.1)),
    # the depot: the mop, river mud
    shot("mop_floor", at="At the depot,", set="aisle", st=dict(row=2, puddles=10), cam=push("aisle_wide", 0.05),
         cast=[aisle_stand("kishan", "c1", 0.05, 2.2, "tired", "rest"), Prop(LC.mop_bucket)], trans="dip"),
    shot("river_mud", at="The water smelled", set="aisle", st=dict(row=2, puddles=10), cam=push((2.6, 560, 820), 0.08),
         cast=[aisle_stand("kishan", "c1", 0.05, 2.2, "uneasy", "rest", head_rot=10)]),
    # home at four: the boot prints
    shot("home_dawn", at="I got home at four", set="home", st=dict(dawn=True, door_open=True, cot=True),
         cam=push("home_wide", 0.05), cast=[at(dict(pos=(860, 1150), s=0.5, facing=-1), "pinu", "c3", "sleep", "rest",
                                                torso_rot=-80)], trans="dip"),
    shot("doorstep_prints", at="On my doorstep", set="home", st=dict(dawn=True, door_open=True, footprints=True),
         cam=push((1.6, 300, 1450), 0.08)),
    shot("army_boots", at="Army boots.", set="home", st=dict(dawn=True, door_open=True, footprints=True),
         cam=push((2.6, 300, 1580), 0.08)),
    shot("leading_inside", at="Leading inside.", set="home", st=dict(dawn=True, door_open=True, footprints=True, cot=True),
         cam=move((1.6, 330, 1450), (1.5, 700, 1380)),
         cast=[at(dict(pos=(860, 1150), s=0.5, facing=-1), "pinu", "c3", "sleep", "rest", torso_rot=-80)]),
    shot("pinu_bed", at="Up to the bed", set="home", st=dict(dawn=True, door_open=True, footprints=True, cot=True),
         cam=push("home_cot", 0.12),
         cast=[at(dict(pos=(860, 1150), s=0.5, facing=-1), "pinu", "c3", "sleep", "rest", torso_rot=-80)]),
]
