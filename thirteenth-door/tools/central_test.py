"""Test renders for the shared recurring cast (cast_extra.py) and shared sets (sets_shared.py).

    python3 build/central_test.py            # palette check + character sheet + every set still
    python3 build/central_test.py sheet      # just the character sheet
    python3 build/central_test.py kitchen    # just one still (kitchen pantry cellar workshop corridor photo)

Outputs in build/central/. Stills are composed and finished exactly like legacy/stills_v2.py frame()."""
import os, sys, re, json, glob
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
os.chdir(HERE)
OUT = os.path.join(HERE, "build", "central")
os.makedirs(OUT, exist_ok=True)

# render.py loads an episode at import time; give it a tiny stub episode so its finishing code can be reused.
STUB = os.path.join(HERE, "build", "_central_ep")
os.makedirs(os.path.join(STUB, "audio"), exist_ok=True)
open(os.path.join(STUB, "episode.py"), "w").write('NUMBER = 3\nTITLE = "Test"\nSLUG = "test"\nBADGE = "DOOR 3/13"\n')
open(os.path.join(STUB, "shots.py"), "w").write("SHOTS = []\n")
json.dump([{"w": "Test.", "s": 0.0, "e": 0.5}], open(os.path.join(STUB, "audio", "words.json"), "w"))
os.environ["EPISODE_DIR"] = STUB

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from ink import g
from rig import place
from svgout import doc, rasterize
import chars as C
import cast as K
import props as P
import detail as D
import cast_extra as X
import sets_shared as SS

W, H = 1080, 1920
BOOT = 32
HEX = re.compile(r"#[0-9A-Fa-f]{6}\b")
ENGINE = ["ink.py", "rig.py", "chars.py", "cast.py", "props.py", "detail.py", "sets2.py", "sets.py", "palette.py",
          "shotkit.py", "render.py"]


def palette_check():
    allowed = set()
    for f in ENGINE:
        allowed |= {h.upper() for h in HEX.findall(open(os.path.join(HERE, f)).read())}
    bad = []
    for f in ("cast_extra.py", "sets_shared.py"):
        for k, line in enumerate(open(os.path.join(HERE, f)), 1):
            for h in HEX.findall(line):
                if h.upper() not in allowed:
                    bad.append(f"{f}:{k} {h}")
    print("palette:", "OK" if not bad else "NEW COLOURS " + ", ".join(bad))
    return not bad


# ---------------------------------------------------------------------------- character sheet
def figure(rig, leg, expr, pose=None, extra=""):
    return C.person(rig, pose or {"arm_f": -8, "arm_b": 6}, expr) + extra, leg


