"""Door 4 - The Rules: sound plan. The hammering runs under the last scene and cuts dead on 'it stopped.'"""
import epi

A, E = epi.at, epi.end


def plan():
    stop = A("it stopped.")
    beds = [
        ("room_night", 0.0, A("That week"), 0.7),
        ("wind_house", A("That week"), A("Then Pip found"), 0.6),
        ("room_night", A("Then Pip found"), A("That night,"), 0.7),
        ("clock_tick", A("One."), A("That night,"), 0.35),
        ("room_night", A("That night,"), stop, 0.8),
        ("clock_tick", A("That night,"), stop, 0.6),
        ("hammer_wall", A("listening to") - 0.6, stop - 0.02, 1.0),
    ]
    music = [
        ("tender", 0.0, A("That week"), 0.35),
        ("drone", A("That week"), A("One."), 0.5),
        ("dread", A("One."), A("That night,"), 0.45),
        ("drone", A("That night,"), stop, 0.6),
    ]
    events = [
        ("paper_rustle", A("had my face"), 0.4),
        ("page_turn", A("Not yet.") - 0.2, 0.5),
        ("door_creak", A("Door three grew") + 0.6, 0.6),
        ("door_creak", A("Door four,") + 0.3, 0.5),
        ("footsteps", A("Door four,") + 0.2, 0.35),
        ("paper_rustle", A("behind loose wallpaper") + 0.3, 0.8),
        ("paper_rustle", A("A typed list"), 0.7),
        ("typewriter", A("A typed list") + 0.2, 0.5),
        ("typewriter", A("One."), 0.7),
        ("typewriter", A("Two."), 0.7),
        ("typewriter", A("Three.", 2), 0.7),
        ("heartbeat", A("hide.") - 0.1, 0.6),
        ("typewriter", A("Four.", 2), 0.7),
        ("whispers", A("do not answer.") + 0.3, 0.5),
        ("typewriter", A("There were thirteen"), 0.9),
        ("page_turn", A("I read them"), 0.5),
        ("paper_rustle", A("But the last"), 0.7),
        ("pen_scratch", A("Thirteen.", 2), 0.7),
        ("floor_creak", A("That night,") + 0.6, 0.4),
        ("clock_tick", A("And at two"), 0.9),
        ("floor_creak", stop + 2.4, 0.35),
    ]
    for k in range(3):   # Dad's hammer on the planks
        events.append(("knock1", A("Dad stopped nailing") + 0.25 + k * 0.5, 0.9))
    return dict(beds=beds, music=music, events=events)
