"""Show 5 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, epi.T_TITLE, 0.7), ("crowd_murmur", A("My little"), A("And he'd been"), 0.45)],
        music=[("dread", 0.0, A("My little"), 0.6), ("show_music", A("My little"), A("And he'd been"), 0.5),
               ("drone", A("And he'd been"), A("Then I saw"), 0.55), ("dread", A("Then I saw"), epi.T_TITLE, 0.85)],
        events=[("string_creak", 0.3, 0.8), ("whispers", A("never came home."), 0.5),
                ("footsteps_sand", A("My little"), 0.6), ("chalk", A("And he'd been") + 0.3, 0.8),
                ("chalk", A("A giant"), 0.6), ("string_creak", A("holding strings."), 0.6),
                ("chalk", A("Under him,"), 0.5), ("sting", A("Someone works him."), 0.9),
                ("chalk", A("One drawing"), 0.4), ("heartbeat", A("Then I saw"), 0.7),
                ("riser", A("On the stage..."), 0.7), ("ghungroo", A("With a silver"), 0.5),
                ("boom", A("Dadi."), 1.0)])
