#!/usr/bin/env bash
# Downloads every place and object the ten reels use.   tools/all.sh
cd "$(dirname "$0")/.."
printf '%s\n' "pool -101" "ballroom 0" "goegap_road 345" "brown_photostudio_02 40" "secluded_beach 15" "ferndale_studio_12 255" "snowy_forest_path_01 330" "old_hall 75" "small_empty_room_3 25" "lakeside_night 0" "teufelsberg_inner 245" "piazza_san_marco 40" "reading_room 40" | xargs -P 3 -L1 python3 -I tools/fetch.py place
for m in rubber_duck_toy marble_bust_01 television_02 Television_01 Camera_01 dutch_ship_large_01 alarm_clock_01 boombox chess_set classic_laptop vintage_oil_lamp brass_diya_lantern WoodenTable_01 fern_02 shrub_02 flower_gazania flower_empodium moss_01 pine_sapling_small rock_moss_set_01; do echo $m; done | xargs -P 6 -I{} python3 -I tools/fetch.py model {} 2k
