"""Night 2: The 1979 Coin - shot list. Recap (the rule broken, the empty seat), the coin at the depot and Shinde's red
logbook, the countdown of stones, the bus stopping by itself, Masterji and his 1979 coin, the name Dattu, and the
mirror: Tukaram already looking back."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import *
from cine import *
import local as LC
import set_insert

RAIN = rain_overlay()
CAB = dict(clock="11:47", rain=True, milestone=0.0, fog=0.6)
CAB13 = dict(clock="11:48", rain=True, milestone=1.0, fog=0.7, stop_lamp=True)
MJ_STAND = dict(X=-0.05, Z=2.3)


def mj(ex="blank", pose="fold", **kw):
    return aisle_stand("masterji", "c1", MJ_STAND["X"], MJ_STAND["Z"], ex, pose, extra=LC.cane_tiffin, **kw)


SHOTS = [
    # recap: the rule broken, the woman who was not there
    shot("recap_rule", set="cab", st=dict(CAB, clock="11:47"), cam=push("cab_rule", 0.10),
         cast=[at(CAB_T, "tukaram", "c2", "stern", "tap")]),
    shot("recap_woman", at="I stopped at milestone", set="road", st=dict(fog=0.8), cam=push("road_fig", 0.08),
         cast=[at(ROAD_FIG, "sakhu", "c1", "haunted", "wave", extra=baby)], overlay=RAIN),
    shot("recap_empty", at="for a woman who", set="seat", st=dict(outside="milestone"), cam=push("wide", 0.1)),
    # the depot: the coin, Shinde goes pale, the red logbook
    shot("depot_morning", at="In the morning,", set="depot", st=dict(), cam=push("depot_wide", 0.06), trans="dip",
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "neutral", "fold"),
               at(DEPOT_VISITOR, "kishan", "c2", "uneasy", "coin")]),
    shot("coin_palm", at="her coin to", set="insert", st=dict(obj="coin", surface="palm"), cam=push((1.4, 540, 1150), 0.10)),
    shot("shinde_look", at="the depot manager.", set="depot", st=dict(), cam=push("depot_shinde", 0.06),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "stern", "fold")]),
    shot("shinde_pale", at="He went pale.", set="depot", st=dict(), cam=push((2.4, 500, 800), 0.08),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "shock", "fold")]),
    shot("drawer_log", at="He locked a red", set="depot", st=dict(drawer_open=True), cam=push((1.6, 700, 1300), 0.10),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "fear", "reach"), Prop(LC.open_drawer)]),
    shot("shinde_forget", at="and said:", set="depot", st=dict(), cam=push("depot_wide", 0.05),
         cast=[at(DEPOT_SHINDE, "shinde", "c1", "stern", "point", talk=[("do your job,", "forget the coin.")]),
               at(DEPOT_VISITOR, "kishan", "c2", "tired", "rest")]),
    shot("fees_need", at="I needed the job.", set="insert", st=dict(obj="fees", surface="wood"), cam=push("ins_close", 0.1)),
    # that night: the ghat, behind Tukaram, the countdown
    shot("ghat_night", at=T("I needed the job.", 1.2), set="ghat", cam=push((1.3, 560, 1300), 0.08), cast=[BusOnGhat(0.15, 0.32, 0.7)],
         overlay=RAIN, trans="dip"),
    shot("behind_tuk", at="I sat behind Tukaram", set="cab", st=CAB, cam=pull("cab_two", 0.1),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "rest"), at(CAB_T, "tukaram", "c2", "stern", "wheel")], overlay=RAIN),
    shot("stones_go", at="and watched the stones", set="cab", st=dict(CAB, milestone=0.0), cam=push("cab_window", 0.12),
         cast=[at(CAB_T, "tukaram", "c2", "stern", "wheel")], overlay=RAIN),
    shot("stone_10", at=T("Ten.", -0.3), set="insert", st=dict(surface="road"), cam=push("ins", 0.06),
         cast=[Prop(LC.stone_prop(10))], overlay=RAIN),
    shot("stone_11", at="Eleven.", set="insert", st=dict(surface="road"), cam=push("ins", 0.06),
         cast=[Prop(LC.stone_prop(11))], overlay=RAIN),
    shot("stone_12", at="Twelve.", set="insert", st=dict(surface="road"), cam=push("ins", 0.06),
         cast=[Prop(LC.stone_prop(12))], overlay=RAIN),
    shot("no_bell", at="This time, I did", set="cab", st=dict(CAB, milestone=0.8), cam=push("cab_k", 0.08),
         cast=[at(CAB_K, "kishan", "c1", "resolve", "fold")]),
    # SCARE: the bus stops by itself
    shot("stops_itself", at="The bus stopped by itself.", set="cab", st=dict(CAB13, story=True), cam=pull("cab_wide", 0.08),
         cast=[at(CAB_K, "kishan", "c1", "fear", "rest"),
               at(CAB_T, "tukaram", "c2", "terror", "tea", head_rot=-10)], overlay=RAIN),
    shot("stone_13", at="itself.", set="road", st=dict(fog=0.8), cam=push("road_stone", 0.12), overlay=RAIN),
    shot("door_opens", at="The door folded open.", set="road", st=dict(fog=0.9), cam=still("road_fig"),
         overlay=LC.door_overlay(start=0.2, dur=1.0)),
    # Masterji boards
    shot("mj_boards", at="A thin man in", set="aisle", st=dict(row=1, puddles=3), cam=push("aisle_wide", 0.08),
         cast=[mj("blank", "fold")]),
    shot("mj_cane", at="with a schoolteacher's", set="aisle", st=dict(row=1, puddles=3), cam=push((1.6, 540, 1050), 0.06),
         cast=[mj("blank", "fold")]),
    shot("mj_drip", at="Rain dripped from him.", set="aisle", st=dict(row=1, puddles=4), cam=push((2.6, 540, 820), 0.08),
         cast=[mj("haunted", "fold")]),
    shot("coin_held", at="He held out a coin.", set="insert", st=dict(obj="coin", surface="palm_wet"),
         cam=move(CAM["ins"], (1.2, 540, 1120))),
    shot("coin_1979", at="Nineteen seventy-nine.", set="insert", st=dict(obj="coin", surface="palm_wet"),
         cam=push((2.0, 540, 1250), 0.12)),
    # "Where to, Masterji?" "Ghatmali. Same as last time."
    shot("k_asks", at="Where to, Masterji,", set="cab", st=CAB13, cam=push("cab_k", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "polite", "punch", talk=[("Where to,", "Masterji,")])]),
    shot("mj_answers", at="Ghatmali, he said.", set="aisle", st=dict(row=1, puddles=4), cam=push((2.0, 540, 900), 0.06),
         cast=[mj("polite", "fold", talk=[("Ghatmali,", "Ghatmali,"), ("Same as", "last time.")])]),
    shot("ticket_twice", at="I punched his ticket,", set="insert", st=dict(obj="ticket", surface="palm", punched=2),
         cam=push("ins_close", 0.1)),
    shot("k_punch", at="like I always do.", set="cab", st=CAB13, cam=still("cab_k"),
         cast=[at(CAB_K, "kishan", "c1", "tired", "punch")]),
    shot("mj_stares", at="He stared at my hands.", set="aisle", st=dict(row=1, puddles=4), cam=push((2.6, 540, 820), 0.1),
         cast=[mj("blank", "fold", head_rot=8)]),
    shot("mj_dattu", at="Dattu punched them", set="aisle", st=dict(row=1, puddles=4), cam=push((2.3, 540, 860), 0.06),
         cast=[mj("smile", "fold", talk=[("Dattu punched", "twice too,")])]),
    # Dattu: Kishan's father (1979, sepia)
    shot("dattu_1979", at="Dattu was my father's", set="aisle", st=dict(row=1), cam=push((1.5, 540, 900), 0.08),
         cast=[aisle_stand("dattu", "c1", 0.0, 2.6, "neutral", "punch")], grade="sepia", trans="dip"),
    shot("k_missing", at="My father went missing", set="cab", st=CAB13, cam=push("cab_k_tight", 0.08),
         cast=[at(CAB_K, "kishan", "c1", "grief", "rest")], trans="dip"),
    shot("k_how", at="How do you know him,", set="cab", st=CAB13, cam=still("cab_k"),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "rest", talk=[("How do", "know him,")])]),
    shot("mj_smiles", at="He smiled.", set="aisle", st=dict(row=1, puddles=4), cam=push((2.6, 540, 820), 0.06),
         cast=[mj("smile", "fold")]),
    shot("mj_ask", at="Ask your driver,", set="aisle", st=dict(row=1, puddles=4), cam=push((2.2, 540, 860), 0.06),
         cast=[mj("stern", "fold", talk=[("Ask your", "driver,"), ("where he", "fourteenth of July.")])]),
    shot("tuk_grip", at="where he was on", set="cab", st=CAB13, cam=push("cab_t_tight", 0.08),
         cast=[at(CAB_T, "tukaram", "c2", "haunted", "wheel")], overlay=RAIN),
    # the mirror
    shot("k_looks", at="I looked into the mirror.", set="cab", st=CAB13, cam=push("cab_k_tight", 0.06),
         cast=[at(CAB_K, "kishan", "c1", "uneasy", "rest", head_rot=8)]),
    shot("mirror_tuk", at="Tukaram was already", set="insert", st=dict(obj="mirror", view="empty", surface="dark"),
         cam=move(CAM["ins_close"], (2.0, 600, 1000)), cast=[Prop(LC.mirror_face("tukaram", "warning", s=1.15, dx=-30, dy=120), slot="fx")]),
]
