"""Night 3 - Wet Footprints. The radio; Pinu smells rain; a dry night; the dripping soldier; boots to Pinu's bed."""
from epi import at, end, T_TITLE


def plan():
    home, ghat, stop = at("Night three."), at("On the ghat, the sky was clear."), at("The bus stopped anyway.")
    depot, doorstep = at("At the depot,"), at("I got home")
    return dict(
        beds=[("bus_climb", 0.3, home + 0.4, 0.7),
              ("room_night", home - 0.3, ghat + 0.4, 1.0),
              ("bus_climb", ghat - 0.3, stop + 0.6, 0.8),
              ("fog_night", ghat - 0.3, depot + 0.3, 1.0),            # dry night: crickets, no rain
              ("bus_idle", stop + 0.4, depot + 0.3, 0.55),
              ("room_night", depot - 0.3, T_TITLE, 0.9)],
        music=[("score_drone", 0.0, T_TITLE, 0.5),
               ("tension", at("And he was dripping wet."), at("and stopped."), 0.55),
               ("tension", at("On my doorstep"), at("Up to the bed"), 0.6)],
        events=[("coin", at("Both paid with coins"), 0.5),
                ("radio", at("He turned up the radio"), 0.6),
                ("clock", home + 1.0, 0.25, 6.0),
                ("steps_wet", at("And he was dripping wet."), 0.35),
                ("air_brake", stop, 0.8),
                ("bus_door", end("The bus stopped anyway.") + 0.6, 0.7),
                ("coin", at("He paid."), 0.8),
                ("boots_wet", at("Every step he took"), 1.0),
                ("boots_wet", at("The footprints went down"), 0.8),
                ("paper", at("Only his letter"), 0.6),
                ("steps_wet", at("I mopped the floor."), 0.4),
                ("door_wood", at("On my doorstep"), 0.5),
                ("boots_wet", at("Army boots."), 0.6),
                ("heartbeat", at("Leading inside."), 0.6)],
        quiet=[(at("The seat was empty."), at("At the depot,"), 0.55)])
