"""Night 7 - The Drummer. Drive past it; the bus stops with the foot on the gas; dum, dum, dum; the full mirror."""
from epi import at, end, T_TITLE


def plan():
    bus, stop = at("That night, I begged"), at("The bus stopped.")
    play = at("Slow.")
    return dict(
        beds=[("room_night", 0.3, bus + 0.3, 0.7),
              ("bus_climb", bus - 0.3, stop + 0.4, 0.9),
              ("rain_tin_roof", bus - 0.3, T_TITLE, 0.55),
              ("bus_idle", stop + 0.3, at("With every beat,"), 0.6),
              ("bus_climb", at("With every beat,"), T_TITLE, 0.7)],
        music=[("score_drone", 0.0, T_TITLE, 0.5),
               ("dhol_slow", end("Dum. Dum. Dum.") + 0.4, at("I turned around.") - 0.1, 0.8),     # the drum keeps playing
               ("dhol_slow", end("Every seat was empty.") + 0.3, T_TITLE, 0.6)],
        events=[("paper", at("just a drawing."), 0.3),
                ("clock", at("The clock said"), 0.5, 2.5),
                ("air_brake", stop, 0.8),
                ("engine_roar", at("Tukaram's foot was still on the gas."), 0.6),
                ("bus_door", at("The drummer paid.") - 0.8, 0.5),
                ("coin", at("The drummer paid."), 0.7),
                ("dhol_slow", at("Dum.", 1) - 0.1, 1.0, 0.95),
                ("dhol_slow", at("Dum.", 2) - 0.1, 1.0, 0.95),
                ("dhol_slow", at("Dum.", 3) - 0.1, 1.0, 0.95),
                ("engine_start", at("The engine groaned"), 0.5),
                ("baby_far", at("The woman and her baby."), 0.3),
                ("whispers", at("Faces I had never seen."), 0.5),
                ("heartbeat", at("I looked back into the mirror."), 0.6)])
