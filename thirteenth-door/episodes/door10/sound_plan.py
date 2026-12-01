"""Door 10 sound: a ticking countdown, hammering that comes closer every hour, then silence, breathing, footsteps."""
import epi

at = epi.at


def plan():
    stop = epi.end("the hammering stopped.")
    beds = [("room_night", 0.0, epi.T_TITLE, 0.7), ("wind_house", 3.0, stop, 0.35), ("clock_tick", 3.0, stop, 0.45)]
    music = [("drone", 3.0, at("Midnight.") + 0.5, 0.5), ("dread", at("Midnight."), stop, 0.7),
             ("drone", at("We crawled"), epi.T_TITLE, 0.6)]
    ev = [("saw_wood", 0.2, 0.6), ("candle", at("Night twelve."), 0.5), ("page_turn", at("I knew"), 0.5),
          ("paper_rustle", at("Count the doors."), 0.5), ("pen_scratch", at("Never open"), 0.3),
          ("clock_chime", at("Midnight."), 0.8)]
    # the hammering: far and soft upstairs, louder on the stairs, right outside the door at two
    ev += [("hammer_wall", at("The hammering began") - 0.2, 0.35), ("hammer_wall", at("Slow."), 0.4),
           ("hammer_wall", at("It came down"), 0.6), ("floor_creak", at("the stairs."), 0.5),
           ("hammer_wall", at("It was in"), 0.85), ("hammer_wall", at("Every blow"), 1.0),
           ("hammer_wall", at("And then,"), 1.0)]
    # silence, hiding, the heart, the footsteps
    ev += [("running", at("We crawled"), 0.4), ("door_creak", at("pulled the door") - 0.2, 0.6),
           ("door_slam", at("the door shut.") + 0.2, 0.35), ("heartbeat", at("I could hear my"), 0.8),
           ("footsteps", at("Footsteps."), 0.9), ("floor_creak", at("Stopping right") + 0.4, 0.7),
           ("whispers", at("And a hand"), 0.3)]
    return dict(beds=beds, music=music, events=ev)
