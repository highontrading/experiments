"""Door 5 - The Drawings: sound plan. Dawn silence under the bed, a sunny morning gone wrong, crayon scratches,
and the lamp's hiss as the drawing gives up the man with the hammer."""
import epi

A, E = epi.at, epi.end


def plan():
    beds = [
        ("room_night", 0.0, A("But in the"), 0.8),
        ("clock_tick", A("We hid."), A("But in the"), 0.45),
        ("morning", A("But in the"), A("That night,"), 0.6),
        ("room_night", A("That night,"), epi.T_TITLE, 0.8),
        ("candle", A("That night,"), epi.T_TITLE, 0.5),
    ]
    music = [
        ("drone", 0.0, A("But in the"), 0.5),
        ("tender", A("But in the"), A("Then I noticed"), 0.4),
        ("dread", A("Then I noticed"), A("That night,"), 0.45),
        ("drone", A("That night,"), A("Holding a hammer."), 0.6),
        ("dread", A("Holding a hammer.") + 1.5, epi.T_TITLE, 0.5),
    ]
    events = [
        ("heartbeat", A("Rule three."), 0.6),
        ("floor_creak", A("We hid.") + 0.2, 0.6),
        ("running", A("We hid."), 0.4),
        ("floor_creak", A("Nothing came.") + 0.4, 0.35),
        ("crows", A("But in the") + 0.3, 0.4),
        ("child_giggle", A("He'd been smiling") + 0.6, 0.5),
        ("chalk_crayon", A("Pip drew all"), 0.8),
        ("paper_rustle", A("Crayon pictures") + 0.5, 0.5),
        ("chalk_crayon", A("Our house."), 0.35),
        ("paper_rustle", A("Then I noticed") + 1.6, 0.6),
        ("whispers", A("The nice man,") + 0.2, 0.35),
        ("saw_wood", A("He lets me"), 0.35),
        ("hammer_wall", A("He lets me") + 1.0, 0.25),
        ("door_creak", A("And Pip had") + 0.6, 0.7),
        ("paper_rustle", A("That night,") + 0.8, 0.8),
        ("match", A("and held it") - 0.1, 0.5),
        ("whispers", A("so close") , 0.45),
    ]
    return dict(beds=beds, music=music, events=events)
