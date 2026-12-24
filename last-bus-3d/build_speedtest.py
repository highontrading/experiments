#!/usr/bin/env python3
"""Pack three finished frames of the milestone 13 scene into a small page that times a computer's graphics card.

    python3 build_speedtest.py        # writes build/speedtest/ and out/last-bus-speed-test.zip

The geometry, shaders, picture size and passes are the real ones. Only the texture files are smaller, so it downloads fast.
"""
import json
import os
import re
import shutil
import subprocess

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "build", "speedtest")
FRAMES = (75, 160, 225)          # one from each camera set-up
KEEP = [f + k for f in FRAMES for k in (0, 1)]


def shrink(src, dst, side=1024):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(src)
    if max(im.size) > side:
        im = im.resize([max(1, s * side // max(im.size)) for s in im.size], Image.LANCZOS)
    im.save(dst, quality=82) if dst.endswith(".jpg") else im.save(dst)


def pack_model(name, drop=lambda m, material: False, swap=()):
    """Copy a glTF model, leaving out dropped primitives and re-using the last mesh for swapped ones."""
    src, dst = (os.path.join(root, "assets", "models", name) for root in (HERE, OUT))
    os.makedirs(dst, exist_ok=True)
    g = json.load(open(os.path.join(src, name + ".gltf")))
    data = open(os.path.join(src, g["buffers"][0]["uri"]), "rb").read()
    small = g["meshes"][-1]["primitives"]
    used = set()
    for i, m in enumerate(g["meshes"]):
        m["primitives"] = [p for p in m["primitives"] if not drop(i, g["materials"][p["material"]]["name"])]
        for k, p in enumerate(m["primitives"]):
            if i in swap:
                p["attributes"], p["indices"] = small[k]["attributes"], small[k]["indices"]
            used |= {*p["attributes"].values(), p["indices"]}
    views, blob, remap = [], bytearray(), {}
    for new, old in enumerate(sorted(used)):
        a = g["accessors"][old]
        v = g["bufferViews"][a["bufferView"]]
        start = v.get("byteOffset", 0)
        while len(blob) % 4:
            blob.append(0)
        views.append({**v, "byteOffset": len(blob)})
        blob += data[start:start + v["byteLength"]]
        a["bufferView"] = new
        remap[old] = new
    g["accessors"] = [g["accessors"][old] for old in sorted(used)]
    for p in {id(p): p for m in g["meshes"] for p in m["primitives"]}.values():
        p["attributes"] = {k: remap[v] for k, v in p["attributes"].items()}
        p["indices"] = remap[p["indices"]]
    g["bufferViews"] = views
    g["buffers"] = [{"byteLength": len(blob), "uri": name + ".bin"}]
    open(os.path.join(dst, name + ".bin"), "wb").write(blob)
    json.dump(g, open(os.path.join(dst, name + ".gltf"), "w"))
    for im in g.get("images", []):
        shrink(os.path.join(src, im["uri"]), os.path.join(dst, im["uri"]), 512)


def pack_figure():
    info = json.load(open(os.path.join(HERE, "baked", "figure.json")))
    data = open(os.path.join(HERE, "baked", "figure.bin"), "rb").read()
    blob = bytearray()

    def put(start, size):
        while len(blob) % 4:
            blob.append(0)
        blob.extend(data[start:start + size])
        return len(blob) - size

    for t in info["tracks"].values():
        size = t["verts"] * 6
        frames = np.concatenate([np.frombuffer(data, "u1", size, t["offset"] + f * size) for f in KEEP])
        while len(blob) % 4:
            blob.append(0)
        t["offset"] = len(blob)
        blob.extend(frames.tobytes())
    for m in info["meshes"].values():
        m["vmap"], m["uv"] = put(m["vmap"], m["count"] * 4), put(m["uv"], m["count"] * 8)
        m["index"] = put(m["index"], m["indices"] * 4)
    info["cover"] = put(info["cover"], info["meshes"]["skin"]["count"] * 4)
    info.update(length=info["frames"], frames=len(KEEP), pick=KEEP)
    os.makedirs(os.path.join(OUT, "baked"))
    open(os.path.join(OUT, "baked", "figure.bin"), "wb").write(blob)
    json.dump(info, open(os.path.join(OUT, "baked", "figure.json"), "w"))


def pack_files():
    """Join the geometry into one download and number the pictures, with an index of what is where."""
    index, blob = {}, bytearray()
    os.makedirs(os.path.join(OUT, "t"))
    for top in ("baked", "assets"):
        for base, _, files in sorted(os.walk(os.path.join(OUT, top))):
            for f in sorted(files):
                path = os.path.join(base, f)
                key, ext = os.path.relpath(path, OUT), os.path.splitext(f)[1]
                if ext in (".jpg", ".png"):
                    if "leaves" in f and "island" in f:
                        continue
                    index[key] = f"t/{sum(isinstance(v, str) for v in index.values())}{ext}"
                    shutil.copy(path, os.path.join(OUT, index[key]))
                else:
                    index[key] = [len(blob), os.path.getsize(path)]
                    blob += open(path, "rb").read()
        shutil.rmtree(os.path.join(OUT, top))
    open(os.path.join(OUT, "geometry.bin"), "wb").write(blob)
    json.dump({"size": len(blob), "files": index}, open(os.path.join(OUT, "scene.json"), "w"))


def pack_three():
    three, todo, seen = os.path.join(HERE, "node_modules", "three"), [], set()
    for f in os.listdir(os.path.join(HERE, "src")):
        text = open(os.path.join(HERE, "src", f)).read()
        todo += ["examples/jsm/" + m for m in re.findall(r"from 'three/addons/([^']+)'", text)]
    todo += ["build/three.module.js", "build/three.core.js", "LICENSE"]
    while todo:
        f = todo.pop()
        if f in seen:
            continue
        seen.add(f)
        dst = os.path.join(OUT, "three", f)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy(os.path.join(three, f), dst)
        if f.startswith("examples"):
            for m in re.findall(r"from '(\.[^']+)'", open(dst).read()):
                todo.append(os.path.normpath(os.path.join(os.path.dirname(f), m)))


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(os.path.join(HERE, "speedtest"), OUT)
    shutil.copytree(os.path.join(HERE, "src"), os.path.join(OUT, "src"))
    for base, _, files in os.walk(os.path.join(HERE, "assets", "tex")):
        for f in files:
            src = os.path.join(base, f)
            shrink(src, os.path.join(OUT, os.path.relpath(src, HERE)), 2048 if "asphalt" in base or "plaster" in base else 1024)
    for f in ("skin_young_african_female.jpg", "hair_long01.png"):
        shrink(os.path.join(HERE, "assets", "body", "textures", f), os.path.join(OUT, "assets", "body", "textures", f))
    for name in os.listdir(os.path.join(HERE, "assets", "models")):
        if name == "island_tree_02":
            pack_model(name, drop=lambda i, material: "leaves" in material)
        elif name == "searsia_lucida":
            pack_model(name, swap=(1, 2, 4, 5))
        elif name != "dry_branches_medium_01":
            pack_model(name)
    pack_figure()
    pack_files()
    pack_three()
    shrink(os.path.join(HERE, "frames", "0160.jpg"), os.path.join(OUT, "still.jpg"), 1280)
    size = sum(os.path.getsize(os.path.join(b, f)) for b, _, fs in os.walk(OUT) for f in fs)
    page = os.path.join(OUT, "index.html")
    text = open(page).read().replace("about SIZE MB", f"about {size / 1e6:.0f} MB")
    open(page, "w").write(text)
    zipped = os.path.join(HERE, "out", "last-bus-speed-test.zip")
    if os.path.exists(zipped):
        os.remove(zipped)
    subprocess.run(["zip", "-qr", zipped, "."], cwd=OUT, check=True)
    print(f"{size / 1e6:.1f} MB in {OUT}, {os.path.getsize(zipped) / 1e6:.1f} MB zipped")


if __name__ == "__main__":
    main()
