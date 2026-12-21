"""Write the playable sound library page.

    python3 engine/make_library.py <dist/SOUND FX> [site_dir]

Always writes "<bundle>/Sound Library.html" (plays the bundle's own MP3 folders, works offline).
With site_dir, also writes a web copy: site_dir/index.html + site_dir/mp3/<id>.mp3.
"""
import json
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def page(meta):
    tpl = open(os.path.join(HERE, "library.html")).read()
    data = json.dumps(meta, separators=(",", ":")).replace("</", "<\\/")
    return tpl.replace("/*DATA*/", data)


def main(root, site=None):
    meta = json.load(open(os.path.join(root, "sounds.json")))
    with open(os.path.join(root, "Sound Library.html"), "w") as f:
        f.write(page(meta))
    if site:
        os.makedirs(os.path.join(site, "mp3"), exist_ok=True)
        web = json.loads(json.dumps(meta))
        for s in web["sounds"]:
            dst = f"mp3/{s['id']}.mp3"
            shutil.copyfile(os.path.join(root, s["mp3"]), os.path.join(site, dst))
            s["mp3"] = dst
            s.pop("wav", None)
        with open(os.path.join(site, "index.html"), "w") as f:
            f.write(page(web))
        with open(os.path.join(site, "sounds.json"), "w") as f:
            json.dump(web, f, indent=1)
    print("library written")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
