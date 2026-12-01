"""Door 11 sound: running feet and door after door; each room has its own sound (rocking creak, dead clocks,
dripping water, the corridor's hum, whispered counting), ending in the workshop with saw and hammer."""
import epi

at = epi.at


def plan():
    beds = [("room_night", 0.0, epi.T_TITLE, 0.6), ("wind_house", at("Behind every door,"), at("Then I reached"), 0.4)]
    music = [("dread", at("I didn't think."), at("Behind every door,") + 1, 0.6),
             ("drone", at("Behind every door,"), at("Then I reached"), 0.6),
             ("tender", at("In room eight,"), at("But I couldn't"), 0.35),
             ("dread", at("Then I reached"), epi.T_TITLE, 0.7)]
    ev = [("paper_rustle", at("I broke") + 0.3, 0.6), ("running", at("I ran through"), 0.8),
          ("door_creak", at("Door one."), 0.7), ("floor_creak", at("its rocking horse"), 0.6),
          ("floor_creak", at("its rocking horse") + 1.6, 0.6), ("door_creak", at("Door two."), 0.7),
          ("clock_tick", at("of stopped clocks.") - 0.4, 0.4), ("door_creak", at("Door three."), 0.7),
          ("water_drip", at("cold black water"), 0.8), ("footsteps", at("Behind every door,"), 0.4),
          ("whispers", at("And in the rooms"), 0.5), ("whispers", at("setting tables"), 0.4),
          ("door_creak", at("In room six,"), 0.6), ("whispers", at("counting under"), 0.7),
          ("door_creak", at("In room eight,"), 0.6), ("footsteps", at("But I couldn't"), 0.4),
          ("door_creak", at("Then I reached"), 0.8), ("saw_wood", at("Sawdust hanging"), 0.6),
          ("hammer_wall", at("finishing a door."), 0.6)]
    return dict(beds=beds, music=music, events=ev)
