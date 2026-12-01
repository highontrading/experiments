import time
from chars import *
from rig import place
from svgout import doc, rasterize
t0=time.time()
items=[]
M=major_rig()
for i,e in enumerate(("smug","angry","shock","panic","sad","grin")):
    x=180+(i%3)*360; y=700+(i//3)*900
    pose={"arm_f":-20+i*8,"fore_f":-30,"arm_b":15,"fore_b":10}
    items.append(place(person(M,pose,e),x,y,0.62))
for i,e in enumerate(("stare","smug","shock","laugh")):
    items.append(place(emu(emu_idle(0,i),e),150+i*260,1860-300,0.42))
print('build',time.time()-t0)
rasterize(doc("".join(items)),"build/test_sheet.png")
print('total',time.time()-t0)
