"""Assemble the library page: out/library/site (index.html, catalog.json, clips/, videos/, posters/).
usage: python3 tools/library_page.py   (after tools/library.py)"""
import importlib.util, json, os, shutil, subprocess, sys, glob
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..")); os.chdir(ROOT)
src = open("tools/library.py").read().rsplit("\nmain()", 1)[0]; lib = {"__file__": os.path.join(ROOT, "tools", "library.py")}; exec(compile(src, "library", "exec"), lib)
S = "out/library/site"; [os.makedirs(f"{S}/{d}", exist_ok=True) for d in ("clips", "videos", "posters")]
meta = json.loads(subprocess.run(["node", "-e", """const fs=require('fs'),vm=require('vm'),o={};for(const f of fs.readdirSync('web/effects')){const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:any,apply:()=>any,construct:()=>any});
const g=new Proxy({FX:{def:(i,d)=>{o[i]={name:d.name,cat:d.cat,desc:d.desc,use:d.use,params:d.params}}},Math,JSON,Object,Array},{has:()=>true,get:(t,k)=>k in t?t[k]:k===Symbol.unscopables?undefined:any});new Function('g','with(g){'+fs.readFileSync('web/effects/'+f,'utf8')+'}')(g)}console.log(JSON.stringify(o))"""], capture_output=True, text=True, check=True).stdout)
P = lib["picks"](); E = []
for e in sorted(meta, key=lambda e: (e not in P, meta[e]["name"].lower())):      # pieces on footage first, then the solid-colour ones
    E.append({"id": e, **meta[e], "params": {**meta[e]["params"], **P.get(e, {}).get("params", {})}, "poster": f"{e}.jpg"})
fxof = lambda *fs: sorted({i["effect"] for f in fs for t in (lambda d: d.get("tiles", [d]))(json.load(open(f))) for i in t["items"]}, key=lambda e: meta[e]["name"])
ed = lambda *n: [f"edits/{x}.json" for x in n]; V = []
G = "Focus|Launch day|Creator studio|Money|AI agents|Brand and design|Community|Habits|Learning|Night".split("|")
for k, n in enumerate(G, 1): V.append((f"{k:02d}", n, "2x2 grid", f"out/grids/final/{k:02d}.mp4", [f"grids/{k:02d}.json"], 25, 5.6))
four = ["white", "navy", "crimson", "grey"]
V += [("montage-c", "Montage C", "Earlier 2x2 grid", "out/montage_25s_C.mp4", ed(*[f"c_{x}" for x in four]), 25, 2.4), ("montage-d", "Montage D", "Earlier 2x2 grid", "out/montage_25s_D.mp4", ed(*[f"d_{x}" for x in four]), 25, 2.4),
      ("montage-a", "Montage A", "Earlier 2x2 grid", "out/edits/montage_2x2.mp4", ed(*four), 10, 2.4), ("montage-b", "Montage B", "Earlier 2x2 grid", "out/edits/montage_2x2_b.mp4", ed(*[x + "_b" for x in four]), 10, 2.4)]
for x in four:
    for s, l in (("", "A"), ("_b", "B")): V.append((x + s.replace("_", "-"), f"{x.capitalize()} {l}", "Single edit", f"out/edits/{x}{s}.mp4", ed(x + s), 10, 2.4))
out = []
for i, n, kind, f, js, secs, t in V:
    shutil.copyfile(f, f"{S}/videos/{i}.mp4"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", f, "-frames:v", "1", "-vf", "scale=480:-2", "-q:v", "4", f"{S}/posters/v-{i}.jpg"], check=True)
    out.append({"id": i, "name": n, "kind": kind, "secs": secs, "info": f"{secs} seconds, 1080 x 1920, 30 frames a second, with music and interface sounds.", "fx": fxof(*js), "poster": f"v-{i}.jpg"})
miss = [e["id"] for e in E if not os.path.exists(f"out/library/clips/{e['id']}.mp4")]
for e in E:
    if e["id"] not in miss: shutil.copyfile(f"out/library/clips/{e['id']}.mp4", f"{S}/clips/{e['id']}.mp4"); shutil.copyfile(f"out/library/posters/{e['id']}.jpg", f"{S}/posters/{e['id']}.jpg")
open(f"{S}/catalog.json", "w").write('{"effects":[\n' + ",\n".join(json.dumps(e, ensure_ascii=False) for e in E) + '\n],"videos":[\n' + ",\n".join(json.dumps(v, ensure_ascii=False) for v in out) + "\n]}\n")
shutil.copyfile("web/library/index.html", f"{S}/index.html"); fs = [f for f in glob.glob(S + "/**", recursive=True) if os.path.isfile(f)]
print(len(E), "effects,", len(out), "videos,", len(fs), "files,", round(sum(map(os.path.getsize, fs)) / 1e6), "MB; missing clips:", miss)
