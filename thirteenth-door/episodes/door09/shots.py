"""THE THIRTEENTH DOOR - Door 9: "The Carpenter's Journal". Storytelling device: Silas Crowe's journal, illustrated as
woodcuts (two-tone ink/bone prints, chunky gouges). Every shot is anchored to the narration."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import cast_extra as X
import sets_shared as SS
import local as L

X.register()
A = epi.at

T = dict(
    s02=A("Pip and I"), s03=A("So I did"), s04=A("I searched"), s05=A("In the cellar,"), s06=A("there was a workbench."),
    s07=A("And on it,"), s08=A("The name inside"), s09=A("He built this"), s10=A("for his wife"),
    s11=A("That first winter,"), s12=A("One by one,"), s13=A("He wrote that"), s14=A("Inside the walls."),
    s15=A("So he began"), s16=A("A nursery"), s17=A("A parlor"), s18=A("A room for every"), s19=A("And when he ran"),
    s20=A("The last page"), s21=A("the pencil had torn"), s22=A("Twelve rooms"), s23=A("The thirteenth,"),
    s24=A("I closed"), s25=A("And somewhere behind"), s26=A("in the dark of"), s27=A("someone began to saw."),
    end=epi.T_TITLE,
)
T["s28"] = T["s27"] + 2.9


def lamp_fx(t, pools, op=(0.5, 0.32), green=None):
    o = P.darkness(pools, op=op)
    if green:
        o += P.glow(green[0], green[1], green[2], "#4F6B4A", 0.22)
    return FX(o)


def plate_shot(t, dur, plate_fn, fid, note, seed=0, date="Winter, 1871", z=(1.0, 1.1), c=((550, 790), (560, 760))):
    o = [BG(L.page_paper(seed, date))]
    o.append(L.journal_page(plate_fn(t), fid, note, T_write=t / 1.2, seed=seed, date=date)
             .replace(L.page_paper(seed, date), "", 1))
    o.append(FX(P.darkness([candle_light(t, 560, 820, 1000)], op=(0.42, 0.24)) + P.glow(900, 1500, 500, "#EDB65C", 0.08)))
    return "".join(o), cam(t, dur, z[0], z[1], c[0], c[1], drift=0.5)


def june_with_lamp(t, x, feet, s, expr, flip=False, extra_pose=None, seed=0):
    """June holding the oil lamp up in her front hand (IK). Returns (svg, lamp flame world position)."""
    hip = feet - (104 + 32) * s
    hand = (x + (-1 if flip else 1) * 110 * s, hip - 170 * s)
    pose = hold("june", x, hip, s, {"f": hand}, flip=flip)
    pose.update(extra_pose or {})
    pose.update(hold("june", x, hip, s, {"f": hand}, flip=flip))
    o = [person("june", pose, expr, x, hip, s, flip=flip, t=t, seed=seed)]
    o.append(g(SS.oil_lamp(t, True), hand[0], hand[1] + 14 * s, 0, s * 0.9))
    o.append(hand_over(pose, "f", hand[0], hand[1], s, flip=flip))
    return "".join(o), (hand[0], hand[1] - 120 * s)


# ============================================================ 01  recap: the name in sawdust
@shot(0.0, A("in sawdust."), fx="replay")
def s01_recap_name(t):
    o = [BG(L.L8.tabletop())]
    o.append(g(L.L8.sawdust_name(), 540, 960, -4, 0.8))
    o.append(g(L.L8.carpenter_pencil(), 790, 1250, 32, 0.9))
    o.append(previously(t))
    o.append(FX(P.darkness([(540, 960, 700)], op=(0.45, 0.3))))
    return "".join(o), cam(t, 3.3, 1.15, 1.02, (540, 960), (540, 980), drift=0.3)


@shot(A("in sawdust."), T["s02"], fx="replay")
def s01b_recap_june(t):
    o = [BG(SS.kitchen(t))]
    o.append(stand("june", {"arm_f": -70, "fore_f": -80, "arm_b": -60, "fore_b": -70}, "shock", 520, 2150, 1.25, t=t,
                   sq=antic(t, 0.1, 0.08))[0])
    o.append(FX(SS.kitchen_fx(t)))
    return "".join(o), cam(t, 1.7, 1.15, 1.25, (520, 1430), (520, 1410))


# ============================================================ 02  Pip and I were alone now
@shot(T["s02"], T["s03"])
def s02_alone(t):
    o = [BG(SS.kitchen(t, night=True))]
    o.append(stand("pip", {"arm_f": -40, "fore_f": -70, "head": 6}, "scared", 300, 1760, 0.8, t=t, seed=2,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    o.append(stand("june", {"arm_f": 30, "fore_f": -30, "head": -6}, "brave" if t > 1.2 else "scared", 560, 1800, 0.86,
                   flip=True, t=t)[0])
    o.append(FX(SS.kitchen_fx(t, True)))
    return "".join(o), cam(t, 2.1, 1.15, 1.25, (460, 1260), (450, 1280))


# ============================================================ 03  so I did what Dad would have done (his folding rule)
@shot(T["s03"], T["s04"])
def s03_dad_rule(t):
    o = [BG(S2.hall(t, night=True, door=True))]
    o.append(g(P.the_door(), 540, 1450))
    s = 1.0
    hip = 1960 - (104 + 32) * s
    unfold = ease(min(1, max(0, (t - 0.5) / 1.2)))
    hx, hy = 520, hip - 160
    pose = hold("june", 400, hip, s, {"f": (hx, hy)})
    o.append(person("june", pose, "brave", 400, hip, s, t=t))
    rule = "".join(g(shape([(0, -9), (120, -9), (120, 9), (0, 9)], OCHRE, seed=9900 + k, w=2.6, shade=0.25, hi=0.2,
                           smooth=False) + "".join(D.thin([(x, -9), (x, 0)], 1.4, INK, 9910 + k * 9 + j)
                                                   for j, x in enumerate(range(10, 120, 12))),
                     0, 0, 0) for k in range(1))
    segs = ""
    x, y, a = hx, hy, -10
    for k in range(5):
        aa = a - (1 - unfold) * (180 if k % 2 else 0) + unfold * (k * 4)
        segs += g(rule, x, y, aa)
        x += 120 * np.cos(np.radians(aa))
        y += 120 * np.sin(np.radians(aa))
        if unfold < 0.05:
            break
    o.append(segs)
    o.append(hand_over(pose, "f", hx, hy, s))
    o.append(g(SS.oil_lamp(t, True), 200, 1560, 0, 0.9))
    o.append(FX(P.darkness([candle_light(t, 200, 1420, 520), (540, 1100, 300)], op=(0.52, 0.34))))
    return "".join(o), cam(t, 2.3, 1.0, 1.12, (460, 1320), (480, 1300))


# ============================================================ 04  I searched the house for answers
@shot(T["s04"], T["s05"])
def s04_search(t):
    o = [BG(SS.pantry(t, strip=0.35))]
    sv, fl = june_with_lamp(t, 520 + 30 * np.sin(t * 2), 1880, 0.95, "curious", extra_pose={"arm_b": -60 - 30 * np.sin(t * 4),
                                                                                             "fore_b": -40})
    o.append(sv)
    o.append(stand("pip", {"arm_f": -30, "fore_f": -60}, "scared", 860, 1900, 0.82, flip=True, t=t, seed=2,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    o.append(FX(P.darkness([candle_light(t, fl[0], fl[1], 560)] + SS.pantry_lights(t), op=(0.5, 0.32))))
    return "".join(o), cam(t, 2.6, 1.0, 1.1, (600, 1340), (620, 1320))


# ============================================================ 05-06  the cellar behind door four; the workbench
@shot(T["s05"], T["s06"])
def s05_cellar(t):
    o = [BG(SS.cellar(t))]
    p = ease(min(1, t / 2.2))
    sv, fl = june_with_lamp(t, lerp(60, 260, p), lerp(1560, 1760, p), 0.8, "scared",
                            extra_pose=walk(t * 6, 12))
    o.append(stand("pip", walk(t * 6 + 1, 10, {"arm_f": -30}), "scared", lerp(-80, 110, p), lerp(1500, 1700, p), 0.7, t=t,
                   seed=2, extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    o.append(sv)
    o.append(lamp_fx(t, SS.cellar_lights(t) + [candle_light(t, *fl, 420)], green=(1175, 1100, 260)))
    return "".join(o), cam(t, 2.2, 0.9, 0.98, (540, 1150), (580, 1160))


@shot(T["s06"], T["s07"])
def s06_bench(t):
    o = [BG(SS.cellar(t + 2))]
    sv, fl = june_with_lamp(t, 430, 1760, 0.8, "curious", extra_pose={"head": 6})
    o.append(sv)
    o.append(g(L.journal_closed(), 640, 1265, -8, 0.32))
    o.append(lamp_fx(t, SS.cellar_lights(t) + [candle_light(t, *fl, 420)]))
    return "".join(o), cam(t, 1.5, 1.35, 1.6, (560, 1270), (600, 1260))


# ============================================================ 07  a leather journal, dated 1871
@shot(T["s07"], T["s08"])
def s07_journal(t):
    o = [BG(L.L8.tabletop(seed=9))]
    o.append(SS.sawdust(-200, 1300, 1500, 30, seed=4))
    o.append(SS.shavings(820, 1300, 10, 1.0, seed=5, spread=160))
    o.append(g(SS.chisel(180, seed=2), 240, 1450, 20, 1.2))
    o.append(g(L.journal_closed(), 540, 960, -6, 1.45))
    wipe = ease(min(1, max(0, (t - 1.0) / 1.6)))
    # June's fingers brush the dust off the cover
    for k in range(40):
        rng = np.random.default_rng(k)
        x, y = rng.uniform(300, 800), rng.uniform(640, 1260)
        if x > 300 + 520 * wipe:
            o.append(dot(x, y, rng.uniform(2, 4), "#B9AD8E"))
    o.append(g(C.mitten(3300), 300 + 520 * wipe, 980 + 40 * np.sin(t * 6), -90, 2.2))
    o.append(lamp_fx(t, [candle_light(t, 540, 700, 820)], op=(0.45, 0.28)))
    return "".join(o), cam(t, 4.4, 1.0, 1.18, (540, 980), (540, 940))


# ============================================================ 08  the name inside was Silas Crowe
@shot(T["s08"], T["s09"])
def s08_name(t):
    o = [BG(L.L8.tabletop(seed=9))]
    o.append(g(L.journal_flyleaf(), 540, 960, -3, 0.95))
    o.append(lamp_fx(t, [candle_light(t, 400, 800, 760)], op=(0.45, 0.28)))
    return "".join(o), cam(t, 3.1, 1.25, 1.6, (420, 920), (330, 920), drift=0.4)


# ============================================================ 09-19  THE JOURNAL (woodcuts)
@shot(T["s09"], T["s10"])
def s09_wc_build(t):
    return plate_shot(t, 2.8, L.plate_build, "w09", "Raised the frame. Oct. 1870", 1, "Oct. 1870")


@shot(T["s10"], T["s11"])
def s10_wc_family(t):
    return plate_shot(t, 2.8, L.plate_family, "w10", "Martha, Eli, Ruth and little Eliza", 2, "Oct. 1870")


@shot(T["s11"], T["s12"])
def s11_wc_fever(t):
    return plate_shot(t, 3.0, L.plate_fever, "w11", "The fever. Eli first.", 3, "Dec. 1870")


@shot(T["s12"], T["s13"])
def s12_wc_graves(t):
    return plate_shot(t, 3.2, L.plate_graves, "w12", "Eli. Ruth. little Eliza. Martha.", 4, "Feb. 1871",
                      z=(1.0, 1.2), c=((550, 790), (500, 860)))


@shot(T["s13"], T["s14"])
def s13_wc_ear(t):
    return plate_shot(t, 2.5, L.plate_ear, "w13", "I hear them. In the walls.", 5, "Mar. 1871")


@shot(T["s14"], T["s15"])
def s14_wc_inside(t):
    return plate_shot(t, 2.5, L.plate_inside, "w14", "They are in the walls.", 6, "Mar. 1871", z=(1.05, 1.25))


@shot(T["s15"], T["s16"])
def s15_wc_saw(t):
    return plate_shot(t, 2.7, L.plate_saw, "w15", "I will build them rooms.", 7, "Apr. 1871")


@shot(T["s16"], T["s17"])
def s16_wc_nursery(t):
    return plate_shot(t, 1.8, L.plate_nursery, "w16", "The nursery, for Eliza", 8, "May 1871")


@shot(T["s17"], T["s18"])
def s17_wc_parlor(t):
    return plate_shot(t, 1.9, L.plate_parlor, "w17", "The parlor, for Martha", 9, "June 1871")


@shot(T["s18"], T["s19"])
def s18_wc_rooms(t):
    n = 3 + int(min(9, t / 4.0 * 10))
    return plate_shot(t, 4.3, lambda tt: L.plate_rooms(tt, n), "w18", "A room for every one.", 10, "Aug. 1871",
                      z=(0.95, 1.1))


@shot(T["s19"], T["s20"])
def s19_wc_endless(t):
    return plate_shot(t, 4.2, L.plate_endless, "w19", "More rooms.  More.  MORE.", 11, "18__",
                      z=(1.0, 1.35), c=((550, 790), (560, 760)))


# ============================================================ 20  the last page
@shot(T["s20"], T["s21"])
def s20_last_page(t):
    o = [BG(SS.cellar(t + 4))]
    o.append(stand("june", {"arm_f": -70, "fore_f": -60, "head": 10}, "scared", 470, 1780, 0.84, t=t)[0])
    o.append(g(L.journal_flyleaf(), 640, 1262, 0, 0.2, 0.1))
    turn = min(1, t / 0.8)
    o.append(g(shape([(0, -60), (100 * (1 - 2 * turn), -64), (100 * (1 - 2 * turn), 60), (0, 64)], L.OLDPAGE, seed=9950,
                     w=3, shade=0.1, hi=0, smooth=False), 640, 1262, 0, 1, 0.55))
    o.append(lamp_fx(t, SS.cellar_lights(t)))
    return "".join(o), cam(t, 2.5, 1.4, 1.55, (560, 1250), (580, 1240))


@shot(T["s21"], T["s22"])
def s21_torn(t):
    o = [BG(L.page_paper(7, ""))]
    o.append(L.last_page(-1, 99, 99, rip=min(1, 0.2 + t / 1.6)))
    o.append(g(C.mitten(3300), 900 - 400 * min(1, t / 1.6), 1150, -100, 1.3))
    o.append(lamp_fx(t, [candle_light(t, 540, 900, 900)], op=(0.42, 0.26)))
    return "".join(o), cam(t, 2.5, 1.6, 1.8, (540, 1120), (600, 1110), drift=0.3)


@shot(T["s22"], T["s23"])
def s22_twelve(t):
    o = [BG(L.page_paper(7, ""))]
    o.append(L.last_page(t, 0.05, 99))
    o.append(lamp_fx(t, [candle_light(t, 540, 900, 900)], op=(0.42, 0.26)))
    return "".join(o), cam(t, 2.6, 1.25, 1.35, (520, 560), (540, 640), drift=0.3)


@shot(T["s23"], T["s24"])
def s23_thirteenth(t):
    TT = t + (T["s23"] - T["s22"])
    o = [BG(L.page_paper(7, ""))]
    o.append(L.last_page(TT, 0.05, (T["s23"] - T["s22"]) + 0.05))
    o.append(lamp_fx(t, [candle_light(t, 540, 900, 900 - 80 * t)], op=(0.44, 0.28)))
    return "".join(o), cam(t, 4.4, 1.05, 1.3, (540, 840), (560, 900), drift=0.3)


# ============================================================ 24  I closed the journal
@shot(T["s24"], T["s25"])
def s24_close(t):
    o = [BG(L.L8.tabletop(seed=9))]
    shut = ease(min(1, t / 0.35))
    o.append(g(L.journal_flyleaf(), 540, 960, -3, 0.95 * (1 - shut) + 0.01, 0.95))
    o.append(g(L.journal_closed(), 540 - 280 * (1 - shut), 960, -6, 1.45 * max(0.05, shut), 1.45))
    if t > 0.35:
        o.append(P.dust_fall(t, 0.35, 540, 700, 16, 9960))
    o.append(lamp_fx(t, [candle_light(t, 540, 700, 820)], op=(0.45, 0.28)))
    return "".join(o), cam(t, 1.7, 1.15, 1.1, (540, 960), (540, 960), drift=0.2)


# ============================================================ 25-26  somewhere behind me, in the dark of the cellar
@shot(T["s25"], T["s26"])
def s25_listen(t):
    o = [BG(SS.cellar(t + 6))]
    o.append(stand("june", {"arm_f": -20, "fore_f": -30, "head": -10 * ease(min(1, t / 1.2))},
                   "scared" if t < 0.8 else "shock", 600, 2300, 1.3, t=t, flip=t > 0.8)[0])
    o.append(lamp_fx(t, [candle_light(t, 600, 1300, 520)], op=(0.6, 0.4)))
    return "".join(o), cam(t, 1.6, 1.0, 1.08, (560, 1010), (560, 1000))


@shot(T["s26"], T["s27"])
def s26_dark(t):
    o = [BG(SS.cellar(t + 8))]
    o.append(stand("june", {"arm_f": -40, "fore_f": -60}, "scared", 120, 1900, 0.95, t=t, flip=True)[0])
    o.append(lamp_fx(t, [candle_light(t, 160, 1300, 460)], op=(0.62, 0.44)))
    return "".join(o), cam(t, 2.0, 1.0, 1.25, (600, 1160), (880, 1140))


# ============================================================ 27-28  SCARE: someone began to saw
def sawing_silhouette(t, x, feet, s, fid):
    stroke = np.sin(t * 7)
    hip = feet - (232 + 32) * s
    rig = X.silas_rig()
    hand = (110 + 70 * stroke, -60)
    pose = C.reach(rig, "f", hand)
    pose.update({"arm_b": 30, "fore_b": -60, "head": 12})
    sil = X.silas_silhouette(pose, "stern", hammer=False, fid=fid)
    sawsvg = g(SS.saw(300, seed=3), 110 + 70 * stroke + 20, -60, -28)
    sawsil = (f'<filter id="{fid}s"><feColorMatrix type="matrix" values="0 0 0 0 0.118  0 0 0 0 0.082  0 0 0 0 0.063  '
              f'0 0 0 1 0"/></filter><g filter="url(#{fid}s)">{sawsvg}</g>')
    return place(sil + sawsil, x, hip, s, flip=True)


@shot(T["s27"], T["s28"], trans="zoom")
def s27_saw(t):
    o = [BG(SS.cellar(t + 10))]
    o.append(P.glow(1010, 1180, 420, "#71906A", 0.55) + P.glow(1010, 1180, 260, "#9CC4B5", 0.35))   # backlight
    o.append(sawing_silhouette(t, 1000, 1700, 0.86, "sil27"))
    o.append(g(SS.sawdust(860, 1140, 1700, 30, seed=7), 0, 0))
    o.append(stand("june", {"arm_f": -80, "fore_f": -70, "arm_b": -60}, "shock", 140, 2440, 1.2, t=t,
                   sq=antic(t, 0.05, 0.1))[0])
    o.append(lamp_fx(t, [candle_light(t, 180, 1200, 480), (1000, 1050, 330)], op=(0.6, 0.4), green=(1100, 1050, 360)))
    return "".join(o), cam(t, 2.9, 1.0, 1.08, (620, 1150), (700, 1120))


@shot(T["s28"], T["end"])
def s28_saw_hold(t):
    o = [BG(SS.cellar(t + 13))]
    o.append(P.glow(1010, 1180, 420, "#71906A", 0.55) + P.glow(1010, 1180, 260, "#9CC4B5", 0.35))
    o.append(sawing_silhouette(t + 2.9, 1000, 1700, 0.86, "sil28"))
    o.append(SS.sawdust(860, 1140, 1700, 30, seed=7))
    o.append(P.dust_fall(t, 0.0, 1060, 1500, 14, 9970))
    o.append(lamp_fx(t, [(1000, 1050, 330 - 40 * t)], op=(0.62, 0.42), green=(1100, 1050, 360)))
    return "".join(o), cam(t, 3.0, 1.35, 1.6, (930, 1220), (960, 1180), drift=0.3)


@shot(T["end"], epi.DUR)
def end_card_(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, 4.2, 1.0, 1.04, (540, 1300), (540, 1280), drift=0.3)
