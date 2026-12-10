"""Build the VIBE FX plugin from this folder.

    python3 tools/build.py                 -> plugin web files + catalog + references, then dist/vibe-fx-<v>.zip
    python3 tools/build.py --web-only      -> only refresh plugin/skills/edit/scripts/vibe_fx/web (for local testing)
    options: --include beta                also ship effects the QA pass marked "beta" (default: ready + beta, never "fail")
             --license lemonsqueezy|gumroad --product-id … [--store-id …] [--buy-url …] [--max-devices N]

Sources (the single source of truth for every effect):
    packs/<pack>/pack.json     name, mood, accent, the backdrop it was designed for
    packs/<pack>/theme.css     the pack's design tokens (colours, surfaces, type)
    packs/<pack>/effects/*.js  one file per effect (FX.def(...)), see docs/AUTHORING.md
    engine/runtime.js          the shared runtime (reels + edit mode on any footage)
    assets/fonts, assets/sfx   shared fonts and the sound kit
    tools/qa/status.json       QA result per effect from tools/fx_check.py (ready / beta / fail)

The plugin gets web/ = engine/runtime.js, themes/<pack>.css, effects/<id>.js, assets/, packs.json, catalog.json,
and two references for Claude: reference/vibe-fx.md (how to choose) and reference/fx-index.md (one line per effect).
"""
import argparse
import glob
import json
import os
import re
import shutil
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLUG = os.path.join(ROOT, "plugin")
SCRIPTS = os.path.join(PLUG, "skills", "edit", "scripts")
WEB = os.path.join(SCRIPTS, "vibe_fx", "web")
REF = os.path.join(PLUG, "skills", "edit", "reference")
DIST = os.path.join(ROOT, "dist")
STATUS = os.path.join(ROOT, "tools", "qa", "status.json")
PACK_ORDER = ["noir", "studio", "creative-studio", "lounge", "pink", "purple", "red"]
CATS = [("person", "Person · AI cut-out"), ("camera", "Camera & video"), ("text", "Text & titles"), ("ui", "UI mockups"),
        ("data", "Data & infographics"), ("decor", "Decor & graphics"), ("frame", "Frames & transitions")]
CATALOG_URL = "https://claude.ai/artifact/LQHfWVGg1RyTqTddK24x8h"


def load_packs():
    out = {}
    for k in PACK_ORDER:
        p = json.load(open(os.path.join(ROOT, "packs", k, "pack.json"), encoding="utf-8"))
        p["effects"] = sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(ROOT, "packs", k, "effects", "*.js")))
        out[k] = p
    return out


def load_status():
    if os.path.exists(STATUS):
        return json.load(open(STATUS, encoding="utf-8"))
    return {}


def build_web(packs, include):
    status = load_status()
    if os.path.exists(WEB):
        shutil.rmtree(WEB)
    for d in ("engine", "themes", "effects", "assets/fonts", "assets/sfx"):
        os.makedirs(os.path.join(WEB, d), exist_ok=True)
    shutil.copy2(os.path.join(ROOT, "engine", "runtime.js"), os.path.join(WEB, "engine", "runtime.js"))
    sounds, skipped = set(), []
    for k, p in packs.items():
        shutil.copy2(os.path.join(ROOT, "packs", k, "theme.css"), os.path.join(WEB, "themes", k + ".css"))
        keep = []
        for eid in p["effects"]:
            st = (status.get(eid) or {}).get("status", "ready")
            if st == "fail" or (st == "beta" and "beta" not in include):
                skipped.append((eid, st))
                continue
            src = os.path.join(ROOT, "packs", k, "effects", eid + ".js")
            shutil.copy2(src, os.path.join(WEB, "effects", eid + ".js"))
            body = open(src, encoding="utf-8").read()
            m = re.search(r"sfx:\s*(\[.*?\]\]|\[\])", body, re.S)
            if m:
                sounds |= set(re.findall(r'\["([a-z0-9-]+)"', m.group(1)))
            keep.append(eid)
        p["effects"] = keep
    for f in glob.glob(os.path.join(ROOT, "assets", "fonts", "*")):
        shutil.copy2(f, os.path.join(WEB, "assets", "fonts", os.path.basename(f)))
    missing = []
    for s in sorted(sounds):
        f = os.path.join(ROOT, "assets", "sfx", s + ".wav")
        if os.path.exists(f):
            shutil.copy2(f, os.path.join(WEB, "assets", "sfx", s + ".wav"))
        else:
            missing.append(s)
    if missing:
        print("  ! sounds referenced but missing:", ", ".join(missing))
    json.dump(packs, open(os.path.join(WEB, "packs.json"), "w", encoding="utf-8"), indent=1)
    if skipped:
        print(f"  left out {len(skipped)} effect(s) by QA status:", ", ".join(f"{e} ({s})" for e, s in skipped[:12]),
              "…" if len(skipped) > 12 else "")
    return sum(len(p["effects"]) for p in packs.values()), len(sounds) - len(missing)


