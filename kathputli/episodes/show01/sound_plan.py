"""Show 1 sound plan (KATHPUTLI library in sfx/; see gen_sfx.py)."""
import epi
A, E = epi.at, epi.end


def plan():
    night1 = (0.0, A("By morning"))
    return dict(
        beds=[("desert_night", *night1, 0.8), ("crowd_murmur", 0.0, A("and the whole"), 0.5),
              ("desert_dawn", A("By morning"), A("Dadi lit"), 0.8),
              ("desert_night", A("Dadi lit"), A("Next morning,"), 0.8),
              ("crowd_murmur", A("Nobody listened."), A("Next morning,"), 0.45),
              ("desert_dawn", A("Next morning,"), A("I went back"), 0.7),
              ("desert_night", A("I went back"), epi.T_TITLE, 0.9)],
        music=[("show_music", 0.0, A("By morning"), 0.7), ("drone", A("By morning"), A("The puppeteer sang"), 0.6),
               ("show_music", A("The puppeteer sang"), A("Her string..."), 0.6),
               ("drone", A("Next morning,"), A("I went back"), 0.55), ("dread", A("I went back"), epi.T_TITLE, 0.75)],
        events=[("string_creak", 0.6, 0.6), ("puppet_drop", 2.4, 0.9), ("crowd_clap", A("and the whole"), 1.0),
                ("well_rope", A("By morning") + 0.2, 0.5), ("water_ripple", A("Ganga was gone.") , 0.6),
                ("kites", A("Dhoolgarh,"), 0.4), ("chalk", A("I was twelve.") - 0.1, 0.7),
                ("footsteps_sand", A("One morning,"), 0.5), ("bells_wind", A("Just bells..."), 1.0),
                ("ghungroo", A("ringing with"), 0.7), ("ghungroo", A("with no wind.") + 0.4, 0.5),
                ("match", A("Dadi lit"), 0.8), ("lamp_flame", A("Dadi lit") + 0.5, 0.5),
                ("door_wood", A("Nobody listened.") - 0.6, 0.7), ("footsteps_sand", A("Nobody listened."), 0.6),
                ("sutradhar_sing", A("The puppeteer sang"), 0.8), ("ghungroo", A("A water-carrier"), 0.6),
                ("string_snap", A("went slack."), 1.0), ("wood_clack", A("went slack.") + 0.3, 0.7),
                ("water_ripple", A("Still full."), 0.8), ("string_creak", A("In the booth"), 0.7),
                ("footsteps_sand", A("I went back"), 0.6), ("cloth_lift", A("Under the stage,"), 0.7),
                ("box_lid", A("Inside... my") - 0.3, 0.9), ("heartbeat", A("My slate.") - 0.5, 0.8),
                ("whispers", A("still blank.") , 0.5)])
