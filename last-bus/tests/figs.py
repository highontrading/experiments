import sys; sys.path.insert(0, ".")
import numpy as np, subprocess
from cast import figure
from body import coin_prop, punch_prop, ticket_prop
from raster import svg_doc
L = (-0.55, -0.65)
body = '<rect width="1080" height="1920" fill="#4A5A5E"/>'
f = figure("kishan", "uneasy", 360, 560, 0.62, -1, L,
           pose={"arm_n": dict(t=(330, 560), bend=1, hand="pinch", prop=punch_prop()),
                 "arm_f": dict(t=(-300, -120), bend=-1, hand="grip", view="palm")})
body += f["far"] + f["char"] + f["hands"]
f = figure("tukaram", "stern", 800, 560, 0.62, +1, L, pose={"arm_n": dict(t=(-60, 700), bend=1, hand="grip")})
body += f["far"] + f["char"] + f["hands"]
f = figure("pinu", "smile", 540, 1350, 0.62, -1, L, pose={"arm_n": dict(t=(100, 760), bend=1, hand="open", view="palm"),
                                                          "arm_f": dict(t=(-200, 700), bend=-1, hand="relax")})
body += f["far"] + f["char"] + f["hands"]
open("tests/figs.svg", "w").write(svg_doc(body, ss=1))
subprocess.run(["rsvg-convert", "tests/figs.svg", "-o", "tests/figs.png"], check=True)
