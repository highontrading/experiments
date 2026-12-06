from shotlib import *
from cine import *
ph = ["I was told","Never stop","Sonwadi,","My wife","Her school","So I took","Bus forty-four","The driver,"]
SHOTS = [
 shot("tap", set="cab", cam=still("cab_two"), cast=[at(CAB_K,"kishan","c1","smile","coin"), at(CAB_T,"tukaram","c2","stern","tap")]),
 shot("hand", at=ph[1], set="insert", st=dict(surface="dark"), cam=still("ins"), cast=[Hand(wrist=(640,1100), ang=-100, prop=coin_prop())]),
 shot("walk", at=ph[2], set="aisle", st=dict(row=2), cam=still("aisle_wide"), cast=[aisle_walk("dattu","c1",6,2.5,R(0),R(3),ex="tired")]),
 shot("busfront", at=ph[3], set="road", cam=still("road_wide"), cast=[BusFront(540,1200,0.5,1.2)]),
 shot("baby", at=ph[4], set="road", cam=still("road_fig"), cast=[at(ROAD_FIG,"sakhu","c1","haunted","wave", extra=baby)], overlay=rain_overlay()),
 shot("punch", at=ph[5], set="cab", cam=still("cab_k"), cast=[at(CAB_K,"kishan","c1","uneasy","punch")]),
]
