"""Part 7, Ten Locked Doors: everything you hear. No new light comes on in this part, so the counter stays away."""
from mix import bed, hit, hush, music

LIGHTS = []


def sound(S, E, W):
    drops = [hit("drip", S(1) + at, gain, pan=-.15) for at, gain in ((.10, .42), (.92, .50), (2.47, .46), (4.02, .52))]
    return drops + [
        # the ribbon
        bed("house_drips", 0, E(1), .30, fade=.4), music("dread", 0, S(2) + .5, .34, at=4, fade=.8), hit("low_note", .02, .50), hit("heart", W("vanished") - .1, .30, cut=1.5), hit("cloth", S(1) + 2.9, .12),
        # the prints
        bed("dawn_birds", S(2), S(4) + .4, .28), bed("night_lake", S(2), E(2), .22), hit("anklet", S(2) + 1.1, .13, pan=.4), music("wonder", S(2), S(4), .22, at=8),
        # the road
        hit("steps_run", S(3), .42, cut=2.5), hit("breath", S(3) + .2, .34, cut=2.3), hit("jeep", S(4) + 1.42 - 5.0, .74, pan=-.15), bed("road_morning", S(3), S(7), .30), hit("steps_mud", S(4) + 2.9, .24, pan=-.4, cut=1.6), hit("breath", S(4) + 2.4, .24, cut=2.2),
        hit("cloth", S(5) + .8, .14), music("dread", S(5), S(7) + .9, .26, at=14, fade=1), hit("low_note", W("strangely") - .1, .46), hit("steps_mud", S(6) + 3.0, .20, cut=1.4),
        # daylight: all the small sounds stop
        hit("steps_mud", S(7) + .05, .30, cut=1.25), bed("grey_wind", S(7), S(14), .30, fade=.8), hush(S(7) + 1.35, S(7) + 2.75, .12), hit("low_note", S(7) + 1.45, .70),
        music("dread", S(8), S(12), .34, at=18), hit("padlock", W("locks") - .25, .20, cut=.7, pan=.2), hit("house_wood", S(8) + .1, .16, cut=2.0, pan=-.4), hit("cloth", W("growing") - .5, .16),
        hit("crow", S(9) + .15, .42, pan=.3), hit("steps_mud", S(10) + .5, .12, cut=1.2, pan=.3), hit("low_note", W("nobody") - .1, .42), hit("night_lake", S(11), .16, cut=3.0), hit("crow", S(11) + 1.9, .15, pan=-.5, low=2600), hit("low_note", W("came", 3), .40),
        # the stove
        hit("steps_run", S(12) + .95, .52, cut=2.5), hit("breath", S(12) + 2.4, .38, cut=2.7), hit("steps_mud", S(12) + 3.7, .34, cut=.6), hit("cloth", S(12) + 3.3, .22), music("wonder", S(12) + 3.0, S(14), .28, at=20, fade=1), hit("low_note", W("cold") - .05, .34),
        # number six
        hit("break_door", S(14) + .27, .95, cut=1.6), hit("wood_door", S(14) + .95, .20, cut=1.5), hit("boom", S(14) + .84, .30), bed("house_wood", S(14) + .8, E(15), .16), hit("cloth", S(14) + 1.4, .24), hit("cloth", S(14) + 3.0, .14),
        music("dread", S(14) + 1.8, E(15) - .7, .28, at=26, fade=1.2), hush(W("line") + .35, S(16) - .05, .10), hit("marbles", W("seven") + .05, .30), hit("heart", W("seven") - .55, .36, cut=2.6),
        hit("breath", S(16), .34, cut=2.2), bed("grey_wind", S(16), S(19), .26, fade=.4), hit("heart", S(16) + .1, .22, cut=2.2),
        # number ten
        hit("crow", S(17) + .05, .14, pan=-.5, cut=.7, low=3000), music("dread", S(17), S(19) + .4, .40, at=30, fade=.8), bed("bulb_hum", S(18), E(18), .30, fade=.2), hit("wood_door", S(18) + .1, .28, cut=1.6, pan=.2), hit("low_note", W("ten", 4), .60), hit("drip", S(18) + 1.2, .30),
        bed("room_lantern", S(19), S(23) + 2.6, .15), music("wonder", S(19), S(22), .32, at=2, fade=1.2), hit("steps_stone", S(19) + .2, .22, cut=2.2), hit("house_wood", S(19) + 3.4, .12, cut=2.4),
        hit("low_note", W("photograph") - .05, .40), hit("anklet", W("anklets") - .12, .62, pan=.15),
        hit("cloth", S(22) + .1, .22), hit("paper_fold", S(22) + .55, .34, cut=1.5), hit("breath", S(22) + 2.0, .18, cut=2.4), music("dread", S(22), E(23) - .7, .30, at=8, fade=.5), hit("heart", S(22) + 2.9, .34, cut=1.6),
        # the name
        hush(S(23) - .15, E(23), .14), hit("heart", S(23) + .9, .50, cut=1.7), hit("cloth", S(23) + 1.75, .34, cut=1.2), hit("boom", S(23) + 2.68, .70), hit("low_note", S(23) + .1, .52),
    ]
