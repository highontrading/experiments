"""Show 10 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, A("Inside, it was"), 0.7), ("crowd_murmur", A("During the show,"), A("Inside, it was"), 0.4)],
        music=[("drone", 0.0, A("During the show,"), 0.5), ("show_music", A("During the show,"), A("Inside, it was"), 0.4),
               ("dread", A("Inside, it was"), epi.T_TITLE, 0.8)],
        events=[("heartbeat", 0.2, 0.5), ("footsteps_sand", A("Munna came"), 0.6), ("cloth_lift", A("we crawled"), 0.8),
                ("riser", A("Inside, it was"), 0.6), ("whispers", A("A hall,"), 0.5), ("string_creak", A("And from the dark"), 0.9),
                ("wood_clack", A("Ganga."), 0.5), ("wood_clack", A("The potter."), 0.5), ("wood_clack", A("Vikram."), 0.5),
                ("wood_clack", A("Dadi."), 0.6), ("string_creak", A("Their eyes"), 0.8), ("boom", A("followed us."), 1.0),
                ("ghungroo", A("My puppet sat"), 0.4), ("heartbeat", A("I reached"), 0.8), ("sting", A("small sound."), 0.7),
                ("string_creak", A("A string had"), 0.9), ("string_snap", A("And it pulled"), 0.8),
                ("whoosh_burn", A("into the dark."), 0.7), ("boom", A("into the dark.") + 0.3, 1.0)])
