"""Night 8: Tukaram's Hands - shot list. The painted-over mirror, the shaking hands at milestone 13, the bell that
rings by itself, and the full mirror."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import *
from cine import *
from local import shaky, jitter, swinging_bell, FULL, tumbler

RAIN = rain_overlay()
CAB = dict(clock="12:04", rain=True, milestone=0.0, fog=1.0)
CAB13 = dict(clock="12:04", rain=True, milestone=1.0, fog=0.95)
TP = CAB_T["pos"]

SHOTS = [
    # recap: last night every passenger turned to the driver
    shot("recap_turned", set="insert", st=dict(obj="mirror", view="turned", surface="dark"), cam=push("ins_close", 0.12)),
    shot("recap_tuk", at="At Tukaram Kaka.", set="cab", st=CAB13, cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "haunted", "wheel")], overlay=RAIN),
    # the depot: the tea glass in two shaking hands
    shot("depot_day", at="The next day at the depot,", set="depot", st=dict(), cam=push("depot_wide", 0.06),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "neutral", "fold"),
               at(DEPOT_VISITOR, "tukaram", "c2", "tired", "tea", extra=tumbler)], trans="dip"),
    shot("watched", at="I watched him.", set="depot", st=dict(), cam=push("depot_visitor", 0.06),
         cast=[at(DEPOT_VISITOR, "tukaram", "c2", "tired", "tea", head_rot=6, extra=tumbler)]),
    shot("tea_hands", at="He held his tea", set="depot", st=dict(), cam=push((2.0, 880, 1020), 0.06),
         cast=[at(DEPOT_VISITOR, "tukaram", "c2", "uneasy", shaky("tea", 14, seed=81), pos=jitter(DEPOT_VISITOR["pos"], 2), extra=tumbler)]),
    shot("they_shook", at="because they shook.", set="depot", st=dict(), cam=push((2.1, 880, 960), 0.08),
         cast=[at(DEPOT_VISITOR, "tukaram", "c2", "haunted", shaky("tea", 22, seed=82), pos=jitter(DEPOT_VISITOR["pos"], 3), extra=tumbler)]),
    # seventeen years; the mirror painted black
    shot("seventeen", at="Seventeen years", set="ghat", cam=drift("ghat_wide", 0, -20), cast=[BusOnGhat(0.10, 0.22, 0.7)],
         overlay=RAIN, trans="dip"),
    shot("never_looked", at="and he had never once", set="cab", st=dict(CAB, fog=0.6), cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "stern", "wheel", head_rot=-4)], overlay=RAIN),
    shot("mirror_black", at="He had painted it over,", set="insert", st=dict(obj="mirror", painted=True, surface="dark"),
         cam=push("ins_close", 0.14)),
    # why
    shot("why", at="Why, I asked him.", set="cab", st=dict(CAB, fog=0.6), cam=push("cab_k", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "punch", talk=[("Why,", "look back?")])]),
    shot("why_two", at="Why do you never", set="cab", st=dict(CAB, fog=0.6), cam=still("cab_two"),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "punch", talk=[("Why do", "look back?")]),
               at(CAB_T, "tukaram", "c2", "stern", "wheel")], overlay=RAIN),
    shot("because", at="Because I know", set="cab", st=dict(CAB, fog=0.6), cam=push("cab_t_tight", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "haunted", "wheel", head_rot=-6, talk=[("Because I know", "sitting there,")])]),
    shot("who_sits", at="he said.", set="aisle", st=dict(row=2), cam=push("aisle_back", 0.15)),
    # night eight, 12:04, the white wall of fog
    shot("night8", at="Night eight.", set="ghat", st=dict(fog=1.0), cam=push((1.3, 620, 1150), 0.06),
         cast=[BusOnGhat(0.55, 0.68, 0.7)], overlay=RAIN, trans="dip"),
    shot("clock_1204", at="Twelve-oh-four.", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_close", 0.1),
         cast=[Prop(lambda t, lt: __import__("set_insert").clock_hands("12:04"))]),
    shot("beside_him", at="I stood beside him", set="cab", st=CAB, cam=pull("cab_two", 0.08),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "punch"), at(CAB_T, "tukaram", "c2", "stern", "wheel")],
         overlay=RAIN),
    shot("white_wall", at="The fog was so thick,", set="cab", st=CAB, cam=push("cab_window", 0.1),
         cast=[at(CAB_T, "tukaram", "c2", "uneasy", "wheel")], overlay=RAIN),
    shot("fog_road", at="the headlights hit", set="road", st=dict(fog=1.0, milestone=False), cam=push("road_wide", 0.06),
         overlay=RAIN),
    shot("stone_out", at="Milestone thirteen came", set="road", st=dict(fog=0.85), cam=push("road_stone", 0.18),
         overlay=RAIN, trans="dip"),
    # the hands
    shot("hands_shake", at="And Tukaram's hands", set="cab", st=CAB13, cam=push((2.2, 920, 1380), 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "fear", shaky("wheel", 10, grow=10, seed=83))], overlay=RAIN),
    shot("arms_shake", at="Then his arms.", set="cab", st=CAB13, cam=push("cab_t", 0.05),
         cast=[at(CAB_T, "tukaram", "c2", "terror", shaky("wheel", 26, grow=6, seed=84), pos=jitter(TP, 4))], overlay=RAIN),
    shot("slowed", at="The bus slowed,", set="cab", st=dict(CAB13, milestone=0.7), cam=push("cab_window", 0.12),
         cast=[at(CAB_T, "tukaram", "c2", "terror", shaky("wheel", 24, seed=85), pos=jitter(TP, 4))], overlay=RAIN),
    shot("stopped", at="and stopped.", set="cab", st=dict(CAB13, stop_lamp=True), cam=still("cab_wide"),
         cast=[at(CAB_K, "kishan", "c1", "fear", "rest"), at(CAB_T, "tukaram", "c2", "terror", shaky("wheel", 20, seed=86))],
         overlay=RAIN),
    shot("not_them", at="Not because of them.", set="aisle", st=dict(row=2), cam=push("aisle_wide", 0.08)),
    shot("because_him", at="Because of him.", set="cab", st=CAB13, cam=push("cab_t_tight", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "terror", shaky("wheel", 22, seed=87), pos=jitter(TP, 4))], overlay=RAIN),
    shot("cant_pass", at="He could not drive", set="cab", st=CAB13, cam=push((2.2, 920, 1380), 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "terror", shaky("wheel", 30, seed=88), pos=jitter(TP, 5))], overlay=RAIN),
    # nobody
    shot("nobody_out", at="Nobody was waiting", set="road", st=dict(fog=0.75), cam=push("road_gap", 0.08), overlay=RAIN,
         trans="dip"),
    shot("nobody_on", at="Nobody got on.", set="road", st=dict(fog=0.75), cam=push("road_stone", 0.1), overlay=RAIN),
    # the bell rings by itself
    shot("bell_rang", at="But the bell rang.", set="insert", st=dict(surface="dark"), cam=still("ins_close"),
         cast=[Prop(swinging_bell)]),
    shot("bell_twice", at="Twice.", set="insert", st=dict(surface="dark"), cam=push((1.9, 540, 860), 0.08),
         cast=[Prop(lambda t, lt: swinging_bell(t, lt + 0.6))]),
    shot("cond_bell", at="The conductor's bell.", set="insert", st=dict(surface="dark"), cam=push("ins_tight", 0.08, dy=60),
         cast=[Prop(lambda t, lt: swinging_bell(t, lt + 1.6))]),
    shot("k_hands_down", at="And I was standing", set="cab", st=CAB13, cam=push("cab_two", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "fear", "rest", head_rot=6),
               at(CAB_T, "tukaram", "c2", "terror", shaky("wheel", 18, seed=89))], overlay=RAIN),
    # the mirror: everyone stands, leans forward, together
    shot("my_mirror", at="In my mirror,", set="cab", st=CAB13, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "fear", "rest", head_rot=10)]),
    shot("stood_up", at="every passenger stood up,", set="insert", st=dict(obj="mirror", view="full", surface="dark"),
         cam=push("ins_close", 0.12)),
    shot("leaned", at="and leaned forward.", set="insert", st=dict(obj="mirror", view="turned", surface="dark"),
         cam=push("ins_close", 0.1)),
    shot("together", at="Together.", set="aisle", st=dict(row=1, seated=FULL), cam=push((1.25, 540, 860), 0.3),
         cast=[aisle_stand("sakhu", "c1", -0.12, 2.5, "blank", "baby", extra=baby),
               aisle_stand("soldier", "c2", 0.16, 3.4, "blank", "rest"),
               aisle_stand("bride", "c3", -0.14, 4.4, "blank", "fold")]),
    # sorry
    shot("whisper", at="Tukaram was whispering.", set="cab", st=CAB13, cam=push("cab_t_tight", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "grief", shaky("wheel", 14, seed=90),
                  talk=[("Tukaram was", "Sorry. Sorry. Sorry.")])], overlay=RAIN),
    shot("sorry_close", at=("Sorry.", 2), set="cab", st=CAB13, cam=push((2.9, 810, 1010), 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "grief", "wheel", head_rot=-10, talk=[(("Sorry.", 2), ("Sorry.", 3))])],
         overlay=RAIN),
    shot("who_to", at="Who are you saying", set="cab", st=CAB13, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "fear", "rest", talk=[("Who are you", "I asked.")])]),
    shot("all_of_them", at="All of them,", set="cab", st=CAB13, cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "tukaram", "c2", "grief", "wheel", head_rot=-14, talk=[("All of them,", "All of them,")])],
         overlay=RAIN),
    shot("full_bus", at=("he said.", 2), set="aisle", st=dict(row=1, seated=FULL), cam=push("aisle_back", 0.2), trans="cut"),
]
