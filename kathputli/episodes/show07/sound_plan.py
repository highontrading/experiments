"""Show 7 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_dawn", 0.0, A("I carried"), 0.6), ("desert_night", A("I carried"), epi.T_TITLE, 0.6),
              ("crowd_murmur", A("Crackle."), A("Then fire."), 0.7)],
        music=[("drone", 0.0, A("Crackle."), 0.5), ("dread", A("Then fire."), epi.T_TITLE, 0.85)],
        events=[("footsteps_sand", A("The Thanedar") + 0.3, 0.6), ("footsteps_sand", A("So I climbed"), 0.6),
                ("kites", A("on the hill."), 0.4), ("door_wood", A("Empty for"), 0.7),
                ("cloth_lift", A("And one record,"), 0.5), ("string_creak", A("lowered the needle."), 0.6),
                ("chalk", A("Crackle."), 0.9), ("bells_wind", A("Bells."), 0.9), ("sting", A("Thief!"), 0.7),
                ("sting", A("It was him!"), 0.8), ("whoosh_burn", A("Then fire."), 1.0),
                ("whispers", A("I will come back"), 0.6), ("boom", A('"Baba!"'), 1.0),
                ("whispers", A("Behind me,"), 0.6), ("heartbeat", A("Same breath."), 0.9),
                ("boom", A("Same voice."), 0.9)])
