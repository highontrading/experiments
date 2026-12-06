"""Night 11 - Pinu on the Road. The torn ticket; no leave; the jeep; Pinu is missing; her shoe at milestone 13; 12:12."""
from epi import at, end, T_TITLE


def plan():
    depot, ghat, m13 = at("The next night, I begged"), at("Twelve-eleven."), at("Milestone thirteen.")
    return dict(
        beds=[("ghat_monsoon", 0.3, depot + 0.3, 0.6),
              ("depot_day", depot - 0.3, ghat + 0.3, 0.85),
              ("bus_climb", ghat - 0.3, m13 + 0.8, 0.9),
              ("rain_tin_roof", ghat - 0.3, m13 + 0.6, 0.6),
              ("ghat_monsoon", m13 - 0.3, T_TITLE, 0.9),
              ("bus_idle", m13 + 0.4, T_TITLE, 0.5)],
        music=[("score_drone", 0.0, T_TITLE, 0.5),
               ("tension", at("Pinu is not at home."), m13, 0.55),
               ("tension", at("Beyond the barrier"), at("Twelve-twelve."), 0.55)],
        events=[("paper", at("I tore it to pieces"), 0.8),
                ("jeep_horn", at("a jeep came down"), 0.8),
                ("engine_roar", at("He drove faster."), 0.7),
                ("air_brake", m13 + 0.2, 0.6),
                ("steps_wet", at("I jumped down"), 0.6),
                ("heartbeat", at("It was wet."), 0.55),
                ("whispers", at("I heard her."), 0.4),
                ("clock", at("the bus clock ticked."), 0.9, 2.2)],
        quiet=[(at("Nobody was waving."), at("But on the road,"), 0.45)])
