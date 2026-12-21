#!/usr/bin/env bash
# Build the whole SOUND FX bundle: render every sound, write the docs + library page, zip it.
# Needs Python 3 with numpy + scipy, and ffmpeg.  (QA sheets also need matplotlib.)
set -euo pipefail
cd "$(dirname "$0")"
OUT="dist/SOUND FX"
VER=$(python3 -c "import sys; sys.path.insert(0,'engine'); import build; print(build.VERSION)")
rm -rf "$OUT" dist/site
python3 engine/build.py --out "$OUT"
cp bundle/README.txt bundle/LICENSE.txt "$OUT/"
python3 engine/make_library.py "$OUT" dist/site
(cd dist && rm -f "SOUND-FX-v$VER.zip" && zip -qr -9 "SOUND-FX-v$VER.zip" "SOUND FX")
echo "built dist/SOUND-FX-v$VER.zip ($(du -h "dist/SOUND-FX-v$VER.zip" | cut -f1))"
if python3 -c "import matplotlib" 2>/dev/null; then python3 engine/qa_sheet.py "$OUT" dist/qa >/dev/null && echo "QA sheets in dist/qa"; fi

# Claude plugin: plugin source + the library (MP3s, catalog, offline library page)
rm -rf dist/plugin && mkdir -p dist/plugin
cp -r plugin/sound-fx dist/plugin/
LIBDIR="dist/plugin/sound-fx/skills/add/library"
mkdir -p "$LIBDIR"
cp -r dist/site/mp3 dist/site/sounds.json "$LIBDIR/"
cp dist/site/index.html "$LIBDIR/Sound Library.html"
cp bundle/LICENSE.txt "$LIBDIR/"
find dist/plugin -name "__pycache__" -prune -exec rm -rf {} +
(cd dist/plugin/sound-fx && rm -f "../../sound-fx-plugin-v$VER.zip" && zip -qr -9 "../../sound-fx-plugin-v$VER.zip" . -x "*.DS_Store" -x "*__pycache__*")
echo "built dist/sound-fx-plugin-v$VER.zip ($(du -h "dist/sound-fx-plugin-v$VER.zip" | cut -f1))"
