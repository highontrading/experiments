import json
PACKS = {
 "studio": {"root": "/home/user/src/red/effects-lab", "cat": "/home/user/src/red/effects-lab/catalog/catalog.json", "T": 15.0},
 "pink":   {"root": "/home/user/src/pink/effects-pack/pink", "cat": "/mnt/project-files/vibefx-pink/batch-01/catalog.json", "T": None},
 "red":    {"root": "/home/user/src/red/effects-pack/red", "cat": "/mnt/project-files/vibefx-red/batch-01/catalog.json", "T": 12.4},
 "purple": {"root": "/home/user/src/purple/effects-pack/purple", "cat": "/mnt/project-files/purple/batch-01/catalog.json", "T": None},
}
CATS = {"person": "Person · AI cut-out", "camera": "Camera & video", "text": "Text & titles", "ui": "UI mockups",
        "data": "Data & infographics", "decor": "Decor & graphics", "frame": "Frames & transitions"}
def load():
    out = {}
    for k, p in PACKS.items():
        E = json.load(open(p["cat"]))["effects"]
        out[k] = E
    return out
