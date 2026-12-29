#!/usr/bin/env bash
# Everything one reel needs, downloaded or computed.   tools/get.sh duck ship
set -e; cd "$(dirname "$0")/.."; [ -d node_modules/three ] || npm i --no-audit --no-fund >/dev/null; mkdir -p assets/sim assets/film
place(){ [ -f "assets/places/$1/bg.bin" ] || python3 -I tools/fetch.py place "$1" "$2" | cut -c1-70; }
model(){ for m in "$@"; do [ -f "assets/models/$m/$m.gltf" ] || python3 -I tools/fetch.py model "$m" 2k | cut -c1-70; done; }
for s in "$@"; do case $s in
	duck) place pool -101; model rubber_duck_toy;;
	bust) place ballroom 0; model marble_bust_01;;
	tvs) place goegap_road 345; model television_02; F=/mnt/project-files/vibe-3d-animator/threejs
		for x in "whale 4.2" "rickshaw 4.9" "bazaar 4.6" "duel 2.4"; do set -- $x; [ -f assets/film/$1/060.jpg ] && continue; mkdir -p assets/film/$1; ffmpeg -v error -y -ss $2 -i $F/$1-web.mp4 -t 2.6 -vf "fps=24,crop=iw:iw*1.5,scale=384:576" -q:v 3 assets/film/$1/%03d.jpg; done;;
	camera) place brown_photostudio_02 40; place secluded_beach 15; place ferndale_studio_12 62; place snowy_forest_path_01 330; [ -d assets/models/Camera_01 ] || { model Camera_01; python3 tools/unbrand.py; };;
	ship) place old_hall 18; model dutch_ship_large_01 rubber_duck_toy;;
	clocks) place small_empty_room_3 25; model alarm_clock_01; node tools/flood.mjs >/dev/null;;
	lamps) place lakeside_night -38;;
	boombox) place dresden_station_night 313; model boombox;;
	chess) place piazza_san_marco 44; place goegap_road 345; model chess_set; node tools/pawns.mjs >/dev/null;;
	laptop) place reading_room 47; model WoodenTable_01 classic_laptop fern_02 flower_gazania flower_empodium;;
esac; done
