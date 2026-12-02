#!/usr/bin/env bash
# one-time setup on a fresh machine before rendering
set -e
apt-get update -qq && apt-get install -y -qq librsvg2-bin ffmpeg fonts-liberation >/dev/null
pip install -q numpy pillow shapely scipy opencv-python-headless
mkdir -p ~/.fonts && cp -n "$(dirname "$0")"/../fonts/*.ttf ~/.fonts/ 2>/dev/null || true
fc-cache -f >/dev/null
echo "setup ok"
