"""Part 4, The List: when the fourth light comes on, and everything you hear."""
from mix import bed, hit, hush, music

LIGHTS = [(61.9, 4)]


def sound(S, E, W):
    ring = S(21) + 2.28
    return [
        # under the lake, the door
        bed("under_water", 0, E(1), .42, fade=.5), hit("light_under", .05, .55), hit("oars", .5, .26, low=700), hit("oars", 4.2, .20, low=600), hit("bubbles", 3.4, .22, pan=-.4), music("dread", 0, E(1), .34, at=4, fade=1.5),
        hit("wood_door", W("opened") - .55, .52, low=1500, pan=-.2), hit("low_note", W("opened") + .35, .55),
        # turning in the dark
        bed("night_lake", S(2), E(2), .32, fade=.25), hit("breath", S(2) + .1, .42, cut=2.3), hit("oars", S(2) + .4, .26, cut=2.0), hit("heart", S(2), .30, cut=2.5),
        # morning on the dam
        bed("grey_wind", S(3), E(5), .34, fade=.4), bed("wind_dam", S(3), E(3), .20), hit("crow", S(3) + .7, .20, pan=.6), hit("crow", S(5) + 1.0, .14, pan=-.6), music("dread", S(4) + 1.2, E(7), .27, at=30, fade=2),
        hit("low_note", W("grey") - .1, .42), hit("cloth", S(4) + 1.6, .18), hit("tick", S(4) + 2.75, .13),
        # the wind drops, he comes closer
        bed("grey_wind", S(6), S(6) + 1.5, .20, fade=.5), hush(S(6) + 1.4, S(7), .35), hit("cloth", S(6) + .9, .15),
        hit("cloth", S(7) + .2, .34), hit("heart", S(7) + .3, .48, cut=E(7) - S(7) - .3), bed("wind_dam", S(7), E(7), .14),
        # chain, lock, key
        bed("grey_wind", S(8), E(8), .22), bed("night_lake", S(8), E(8), .18), hit("chain", S(8) + .02, .42, cut=1.5), hit("padlock", S(8) + .75, .62), hit("cloth", S(8) + 3.1, .30),
        # the falling lake, the storm
        bed("night_lake", S(9), E(9), .26), bed("grey_wind", S(9), E(9), .16), hit("drip", S(9) + .8, .30, pan=.3), hit("drip", S(9) + 2.1, .26, pan=-.3), hit("drip", S(9) + 4.2, .30, pan=.2), music("wonder", S(9), E(9) + .4, .18, at=20),
        bed("grey_wind", S(10), E(11), .36), hit("thunder_far", S(10) + 1.95, .62, pan=-.2), hit("thunder_far", S(10) + 5.3, .48, pan=.2, cut=3.4), music("dread", S(10), E(12), .28, at=52),
        hit("steps_stone", S(11) - .15, .40, cut=1.45), hit("low_note", W("home") + .1, .34),
        bed("room_lantern", S(12), E(12), .22), hit("tick", S(12) + .1, .14), bed("evening_shore", S(12), E(12), .10),
        # night four
        bed("night_lake", S(13), E(13), .32, fade=.2), bed("insects", S(13), S(13) + 1.15, .14, fade=.05), hit("bulb_on", S(13) + 1.12, .66, cut=.8), hit("light_under", S(13) + 1.72, .85), hit("low_note", S(13) + 1.72, .55),
        # the notebook and the pencil
        bed("room_lantern", S(14), E(17), .22), hit("drawer", S(14) - .05, .26, pan=-.2, cut=1.1), hit("page_turn", S(14) + .75, .40), hit("page_turn", W("torn") - .05, .36), hit("tick", S(14) + 1.8, .10), music("wonder", S(14), E(16), .19, at=48),
        hit("tick", S(15) + .4, .12), hit("light_under", S(15) + 1.5, .16),
        hit("pencil", S(16) + 1.1, .52, cut=3.2), hit("pencil", S(16) + 4.2, .50, cut=E(16) - S(16) - 4.25), hit("rise", S(16) + 2.2, .20),
        # ten names
        music("dread", S(17), E(20), .36, at=70, fade=1), hit("low_note", S(17) + 2.95, .30), hit("heart", W("joshi") - .1, .26, cut=2.4), hit("heart", W("three") - .1, .30, cut=2.2),
        bed("night_lake", S(18), E(18), .30, fade=.3), hit("night_bird", S(18) + 1.0, .20, pan=-.5), hit("low_note", W("list") - .05, .55),
        bed("room_lantern", S(19), E(21), .20), hit("cloth", S(19), .12), *[hit("tick", S(19) + .15 + .56 * k, .20) for k in range(1, 5)],
        hit("marbles", S(20) + .1, .40, cut=1.9, pan=.35), hit("low_note", W("chotu") + .1, .42),
        # her own name, the bell
        hit("heart", S(21) + .1, .40, cut=2.2), hit("rise", E(21) - 5.02, .34), hush(S(21) + 1.9, ring, .08), hit("ring", ring, 1.0, cut=E(21) - ring - .02), hit("boom", ring, .55, cut=E(21) - ring - .02),
    ]
