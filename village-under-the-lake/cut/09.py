"""Part 9, Nine Lamps: when the lights are counted, and everything you hear."""
from mix import bed, hit, hush, music

LIGHTS = [(80.95, 9)]                      # the nine people on the dam. The tenth lamp, on the water, is never counted here


def sound(S, E, W):
    dies = [.9, 1.25, 1.7, 2.05, 2.5, 2.8, 3.2, 3.5, 3.95, 4.25]                       # the windows of the street, as in src/parts/09.js
    caught = S(24) + 3.05
    return [
        # 1998: the street under the lake
        bed("under_water", 0, E(1), .46, fade=.5), hit("light_under", .05, .55), music("dread", 0, S(3), .34, at=4, fade=1.2), *[hit("bulb_on", S(1) + t, .20, pan=.5 if i % 2 else -.5, cut=.8, low=900) for i, t in enumerate(dies)],
        hit("low_note", W("drowned"), .50), hit("hum_down", S(1) + 3.6, .28),
        bed("room_lantern", S(2), E(2), .24, fade=.1), hit("pencil", S(2) + .10, .62, cut=1.85), hit("tick", S(2), .10, cut=2.4), hit("low_note", W("empty"), .42),
        # locked in
        hit("iron_door", S(3) - .02, .70), bed("tunnel", S(3), S(9), .34, fade=.3), hit("drip", S(3) + 2.4, .34, pan=.4), music("dread", S(3), S(5) + .4, .30, at=20),
        bed("storm", S(4), E(4), .34, fade=.15, low=2600), hit("thunder_near", S(4) + .42, .42, cut=3.0), hit("thunder_far", S(4) + 3.1, .40), hit("thunder_near", S(4) + 5.55, .52, cut=1.9), hit("drip", S(4) + 2.1, .26, pan=-.4), hit("low_note", W("accident") - .05, .48),
        # the wheel, and the water
        hit("wheel", S(5) + .10, .80, cut=3.4), hit("gate", S(5) + .55, .62), bed("tunnel_water", S(5) + .50, S(6) + .3, .36, fade=.12, low=5200), music("chase", S(5), S(9) + .15, .46, at=14, fade=.4),
        bed("tunnel_water", S(6) - .4, S(8) + .3, .74, fade=.4), hit("boom", S(6) + .02, .55), hit("boom", E(6) - .10, .80), hit("splash_deep", E(6) - .16, .55, cut=1.8),
        hit("breath", S(7) + .1, .38), hit("heart", S(7), .40, cut=2.9), bed("tunnel_water", S(8), S(9), .42, fade=.4, low=2600), hit("breath", S(8) + .6, .44), hit("cloth", S(8) + .5, .26), hit("low_note", W("before") - .1, .42),
        # the torch
        hit("splash_deep", S(9) - .05, .50, cut=1.3), bed("under_water", S(9), S(10) + .05, .62, fade=.1), hit("bubbles", S(9) + .1, .44), hit("bulb_on", S(9) + 1.55, .30, cut=.5, low=1500), hit("hum_down", S(9) + 1.80, .52),
        hush(S(10) + .02, S(11) + .55, .30), bed("tunnel", S(10), S(13), .30, fade=.3), hit("breath", S(10) + .5, .50, cut=4.1, low=2400), hit("drip", S(10) + 1.05, .50, pan=.4), hit("drip", S(10) + 3.0, .40, pan=-.5), hit("heart", S(10) + .2, .34, cut=4.4),
        # one lamp
        hit("light_under", S(11) + .60, .85), music("wonder", S(11) + .8, S(17) + 6.6, .42, at=0, fade=1.6), hit("drip", S(12) + 1.5, .30, pan=.3), hit("drip", S(12) + 3.7, .28, pan=-.2), hit("drip", S(12) + 5.9, .30, pan=.2), hit("low_note", W("savitri") - .1, .34),
        hit("cloth", S(13) + .1, .30), hit("light_under", S(13) + .75, .46, pan=-.5), bed("tunnel", S(13), S(17) + 4, .24, fade=.3),
        bed("oars", S(14), S(17), .40, fade=.2, low=3000), bed("tunnel_water", S(14), S(17), .14, fade=.2, low=1500), hit("breath", S(14) + .1, .32, cut=2.6), hit("light_under", W("lamp", 2) - .1, .40),
        hit("cloth", S(15) + 1.7, .28), hit("drip", S(15) + .7, .28, pan=.3), hit("low_note", W("up", 2) - .1, .30),
        hit("light_under", W("lamp", 3) - .1, .34, pan=.4), hit("light_under", W("seven") - .08, .55, pan=-.4), hit("light_under", W("eight") - .08, .62, pan=.4), hit("light_under", W("nine", 1) - .08, .72), hit("heart", S(16) + .2, .28, cut=4.6),
        # Chotu
        bed("storm", S(17) + .2, S(18), .15, fade=2.0, low=700), hit("thunder_far", S(17) + .5, .30), hit("marbles", W("marbles") - .05, .56, pan=.2), hit("thunder_near", S(17) + 5.95, .22, cut=1.6, low=1200), hit("drip", S(17) + 2.0, .26, pan=-.3),
        # the storm
        bed("storm", S(18) - .05, S(21) + .9, .62, fade=.15), hit("gate", S(18) - .15, .34, cut=1.3), hit("thunder_near", S(18) + .26, .72), hit("breath", S(18) + .8, .40, cut=2.7), hit("thunder_near", S(18) + 2.28, .50, cut=2.6), music("dread", S(18), S(21) + .4, .42, at=8, fade=.5),
        hit("low_note", S(19) + .02, .66), hit("thunder_near", S(19) + .24, .60, cut=2.4), hit("boom", S(19) + .02, .36), hit("heart", S(20) + .6, .46, cut=3.7), hit("light_under", W("behind") - .1, .55),
        # nine people. The storm holds its breath
        hush(S(21) - .10, S(21) + 1.3, .25), bed("rain_street", S(21) + .5, S(23), .16, fade=1.0, low=2600), bed("wind_dam", S(21), S(24), .26, fade=.8), hit("light_under", S(21) + .35, .60), hit("low_note", W("nine", 2) - .08, .70), music("wonder", S(21) + .9, S(23) + .6, .46, at=20, fade=1.0),
        hit("drip", W("dripping"), .46, pan=-.4), hit("drip", W("wet") + .1, .40, pan=.4), hit("drip", S(21) + 5.7, .36), hit("drip", S(22) + .3, .44, pan=-.4), hit("drip", S(22) + 1.4, .40, pan=.4),
        # he steps back
        bed("storm", S(23), S(24), .30, fade=1.2), hit("steps_stone", S(23) + .72, .66, cut=.75), hit("steps_stone", S(23) + 1.72, .70, cut=.75), hit("heart", S(23) + .1, .44, cut=4.2), hit("thunder_far", S(23) + 2.8, .50), hit("light_under", S(23) + 2.75, .72, pan=.2), hit("padlock", S(23) + 3.02, .22, cut=.5), music("chase", S(23) + .4, E(25) - .02, .52, at=23, fade=.05),
        # the fall
        bed("storm", S(24), S(25) + .05, .66, fade=.05), hit("cloth", S(24), .44, cut=1.2), hit("boom", S(24) + .02, .50), hit("splash_deep", S(24) + 1.58, .34, cut=1.6, low=2200), hush(S(24) + 1.95, S(24) + 2.75, .35), hit("breath", S(24) + 1.9, .46, cut=1.2),
        hit("boom", caught - .03, .95), hit("rope", caught, .58, cut=1.2), hit("thunder_near", caught + .02, .80, cut=2.0), hit("thunder_near", S(24) + 4.12, .55, cut=1.0),
        hit("splash_deep", S(25) - .02, 1.0, cut=E(25) - S(25) - .02), bed("under_water", S(25), E(25), .70, fade=.05), hit("bubbles", S(25) + .25, .50, cut=2.2), hit("heart", S(25) + .3, .55, cut=2.2),
    ]