def sheet():
    rows = [
        ("SILAS CROWE", X.silas_rig, 232, X.EXPRESSIONS["silas"], "silas"),
        ("CLARA 1882", X.clara_child_rig, 104, X.EXPRESSIONS["clara_child"], None),
        ("CLARA 1904", X.clara_adult_rig, 150, X.EXPRESSIONS["clara"], None),
        ("SHERIFF PELL", X.pell_rig, 176, X.EXPRESSIONS["pell"], None),
        ("MISS AVERY", X.avery_rig, 150, ("calm", "pale", "whisper"), None),
        ("OLD JUNE", X.old_june_rig, 140, X.EXPRESSIONS["old_june"], "oldjune"),
        ("WHITLOCK FATHER", X.whitlock_father_rig, 184, X.EXPRESSIONS["whitlock_father"], None),
        ("WHITLOCK MOTHER", X.whitlock_mother_rig, 150, X.EXPRESSIONS["whitlock_mother"], "wmghost"),
    ]
    s = 0.42
    col_w = 200
    row_h = 470
    SW = 2280
    body = []
    font = 'font-family="Liberation Serif" font-weight="700" font-size="30" fill="#1E1510"'
    for r, (name, fn, leg, exprs, special) in enumerate(rows):
        feet = 60 + (r + 1) * row_h - 30
        y_text = feet - row_h + 60
        body.append(f'<text x="20" y="{y_text}" {font}>{name}</text>')
        items = [(K.june_rig(), 104, "calm", "june"), (K.dad_rig(), 190, "smug", "dad")]
        items += [(fn(), leg, e, e) for e in exprs]
        x = 110
        for k, (rig, lg, e, label) in enumerate(items):
            pose = {"arm_f": -8, "arm_b": 6}
            if fn is X.old_june_rig and k >= 2:
                pose = dict(X.OLD_JUNE_POSE)
            svg = C.person(rig, pose, e)
            if fn is X.clara_adult_rig and e == "ghost" or fn is X.whitlock_mother_rig and e == "ghost":
                svg = X.ghost(svg)
            hip = feet - (lg + BOOT) * s
            body.append(place(svg, x, hip, s))
            body.append(f'<text x="{x}" y="{feet + 26}" font-family="Liberation Serif" font-size="20" fill="#2E2018" '
                        f'text-anchor="middle">{label}</text>')
            x += col_w if k > 1 else 150
        if special == "silas":
            body.append(g(X.silas_back(0.6), x + 20, feet, 0, s))
            body.append(f'<text x="{x + 20}" y="{feet + 26}" font-family="Liberation Serif" font-size="20" '
                        f'text-anchor="middle">back</text>')
            hip = feet - (232 + BOOT) * s
            body.append(place(X.silas_silhouette(), x + 220, hip, s))
            body.append(place(X.ghost(C.person(X.silas_rig(), {}, "weep")), x + 420, hip, s))
    SH = 60 + len(rows) * row_h + 40
    svg = doc("".join(body), SW, SH, bg="#8C7F66")
    im = rasterize(svg)
    im.save(os.path.join(OUT, "cast_sheet.png"))
    print("sheet ->", os.path.join(OUT, "cast_sheet.png"))
    return im


