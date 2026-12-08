"""Build the two sellable editions of the plugin from this one codebase.

  python3 tools/build_editions.py            -> dist/vibe-editor-<v>.zip       (standard: no VIBE FX)
                                                dist/vibe-editor-pro-<v>.zip   (Pro: + the 122 VIBE FX effects)
  options: --fx-src PATH   effects-lab folder (default: ../effects-lab next to this plugin)
           --only pro|standard

The Pro edition copies the effect pages (engine/runtime.js, theme.css, effects/*.js), the fonts and the sounds
they use from effects-lab into skills/edit/scripts/vibe_fx/web/ and writes web/catalog.json (name, category,
description, params, timing of every effect, read from the effects themselves in a headless browser).
Both zips install the same way: Claude desktop -> Customize -> Plugins -> Add -> Upload plugin.
"""
import argparse
import glob
import json
import os
import re
import shutil
import sys
import zipfile

PLUG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(PLUG, "dist")
SCRIPTS = os.path.join(PLUG, "skills", "edit", "scripts")
SKIP_DIRS = {"__pycache__", ".git", "dist", "tools", "web"}
SKIP_FILES = {".DS_Store", ".gitignore"}
INTER = "/usr/share/fonts/opentype/inter"
INTER_FILES = ["Inter-Regular", "Inter-Italic", "Inter-Medium", "Inter-SemiBold", "Inter-Bold", "Inter-ExtraBold",
               "Inter-Black", "InterDisplay-Medium", "InterDisplay-SemiBold", "InterDisplay-Bold", "InterDisplay-ExtraBold",
               "InterDisplay-Black"]


def copy_tree(dst, with_fx):
    if os.path.exists(dst):
        shutil.rmtree(dst)
    for root, dirs, files in os.walk(PLUG):
        rel = os.path.relpath(root, PLUG)
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not (not with_fx and d == "vibe_fx")]
        for f in files:
            if f in SKIP_FILES or f.endswith(".pyc") or (not with_fx and f == "vibe-fx.md"):
                continue
            os.makedirs(os.path.join(dst, rel), exist_ok=True)
            shutil.copy2(os.path.join(root, f), os.path.join(dst, rel, f))


def fx_web(src, web):
    """effect pages + fonts + sounds -> web/"""
    if os.path.exists(web):
        shutil.rmtree(web)
    for d in ("engine", "effects", "assets/fonts", "assets/sfx"):
        os.makedirs(os.path.join(web, d), exist_ok=True)
    for f in ("runtime.js", "theme.css"):
        shutil.copy2(os.path.join(src, "engine", f), os.path.join(web, "engine", f))
    effects = sorted(glob.glob(os.path.join(src, "effects", "*.js")))
    sounds = set()
    for p in effects:
        shutil.copy2(p, os.path.join(web, "effects", os.path.basename(p)))
        body = open(p, encoding="utf-8").read()
        m = re.search(r"sfx:\s*(\[.*?\]\]|\[\])", body, re.S)
        if m:
            sounds |= set(re.findall(r'\["([a-z0-9-]+)"', m.group(1)))
    for p in glob.glob(os.path.join(src, "assets", "fonts", "*")):
        shutil.copy2(p, os.path.join(web, "assets", "fonts", os.path.basename(p)))
    for n in INTER_FILES:
        p = os.path.join(INTER, n + ".otf")
        if os.path.exists(p):
            shutil.copy2(p, os.path.join(web, "assets", "fonts", n + ".otf"))
        else:
            print(f"  ! {n}.otf not found: Inter falls back to the system font")
    missing = []
    for s in sorted(sounds):
        p = os.path.join(src, "assets", "sfx", s + ".wav")
        if os.path.exists(p):
            shutil.copy2(p, os.path.join(web, "assets", "sfx", s + ".wav"))
        else:
            missing.append(s)
    if missing:
        print("  ! sounds referenced but missing:", ", ".join(missing))
    return len(effects), len(sounds) - len(missing)


def read_catalog(web):
    sys.path.insert(0, SCRIPTS)
    from vibe_fx import bridge
    return bridge.build_catalog(web)


CATS = [("person", "Person · AI cut-out"), ("camera", "Camera & video"), ("text", "Text & titles"), ("ui", "UI mockups"),
        ("data", "Data & infographics"), ("decor", "Decor & graphics"), ("frame", "Frames & transitions")]


