"""Night 2 - The 1979 Coin. Depot morning; the stones count down; the bus stops itself; the schoolteacher."""
from epi import at, end, T_TITLE


def plan():
    depot, night, stopped = at("In the morning,"), at("So that night,"), at("The bus stopped by itself.")
    return dict(
        beds=[("rain_tin_roof", 0.3, depot + 0.4, 0.6),                # recap: last night's rain
              ("depot_day", depot - 0.3, night + 0.4, 0.9),
              ("bus_climb", night - 0.3, stopped - 0.9, 0.85),
              ("fog_night", night - 0.3, T_TITLE, 0.6),
              ("bus_idle", stopped + 0.4, T_TITLE, 0.6),
              ("ghat_monsoon", at("Rain dripped from him."), T_TITLE, 0.45)],
        music=[("score_drone", 0.0, T_TITLE, 0.5),
               ("tension", at("Ten."), stopped, 0.6),
               ("tension", at("Ask your driver,"), at("Tukaram was already looking"), 0.5)],
        events=[("baby_far", at("for a woman who was not there."), 0.3),
                ("coin", at("I showed her coin"), 0.7),
                ("drawer_key", at("He locked a red logbook"), 0.8),
                ("clock", at("Ten."), 0.5, 0.4),
                ("clock", at("Eleven."), 0.6, 0.4),
                ("clock", at("Twelve."), 0.7, 0.4),
                ("air_brake", stopped + 0.15, 0.85),
                ("bus_door", at("The door folded open."), 0.8),
                ("steps_wet", at("A thin man in a grey coat"), 0.6),
                ("coin", end("He held out a coin."), 0.8),
                ("punch", at("I punched his ticket,"), 1.0),
                ("punch", at("twice,"), 1.0),
                ("punch", at("Dattu punched them twice"), 0.35),
                ("heartbeat", at("Dattu was my father's name."), 0.6),
                ("whispers", at("where he was on the fourteenth"), 0.4)],
        quiet=[(at("I looked into the mirror."), T_TITLE, 0.5)])
