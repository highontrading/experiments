"""Show 9 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, epi.T_TITLE, 0.6)],
        music=[("dread", 0.0, A("I lifted"), 0.5), ("drone", A("I lifted"), A("Gentle pages."), 0.5),
               ("show_music", A("Gentle pages."), A("Then nineteen"), 0.35), ("drone", A("Then nineteen"), A("Then the last"), 0.5),
               ("dread", A("Then the last"), epi.T_TITLE, 0.85)],
        events=[("string_creak", 0.3, 0.6), ("wood_clack", A("I lifted"), 0.8), ("cloth_lift", A("Underneath,"), 0.8),
                ("sting", A("Ramkishan's."), 0.6), ("cloth_lift", A("Gentle pages."), 0.5),
                ("cloth_lift", A("Gauri's first"), 0.4), ("ghungroo", A("A puppet of her"), 0.5),
                ("cloth_lift", A("Then nineteen"), 0.5), ("whoosh_burn", A("Then the last"), 0.6),
                ("whispers", A('"The strings'), 0.6), ("boom", A("will do."), 1.0),
                ("whispers", A("Whoever holds"), 0.6), ("footsteps_sand", A("I ran"), 0.8),
                ("box_lid", A("My puppet had") - 0.2, 0.7), ("sting", A("painted now."), 0.8),
                ("heartbeat", A("And on my"), 0.9), ("string_snap", A("Like string marks."), 0.8)])