def read_catalog():
    sys.path.insert(0, SCRIPTS)
    from vibe_fx import bridge
    bridge.packs.cache_clear()
    meta = bridge.build_catalog(WEB)
    status = load_status()
    for k, m in meta.items():
        st = status.get(k) or {}
        m["status"] = st.get("status", "ready")
        if st.get("note"):
            m["note"] = st["note"]
    return meta


def write_refs(meta, packs):
    """reference/vibe-fx.md (how to choose, per pack + category) and reference/fx-index.md (every effect, one line)."""
    n = len(meta)
    L = ["# VIBE FX: choosing effects", "",
         f"{n} premium effects in {len(packs)} colour packs. Event: `{{\"type\": \"fx\", \"effect\": \"<id>\", \"at\": \"<phrase>\", "
         "\"dur\": 1.2, \"params\": {…}, \"accent\": \"match\"}}`. Options and rules: `edit-plan.md` → *VIBE FX*.", "",
         f"Browse with previews: the VIBE FX Effects Library ({CATALOG_URL}). Find effects here with "
         "`list fx --find <word>`, `list fx --cat <cat> --pack <pack>`, `list fx --id <id>`, or grep `fx-index.md`.", "",
         "## 1. Match the footage first", "",
         "Run `fx-match <job folder or video>` once per video. It prints the footage colour, the packs ranked by how close "
         "their designed backdrop is, and the accent that `\"accent\": \"match\"` (the default) will use. "
         "Pick most effects from the **top 2 packs**; `noir` (dark glass, ivory type) also sits well on most dark or busy footage. "
         "Light packs (`studio`, `pink`) want light footage; dark packs (`noir`, `red`, `purple`, `lounge`) want dark or mid footage.", "",
         "| pack | name | designed for | look | accent | effects |", "|---|---|---|---|---|---|"]
    for k, p in packs.items():
        L.append(f"| `{k}` | {p['name']} | {p['backdrop']['desc']} | {p['mood']} | #{p['accent']} | {len(p['effects'])} |")
    L += ["", "## 2. Pick by what is being said", "",
          "- a number or money → data effects (counters, gauges, charts) · an app, search, DM or AI prompt → UI effects",
          "- a list → checklist / cascade effects · one big word → text effects (`params.word`) · a reveal → camera / frame effects",
          "- an ending or exit → person effects that remove or transform the speaker (need a clear, full person in shot)",
          "- 2–5 effects per 15–30 s reel, each 1–2 s on the phrase it illustrates, ≥1.5 s apart.", "",
          "**needs**: `cut` AI person cut-out · `head` follows the head · `plate` rebuilds the empty room behind the person · "
          "none = works on any shot (screen recordings, b-roll, no person). Effects with `cut`/`plate` want one person, "
          "clearly visible, not cropped at the head.", "",
          "**params**: put the speaker's own words in (titles, numbers, app text). Omitted keys keep the defaults in `fx-index.md`.", "",
          "## 3. Counts", "", "| category | " + " | ".join(packs) + " | all |", "|---|" + "---|" * (len(packs) + 1)]
    for c, title in CATS:
        row = [sum(1 for m in meta.values() if m["cat"] == c and m.get("pack") == k) for k in packs]
        L.append(f"| {title} | " + " | ".join(str(x) for x in row) + f" | {sum(row)} |")
    beta = sorted(k for k, m in meta.items() if m.get("status") == "beta")
    if beta:
        L += ["", f"**Beta** ({len(beta)}): rendered fine on test footage but lean on the original reel's framing; "
                   "check them in the preview stills: " + ", ".join(f"`{b}`" for b in beta)]
    open(os.path.join(REF, "vibe-fx.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")

    I = ["# VIBE FX index: every effect, one line", "",
         "`id` · Name · category · pack · needs · params (defaults) · when to use. Full details: `list fx --id <id>`.", ""]
    for k, p in packs.items():
        rows = sorted(((e, meta[e]) for e in p["effects"] if e in meta), key=lambda x: (x[1]["cat"], x[0]))
        I += [f"## {p['name']} (`{k}`, {len(rows)}): {p['backdrop']['desc']}", ""]
        for e, m in rows:
            pr = json.dumps(m.get("params") or {}, ensure_ascii=False) if m.get("params") else "—"
            if len(pr) > 160:
                pr = pr[:157] + "…"
            use = re.sub(r"\s+", " ", m.get("use") or "")[:150]
            beta = " · beta" if m.get("status") == "beta" else ""
            I.append(f"- `{e}` · {m['name']} · {m['cat']} · {', '.join(m.get('needs') or []) or '—'} · {pr} · {use}{beta}")
        I.append("")
    open(os.path.join(REF, "fx-index.md"), "w", encoding="utf-8").write("\n".join(I))


def zip_plugin(version, license_cfg):
    stage = os.path.join(DIST, "stage", "vibe-fx")
    if os.path.exists(stage):
        shutil.rmtree(stage)
    for root, dirs, files in os.walk(PLUG):
        dirs[:] = [d for d in dirs if d not in ("__pycache__", ".git", "dist")]
        rel = os.path.relpath(root, PLUG)
        for f in files:
            if f in (".DS_Store", ".gitignore", "license.json") or f.endswith(".pyc"):
                continue
            os.makedirs(os.path.join(stage, rel), exist_ok=True)
            shutil.copy2(os.path.join(root, f), os.path.join(stage, rel, f))
    if license_cfg:
        json.dump(license_cfg, open(os.path.join(stage, "skills", "edit", "scripts", "vibe_fx", "license.json"), "w"), indent=1)
    out = os.path.join(DIST, f"vibe-fx-{version}.zip")
    if os.path.exists(out):
        os.remove(out)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for root, _, files in os.walk(stage):
            for f in sorted(files):
                p = os.path.join(root, f)
                z.write(p, os.path.relpath(p, os.path.dirname(stage)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--web-only", action="store_true")
    ap.add_argument("--include", default="beta", help="comma list of extra QA statuses to ship (default: beta)")
    ap.add_argument("--license", choices=["lemonsqueezy", "gumroad"])
    ap.add_argument("--store-id")
    ap.add_argument("--product-id")
    ap.add_argument("--buy-url")
    ap.add_argument("--max-devices", type=int)
    a = ap.parse_args()
    packs = load_packs()
    n_fx, n_snd = build_web(packs, set(a.include.split(",")))
    meta = read_catalog()
    json.dump(meta, open(os.path.join(WEB, "catalog.json"), "w", encoding="utf-8"), indent=1)
    write_refs(meta, packs)
    print(f"web: {n_fx} effects ({len(meta)} registered), {n_snd} sounds, {len(packs)} packs")
    if len(meta) != n_fx:
        print("  ! did not register:", sorted(set(e for p in packs.values() for e in p["effects"]) - set(meta)))
    if a.web_only:
        return
    v = json.load(open(os.path.join(PLUG, ".claude-plugin", "plugin.json")))["version"]
    lic = None
    if a.license:
        if not a.product_id:
            sys.exit("--license needs --product-id")
        lic = {"provider": a.license, "product_id": a.product_id, "buy_url": a.buy_url or ""}
        if a.store_id:
            lic["store_id"] = a.store_id
        if a.max_devices:
            lic["max_devices"] = a.max_devices
    else:
        print("  ! no --license: this zip works without a key (fine for testing, not for selling)")
    os.makedirs(DIST, exist_ok=True)
    out = zip_plugin(v, lic)
    print(f"zip: {os.path.relpath(out, ROOT)} ({os.path.getsize(out) / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
