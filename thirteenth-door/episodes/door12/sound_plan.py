"""Door 12 sound: the workshop (lamp creak, chisel, the tender grief theme), the run home, three knocks."""
import epi

A = epi.at


def plan():
    k = A("someone knocked")
    return dict(
        beds=[("room_night", 0.0, A("I ran back"), 0.8),
              ("candle", 0.0, A("I ran back"), 0.5),
              ("wind_house", A("I ran back"), epi.T_TITLE, 0.7)],
        music=[("drone", 0.0, A("Silas Crowe"), 0.6),
               ("tender", A("Silas Crowe"), A("Every family"), 0.7),
               ("dread", A("Every family"), A("Alone.") - 0.3, 0.7),
               ("drone", A("I ran back"), k - 1.0, 0.6)],
        events=[("saw_wood", 0.6, 0.15),
                ("pen_scratch", A("my name"), 0.5),          # the chisel cutting the letters
                ("hammer_wall", A("my name") + 0.8, 0.25),
                ("pen_scratch", A("June,") + 0.3, 0.4),
                ("floor_creak", A("Where's my"), 0.5),
                ("shovel", A("Silas Crowe") + 1.0, 0.25),    # iron chisel set down on the bench
                ("floor_creak", A("and turned"), 0.7),
                ("clock_tick", A("A father"), 0.3),
                ("whispers", A("A mother stayed"), 0.6),
                ("whispers", A("A mother stayed", 2), 0.6),
                ("heartbeat", A("And suddenly"), 0.7),
                ("paper_rustle", A("The house can"), 0.6),
                ("heartbeat", A("Alone."), 0.9),
                ("running", A("I ran back"), 0.9),
                ("door_slam", A("through every") + 0.4, 0.4),
                ("door_slam", A("through every") + 1.3, 0.35),
                ("door_creak", A("But when"), 0.6),
                ("heartbeat", A("Pip's bed"), 0.6),
                ("knock1", k + 0.45, 0.9),
                ("knock1", k + 0.9, 0.9),
                ("knocks3", A("Three times") + 0.3, 1.0)],
    )
