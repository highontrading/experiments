"""Show 11 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, A("At the top"), 0.5)],
        music=[("dread", 0.0, A("So I grabbed"), 0.6), ("drone", A("So I grabbed"), A("At the top"), 0.55),
               ("dread", A("At the top"), epi.T_TITLE, 0.75)],
        events=[("string_creak", 0.2, 0.8), ("string_creak", A("So I grabbed"), 0.9), ("riser", A("Past the booth."), 0.6),
                ("whoosh_burn", A("Past the stars."), 0.4), ("water_ripple", A("The well."), 0.5),
                ("cloth_lift", A("The patterns."), 0.6), ("whoosh_burn", A("The fire."), 0.7),
                ("chalk", A("The record."), 0.7), ("wood_clack", A("At the top"), 0.6), ("lamp_flame", A("Wood shavings."), 0.4),
                ("string_creak", A("On the walls"), 0.7), ("whispers", A("Breathing."), 0.6),
                ("wood_clack", A("a man sat carving."), 0.6), ("heartbeat", A("He didn't"), 0.9),
                ("wood_clack", A("Then he set"), 0.7), ("boom", A("and turned."), 1.0), ("whispers", A('"Gauri?"'), 0.6),
                ("sting", A("you came home."), 1.0)])
