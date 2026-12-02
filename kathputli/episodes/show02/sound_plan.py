"""Show 2 sound plan (KATHPUTLI library in sfx/)."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, A("By morning,"), 0.7), ("crowd_murmur", A("and went"), A("By morning,"), 0.5),
              ("desert_dawn", A("By morning,"), A("And in the box,"), 0.8),
              ("desert_night", A("And in the box,"), epi.T_TITLE, 0.8)],
        music=[("drone", 0.0, A("That night,"), 0.55), ("show_music", A("and went"), A("By morning,"), 0.6),
               ("drone", A("By morning,"), A("Ramkishan."), 0.55), ("dread", A("Ramkishan."), epi.T_TITLE, 0.8)],
        events=[("box_lid", 0.3, 0.6), ("cloth_lift", A("Beneath it") + 0.3, 0.8), ("cloth_lift", A("the kind") + 0.2, 0.5),
                ("chalk", A("Dated"), 0.4), ("cloth_lift", A("Ganga."), 0.5), ("cloth_lift", A("The potter."), 0.5),
                ("cloth_lift", A("The headman's"), 0.5), ("heartbeat", A("The thirteenth"), 0.7),
                ("sting", A("And it was"), 0.6), ("door_wood", A("That night,") - 0.2, 0.6),
                ("footsteps_sand", A("and went"), 0.6), ("string_snap", A("fell."), 1.0),
                ("puppet_drop", A("fell.") + 0.2, 0.9), ("crowd_clap", A("fell.") + 0.5, 0.7),
                ("kites", A("By morning,"), 0.4), ("wood_clack", A("one eyebrow"), 0.6),
                ("cloth_lift", A("I showed"), 0.5), ("whispers", A("She looked at"), 0.5),
                ("boom", A("Ramkishan."), 1.0), ("lamp_flame", A("Her lamp"), 0.6),
                ("wood_clack", A("from her hand.") , 0.8), ("whispers", A("He can't"), 0.6),
                ("whoosh_burn", A("I watched") - 0.1, 1.0), ("riser", A("I watched") + 0.6, 0.5)])
