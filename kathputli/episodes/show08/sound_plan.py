"""Show 8 sound plan."""
import epi
A, E = epi.at, epi.end


def plan():
    return dict(
        beds=[("desert_night", 0.0, A("In the morning,"), 0.6), ("desert_dawn", A("In the morning,"), A("And in the booth"), 0.6),
              ("desert_night", A("And in the booth"), epi.T_TITLE, 0.6)],
        music=[("drone", 0.0, A("The zamindar's men"), 0.45), ("dread", A("The zamindar's men"), A("For forty"), 0.6),
               ("drone", A("For forty"), A("And Chhoti..."), 0.5), ("dread", A("And Chhoti..."), epi.T_TITLE, 0.85)],
        events=[("whispers", 0.2, 0.5), ("cloth_lift", A("She went"), 0.4), ("box_lid", A("a tin box.") , 0.8),
                ("cloth_lift", A("A letter,"), 0.6), ("chalk", A('"Chhoti.'), 0.3), ("heartbeat", A("It is Gauri."), 0.7),
                ("crowd_murmur", A("The zamindar's men"), 0.5), ("sting", A("I pointed."), 0.7),
                ("match", A("For forty"), 0.6), ("lamp_flame", A("For forty") + 0.5, 0.5),
                ("whispers", A("He wants a daughter."), 0.6), ("boom", A("you have my face."), 1.0),
                ("kites", A("In the morning,"), 0.3), ("whispers", A("Her lamp had"), 0.4),
                ("string_creak", A("And in the booth"), 0.8), ("ghungroo", A("White shawl."), 0.5),
                ("boom", A("Silver ring."), 0.9)])
