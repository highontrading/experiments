import sys; sys.path.insert(0, ".")
import subprocess, passengers
from cast import figure
from raster import svg_doc
L = (-0.55, -0.65)
names = ["sakhu","masterji","soldier","bride","groom","drummer","photographer","dattu","shinde","bhosle","young_tukaram"]
body = '<rect width="2160" height="2880" fill="#4A5A5E"/>'
for i,n in enumerate(names):
    x = 300 + (i%4)*520; y = 380 + (i//4)*940
    try:
        f = figure(n, "neutral", x, y, 0.5, -1 if i%2 else 1, L)
        body += f["far"] + f["char"] + f["hands"]
    except Exception as e:
        import traceback; traceback.print_exc(); print("FAIL", n)
open("tests/pax.svg","w").write(svg_doc(body, ss=1).replace('width="1080" height="1920"','width="2160" height="2880"'))
subprocess.run(["rsvg-convert","tests/pax.svg","-o","tests/pax.png"],check=True)
