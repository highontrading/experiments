from shotkit import *
import kcast as KC


def cast(still, label):
    o = []
    o.append(label("KATHPUTLI  -  CAST", 540, 120, 52))
    rows = [("chhoti", ["calm", "curious", "wary", "terror", "resolve", "grief"], 0.62),
            ("dadi", ["stern", "guarded", "haunted", "tender", "broken"], 0.6)]
    y = 330
    for who, exprs, s in rows:
        rig = RIGS[who][0]()
        n = len(exprs)
        for k, e in enumerate(exprs):
            x = 100 + k * (880 / max(1, n - 1))
            o.append(g(rig.render({}, {"head": e}).split("<!--")[0] if False else KC.__dict__[who + "_head"](e), x, y + 40, 0, 0.62))
            o.append(label(e, x, y + 120, 26))
        y += 300
    # full figures
    figs = [("chhoti", "resolve", 140, 0.78), ("dadi", "guarded", 360, 0.78), ("munna", "calm", 560, 0.8),
            ("ganga", "calm", 740, 0.74), ("sutradhar", "glare", 960, 0.62)]
    for who, e, x, s in figs:
        sv, hip = stand(who, {}, e, x, 1760, s)
        o.append(sv)
        o.append(label(who.upper(), x, 1840, 30))
    still('<rect x="0" y="0" width="1080" height="1920" fill="#E6D3A8"/>' + "".join(o), "cast")


def puppets(still, label):
    o = ['<rect x="0" y="0" width="1080" height="1920" fill="#1D1410"/>']
    o.append(label("THE PUPPETS", 540, 120, 52, PAPER))
    for k, kind in enumerate(["ganga", "king", "woman", "man"]):
        x = 150 + k * 260
        o.append(KC.puppet(kind, x, 420, 0.8, sway=3 * (k - 1.5), seed=k, string_top=150))
        o.append(label(kind.upper(), x, 860, 26, PAPER))
    o.append(KC.puppet("chhoti", 300, 1180, 1.25, sway=-2, seed=5, string_top=900))
    o.append(label("CHHOTI (BLANK EYES)", 300, 1820, 30, PAPER))
    o.append(g(KC.puppet_head("chhoti", 6100), 780, 1300, 0, 2.6))
    o.append(label("SHOW 9: ONE EYE PAINTED", 780, 1820, 26, PAPER))
    still("".join(o), "puppets")


def sets(still, label):
    import ksets as KS
    from PIL import Image
    import numpy as np, render as R
    from svgout import doc
    frames = []
    def fr(bg, fg, fx=None, cam=(1, 540, 960)):
        z, cx, cy = cam
        tr = f"translate(540,960) scale({z}) translate({-cx},{-cy})"
        d = dict(bg=doc(f'<g transform="{tr}">{bg}</g>'), fg=doc(f'<g transform="{tr}">{fg}</g>', bg=None),
                 fx=doc(f'<g transform="{tr}">{fx}</g>', bg=None) if fx else None)
        img = R.layered(d)
        img = R.finish(img, dict(blur=0, kind=None, fx=None, shot=0, lt=0, z=1, dip=0, t=-1, faces=[]), 1)
        frames.append((img * 255).astype(np.uint8))
    t = 1.3
    ch, _ = stand("chhoti", {}, "curious", 300, 2000, 0.9)
    fr(KS.village_dawn(t), ch, cam=(0.85, 540, 1350))
    show = lambda tt: KC.puppet("ganga", 60, -520, 0.42, sway=KC.puppet_sway(tt), string_top=-900)
    fr(KS.booth_night(t, 1.0, show, True, t), "", FX(P.darkness([(540, 1400, 520)], op=(0.5, 0.3))), cam=(0.75, 540, 1500))
    pup = lambda tt: KC.puppet("ganga", 60, -480, 0.4, sway=KC.puppet_sway(tt) + 3, string_top=-900)
    fr(KS.stage_front(t, 1.0, "well", True, pup), "", FX(P.darkness([(540, 1100, 700)], op=(0.45, 0.25))), cam=(1, 540, 1000))
    fr(KS.well_morning(t), "", cam=(0.9, 540, 1350))
    dd, _ = stand("dadi", {}, "stern", 160, 1580, 1.0)
    fr(KS.doorstep(t), dd, FX(P.darkness([(898, 1000, 360)], op=(0.42, 0.25))), cam=(0.9, 540, 1050))
    fr(KS.booth_inside(t, new_swing=1.0), "", cam=(0.9, 540, 1200))
    ch2, _ = stand("chhoti", {}, "shock", 1000, 2050, 0.9)
    fr(KS.under_stage(t, lid=0.8, puppet_rise=1.0), ch2, FX(P.darkness([(700, 1600, 520)], op=(0.6, 0.35))), cam=(0.9, 540, 1350))
    sl = KS.slate([("Dhoolgarh, 1952", 80), ("I was twelve.", 64)], 99, KS.chalk_booth(200, 200, 0.8))
    fr(D.rect(-900, -900, 2000, 3000, "#4A3426") + g(sl, 540, 960, -3, 1.1), "")
    names = ["village dawn", "the show (wide)", "stage front", "the well", "Dadi's doorstep", "inside the booth", "under the stage", "the slate (device)"]
    tw, th = 270, 480
    sheet = Image.new("RGB", (4 * tw + 5 * 12, 2 * (th + 40) + 12), (24, 16, 10))
    from PIL import ImageDraw, ImageFont
    dr = ImageDraw.Draw(sheet); font = ImageFont.truetype("fonts/Fredoka-Bold.ttf", 22)
    for k, im in enumerate(frames):
        r, c = divmod(k, 4)
        x, y = 12 + c * (tw + 12), 12 + r * (th + 40)
        sheet.paste(Image.fromarray(im).resize((tw, th), Image.LANCZOS), (x, y))
        dr.text((x, y + th + 6), names[k], font=font, fill=(240, 220, 180))
        Image.fromarray(im).save(f"out/design_set_{k + 1}.jpg", quality=88)
    sheet.save("out/design_sets.jpg", quality=90)
    print("-> out/design_sets.jpg")
