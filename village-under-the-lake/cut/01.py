"""Part 1, The First Light: when the lights come on, and everything you hear."""
from mix import bed, hit, hush, music

LIGHTS = [(9.3, 1)]


def sound(S, E, W):
    ring = S(16) + .15
    return [
        # the lake
        bed("night_lake", 0, S(3), .34, fade=1.2), hit("night_bird", 2.6, .22, pan=-.5), music("dread", 0, S(3), .30, at=2, fade=2),
        hit("bulb_on", S(2) + .50, .42, cut=1.4, low=2600), hit("light_under", S(2) + 1.50, .75), hit("low_note", S(2) + 1.45, .42),
        # who she is, where we are
        bed("room_lantern", S(3), E(3), .22), hit("tick", S(3), .10), bed("wind_dam", S(4), E(4), .34), bed("night_lake", S(4), E(4), .15), bed("insects", S(5), E(5), .16), hit("steps_mud", S(5) + .2, .16),
        music("wonder", S(4), S(7), .20, at=0),
        # Baba
        bed("room_lantern", S(6), E(6), .22), hit("tick", S(6), .16), hit("tick", S(6) + 4, .16), hit("pencil", S(6) + .4, .34), hit("pencil", S(6) + 4.4, .30, cut=3.6),
        bed("room_lantern", S(7), E(7), .18), hit("tick", S(7), .22, cut=1.9), hush(S(7) + 1.95, S(7) + 3.4, .15), hit("low_note", W("vanished"), .55),
        # Rane
        bed("wind_dam", S(8), E(8), .36), music("dread", S(8), S(10), .24, at=10), hit("bulb_on", S(8) + .05, .22, cut=.4),
        bed("night_lake", S(9), E(9), .30), hit("drip", S(9) + .5, .34, pan=.3), hit("drip", S(9) + 1.6, .26, pan=-.2),
        # the chair, the notebook
        bed("room_lantern", S(10), S(13), .22), hit("chair", S(10) + .9, .42), hit("tick", S(10), .10), hit("drawer", S(11) - .15, .34, pan=-.2), hit("page_turn", S(11) + 1.9, .34), hit("page_turn", S(11) + 5.0, .38),
        music("wonder", S(11), S(12), .20, at=12), hit("heart", W("zero", 2) - .1, .30, cut=2.6), hit("page_turn", S(12) - .2, .40), music("dread", S(12), S(14), .38, at=20), hit("low_note", W("lake", 5) if False else S(12) + 5.3, .50),
        # midnight
        bed("room_lantern", S(13), E(13), .14), bed("night_lake", S(13) + 1.5, E(13), .22, fade=1.5), hit("clock_twelve", S(13) + .1, .55, pan=-.3), hit("light_under", S(13) + 6.8, .20),
        bed("bulb_hum", S(14), S(14) + 1.12, .30, fade=.02), bed("insects", S(14), S(14) + 1.12, .14, fade=.03), hit("bulb_on", S(14) + .38, .60, cut=.9), hush(S(14) + 1.12, S(15), .12), bed("night_lake", S(14), S(16), .22),
        hit("bulb_on", S(15) + .85, .36, cut=1.2, low=1800), hit("light_under", S(15) + 1.85, .85), hit("low_note", S(15) + 1.85, .60),
        # the bell
        bed("room_lantern", S(16), E(18), .12), hit("boom", ring, .55), hit("ring", ring, .95), hit("ring", ring + 2.4, .85), hit("ring", ring + 4.8, .85), hit("ring", ring + 7.2, .95, cut=E(18) - ring - 7.2 - .02),
        music("chase", S(16) + .6, E(18) - .05, .30, at=22, fade=.05), hit("heart", S(17), .34, cut=2.2), hit("rise", E(18) - 5.02, .42),
    ]
