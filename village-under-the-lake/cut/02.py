"""Part 2, Wrong Number: the first light, and everything you hear."""
from mix import bed, hit, hush, music

LIGHTS = [(6.2, 1)]


def sound(S, E, W):
    ring = S(2) + .1
    doors = [S(18) + 1.375 + k / 3 for k in range(6)]
    return [
        # the lake at night: nine bulbs and one light, the bell far away
        bed("night_lake", 0, S(2), .34, fade=.8), music("dread", 0, S(2), .34, at=20, fade=1.5), hit("low_note", .05, .50), hit("light_under", W("light") - .1, .80), hit("ring", S(2) - 2.35, .16, low=1400),
        # the telephone
        bed("room_lantern", S(2), E(4), .18), hit("ring", ring, .95), hit("ring", ring + 2.4, .95, cut=S(3) - ring - 2.4 + .15), hit("heart", S(2) + 1.2, .28, cut=2.2),
        hit("phone_pick", S(3) + .12, .60), hit("cloth", S(3) + .25, .24), hush(S(3) + .45, S(4) + .1, .25),
        # water in the wire, and then somebody
        bed("phone_water", S(4), E(4), .40, fade=1.0), bed("under_water", S(4) + .5, E(5), .16, fade=1.5), hit("drip", S(4) + 3.5, .42, pan=-.2), hit("drip", S(4) + 6.7, .34, pan=-.3), hit("drip", S(4) + 9.6, .30, pan=-.2),
        music("dread", S(4) + 3.5, S(6), .26, at=48, fade=2.5), hit("breath", W("Then") - .7, .30), hit("low_note", W("Then") - .1, .45),
        bed("under_water", S(5), E(5), .42, fade=.25), hit("bubbles", S(5) + 1.0, .26, pan=.4), hit("light_under", S(5) + .1, .34),
        # wrong number
        bed("room_lantern", S(6), E(7), .18), bed("phone_water", S(6), W("tomorrow") + 1.1, .20, fade=.3), hit("breath", S(6) + 1.75, .26),
        hit("phone_pick", S(7) + .72, .34, cut=.35), hit("drip", S(7) + 2.75, .40), hit("phone_pick", E(7) - .55, .62), hush(E(7) - .32, E(7), .15),
        # sunrise
        bed("dawn_birds", S(8), S(11) + .6, .34, fade=.35), bed("night_lake", S(8), E(8), .12), hit("steps_mud", S(8) + .05, .34, cut=4.2), music("wonder", S(8), S(11) + .8, .26, at=0, fade=.8),
        bed("stove", S(9), E(10), .22), hit("plate", S(9) + .5, .16, cut=.7), hit("cloth", S(9) + .3, .16),
        hit("marbles", S(10) + .1, .55), hit("marbles", S(10) + 1.75, .28, cut=1.2),
        # the birds stop
        hush(S(11) + .75, S(11) + 1.5, .1), bed("grey_wind", S(11) + .8, E(13), .30, fade=1.2), hit("low_note", S(11) + .9, .55), music("dread", S(11) + 1.0, S(14), .24, at=80, fade=1.5),
        hit("heart", S(13) + .2, .30, cut=2.2),
        # house number one
        bed("house_drips", S(14), E(16), .36), hit("wood_door", S(14) + .2, .26, pan=.3, cut=2.6), hit("steps_stone", S(14) + 2.4, .22, cut=2.6), hit("drip", S(14) + 5.0, .36, pan=.3),
        hit("plate", S(15) + .05, .20, cut=.8), hit("house_wood", S(16) + .1, .26), hit("low_note", S(16) + 5.55, .40), bed("grey_wind", S(16), E(17), .16),
        # the boy points
        hush(S(17), S(17) + .5, .12), bed("night_lake", S(17), E(17), .18), hit("light_under", S(17) + .55, .44), hit("low_note", S(17) + .5, .50),
        # past every door
        bed("grey_wind", S(18), E(18), .30, fade=.2), hit("steps_run", S(18), .50, cut=4.1), hit("breath", S(18) + .3, .38), hit("breath", S(18) + 2.5, .38), music("chase", S(18), S(19) + .2, .34, at=8, fade=.15), *[hit("boom", d, .20, cut=.3) for d in doors],
        # house number ten
        bed("bulb_hum", S(19), E(20), .24, fade=.1), bed("grey_wind", S(19), E(21), .18), hit("padlock", S(19) + 1.7, .42), hit("bulb_on", W("bulb") - .1, .20, cut=.5), hit("drip", W("washed"), .34), hit("drip", W("washed") + .75, .24, pan=.3),
        music("dread", S(19) + .6, E(22), .30, at=110, fade=.6), hit("cloth", S(20) + .9, .20),
        hush(E(21) - .55, E(21), .3), hit("low_note", S(21) + 1.5, .46),
        bed("bulb_hum", S(22), E(22), .42, fade=.04), bed("night_lake", S(22), E(22), .14, fade=.1), hit("rise", E(22) - 5.02, .40), hit("heart", S(22) + .2, .36, cut=2.6), hit("boom", E(22) - 1.55, .40, cut=1.5),
    ]
