"""Package Typo FX as uploadable plugin zips.

    python3 tools/package.py [--out dist]

dist/typo-fx-free.zip   the 30 free styles (+ the helper libs, fonts, textures they need), starter look only
dist/typo-fx-pro.zip    all 400 styles and every look

The free zip really does not contain the pro styles, so the gate can't be bypassed by editing a file.
"""
import argparse, json, os, shutil, tempfile, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {"tools", "dist", "__pycache__", "node_modules"}


def copy_tree(dst):
    for p in ROOT.rglob("*"):
        rel = p.relative_to(ROOT)
        if rel.parts[0] in SKIP_DIRS or "__pycache__" in rel.parts:
            continue
        t = dst / rel
        if p.is_dir():
            t.mkdir(parents=True, exist_ok=True)
        else:
            t.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, t)


def make_free(tree):
    lib = tree / "skills" / "edit" / "library"
    cat = json.loads((lib / "catalog.json").read_text())
    free = [e for e in cat["styles"] if e["tier"] == "free"]
    keep = {e["file"] for e in free}
    for f in (lib / "styles").rglob("*.js"):
        rel = str(f.relative_to(lib)).replace(os.sep, "/")
        if not f.name.startswith("_") and rel not in keep:
            f.unlink()
    # textures only for folders that still have styles
    used = {Path(e["file"]).parts[1] for e in free}
    for d in (lib / "assets" / "tex").iterdir():
        if d.name not in used:
            shutil.rmtree(d)
    cat["styles"] = free
    cat["count"] = len(free)
    cat["edition"] = "free"
    (lib / "catalog.json").write_text(json.dumps(cat, indent=1, ensure_ascii=False))
    pre = json.loads((lib / "presets.json").read_text())
    pre["presets"] = [p for p in pre["presets"] if p["tier"] == "free"]
    (lib / "presets.json").write_text(json.dumps(pre, indent=1, ensure_ascii=False))
    pj = tree / ".claude-plugin" / "plugin.json"
    meta = json.loads(pj.read_text())
    meta["displayName"] = "Typo FX Free"
    meta["description"] = "30 free motion typography styles from Typo FX for talking-head reels: drop in a raw video, get typography synced to your words, text behind you, storyboard and a finished 9:16 reel. The full pack has 400 styles and 17 looks."
    pj.write_text(json.dumps(meta, indent=2))


def zipdir(src, out):
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(src.rglob("*")):
            if p.is_file():
                z.write(p, p.relative_to(src))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "dist"))
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for edition in ("pro", "free"):
        with tempfile.TemporaryDirectory() as td:
            tree = Path(td) / "typo-fx"
            copy_tree(tree)
            if edition == "free":
                make_free(tree)
            z = out / f"typo-fx-{edition}.zip"
            zipdir(tree, z)
            # Claude Code edition: the same plugin wrapped in a one-plugin local marketplace
            mk = Path(td) / f"typo-fx-{edition}"
            (mk / ".claude-plugin").mkdir(parents=True)
            shutil.copytree(tree, mk / "plugins" / "typo-fx")
            (mk / ".claude-plugin" / "marketplace.json").write_text(json.dumps({
                "name": "typo-fx", "description": "Typo FX motion typography for reels",
                "owner": {"name": "ideabro.studio"},
                "plugins": [{"name": "typo-fx", "source": "./plugins/typo-fx",
                             "description": json.loads((tree / ".claude-plugin" / "plugin.json").read_text())["description"]}]}, indent=2))
            zc = out / f"typo-fx-{edition}-claude-code.zip"
            with zipfile.ZipFile(zc, "w", zipfile.ZIP_DEFLATED) as zf:
                for p in sorted(mk.rglob("*")):
                    if p.is_file():
                        zf.write(p, p.relative_to(mk.parent))
            print(zc)
            n = len(json.loads((tree / "skills/edit/library/catalog.json").read_text())["styles"])
            print(f"{z}  {z.stat().st_size / 1e6:.1f} MB  {n} styles")


if __name__ == "__main__":
    main()
