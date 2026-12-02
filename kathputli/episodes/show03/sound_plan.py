"""Show 3 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, A("So I opened"), 0.7), ("desert_dawn", A("So I opened"), A("A famine."), 0.6),
              ("desert_dawn", A("A famine."), A("They burned"), 0.5), ("desert_night", A("They burned"), A("I read"), 0.8),
              ("desert_dawn", A("I read"), epi.T_TITLE, 0.5)],
        music=[("drone", 0.0, A("A famine."), 0.5), ("dread", A("A famine."), A("I read"), 0.6),
               ("drone", A("I read"), A("Pointing."), 0.6), ("dread", A("Pointing."), epi.T_TITLE, 0.85)],
        events=[("whoosh_burn", 0.1, 0.8), ("door_wood", A("So I opened") + 0.4, 0.8),
                ("cloth_lift", A("where the master") + 0.4, 0.6), ("cloth_lift", A("The Desert Mail."), 0.7),
                ("kites", A("A famine."), 0.5), ("crowd_murmur", A("A travelling"), 0.5),
                ("sting", A("Ramkishan."), 0.6), ("whoosh_burn", A("They burned"), 1.0),
                ("footsteps_sand", A("His little"), 0.7), ("whispers", A("Never found."), 0.5),
                ("crowd_murmur", A("Twelve villagers"), 0.4), ("cloth_lift", A("I read"), 0.5),
                ("heartbeat", A("Every family"), 0.7), ("riser", A("In the front"), 0.6),
                ("boom", A("Pointing."), 0.9), ("ghungroo", A("a silver ring."), 0.5),
                ("sting", A("Dadi's ring."), 1.0)])
