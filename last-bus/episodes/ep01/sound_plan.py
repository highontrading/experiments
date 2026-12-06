"""Night 1 - The Rule. Rain and a milestone; home; depot; the rule; the ghat; the woman with the baby; the empty seat."""
from epi import at, end, T_TITLE


def plan():
    home, depot, ghat = at("Sonwadi, nineteen ninety-six."), at("Bus forty-four seventeen."), at("The ghat road was all fog")
    stop = end("I pulled the bell.")
    return dict(
        beds=[("ghat_monsoon", 0.3, home + 0.4, 0.9),                 # hook: rain at the milestone
              ("room_night", home - 0.3, depot + 0.3, 1.0),           # one room, kerosene lamp, Pinu asleep
              ("bus_idle", depot - 0.4, ghat + 0.6, 0.75),            # bus 4417 waiting at the depot, cabin
              ("bus_climb", ghat - 0.2, stop + 1.0, 0.85),            # climbing the ghat
              ("rain_tin_roof", ghat - 0.2, T_TITLE, 0.7),
              ("bus_idle", stop + 0.6, T_TITLE, 0.6)],                # stopped at milestone 13
        music=[("score_drone", 0.0, T_TITLE, 0.55),
               ("tension", at("The barrier at the edge"), at("Her seat was empty."), 0.55)],
        events=[("clock", home + 2.0, 0.25, 6.0),
                ("engine_start", depot - 0.2, 0.55),
                ("paper", at("tapped the words"), 0.3),
                ("baby_far", at("A baby in her arms."), 0.55),
                ("baby_far", at("Crying."), 0.75),
                ("bell", at("I pulled the bell.") + 0.5, 0.9),
                ("air_brake", stop + 0.2, 0.8),
                ("bus_door", at("She climbed in"), 0.7),
                ("steps_wet", at("soaking wet"), 0.6),
                ("coin", at("one coin."), 0.8),
                ("punch", end("I punched her ticket."), 1.0),
                ("coin", at("Then I looked at the coin."), 0.35),
                ("heartbeat", at("Nineteen seventy-nine."), 0.55),
                ("baby_near", at("the baby was still crying.") + 0.1, 0.9)],
        quiet=[(at("I laughed."), at("The ghat road was all fog"), 0.45),
               (end("he said."), at("the baby was still crying."), 0.35)])
