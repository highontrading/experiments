"""Show 6 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, A("The Thanedar"), 0.7), ("desert_dawn", A("The Thanedar"), A("At midnight,"), 0.6),
              ("desert_night", A("At midnight,"), A("At dawn,"), 0.8), ("desert_dawn", A("At dawn,"), epi.T_TITLE, 0.5),
              ("crowd_murmur", A("The booth was lit."), A("I ran home."), 0.5)],
        music=[("dread", 0.0, A("The Thanedar"), 0.55), ("drone", A("The Thanedar"), A("At midnight,"), 0.5),
               ("show_music", A("The booth was lit."), A("Dadi's puppet"), 0.6),
               ("drone", A("Dadi was"), A("At dawn,"), 0.45), ("dread", A("At dawn,"), epi.T_TITLE, 0.85)],
        events=[("footsteps_sand", A("The Thanedar"), 0.7), ("dholak", A("rode in"), 0.4),
                ("wood_clack", A("He arrested"), 0.6), ("door_wood", A("locked him") + 0.4, 0.9),
                ("ghungroo", A("pocketed"), 0.4), ("bells_wind", A("At midnight,"), 1.0),
                ("ghungroo", A("rang anyway."), 0.7), ("lamp_flame", A("The booth was lit."), 0.6),
                ("string_snap", A("fell."), 1.0), ("puppet_drop", A("fell.") + 0.2, 0.9),
                ("footsteps_sand", A("I ran home."), 0.9), ("heartbeat", A("I couldn't"), 0.8),
                ("lamp_flame", A("Dadi was"), 0.5), ("door_wood", A("opened the cell."), 0.9),
                ("wood_clack", A("Inside lay"), 0.7), ("sting", A("Holding his key."), 0.8),
                ("cloth_lift", A("And under"), 0.5), ("chalk", A("She is not"), 0.6),
                ("boom", A("She is the thirteenth."), 1.0)])
