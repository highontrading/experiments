"""Door 8 sound plan: a candlelit room, pen-on-paper for the letter, sepia flashbacks under wind,
morning birds that turn wrong in the kitchen. Series signature (knocks, whooshes, scare sting, end theme) is automatic."""
import epi

A = epi.at


def plan():
    T_TITLE = epi.T_TITLE
    beds = [
        ("phonograph", 0.0, A("That night,"), 0.35),                 # recap: the wax cylinder crackle
        ("room_night", A("That night,"), A("In the morning,"), 0.5),
        ("candle", A("That night,"), A("In the morning,"), 0.35),
        ("wind_house", A("In nineteen-oh-four,"), A("But this house always"), 0.4),
        ("clock_tick", A("Tonight I'm going"), A("In the morning,"), 0.3),
        ("morning", A("In the morning,"), A("And on the kitchen"), 0.35),
        ("room_night", A("And on the kitchen"), T_TITLE, 0.3),
    ]
    music = [
        ("tender", A("My darling June."), A("In nineteen-oh-four,"), 0.32),
        ("drone", A("In nineteen-oh-four,"), A("When this farm"), 0.3),
        ("tender", A("When this farm"), A("Tonight I'm going"), 0.26),
        ("dread", A("Tonight I'm going"), A("In the morning,"), 0.36),
        ("drone", A("Door eight was gone."), T_TITLE, 0.38),
    ]
    ev = [
        ("paper_rustle", A("I found") + 0.3, 0.7),
        ("paper_rustle", A("My darling June.") - 0.5, 0.6),
        ("page_turn", A("I thought if") - 0.3, 0.4),
        ("crows", A("In nineteen-oh-four,") + 0.2, 0.4),
        ("footsteps", A("In nineteen-oh-four,") + 0.4, 0.4),
        ("hammer_wall", A("The doors came,") + 0.3, 0.5),
        ("hammer_wall", A("The doors came,") + 1.3, 0.45),
        ("door_creak", A("she opened the last") + 0.8, 0.7),
        ("door_slam", A("and the house took her") + 0.25, 0.8),
        ("whispers", A("and the house took her") + 0.6, 0.35),
        ("running", A("I ran,"), 0.6),
        ("typewriter", A("When this farm") + 0.1, 0.35),
        ("pen_scratch", A("When this farm") + 2.3, 0.5),
        ("floor_creak", A("Tonight I'm going") + 0.2, 0.6),
        ("door_creak", A("to bring your father home."), 0.75),
        ("whispers", A("to bring your father home.") + 0.6, 0.3),
        ("floor_creak", A("Door eight was gone.") - 0.2, 0.4),
        ("heartbeat", A("written in fresh"), 0.5),
    ]
    # the pen: a scratch under every line of the letter as it writes on
    for ph in ("My darling June.", "I grew up", "And it never stopped", "But this house always", "I thought if",
               "Look after Pip."):
        ev.append(("pen_scratch", A(ph), 0.35))
    return dict(beds=beds, music=music, events=ev)
