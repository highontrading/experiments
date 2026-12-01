"""Door 3 sound plan: the hall, the lane into town, the hush of the library, paper, the photograph."""
import epi

A = epi.at


def plan():
    h1 = A("So I rode")
    r1 = A("to the library")
    s1 = A("Avery for")
    beds = [("morning", 0.0, h1, 0.5),
            ("wind_house", h1, s1, 0.5), ("crows", h1, s1, 0.3),
            ("room_night", s1, epi.T_TITLE, 0.45), ("clock_tick", s1, A("Eighteen eighty-two"), 0.35),
            ("clock_tick", A("and never speak"), A("Nineteen-oh-four"), 0.35)]
    music = [("tender", 0.4, s1, 0.35),
             ("dread", A("Eighteen eighty-two"), A("At the bottom"), 0.45),
             ("drone", A("At the bottom"), A("She had my face") - 0.6, 0.55),
             ("drone", A("She had my face") + 0.4, epi.T_TITLE, 0.6)]
    ev = [("footsteps", A("Mom wouldn't look") + 0.2, 0.4),
          ("car_old", r1 + 0.1, 0.25), ("door_creak", s1 - 0.5, 0.4), ("footsteps", s1, 0.3),
          ("heartbeat", A("She went pale"), 0.45),
          ("footsteps", A("Then she brought"), 0.35), ("boom", A("Then she brought") + 1.4, 0.25),
          ("paper_rustle", A("Eighteen eighty-two") + 0.5, 0.7),
          ("paper_rustle", A("Neighbors report"), 0.6), ("hammer_wall", A("every night") , 0.35),
          ("hammer_wall", A("for thirteen nights") + 0.4, 0.3),
          ("paper_rustle", A("Then the mother"), 0.6), ("paper_rustle", A("The father"), 0.6),
          ("whispers", A("and never speak"), 0.3),
          ("paper_rustle", A("Nineteen-oh-four"), 0.6), ("hammer_wall", A("Thirteen nights of"), 0.3),
          ("paper_rustle", A("Nineteen nineteen"), 0.6),
          ("page_turn", A("Every family"), 0.6), ("clock_chime", A("Every time") + 1.2, 0.45),
          ("paper_rustle", A("At the bottom") + 0.7, 0.5),
          ("heartbeat", A("and a red"), 0.5), ("heartbeat", A("She had my"), 0.55),
          ("child_giggle", A("She had my face") + 2.2, 0.35)]
    ph = A("So I rode")
    for k in range(3):
        ev.append(("block_roll", ph + 0.4 + k * 0.8, 0.12))   # bicycle tick
    return dict(beds=beds, music=music, events=ev)
