"""Show 12 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[],
        music=[("drone", 0.0, A("His hands"), 0.5), ("dread", A("His hands"), A("For a long"), 0.55),
               ("drone", A("For a long"), A("The strings slid"), 0.4), ("dread", A("The strings slid"), epi.T_TITLE, 0.85)],
        events=[("lamp_flame", 0.2, 0.4), ("heartbeat", A("And she was ten."), 0.6), ("crowd_murmur", A("And she was ten."), 0.4),
                ("match", A("Forty years."), 0.5), ("wood_clack", A("went still."), 0.5), ("whispers", A('"Then why'), 0.5),
                ("sting", A("Not her."), 0.6), ("string_creak", A("For a long"), 0.4), ("boom", A("By my blood."), 0.8),
                ("string_creak", A("The strings slid"), 1.0), ("string_snap", A("I pulled."), 0.8),
                ("heartbeat", A("would not come off."), 0.9), ("sting", A('"Tomorrow,'), 0.6),
                ("boom", A('"Or you hang."'), 1.0)])
