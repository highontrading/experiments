"""Night 8 - Tukaram's Hands. The black-painted mirror; 12:04; the hands shake; the bell rings by itself; sorry."""
from epi import at, end, T_TITLE


def plan():
    depot, night, stop = at("The next day at the depot,"), at("Night eight."), end("and slowed, and stopped.")
    return dict(
        beds=[("bus_idle", 0.3, depot + 0.3, 0.6),
              ("depot_day", depot - 0.3, night + 0.3, 0.9),
              ("bus_climb", night - 0.3, stop, 0.9),
              ("fog_night", night - 0.3, T_TITLE, 0.9),
              ("bus_idle", stop - 0.3, T_TITLE, 0.6)],
        music=[("score_drone", 0.0, T_TITLE, 0.5),
               ("tension", at("And Tukaram's hands began to shake."), at("Nobody was waiting outside."), 0.6),
               ("tension", at("In my mirror,"), at("Together."), 0.6)],
        events=[("clock", at("Twelve-oh-four."), 0.5, 2.5),
                ("heartbeat", at("Then his arms."), 0.55),
                ("air_brake", at("and slowed, and stopped."), 0.85),
                ("bell", at("But the bell rang.") + 0.05, 1.0),
                ("whispers", at("every passenger stood up,"), 0.6),
                ("whispers", at("Sorry.", 1), 0.35)],
        quiet=[(at("Nobody was waiting outside."), at("But the bell rang."), 0.35)])
