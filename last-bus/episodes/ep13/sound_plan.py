"""Night 13 - 12:13. Pinu at the edge; Dattu; the full bus comes out of the rain; through the gap; dawn; the tickets."""
from epi import at, end, T_TITLE


def plan():
    bus, gap, dawn = at("Behind me, the engine roared."), at("The bus went through the gap."), at("At dawn,")
    return dict(
        beds=[("ghat_monsoon", 0.3, gap + 0.5, 0.85),
              ("bus_climb", bus - 0.2, gap + 0.3, 0.9),
              ("fog_night", gap, dawn + 0.3, 0.8),                  # no crash, no sound: only fog
              ("depot_day", dawn - 0.3, T_TITLE, 0.4)],             # dawn at the depot: birds, nobody about
        music=[("score_drone", 0.0, gap, 0.5),
               ("tension", at("Every window lit."), gap, 0.5),
               ("score_drone", gap + 1.5, T_TITLE, 0.45)],
        events=[("clock", at("Twelve-thirteen."), 0.8, 2.2),
                ("steps_wet", at("I ran into the fog,"), 0.6),
                ("engine_roar", bus + 0.2, 0.9),
                ("whispers", at("The woman."), 0.35),
                ("dhol_slow", at("The drummer."), 0.35, 2.0),
                ("bell", at("and rang the bell."), 1.0),
                ("whoosh_burn", gap, 0.6),
                ("coin", at("In the ticket box,"), 0.4),
                ("paper", at("fourteen punched tickets."), 0.6)],
        quiet=[(gap + 1.0, dawn, 0.3)])
