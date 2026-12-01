"""Door 13 sound: going back for everyone, forty hands, the house screaming and burning, a quiet morning
car ride... the mirror. Then an old woman's room, and hammering."""
import epi

A = epi.at


def plan():
    return dict(
        beds=[("room_night", 0.0, A("Behind us"), 0.8),
              ("whispers", A("I led them"), A("Forty hands"), 0.5),
              ("wind_house", A("Behind us"), A("We ran out"), 1.0),
              ("fire", A("We ran out"), A("In the morning"), 1.0),
              ("morning", A("In the morning"), A("and counted five"), 0.8),
              ("car_old", A("In the morning"), A("and counted five"), 0.6),
              ("room_night", A("I'm an old"), epi.T_TITLE, 0.8),
              ("clock_tick", A("I'm an old"), A("Last night"), 0.5)],
        music=[("drone", 0.0, A("So I went"), 0.6),
               ("dread", A("So I went"), A("Forty hands"), 0.6),
               ("riser", A("Forty hands"), A("And we opened it") + 0.4, 0.7),
               ("tender", A("Pip was inside"), A("Behind us"), 0.8),
               ("dread", A("Behind us"), A("In the morning"), 0.9),
               ("tender", A("In the morning"), A("Then I looked"), 0.6),
               ("drone", A("I'm an old"), epi.T_TITLE, 0.5)],
        events=[("heartbeat", 1.6, 0.5),
                ("running", A("So I went"), 0.7),
                ("chalk_crayon", A("Dad,") + 0.3, 0.6),
                ("footsteps", A("I led them"), 0.8),
                ("footsteps", A("Every family"), 0.6),
                ("door_creak", A("And we opened it") + 0.3, 1.0),
                ("thunder", A("to scream"), 0.6),
                ("page_turn", A("Behind us") + 0.4, 0.5),
                ("typewriter", A("Behind us") + 1.0, 0.3),
                ("phonograph", A("Behind us") + 1.6, 0.3),
                ("door_slam", A("Every door slammed"), 1.0),
                ("door_slam", A("Every door slammed") + 0.35, 0.9),
                ("door_slam", A("Every door slammed") + 0.7, 0.9),
                ("boom", A("Every wall split"), 0.6),
                ("whispers", A("Somewhere far away"), 0.5),
                ("running", A("We ran out"), 0.9),
                ("boom", A("as the farmhouse") + 3.0, 0.5),
                ("crows", A("In the morning") + 0.5, 0.5),
                ("heartbeat", A("Then I looked"), 0.6),
                ("hammer_wall", A("I heard hammering") + 0.25, 0.9),
                ("hammer_wall", A("I heard hammering") + 1.25, 0.8),
                ("hammer_wall", A("I heard hammering") + 2.25, 0.9)],
    )
