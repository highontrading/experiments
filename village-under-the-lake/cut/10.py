"""Part 10, The Tenth Lamp: when the lights come on, and everything you hear."""
from mix import bed, hit, hush, music

LIGHTS = [(89.0, 9), (94.85, 10)]


def sound(S, E, W):
    lamps = [hit("bulb_on", S(26) + .22 + .205 * i - .86, .34 - .012 * i, pan=(-.5, .5)[i % 2] * (1 - i / 9), low=2400) for i in range(9)]
    return [
        # under water: the storm is far above, his hand lets go
        bed("under_water", 0, E(2), .50, fade=.5), hit("splash_deep", 0, .60), hit("thunder_near", .05, .40, low=500), hit("thunder_near", 2.55, .42, low=420), hit("bubbles", .5, .34, pan=-.2),
        hit("heart", 1.0, .40, cut=4.8), hit("cloth", 1.5, .26, low=1500), hit("low_note", 2.5, .45), music("dread", 0, S(2) + 1, .30, at=6, fade=1.2),
        hit("bubbles", S(2) + .3, .30, pan=.3), hit("light_under", S(2) + 1.2, .42), music("wonder", S(2), E(2), .24, at=0, fade=1.2),
        # and then nothing, and one breath
        hush(S(3), S(3) + 1.5, .0), hit("breath", S(3) + 1.30, .30, cut=1.0, low=3200), bed("village_night", S(3) + 1.5, E(3), .10, fade=1.2),
        # the street, whole
        bed("village_night", S(4), E(8), .15, fade=.8), bed("tunnel_water", S(4), E(8), .07, low=900), music("wonder", S(4), E(8), .27, at=5, fade=1.8),
        hit("cloth", S(5) + 1.0, .16, pan=.2), hit("marbles", S(5) + 2.2, .13, pan=.3, cut=1.4), hit("light_under", S(6) + .2, .26), hit("anklet", S(7) - .5, .16, pan=.2, cut=1.6), hit("heart", S(7) + .3, .22, cut=2.4),
        # dinner
        bed("house_wood", S(9), E(14), .13), bed("room_lantern", S(9), S(14) + .8, .14), hit("plate", S(9) + .35, .28, pan=.1), hit("anklet", S(9) + 2.95, .50, cut=1.7),
        music("wonder", S(9), E(12), .20, at=22, fade=2), hit("cloth", S(10) + .3, .18), hit("cloth", S(11) - .9, .12), hit("tick", S(10), .07), hit("cloth", S(12) + .3, .12),
        # the lamp she kept
        music("theme", S(13), S(14) + .76, .26, at=0, fade=.9), hit("breath", S(14) + .26, .12, cut=.75, low=1500), hush(S(14) + .95, E(14), .14), hit("hum_down", S(14) + .82, .40), hit("low_note", S(14) + 1.0, .30),
        # one torch, far above
        bed("under_water", S(15), E(16), .42, fade=.8), hit("bulb_on", S(15) + 1.15 - .86, .42, low=1400), hit("light_under", S(15) + 1.2, .34), hit("oars", S(15) + 1.6, .20, cut=3.6, low=700), hit("heart", W("Baba") - .2, .32, cut=2.0),
        hit("anklet", S(16) - .55, .40, pan=-.15, cut=1.3), hit("anklet", S(16) + 1.15, .14, pan=.15, cut=1.3), hit("bubbles", S(16) + .8, .32), music("theme", S(16) - .4, E(16), .42, at=2, fade=.7), hit("rise", E(16) - 4.0, .13, cut=4.0),
        # morning
        bed("dawn_birds", S(17), E(17), .20, fade=.25), bed("wind_dam", S(17), E(17), .12), music("wonder", S(17), E(18), .16, at=0, fade=1.2),
        # the watchman
        bed("room_lantern", S(18), E(20), .20), hit("tick", S(18), .12), hit("pencil", S(18) + .05, .13, cut=1.1), bed("night_lake", S(18), E(20), .07),
        bed("phone_water", S(19), S(19) + 3.4, .10, low=1600), hit("tick", S(19), .09), music("wonder", S(19), S(20) + .2, .20, at=11, fade=1.0), hush(S(20) + .3, E(20), .30), hit("tick", S(20) - .45, .24, cut=2.55),
        # nine
        bed("night_lake", S(21), E(21), .34), hit("light_under", S(21) + .1, .34), bed("room_lantern", S(22), E(22), .18), bed("night_lake", S(22), E(22), .08), hit("anklet", S(22) + .20, .46, cut=1.8),
        # and one more
        bed("night_lake", S(23), E(23), .32), music("dread", S(23), S(26) + .3, .34, at=20, fade=.8), hush(S(23) + 1.35, S(23) + 1.85, .10), hit("bulb_on", S(23) + 1.62 - .86, .24, cut=1.05), hit("low_note", S(23) + 1.75, .62, low=420), hit("heart", S(23) + 3.0, .34, cut=2.0),
        # from door to door
        bed("under_water", S(24), E(26), .40, fade=.3), hit("steps_mud", S(24) + .1, .38, cut=3.2, low=1500), hit("chain", S(24) + 1.4, .08, cut=1.2, low=900),
        hush(S(25), S(25) + 1.15, .35), hit("knock_three", S(25) + .12, .95, cut=1.02), hit("boom", S(25) + .84, .30),
        *lamps, hush(S(26) + 1.95, E(26) + .02, .12), hit("knock_three", S(26) + 2.12, .85, pan=.05, cut=1.0),
    ]
