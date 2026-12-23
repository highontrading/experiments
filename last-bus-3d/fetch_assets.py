#!/usr/bin/env python3
"""Download the CC0 assets the scene uses into assets/ (git-ignored).

Poly Haven supplies scanned surfaces, plants and rocks. The npm package
`ara3d-data` supplies the MakeHuman base body, shapes, skin and hair.
"""
import concurrent.futures as cf
import io
import json
import os
import tarfile
import urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
API = "https://api.polyhaven.com/files/"
BODY_TARBALL = "https://registry.npmjs.org/ara3d-data/-/ara3d-data-1.4.0.tgz"

TEXTURES = {
    "asphalt_02": "4k",
    "brown_mud_rocks_01": "2k",
    "lichen_rock": "2k",
    "jolcham_oak_bark_01": "2k",
    "white_rough_plaster": "2k",
    "worn_mossy_plasterwall": "2k",
    "green_metal_rust": "2k",
    "quatrefoil_jacquard_fabric": "2k",
}
MODELS = {
    "grass_medium_01": "1k",
    "grass_medium_02": "1k",
    "weed_plant_02": "1k",
    "fern_02": "1k",
    "nettle_plant": "1k",
    "searsia_lucida": "1k",
    "rock_moss_set_01": "2k",
    "rock_moss_set_02": "2k",
    "rock_face_01": "2k",
    "rock_face_02": "2k",
    "dry_branches_medium_01": "1k",
    "island_tree_02": "1k",
}
BODY_FILES = ("LICENSE.txt", "base.pack", "targets.pack", "catalog.json")
BODY_PREFIXES = ("proxies/hair_long01", "proxies/hair_braid01", "textures/hair_long01",
                 "textures/hair_braid01", "textures/skin_young_asian_female",
                 "textures/skin_middleage_african_female", "textures/skin_young_african_female")


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "asset-fetch/1.0"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def save(url, path):
    if os.path.exists(path):
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = get(url)
    with open(path + ".part", "wb") as f:
        f.write(data)
    os.replace(path + ".part", path)


def jobs_for_texture(name, res):
    files = json.loads(get(API + name))
    for key, out in (("Diffuse", "diff"), ("nor_gl", "nor"), ("Rough", "rough"), ("Displacement", "disp")):
        if key in files:
            yield files[key][res]["jpg"]["url"], os.path.join(ROOT, "tex", name, out + ".jpg")


def jobs_for_model(name, res):
    gltf = json.loads(get(API + name))["gltf"][res]["gltf"]
    base = os.path.join(ROOT, "models", name)
    yield gltf["url"], os.path.join(base, name + ".gltf")
    for rel, item in gltf["include"].items():
        yield item["url"], os.path.join(base, rel)


def fetch_body():
    out = os.path.join(ROOT, "body")
    if os.path.exists(os.path.join(out, "base.pack")):
        return
    with tarfile.open(fileobj=io.BytesIO(get(BODY_TARBALL))) as tar:
        for m in tar.getmembers():
            rel = m.name.removeprefix("package/assets/")
            if m.isfile() and (rel in BODY_FILES or rel.startswith(BODY_PREFIXES)):
                path = os.path.join(out, rel)
                os.makedirs(os.path.dirname(path), exist_ok=True)
                with open(path, "wb") as f:
                    f.write(tar.extractfile(m).read())


def main():
    with cf.ThreadPoolExecutor(12) as pool:
        lists = [pool.submit(lambda a: list(jobs_for_texture(*a)), kv) for kv in TEXTURES.items()]
        lists += [pool.submit(lambda a: list(jobs_for_model(*a)), kv) for kv in MODELS.items()]
        body = pool.submit(fetch_body)
        saves = [pool.submit(save, url, path) for l in lists for url, path in l.result()]
        for s in saves:
            s.result()
        body.result()
    print(f"{len(saves)} files in {ROOT}")


if __name__ == "__main__":
    main()
