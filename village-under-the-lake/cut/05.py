"""Part 5, One Anklet: when the lights change, and everything you hear."""
from mix import bed, hit, hush, music

LIGHTS = [(70.05, 5)]


def sound(S, E, W):
    ring, lift = S(20) + .55, S(20) + 2.5
    return [
        # the list, in lights
        bed("night_lake", 0, S(2), .32, fade=1), music("dread", 0, S(3), .30, at=2, fade=1), hit("low_note", .05, .45), hit("night_bird", 2.2, .16, pan=-.5),
        bed("bulb_hum", 3.5, S(2), .22, fade=.05), hit("bulb_on", 3.62, .16, cut=.25), hit("bulb_on", 4.75, .18, cut=.25), hit("bulb_on", 5.85, .20, cut=.3),
        bed("room_lantern", S(2), E(2), .20, fade=.1), hit("page_turn", S(2) - .12, .30), hit("low_note", S(2) + 1.35, .45),
        # Baba's room
        bed("house_wood", S(3), S(12), .20), bed("grey_wind", S(3), S(9), .13), hit("wood_door", S(3) - .10, .26, cut=1.6), hit("anklet", S(3) + .75, .36, pan=.45, cut=1.6, low=3200),
        hit("cloth", S(4) + .3, .16, cut=1.0), hit("trunk", S(4) + 1.45, .52, cut=3.0), music("dread", S(4), S(7), .20, at=20),
        hit("heart", S(5) + .3, .24, cut=2.2),
        hit("cloth", S(6) + .05, .18, cut=.6), hit("boom", S(6) + .70, .34, cut=1.0), hit("padlock", S(6) + .72, .85, cut=1.0), hit("chain", S(6) + 1.08, .26, cut=.6),
        hit("drawer", S(7) - .05, .34, cut=1.2, low=2400), hit("cloth", S(8) + .5, .22, cut=1.8), hit("cloth", S(8) + 4.35, .34, cut=1.6), music("wonder", S(8), S(11) + .1, .24, at=0, fade=1.0),
        hit("anklet", S(9) + .12, .60, cut=2.0), hit("anklet", S(10) + .5, .26, pan=-.2, cut=1.4), hush(S(11) - .1, E(11), .06), hit("low_note", S(11) + .35, .36, cut=1.2),
        # the shore
        bed("evening_shore", S(12), E(18), .36, fade=.4), hit("marbles", S(12) + 1.15, .50, pan=-.2), hit("steps_mud", S(12) + 3.2, .12, cut=1.4), hit("steps_mud", S(13) + .50, .34, cut=.6), hit("marbles", S(13) + .55, .20, cut=1.0),
        hit("anklet", S(14) + .05, .30, cut=1.5), hit("anklet", S(14) + 3.7, .28, cut=1.1),
        hush(S(15) - .1, S(15) + .5, .3), hit("anklet_run", S(15) + .10, .62, pan=-.25), hit("anklet_run", S(15) + 2.6, .40, pan=.35, cut=2.6), hit("steps_run", S(15) + .10, .15, cut=4.6, low=1500), music("wonder", S(15), S(17), .20, at=14, fade=1.2),
        music("dread", S(16) + 1.2, S(19), .24, at=24, fade=1.5), hit("low_note", W("late") - .05, .42),
        # the fifth light
        bed("night_lake", S(19), S(20), .32, fade=.3), bed("bulb_hum", S(19), S(19) + 1.40, .26, fade=.03), hit("bulb_on", S(19) + 1.30, .70, cut=1.0), hit("light_under", S(19) + 1.88, .80), hit("low_note", S(19) + 1.88, .45),
        # the telephone
        bed("room_lantern", S(20), S(23), .15), hit("tick", S(20) - .1, .16, cut=.6), hit("ring", ring, .90, cut=lift - ring - .04), hit("boom", ring, .40), hit("phone_pick", lift - .05, .55), hit("cloth", lift + .4, .16, cut=1.0),
        hit("phone_water", lift + 1.4, .16, cut=3.0), hit("heart", W("breath") - .2, .36, cut=2.8), hush(S(21) - .3, S(21) + .2, .25), bed("under_water", S(21), S(23), .12, fade=.4), hit("phone_water", S(21) + .1, .20, cut=4.6),
        hit("heart", S(22) - .1, .46, cut=2.0), hush(S(22), E(22), .15), hit("drip", S(22) + 1.45, .24),
        # a woman cries under forty feet of water; made from breath, slowed by the water
        bed("under_water", S(23), S(24), .36, fade=.3), hit("low_note", S(23) + .1, .34), hit("breath", S(23) + 1.9, .40, pan=.25, cut=3.0, low=900), hit("breath", S(23) + 3.1, .30, pan=-.15, cut=1.9, low=700), music("dread", S(23), E(24) - .05, .26, at=36, fade=.05),
        # one breath
        hush(S(24) - .08, S(24) + 1.0, .10), hit("breath", S(24) + .06, .62, cut=1.0), bed("room_lantern", S(24) + .3, S(24) + 3.6, .16, fade=.3), hit("ice", S(24) + 1.0, .20), hit("heart", S(24) + 1.7, .50, cut=2.4), hit("hum_down", S(24) + 2.6, .34, cut=1.6), hit("low_note", E(24) - .55, .50),
    ]
