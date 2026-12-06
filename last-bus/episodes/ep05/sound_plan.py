"""Night 5 - The Newlyweds. The plan; the clock; the bride and groom; dry garlands; the others in the rain."""
from epi import at, end, T_TITLE


def plan():
    bus, m13, stop = at("Night five."), at("At milestone thirteen,"), at("The bus stopped. I had")
    return dict(
        beds=[("room_night", 0.3, bus + 0.3, 0.8),
              ("bus_climb", bus - 0.3, stop + 0.4, 0.9),
              ("rain_tin_roof", m13 - 0.5, T_TITLE, 0.7),
              ("ghat_monsoon", m13 - 0.5, T_TITLE, 0.6),
              ("bus_idle", stop + 0.4, T_TITLE, 0.55),
              ("clock", at("And I noticed the clock."), m13, 0.7)],
        music=[("score_drone", 0.0, T_TITLE, 0.5),
               ("tension", at("She pointed out"), at("Waiting. Waving."), 0.6)],
        events=[("bell_one", at("If I never pulled the bell"), 0.3),
                ("engine_roar", at("Tukaram drove faster"), 0.55),
                ("dhol_slow", at("Wedding garlands"), 0.25, 3.0),
                ("air_brake", stop + 0.1, 0.85),
                ("bus_door", at("They paid with two coins.") - 1.0, 0.6),
                ("coin", at("two coins."), 0.7),
                ("coin", at("two coins.") + 0.35, 0.6),
                ("paper", at("Just dry brown stems,"), 0.45),
                ("whispers", at("Thank you for stopping,"), 0.45),
                ("whispers", at("people stood in the rain."), 0.7),
                ("clock", at("And the clock moved."), 0.8, 2.5)])
