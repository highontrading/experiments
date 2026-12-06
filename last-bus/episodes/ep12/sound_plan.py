"""Night 12 - Tukaram's Confession. 12:12 at the milestone; he looks in the mirror; 1979 told; 'Tonight I don't jump.'"""
from epi import at, end, T_TITLE


def plan():
    told = at("It was me, he said.")
    return dict(
        beds=[("ghat_monsoon", 0.3, T_TITLE, 0.75),
              ("bus_idle", 0.3, told + 0.3, 0.55),
              ("clock", 0.3, at("Tukaram climbed down") + 0.5, 0.6),
              ("rain_tin_roof", told - 0.3, at("He climbed back"), 0.4),
              ("bus_idle", at("He climbed back") + 1.2, T_TITLE, 0.7)],
        music=[("score_drone", 0.0, T_TITLE, 0.55),
               ("tension", at("I took this curve"), at("And I jumped."), 0.6),
               ("dread", at("He took off his Gandhi cap,"), at("Tonight, I don't jump."), 0.4)],
        events=[("whispers", at("Her voice somewhere in the fog."), 0.35),
                ("steps_wet", at("Tukaram climbed down"), 0.5),
                ("engine_roar", at("I took this curve"), 0.45),
                ("air_brake", at("and the bus slid."), 0.55),
                ("bus_door", at("And I opened my door."), 0.6),
                ("steps_wet", at("I ran up the road."), 0.5),
                ("engine_start", at("and started the engine."), 0.8)],
        quiet=[(at("His eyes were wet."), at("They don't want your girl,"), 0.5)])
