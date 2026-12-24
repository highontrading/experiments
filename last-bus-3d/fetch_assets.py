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
    # rooms
    "blue_plaster_weathered": "2k", "yellow_plaster_02": "2k", "painted_plaster_wall": "2k", "clay_floor_001": "2k",
    "concrete_floor_worn_001": "2k", "wood_table_worn": "2k", "weathered_planks": "2k", "fabric_leather_02": "2k",
    "leather_red_03": "2k", "metal_plate": "2k", "blue_metal_plate": "2k", "rusty_painted_metal": "2k", "fabric_pattern_07": "2k",
    # The Village Under the Lake
    "clay_roof_tiles_02": "2k", "river_small_rocks": "2k", "mud_cracked_dry_riverbed_002": "2k", "blue_painted_planks": "2k",
    "green_rough_planks": "2k", "old_stone_wall": "2k", "concrete_moss": "2k", "rusty_corrugated_iron": "2k",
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
    # rooms
    **{n: "1k" for n in """small_wooden_table_01 WoodenTable_01 WoodenChair_01 wooden_stool_01 vintage_oil_lamp brass_pot_01 brass_pot_02
       metal_office_desk steel_frame_shelves_01 wall_clock vintage_suitcase wooden_military_crate drawer_cabinet wooden_crate_01 ceiling_fan
       vintage_flashlight wicker_basket_01 jug_01 binder_notebook pot_enamel_01 lightbulb_01 book_encyclopedia_set_01 painted_wooden_cabinet
       tea_set_01 cardboard_box_01 folding_wooden_stool
       Lantern_01 vintage_telephone_wall_clock wooden_bucket_01 wooden_bucket_02 tree_small_02 dead_tree_trunk_02 planter_pot_clay
       vintage_radio_transceiver wooden_lantern_01 brass_diya_lantern old_bed_frame painted_wooden_chair_01""".split()},
}
FONTS = {"caveat-latin-700-normal.woff2": "caveat", "kalam-latin-400-normal.woff2": "kalam"}      # OFL handwriting, from npm
BODY_FILES = ("LICENSE.txt", "base.pack", "targets.pack", "catalog.json")
BODY_PREFIXES = ("proxies/hair_long01", "proxies/hair_braid01", "textures/hair_long01", "textures/hair_braid01", "textures/skin_", "proxies/eyes_high", "textures/eyes_blackbrown",
                 "proxies/eyelashes_eyelashes02", "textures/eyelashes_eyelashes02", "proxies/teeth_teeth_base", "textures/teeth_teeth_base", "proxies/tongue", "textures/tongue",
                 "proxies/shoes_", "textures/outfit_shoes", "proxies/outfit_", "textures/outfit_")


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
    for key, out in (("Diffuse", "diff"), ("coll1", "diff"), ("col_1", "diff"), ("nor_gl", "nor"), ("Rough", "rough"), ("Displacement", "disp")):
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


def fetch_font(name, family):
    path = os.path.join(ROOT, "fonts", name)
    if not os.path.exists(path):
        meta = json.loads(get(f"https://registry.npmjs.org/@fontsource/{family}/latest"))
        with tarfile.open(fileobj=io.BytesIO(get(meta["dist"]["tarball"]))) as tar:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            open(path, "wb").write(tar.extractfile("package/files/" + name).read())


def main():
    with cf.ThreadPoolExecutor(12) as pool:
        lists = [pool.submit(lambda a: list(jobs_for_texture(*a)), kv) for kv in TEXTURES.items()]
        lists += [pool.submit(lambda a: list(jobs_for_model(*a)), kv) for kv in MODELS.items()]
        body = pool.submit(fetch_body)
        saves = [pool.submit(save, url, path) for l in lists for url, path in l.result()]
        for s in saves:
            s.result()
        body.result()
    for f in FONTS.items():
        fetch_font(*f)
    print(f"{len(saves)} files in {ROOT}")


if __name__ == "__main__":
    main()
