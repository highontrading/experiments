"""Night 13: Twelve Thirteen - shot list. 12:13. Kishan's torch finds Pinu on the broken barrier holding Dattu's hand;
the bus comes out of the rain full, Tukaram looking into his mirror; Dattu gives Pinu back, steps onto the bus and rings
twice; the bus goes through the gap without a sound. Dawn at the depot: fourteen punched tickets, and one with Kishan's
name."""
import os, importlib.util
from shotlib import *
from cine import *

_spec = importlib.util.spec_from_file_location("ep13_local", os.path.join(os.path.dirname(os.path.abspath(__file__)), "local.py"))
L = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(L)

RAIN = rain_overlay()
CAB13 = dict(clock="12:13", rain=True, milestone=1.0, fog=0.8)
FOG = dict(fog=1.0)
EDGE = dict(fog=1.0, milestone=False)
EDGE_CAM = (2.0, 800, 1000)
PINU_E = dict(pos=(800, 1010), s=0.30, facing=-1)        # Pinu on the broken barrier at the gap
DATTU_E = dict(pos=(925, 905), s=0.40, facing=-1)        # Dattu beside her, beyond the edge
K_ROAD = dict(pos=(430, 1020), s=0.62, facing=+1)        # Kishan on the road, facing the gap
FULL = [("sakhu", -1, 2, 0.3, "blank"), ("masterji", 1, 2, 0.4, "blank"), ("soldier", -1, 3, 0.6, "blank"),
        ("bride", 1, 3, 0.2, "blank"), ("groom", 1, 3, 0.8, "blank"), ("drummer", -1, 4, 0.5, "blank"),
        ("photographer", 1, 4, 0.5, "blank"), ("bhosle", -1, 5, 0.5, "blank"), ("masterji", 1, 5, 0.5, "blank")]


def pinu(ex="smile", pose="rest", **kw):
    return at(PINU_E, "pinu", "c3", ex, pose, **kw)


def dattu(ex="blank", pose="rest", **kw):
    return at(DATTU_E, "dattu", "c2", ex, pose, **kw)


HOLD = {"arm_n": dict(t=(-300, 420), bend=1, hand="relax", ang=-10), "arm_f": dict(t=(-170, 880), bend=-1, hand="relax")}

