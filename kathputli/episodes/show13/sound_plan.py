"""Show 13 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, A("By dawn,"), 0.7), ("crowd_murmur", A("The whole"), A("Nobody clapped."), 0.5),
              ("desert_dawn", A("By dawn,"), epi.T_TITLE, 0.8)],
        music=[("dread", 0.0, A("The whole"), 0.6), ("show_music", A("and I made"), A("The fire."), 0.6),
               ("dread", A("The fire."), A("Across the village,"), 0.8), ("theme", A("Across the village,"), A("Thirteen came"), 0.6),
               ("dread", A("Thirteen came"), epi.T_TITLE, 0.8)],
        events=[("string_creak", 0.2, 0.7), ("footsteps_sand", A("The whole"), 0.6), ("match", A("I lit"), 0.8),
                ("lamp_flame", A("I lit") + 0.5, 0.6), ("cloth_lift", A("and I made"), 0.7), ("ghungroo", A("The famine."), 0.5),
                ("wood_clack", A("The lie."), 0.6), ("sting", A("made to point."), 0.6), ("whoosh_burn", A("The fire."), 1.0),
                ("heartbeat", A("Nobody clapped."), 0.9), ("string_snap", A("I cut the strings."), 1.0),
                ("string_snap", A("I cut the strings.") + 0.15, 0.8), ("puppet_drop", A("Every puppet"), 1.0),
                ("boom", A("dropped."), 1.0), ("lamp_flame", A("Across the village,"), 0.6), ("kites", A("By dawn,"), 0.5),
                ("chalk", A("I counted."), 0.8), ("whispers", A("Thirteen came"), 0.6), ("sting", A("came home."), 1.0)])