def fx_reference(meta, path):
    """reference/vibe-fx.md: every effect with when to use it, what it needs and its params (read by the edit skill)."""
    L = ["# VIBE FX catalog (Vibe Editor Pro)", "",
         f"{len(meta)} premium effects. Event: `{{\"type\": \"fx\", \"effect\": \"<id>\", \"at\": \"<phrase>\", \"dur\": 1.2, "
         "\"params\": {…}}`. Rules and options: `edit-plan.md` → *VIBE FX premium pack*.", "",
         "**needs**: `cut` AI person cut-out · `head` follows the head · `plate` rebuilds the empty set behind the person · "
         "— = works on any shot. **params**: change only what the video needs; omitted keys keep the defaults shown.", ""]
    for c, title in CATS:
        rows = sorted((k, m) for k, m in meta.items() if m["cat"] == c)
        if not rows:
            continue
        L += [f"## {title} ({len(rows)})", "", "| effect | what the viewer sees · when to use | needs | params (defaults) |", "|---|---|---|---|"]
        for k, m in rows:
            desc = (m["desc"] + " · *" + m["use"] + "*").replace("|", "/").replace("\n", " ")
            pr = json.dumps(m.get("params") or {}, ensure_ascii=False).replace("|", "\\|") if m.get("params") else "—"
            L.append(f"| `{k}` | **{m['name']}**: {desc} | {', '.join(m.get('needs') or []) or '—'} | `{pr}` |"
                     if pr != "—" else f"| `{k}` | **{m['name']}**: {desc} | {', '.join(m.get('needs') or []) or '—'} | — |")
        L.append("")
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(L))


def zip_dir(src, out):
    if os.path.exists(out):
        os.remove(out)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for root, _, files in os.walk(src):
            for f in sorted(files):
                p = os.path.join(root, f)
                z.write(p, os.path.relpath(p, os.path.dirname(src)))
    return os.path.getsize(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fx-src", default=os.path.normpath(os.path.join(PLUG, "..", "effects-lab")))
    ap.add_argument("--only", choices=["pro", "standard"])
    ap.add_argument("--license", choices=["lemonsqueezy", "gumroad"], help="require a licence key from this store (Pro)")
    ap.add_argument("--store-id", help="Lemon Squeezy store id")
    ap.add_argument("--product-id", help="Lemon Squeezy product id (number) or Gumroad product id")
    ap.add_argument("--buy-url", help="product page shown when a key is missing or invalid")
    ap.add_argument("--max-devices", type=int, help="Gumroad: computers per key (Lemon Squeezy: set the limit in the store)")
    a = ap.parse_args()
    manifest = json.load(open(os.path.join(PLUG, ".claude-plugin", "plugin.json")))
    v = manifest["version"]
    os.makedirs(DIST, exist_ok=True)
    if a.only != "pro":
        d = os.path.join(DIST, "standard", "vibe-editor")
        copy_tree(d, with_fx=False)
        m = dict(manifest)
        m["description"] = re.sub(r"\s*VIBE FX.*$", "", m["description"])
        json.dump(m, open(os.path.join(d, ".claude-plugin", "plugin.json"), "w"), indent=2)
        size = zip_dir(d, os.path.join(DIST, f"vibe-editor-{v}.zip"))
        print(f"standard: dist/vibe-editor-{v}.zip ({size / 1e6:.1f} MB)")
    if a.only != "standard":
        d = os.path.join(DIST, "pro", "vibe-editor")
        copy_tree(d, with_fx=True)
        web = os.path.join(d, "skills", "edit", "scripts", "vibe_fx", "web")
        n_fx, n_snd = fx_web(a.fx_src, web)
        meta = read_catalog(web)
        json.dump(meta, open(os.path.join(web, "catalog.json"), "w"), indent=1)
        ref = os.path.join(PLUG, "skills", "edit", "reference", "vibe-fx.md")
        fx_reference(meta, ref)                                   # keep the source tree's copy current
        shutil.copy2(ref, os.path.join(d, "skills", "edit", "reference", "vibe-fx.md"))
        lic = os.path.join(d, "skills", "edit", "scripts", "vibe_fx", "license.json")
        if a.license:
            if not a.product_id:
                sys.exit("--license needs --product-id")
            cfg = {"provider": a.license, "product_id": a.product_id, "buy_url": a.buy_url or ""}
            if a.store_id:
                cfg["store_id"] = a.store_id
            if a.max_devices:
                cfg["max_devices"] = a.max_devices
            json.dump(cfg, open(lic, "w"), indent=1)
            print(f"  licence: {a.license} product {a.product_id} (buyers run `activate <key>`)")
        else:
            print("  ! no --license given: this Pro zip works without a key (fine for testing, not for selling)")
        m = dict(manifest)
        m["displayName"] = manifest.get("displayName", "Vibe Editor") + " Pro"
        json.dump(m, open(os.path.join(d, ".claude-plugin", "plugin.json"), "w"), indent=2)
        size = zip_dir(d, os.path.join(DIST, f"vibe-editor-pro-{v}.zip"))
        print(f"pro: dist/vibe-editor-pro-{v}.zip ({size / 1e6:.1f} MB) — {n_fx} effects ({len(meta)} in catalog), {n_snd} sounds")
        if len(meta) != n_fx:
            print("  ! some effects did not register:", sorted(set(os.path.basename(p)[:-3] for p in
                                                                    glob.glob(os.path.join(web, "effects", "*.js"))) - set(meta)))


if __name__ == "__main__":
    main()
