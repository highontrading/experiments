"""Door 7 sound: night room tone and whispers, the attic, the phonograph's hiss and crackle under Dad's voice."""
import epi
A, E = epi.at, epi.end


def plan():
    T = epi.T_TITLE
    beds = [("room_night", 0.0, A("In the morning"), 0.8),
            ("wind_house", A("In the attic"), A("In the morning"), 0.6),
            ("morning", A("In the morning"), A("Static"), 0.5),
            ("phonograph", A("Static"), A("She's been here") + 3.0, 0.75),
            ("radio_static", A("Static"), A("Then a voice"), 0.45),
            ("room_night", A("The doors don't"), A("The cylinder hissed"), 0.6),
            ("room_night", A("She's been here"), T, 0.5)]
    music = [("drone", 0.0, A("In the attic"), 0.5),
             ("tender", A("I didn't answer"), A("In the attic"), 0.35),
             ("dread", A("The doors don't"), A("The cylinder hissed"), 0.45),
             ("drone", A("listen to me") - 1.0, T, 0.55)]
    events = [("whispers", 1.4, 0.7), ("whispers", A("I didn't answer"), 0.5),
              ("candle", A("In the attic") + 0.2, 0.5), ("floor_creak", A("In the attic") + 0.5, 0.6),
              ("paper_rustle", A("In the attic") + 1.0, 0.6),
              ("paper_rustle", A("and a box") + 1.2, 0.4),
              ("floor_creak", A("I set") + 0.2, 0.5),
              ("clock_tick", A("cranked the handle"), 0.5),
              ("clock_chime", A("and let") + 0.3, 0.35),
              ("crows", A("In the morning") + 0.2, 0.35),
              ("hammer_wall", A("Hammering") + 0.05, 0.7),
              ("footsteps", A("The doors don't") + 0.3, 0.45), ("footsteps", A("and it goes") + 0.2, 0.3),
              ("child_giggle", A("Children") + 0.1, 0.35),
              ("whispers", A("Families"), 0.5),
              ("radio_static", A("The cylinder hissed"), 0.7),
              ("heartbeat", A("Then so quietly"), 0.55),
              ("door_creak", A("Don't trust") + 0.6, 0.45)]
    return dict(beds=beds, music=music, events=events)