def heads():
    """big expression heads for close inspection"""
    items = [K.june_head("calm"), K.dad_head("smug")] + [X.silas_head(e) for e in X.EXPRESSIONS["silas"]]
    items += [X.clara_child_head("calm"), X.clara_head("calm"), X.clara_head("ghost"), X.pell_head("neutral"),
              X.pell_head("doubtful"), X.avery_head("calm"), X.avery_head("whisper"), X.old_june_head("calm"),
              X.whitlock_father_head("calm"), X.whitlock_father_head("haunted"), X.whitlock_mother_head("calm")]
    body = []
    for k, h in enumerate(items):
        r, c = divmod(k, 6)
        body.append(g(h, 160 + c * 330, 380 + r * 470, 0, 0.9))
    svg = doc("".join(body), 2000, 380 + ((len(items) + 5) // 6) * 470, bg="#8C7F66")
    rasterize(svg, os.path.join(OUT, "heads.png"))
    print("heads ->", os.path.join(OUT, "heads.png"))


if __name__ == "__main__":
    what = sys.argv[1:] or ["all"]
    palette_check()
    if "sheet" in what or "all" in what:
        sheet()
    if "heads" in what or "all" in what:
        heads()


# ---------------------------------------------------------------------------- stills (legacy/stills_v2.py frame())
import render as R


def BG(s):
    return "<!--BG-->" + s + "<!--/BG-->"


def FX(s):
    return "<!--FX-->" + s + "<!--/FX-->"


def stand(rig, leg, pose, expr, x, feet, s, flip=False, extra="", wrap=None):
    hip = feet - (leg + BOOT) * s
    svg = C.person(rig, pose, expr) + extra
    if wrap:
        svg = wrap(svg)
    return place(svg, x, hip, s, flip=flip), hip


def frame(svg, z, cx, cy, caption=None, red=False, fi=0):
    tr = f"translate({W / 2},{H / 2}) scale({z}) translate({-cx},{-cy})"
    svg, fx = R.split_fx(svg)
    bg, fg = R.split_layers(svg)
    docs = dict(bg=doc(f'<g transform="{tr}">{bg}</g>'), fg=doc(f'<g transform="{tr}">{fg}</g>', bg=None),
                fx=doc(f'<g transform="{tr}">{fx}</g>', bg=None) if fx else None)
    img = R.layered(docs)
    img = R.finish(img, dict(blur=0, kind=None, fx=None, shot=0, lt=0, z=z, dip=0, t=-1), fi)
    img = R.badge(img, 0)
    if caption:
        R.CAPS[:] = [dict(text=caption, s=0, e=9, red=red)]
        img = R.caption_layer(img, 1.0)
    return Image.fromarray((img * 255).astype(np.uint8))


def still_kitchen():
    t = 2.0
    o = [BG(SS.kitchen(t, night=False))]
    svg, _ = stand(X.pell_rig(), 176, {"arm_f": -30, "fore_f": -60, "arm_b": 10}, "doubtful", 760, 1800, 0.78, flip=True)
    o.append(svg)
    svg, _ = stand(K.mom_rig(), 150, {"arm_f": -50, "fore_f": -80}, "hiding", 250, 1760, 0.74, extra=K.shawl())
    o.append(svg)
    svg, _ = stand(K.june_rig(), 104, {"arm_f": -10}, "curious", 470, 1900, 0.86)
    o.append(svg)
    o.append(FX(SS.kitchen_fx(t, False)))
    return frame("".join(o), 1.0, 540, 1240, "THE SHERIFF CAME")


def still_kitchen_night():
    t = 3.0
    o = [BG(SS.kitchen(t, night=True))]
    ghost, _ = stand(X.clara_adult_rig(), 150, {"arm_f": -20, "fore_f": -40}, "ghost", 1150, 1600, 0.68,
                     wrap=lambda s: X.ghost(s, 0.5))
    svg, _ = stand(K.june_rig(), 104, {"arm_f": -40, "fore_f": -50}, "scared", 620, 1880, 0.9)
    o.append(svg)
    o.append(FX(SS.kitchen_fx(t, True) + ghost))     # lost souls go in FX, above the darkness, so they glow
    return frame("".join(o), 1.0, 760, 1200, "BEHIND THE STOVE")


def still_pantry():
    t = 1.5
    o = [BG(SS.pantry(t, strip=0.6))]
    svg, _ = stand(K.june_rig(), 104, {"arm_f": -60, "fore_f": -40, "head": 8}, "scared", 860, 1860, 0.95, flip=True)
    o.append(svg)
    o.append(FX(SS.pantry_fx(t)))
    return frame("".join(o), 1.0, 600, 1200, "A LOOSE STRIP")


def still_cellar():
    t = 1.0
    o = [BG(SS.cellar(t))]
    svg, _ = stand(K.dad_rig(), 190, {"arm_f": -40, "fore_f": -50}, "worried", 300, 1720, 0.76)
    o.append(svg)
    ghost, _ = stand(X.silas_rig(), 232, {"arm_f": -10, "fore_f": -20}, "grief", 980, 1640, 0.7, flip=True)
    svg, _ = stand(K.june_rig(), 104, {"arm_f": -20}, "scared", 560, 1880, 0.92)
    o.append(svg)
    o.append(FX(SS.cellar_fx(t) + X.ghost(ghost, 0.45)))
    return frame("".join(o), 0.86, 520, 1180, "DOOR FOUR")


def still_workshop():
    t = 2.2
    o = [BG(SS.workshop(t, name="JUNE"))]
    o.append(g(X.silas_back(0.8), 780, 1700, 0, 0.78))
    svg, _ = stand(K.june_rig(), 104, {"arm_f": -50, "fore_f": -60}, "shock", 240, 1900, 0.92)
    o.append(svg)
    o.append(FX(SS.workshop_fx(t)))
    return frame("".join(o), 1.0, 540, 1160, "HER NAME ON IT")


def still_corridor():
    t = 1.0
    o = [BG(SS.corridor(t, 12))]
    x, feet, s = SS.corridor_place(2600, 60)
    svg, _ = stand(K.dad_rig(), 190, {"arm_f": -20}, "shock", x, feet, s)
    o.append(svg)
    x, feet, s = SS.corridor_place(900, -330)
    ghost, _ = stand(X.whitlock_mother_rig(), 150, {}, "ghost", x, feet, s, wrap=lambda s: X.ghost(s, 0.5, tint="mould"))
    svg, _ = stand(K.june_rig(), 104, {"arm_f": -30, "fore_f": -30}, "awe", 760, 1840, 0.95)
    o.append(svg)
    o.append(FX(SS.corridor_fx(t) + ghost))
    return frame("".join(o), 1.0, 540, 1150, "DOORS FOREVER")


def still_photo():
    t = 1.2
    o = [BG(D.rect(-900, -900, 1980, 2900, D.WOOD) + D.floor(-200, 2100, 540, seed=3))]
    o.append(g(SS.photo_1882(t, 1.0), 540, 960, -4, 1.25))
    o.append(g(P.candle(t, 1), 960, 1700, 0, 0.8))
    o.append(FX(P.darkness([(560, 960, 700), (960, 1500, 300)], op=(0.5, 0.3))))
    return frame("".join(o), 1.0, 540, 1000, "THE GIRL IN THE PHOTO")


STILLS = dict(kitchen=still_kitchen, kitchen_night=still_kitchen_night, pantry=still_pantry, cellar=still_cellar,
              workshop=still_workshop, corridor=still_corridor, photo=still_photo)


def run_stills(names):
    ims = []
    for n in names:
        im = STILLS[n]()
        im.save(os.path.join(OUT, f"still_{n}.jpg"), quality=92)
        print("still ->", os.path.join(OUT, f"still_{n}.jpg"))
        ims.append(im)
    if len(ims) > 1:
        sh = Image.new("RGB", (len(ims) * 370 + 10, 660), (20, 14, 10))
        for k, im in enumerate(ims):
            sh.paste(im.resize((360, 640), Image.LANCZOS), (10 + k * 370, 10))
        sh.save(os.path.join(OUT, "stills_sheet.jpg"), quality=90)


if __name__ == "__main__":
    names = [] if "overview" in sys.argv else ([n for n in sys.argv[1:] if n in STILLS] or (list(STILLS) if not sys.argv[1:] or "all" in sys.argv else []))
    if names:
        run_stills(names)


def overview(name, t=1.0):
    """the whole set, x -900..1980, at half size, with its FX layer (no finishing) - for checking layout"""
    fn = {"kitchen": lambda: SS.kitchen(t) + SS.kitchen_fx(t), "kitchen_night": lambda: SS.kitchen(t, True) + SS.kitchen_fx(t, True),
          "pantry": lambda: SS.pantry(t) + SS.pantry_fx(t), "cellar": lambda: SS.cellar(t) + SS.cellar_fx(t),
          "workshop": lambda: SS.workshop(t, "JUNE") + SS.workshop_fx(t), "corridor": lambda: SS.corridor(t) + SS.corridor_fx(t),
          "photo": lambda: g(SS.photo_1882(t), 540, 1000, 0, 1.6)}[name]
    svg = doc(f'<g transform="scale(0.5) translate(900,100)">{fn()}</g>', 1440, 1150, bg="#000000")
    rasterize(svg, os.path.join(OUT, f"overview_{name}.png"))
    print("overview ->", os.path.join(OUT, f"overview_{name}.png"))


if __name__ == "__main__" and "overview" in sys.argv:
    for n in [a for a in sys.argv[1:] if a not in ("overview",)] or ["kitchen", "pantry", "cellar", "workshop", "corridor", "photo"]:
        overview(n)
