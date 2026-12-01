"""Door 6 sound: night hall, Dad's lantern, the count, the old car and the typewriter, then the wall."""
import epi
A, E = epi.at, epi.end


def plan():
    T = epi.T_TITLE
    beds = [("room_night", 0.0, A("Sheriff Pell drove"), 0.8),
            ("clock_tick", A("He told us"), A("At a hundred") + 0.4, 0.55),
            ("morning", A("Sheriff Pell drove"), A("That night"), 0.45),
            ("wind_house", A("Then he walked"), A("That night"), 0.35),
            ("room_night", A("That night"), T, 0.8)]
    music = [("dread", 0.0, A("At sixty"), 0.4),
             ("drone", A("At sixty"), A("Sheriff Pell drove"), 0.5),
             ("tender", A("He looked at her"), A("That night"), 0.3),
             ("drone", A("That night"), T, 0.55)]
    events = [("match", A("It was Dad") + 0.2, 0.5), ("door_creak", A("Dad went into") + 0.1, 0.7),
              ("footsteps", A("Dad went into") + 0.3, 0.5),
              ("door_slam", A("He told us") - 0.3, 0.45),
              ("candle", A("went out") + 0.1, 0.6), ("heartbeat", A("went out") + 0.4, 0.6),
              ("hammer_wall", A("At a hundred") + 0.9, 0.35), ("paper_rustle", A("At a hundred") + 1.0, 0.4),
              ("car_old", A("Sheriff Pell drove") - 0.3, 0.7), ("crows", A("Sheriff Pell drove") + 0.4, 0.4),
              ("typewriter", A("and typed") + 0.1, 0.7), ("typewriter", A("Walter Hollis") - 0.1, 0.8),
              ("typewriter", A("Missing.") - 0.1, 0.7), ("typewriter", A("No sign") - 0.1, 0.8),
              ("knock1", E("a struggle.") + 0.05, 0.8),
              ("footsteps", A("Then he walked"), 0.5), ("floor_creak", A("Five he said") - 0.2, 0.4),
              ("footsteps", A("He couldn't see"), 0.35),
              ("candle", A("That night") + 0.1, 0.5), ("floor_creak", A("That night") + 0.6, 0.5),
              ("hammer_wall", A("And from somewhere") + 0.8, 0.3),
              ("whispers", A("And from somewhere") + 1.2, 0.6), ("whispers", A("Dad was calling") + 0.3, 0.8),
              ("heartbeat", A("Dad was calling") + 1.0, 0.6)]
    return dict(beds=beds, music=music, events=events)
