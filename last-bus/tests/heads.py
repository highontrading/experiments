import sys; sys.path.insert(0, ".")
from cast import head_svg
from raster import svg_doc
import subprocess
body = '<rect width="1080" height="1920" fill="#5A6A6E"/>'
body += head_svg("kishan", "uneasy", 300, 420, 0.95, -1, L=(-0.6, -0.5))
body += head_svg("kishan", "fear", 780, 420, 0.95, +1, L=(0.3, 0.9))
body += head_svg("tukaram", "stern", 300, 1060, 0.95, -1, L=(-0.6, -0.5))
body += head_svg("tukaram", "haunted", 780, 1060, 0.95, +1, L=(-0.7, 0.4))
body += head_svg("pinu", "smile", 300, 1640, 0.85, -1, L=(-0.6, -0.5))
body += head_svg("pinu", "blank", 780, 1640, 0.85, +1, L=(0.6, -0.3))
open("tests/heads.svg", "w").write(svg_doc(body, ss=2))
subprocess.run(["rsvg-convert", "tests/heads.svg", "-o", "tests/heads.png"], check=True)
