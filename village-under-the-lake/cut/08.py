"""Part 8, Inside the Wall: when the lights come on, and everything you hear."""
from mix import bed, hit, hush, music

LIGHTS = [(14.15, 9)]


def sound(S, E, W):
    ring, door, chan = S(5) + .28, S(8) + 1.0, S(16) + 3.15
    return [
        # house ten, the photograph
        hit("low_note", 0, .50), bed("house_drips", 0, E(2), .20, fade=.2), bed("grey_wind", 0, E(2), .12), hit("cloth", .15, .22), hit("house_wood", 1.4, .22, pan=.4),
        music("wonder", .2, S(3) + .4, .30, at=0, fade=1.0), hit("cloth", S(2) + .1, .18), hit("heart", W("woman") - .15, .34, cut=2.4), hit("low_note", W("never"), .30),
        # the jeep goes, she stays
        bed("road_morning", S(3), E(3), .10), bed("evening_shore", S(3), E(3), .22), hit("jeep_away", S(3) - .1, .55, cut=3.7), hit("crow", S(3) + 2.3, .16, pan=.6),
        # nine lights
        bed("night_lake", S(4), E(4), .34), bed("under_water", S(4), E(4), .20), hit("light_under", S(4) + .45, .75), hit("low_note", W("nine") - .05, .40), music("dread", S(4), S(7), .26, at=4, fade=1.0),
        # the bell, once
        bed("room_lantern", S(5), E(6), .16), hit("boom", ring, .45), hit("ring", ring, .92, cut=1.30), hit("phone_pick", S(5) + 1.58, .60), hit("cloth", S(5) + 1.7, .20), hush(S(5) + 1.75, S(5) + 3.0, .30),
        bed("phone_water", S(5) + 1.9, E(6), .18, fade=.3), hit("heart", S(6) + .6, .45, cut=3.6), hit("breath", W("wall") + .35, .42, cut=1.4), hit("rise", E(6) - 2.4, .24, cut=2.4),
        # the wall
        hit("boom", S(7), .42), bed("engine_dam", S(7), E(7), .34), bed("wind_dam", S(7), E(7), .24), bed("insects", S(7) + .5, E(7), .10), hit("steps_mud", S(7) + .5, .26, cut=5.6), hit("night_bird", S(7) + 3.0, .16, pan=-.6), music("dread", S(7), S(9), .24, at=30),
        # the lock
        bed("tunnel", S(8), E(10), .30), hit("drip", S(8) + .35, .28, pan=-.4), hit("padlock", door, .60), hit("break_door", door + .75, .62, cut=1.2), hit("chain", door + .85, .30, cut=1.0), hit("iron_door", door + .95, .55, cut=1.6), hit("steps_stone", S(8) + 2.6, .28, cut=.7),
        # Baba
        hit("steps_stone", S(9), .34, cut=1.0), hit("breath", S(9) + 1.35, .34), hush(S(9) + 1.0, S(9) + 1.8, .35), hit("low_note", W("was", 2) - .15, .34), hit("cloth", S(9) + .95, .22), music("wonder", S(9) + 1.2, S(11) - .1, .26, at=8),
        *[hit("drip", S(9) + .4 + k, g, pan=-.15) for k, g in ((0, .22), (1, .20), (2, .16), (3, .16), (4, .16), (5, .30), (6, .62), (7, .60), (8, .34))],
        hit("cloth", S(10), .26), hit("breath", S(10) + 1.2, .22), hit("drip", S(10) + 2.7, .20, pan=.4),
        # 1998: the wheel
        hit("thunder_near", S(11) - .05, .50, cut=3.6), bed("storm", S(11), E(11), .30, fade=.15), hit("wheel", S(11), .62, cut=1.35), hit("wheel", S(11) + 1.95, .58, cut=1.35), hit("wheel", S(11) + 3.85, .58, cut=1.35), hit("wheel", S(11) + 5.75, .55, cut=1.35),
        hit("gate", W("gates") - .2, .60), music("dread", S(11), S(14), .34, at=48), hit("rise", E(11) - 3.0, .22, cut=3.0),
        # the street sleeps, the water comes
        bed("village_night", S(12), E(12) + .3, .46, fade=.25), hush(E(12) + .2, E(12) + .5, .5), bed("village_night", S(13), S(13) + 2.2, .18), bed("rain_street", S(13), E(13), .20), bed("tunnel_water", S(13), E(13), .36, fade=1.2),
        *[hit("bulb_on", S(13) + .55 + i * .40, .26, pan=(-.4 if i % 2 == 0 else .4), cut=.35, low=1500) for i in range(9)], hit("hum_down", S(13) + 1.4, .30), hit("low_note", E(13) - 1.1, .42),
        # he runs, she holds the child up
        bed("storm", S(14), E(16), .28, fade=.15), bed("rain_street", S(14), E(16), .24, fade=.15), hit("steps_run", S(14), .34, cut=2.6), hit("splash_deep", S(14) + .15, .34, cut=1.2), hit("splash_deep", S(14) + 1.45, .30, cut=1.1, pan=.3), hit("breath", S(14) + .5, .44, cut=2.0), music("chase", S(14), E(14) + .1, .36, at=22, fade=.1),
        hush(S(15) - .02, S(15) + 1.7, .45), hit("low_note", S(15), .46), music("wonder", S(15), S(18), .34, at=24, fade=.8), hit("thunder_far", S(15) + 2.2, .30, pan=.4),
        hit("cloth", S(16) + .5, .30), hit("splash_deep", S(16) + .9, .18, cut=.9, low=1400), hush(chan - .75, chan + 1.3, .28), hit("anklet", chan - .50, .55, cut=1.1), hit("drip", chan + .29, .70), hit("bubbles", chan + .45, .34, cut=1.2, low=1800),
        # she understands
        bed("tunnel", S(17), E(17), .28, fade=.2), hit("drip", S(17) + .5, .22, pan=-.4), hit("breath", S(17) + 1.0, .28), hit("heart", S(17) + .4, .36, cut=2.1),
        # the telephone alone
        bed("room_lantern", S(18), E(18), .07), bed("night_lake", S(18), E(18), .22), hit("tick", S(18), .14), music("wonder", S(18), S(20), .24, at=44), hit("low_note", W("mother"), .42), bed("phone_water", S(18) + 3.0, E(18), .10, fade=1.4),
        # he cannot look at her
        bed("tunnel", S(19), E(21), .30, fade=.2), hit("drip", S(19) + 1.1, .22, pan=.4), hit("breath", E(19) - .7, .26),
        # the door
        music("dread", S(20), E(21), .40, at=20, fade=.3), hit("iron_door", S(20) + .40, .62, cut=1.75), hit("boom", S(20) + 2.10, .90), hit("wood_bolt", S(20) + 2.42, .50), hush(S(20) + 2.6, S(21) + .5, .25),
        # Rane
        bed("wind_dam", S(21), E(21), .10), hit("paper_fold", S(21) + .7, .26), hit("heart", S(21) + 1.6, .40), hit("low_note", W("you", 2) - .1, .50), hit("rise", E(21) - 3.2, .40), hit("drip", E(21) - 1.0, .24, pan=-.3),
    ]