SHOTS = [
    # recap: the jump, the promise, the minute
    shot("photo79", set="road", st=dict(fog=0.7, tyre=True), cam=push((1.9, 420, 1000), 0.10),
         cast=[at(ROAD_FIG, "young_tukaram", "c1", "terror", "reach", pos=(400, 1040), torso_rot=22, head_rot=10)],
         overlay=RAIN, grade="sepia"),
    shot("promise", at="Tonight, he said,", set="cab", st=CAB13, cam=push("cab_t_tight", 0.06),
         cast=[at(CAB_T, "tukaram_bare", "c2", "resolve", "wheel")], overlay=RAIN, trans="dip"),
    shot("clock_1213", at="Twelve-thirteen.", set="insert", st=dict(obj="clock", surface="dark"), cam=push("ins_tight", 0.08),
         cast=[Prop(lambda t, lt: __import__("set_insert").clock_hands("12:13"))]),
    # into the fog; the torch finds her
    shot("k_runs", at="I ran into the fog,", set="road", st=FOG, cam=push((1.4, 520, 1000), 0.08),
         cast=[at(K_ROAD, "kishan", "c1", "terror", "point"), Prop(L.torch_beam(170, 1000, 760, 1200, 120, 0.35), slot="glow")],
         overlay=RAIN, trans="dip"),
    shot("torch_finds", at="My torch found her", set="road", st=EDGE, cam=push((1.5, 760, 1000), 0.08),
         cast=[pinu("blank"), dattu("blank", HOLD), Prop(L.torch_beam(0, 1500, 800, 1300, 150, 0.3), slot="glow")],
         overlay=RAIN),
    shot("barefoot", at="Barefoot.", set="road", st=EDGE, cam=push((2.6, 800, 1120), 0.06),
         cast=[pinu("blank"), Prop(L.torch_beam(0, 1500, 800, 1300, 150, 0.3), slot="glow")], overlay=RAIN),
    shot("smiling", at="Smiling.", set="road", st=EDGE, cam=push((3.2, 800, 960), 0.06),
         cast=[pinu("smile"), Prop(L.torch_beam(0, 1500, 800, 1300, 150, 0.3), slot="glow")], overlay=RAIN),
    shot("holding_hand", at="Holding the hand", set="road", st=EDGE, cam=pull(EDGE_CAM, 0.10),
         cast=[pinu("smile"), dattu("blank", HOLD), Prop(L.torch_beam(0, 1500, 860, 1280, 190, 0.3), slot="glow")], overlay=RAIN),
    shot("my_father", at="My father.", set="road", st=EDGE, cam=push((3.0, 925, 880), 0.08),
         cast=[dattu("haunted", HOLD), Prop(L.torch_beam(0, 1500, 900, 1200, 160, 0.3), slot="glow")], overlay=RAIN),
    shot("pinu_speaks", at="Papa, she said.", set="road", st=EDGE, cam=push((3.0, 800, 970), 0.05),
         cast=[pinu("smile", talk=[("Papa,", "Papa,"), ("Dadaji says", "full now.")]),
               Prop(L.torch_beam(0, 1500, 800, 1300, 150, 0.3), slot="glow")], overlay=RAIN),
    # the bus comes, full
    shot("engine_roars", at="Behind me,", set="road", st=FOG, cam=push((2.0, 450, 860), 0.06),
         cast=[at(K_ROAD, "kishan", "c1", "terror", "rest", head_rot=[(0, 0), ("the engine", -16)])], overlay=RAIN, trans="cut"),
    shot("bus_comes", at="Bus forty-four seventeen", set="road", st=dict(fog=0.9, milestone=False), cam=still("road_wide"),
         cast=[BusFront(x=540, y=1080, s0=0.35, s1=1.0, dur=2.6, y1=1400)], overlay=RAIN),
    shot("windows_lit", at="Every window lit.", set="road", st=dict(fog=0.9, milestone=False), cam=push((1.2, 540, 1200), 0.1),
         cast=[BusFront(x=540, y=1400, s0=1.0, s1=1.35, dur=1.6, y1=1600)], overlay=RAIN),
    shot("seats_full", at="Every seat full.", set="aisle", st=dict(row=6, seated=FULL), cam=push("aisle_wide", 0.06),
         grade="cold"),
    shot("woman_teacher", at="The woman.", set="aisle", st=dict(row=2), cam=push((2.0, 540, 760), 0.06),
         cast=[aisle_seat("sakhu", "c2", -1, 2, 0.4, "blank", "baby", extra=baby),
               aisle_seat("masterji", "c3", 1, 2, 0.4, "blank")], grade="cold"),
    shot("soldier_couple", at="The soldier.", set="aisle", st=dict(row=3, seated=[("groom", 1, 3, 0.8, "blank")]),
         cam=push((2.2, 540, 740), 0.06),
         cast=[aisle_seat("soldier", "c2", -1, 3, 0.5, "blank"), aisle_seat("bride", "c3", 1, 3, 0.2, "blank")], grade="cold"),
    shot("drummer", at="The drummer.", set="aisle", st=dict(row=4), cam=push((2.6, 540, 720), 0.06),
         cast=[aisle_seat("drummer", "c2", -1, 4, 0.5, "blank")], grade="cold"),
    shot("tuk_wheel", at="And at the wheel,", set="cab", st=dict(CAB13, mirror="full"), cam=push("cab_t", 0.06),
         cast=[at(CAB_T, "tukaram_bare", "c2", "resolve", "wheel", head_rot=-8)], overlay=RAIN),
    shot("tuk_mirror", at="looking straight", set="insert", st=dict(obj="mirror", view="full", surface="dark"),
         cam=push("ins_close", 0.12)),
    # Dattu gives her back
    shot("let_go", at="My father let go", set="road", st=EDGE, cam=hold(EDGE_CAM),
         cast=[pinu("smile", [(0, HOLD), ("hand,", "rest")]), dattu("grief", [(0, HOLD), ("hand,", "reach")])], overlay=RAIN),
    shot("into_arms", at="and pushed her", set="road", st=FOG, cam=push((1.6, 520, 1000), 0.06),
         cast=[at(K_ROAD, "kishan", "c1", "grief", "reach", pos=(380, 1000), facing=-1),
               actor("pinu", "c2", glide([(R(0), (640, 1000)), (R(0.8), (560, 1010))]), 0.46, -1, ex="smile",
                     pose=POSE["reach"])], overlay=RAIN),
    shot("that_night", at="The way he pushed", set="aisle", st=dict(row=2, seated=FULL[1:7]), cam=push("aisle_mid", 0.06),
         cast=[aisle_stand("dattu", "c1", 0.15, 4.0, "resolve", "reach"),
               aisle_walk("sakhu", "c2", 6.2, 7.6, R(0.0), R(1.4), X=-0.1, ex="terror", pose="baby")], grade="sepia",
         trans="dip"),
    shot("steps_on", at="Then he stepped", set="aisle", st=dict(row=6, seated=FULL), cam=push("aisle_mid", 0.08),
         cast=[aisle_stand("dattu", "c1", 0.0, 4.5, "resolve", "grip")], grade="cold", trans="dip"),
    shot("bell", at="and rang the bell.", set="insert", st=dict(obj="bell", surface="dark"), cam=push("ins_close", 0.10)),
    shot("twice", at="Twice.", set="insert", st=dict(obj="bell", surface="dark"), cam=push("ins_tight", 0.10)),
    # through the gap
    shot("through_gap", at="The bus went through", set="road", st=FOG, cam=push((1.25, 640, 1250), 0.06),
         cast=[L.BusThroughGap()], overlay=RAIN, trans="dip"),
    shot("no_crash", at="No crash.", set="road", st=FOG, cam=push("road_gap", 0.06), overlay=RAIN),
    shot("fog_closing", at="Just the fog,", set="road", st=FOG, cam=pull("road_wide", 0.20), overlay=RAIN),
    # dawn
    shot("depot_dawn", at="At dawn,", set="depot", st=dict(), cam=push("depot_window", 0.10), trans="dip"),
    shot("dry_cold", at="Dry.", set="depot", st=dict(), cam=push((2.6, 290, 700), 0.08)),
    shot("box", at="In the ticket box,", set="insert", st=dict(obj="tickets", surface="wood"), cam=push("ins", 0.06),
         trans="dip"),
    shot("one_more", at="And one more.", set="insert", st=dict(obj="tickets", surface="wood", named="KISHAN MORE"),
         cam=push("ins", 0.05)),
    shot("not_punched", at="Not punched.", set="insert", st=dict(obj="tickets", surface="wood", named="KISHAN MORE"),
         cam=push((1.6, 560, 1150), 0.06)),
    shot("my_name", at="With my name", set="insert", st=dict(obj="tickets", surface="wood", named="KISHAN MORE"),
         cam=push((2.4, 560, 1240), 0.10), trans="cut"),
]
