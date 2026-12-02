"""Show 4 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, epi.T_TITLE, 0.75), ("crowd_murmur", A("At the show,"), A("I followed"), 0.45)],
        music=[("drone", 0.0, A("At the show,"), 0.5), ("show_music", A("At the show,"), A("in old flaking"), 0.6),
               ("dread", A("in old flaking"), A("Vikram,"), 0.6), ("show_music", A("Vikram,"), A("I followed"), 0.5),
               ("dread", A("I followed"), epi.T_TITLE, 0.85)],
        events=[("lamp_flame", A("She stared"), 0.5), ("whispers", A("I was there"), 0.4),
                ("heartbeat", A("She was lying."), 0.6), ("cloth_lift", A("the curtain swung"), 0.9),
                ("sting", A("were rules."), 0.6), ("chalk", A("Sit before"), 0.4), ("chalk", A("Never clap"), 0.4),
                ("chalk", A("Never stand"), 0.4), ("whispers", A("the show ends"), 0.7),
                ("crowd_clap", A("laughed..."), 0.5), ("footsteps_sand", A("and walked"), 0.6),
                ("footsteps_sand", A("I followed"), 0.6), ("cloth_lift", A("There was nobody"), 0.6),
                ("boom", A("No puppeteer."), 1.0), ("string_creak", A("Just strings"), 0.9),
                ("riser", A("rising into"), 0.7)])
