"""Part 3, Forty Feet Down: when the lights come on, and everything you hear."""
from mix import bed, hit, hush, music

LIGHTS = [(5.0, 2), (14.0, 3)]


def sound(S, E, W):
    return [
        # one goes out, one comes on
        bed("night_lake", 0, S(2), .34, fade=.4), bed("bulb_hum", 0, .78, .30, fade=.03), hit("bulb_on", .72, .60, cut=.9, pan=-.4), hit("light_under", 1.45, .85), hit("low_note", 1.45, .50),
        hit("bulb_on", 3.33, .46, cut=.9, pan=-.3), hit("light_under", 4.85, .80, pan=.2), hit("low_note", 4.85, .40), music("dread", 0, S(4), .30, at=2, fade=1.5),
        # the telephone
        bed("room_lantern", S(2), E(2), .20), hit("ring", S(2) + .06, .75, cut=1.5), hit("tick", S(2) + 1.8, .10, cut=3.6), hit("phone_water", S(2) + 1.6, .22, cut=4.0), hit("drip", S(2) + 3.72, .50),
        # night three
        bed("night_lake", S(3), E(3), .32), bed("wind_dam", S(3), E(3), .16), hit("bulb_on", S(3) + .33, .50, cut=.9, pan=-.4), hit("light_under", S(3) + 1.1, .85), hit("low_note", S(3) + 1.1, .45),
        bed("room_lantern", S(4), E(4), .16), hit("breath", S(4) + .1, .20, cut=2.2), hit("heart", S(4) + .2, .28, cut=2.2),
        # the stairs, the last step
        bed("night_lake", S(5), E(7), .40), bed("wind_dam", S(5), E(6), .24), hit("rope", S(5) + .3, .10, cut=1.2), music("wonder", S(5) + 1.5, S(8) + .3, .16, at=4, fade=2),
        hit("steps_stone", S(6) + .55, .42, cut=1.35), hit("drip", S(6) + 2.6, .26, pan=.3), hit("heart", S(6) + 2.2, .22, cut=2.4),
        # the boat
        hit("rope", S(7) + .2, .50, cut=2.0), hit("rope", S(7) + 2.7, .42, cut=1.9), hit("house_wood", S(7) + 1.4, .16, cut=1.6),
        # over the stars: only the oars
        bed("oars", S(8), S(9) + 1.0, .46, fade=.5), bed("night_lake", S(8), S(8) + 3.2, .16, fade=1.6), hit("night_bird", S(8) + 1.6, .12, pan=.6), music("wonder", S(8) + 3.6, S(10), .30, at=16, fade=2.4),
        hit("light_under", S(9) + 1.3, .40), hit("low_note", S(9) + 2.6, .50), bed("under_water", S(9) + 1.3, S(10), .18, fade=1.2),
        # the street
        hit("splash_deep", S(10) - .10, .34, cut=2.5, low=1400), bed("under_water", S(10), E(12), .46, fade=.4), bed("oars", S(10), E(10), .16, low=420), hit("bubbles", S(10) + 1.2, .22, pan=.3, cut=2.5), music("dread", S(10), S(15), .34, at=20, fade=1.5),
        hit("bubbles", S(11) + 1.9, .16, pan=-.4, cut=2), hit("iron_door", S(11) + 2.4, .08, cut=2.2, low=500), hit("light_under", S(12) + .5, .30, pan=.4), hit("light_under", S(12) + 2.5, .30, pan=-.4), hit("light_under", S(12) + 4.6, .34, pan=-.2),
        # she leans over
        bed("night_lake", S(13), E(13), .30), hit("house_wood", S(13) + .1, .40, cut=1.6), hit("cloth", S(13) + .3, .22, cut=1.2),
        # the man in house one
        bed("under_water", S(14), S(17) + .1, .44, fade=.4), hit("hum_down", S(14) + .1, .20, cut=3.5), hit("low_note", W("man"), .55), hit("bubbles", S(14) + 5.6, .14, pan=.3, cut=1.6),
        bed("under_water", S(15), S(17), .20, fade=.8, low=160), hit("paper_fold", S(15) + 1.2, .12, cut=2.0, low=900), hit("heart", S(15) + 2.0, .22, cut=3.4), hit("boom", S(16) + .02, .48, cut=1.5),
        # the page: no sound at all
        hush(S(17), S(18) + 1.5, .0),
        # he looks up
        bed("under_water", S(18) + 1.2, S(19), .40, fade=.6), hit("rise", E(18) - 5.0, .55), hit("heart", S(18) + 2.8, .30, cut=3.7), music("dread", S(18) + 1.6, E(18), .46, at=34, fade=1.2),
        # straight at me
        hush(S(19) + .02, S(19) + .5, .0), hit("boom", S(19), .85), hit("heart", S(19) + .35, .70, cut=1.4), bed("under_water", S(19) + .4, E(21), .42, fade=.2),
        hit("paper_fold", S(20) + .3, .50, cut=1.3, low=2600), hit("chair", S(20) + 1.8, .46, cut=1.3, low=1500), hit("cloth", S(20) + 1.9, .24, cut=1.2, low=1200), music("chase", S(20), E(21) - .05, .24, at=22, fade=.05),
        hit("wood_bolt", S(21) + .12, .50, cut=.7, low=2200), hit("wood_door", S(21) + .42, .85, cut=2.7, low=2600), hit("light_under", S(21) + .8, .55), hit("low_note", S(21) + .9, .55), hit("heart", S(21) + .5, .40, cut=2.6),
    ]
