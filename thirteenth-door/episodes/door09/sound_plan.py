"""Door 9 sound plan: the empty house at night, the cellar (drip, lantern creak), pages and pencil for the journal,
wind and snow under the woodcuts, then silence... and a saw. Series signature is added automatically."""
import epi

A = epi.at


def plan():
    T_TITLE = epi.T_TITLE
    beds = [
        ("room_night", 0.0, A("In the cellar,"), 0.45),
        ("clock_tick", A("Pip and I"), A("In the cellar,"), 0.3),
        ("water_drip", A("In the cellar,"), A("He built this"), 0.45),
        ("wind_house", A("He built this"), A("The last page"), 0.45),
        ("water_drip", A("The last page"), A("someone began to saw."), 0.4),
        ("room_night", A("The last page"), T_TITLE, 0.35),
    ]
    music = [
        ("drone", A("Pip and I"), A("He built this"), 0.28),
        ("tender", A("He built this"), A("That first winter,"), 0.3),
        ("dread", A("That first winter,"), A("So he began"), 0.32),
        ("drone", A("So he began"), A("I closed"), 0.36),
        ("dread", A("And somewhere behind"), T_TITLE, 0.3),
    ]
    ev = [
        ("footsteps", A("So I did") + 0.3, 0.4),
        ("paper_rustle", A("I searched") + 0.2, 0.4),
        ("floor_creak", A("I searched") + 1.2, 0.5),
        ("door_creak", A("In the cellar,") - 0.2, 0.7),
        ("footsteps", A("In the cellar,") + 0.3, 0.5),
        ("lantern", A("there was a workbench."), 0.5),
        ("paper_rustle", A("And on it,") + 0.4, 0.5),
        ("page_turn", A("The name inside") - 0.2, 0.6),
        ("hammer_wall", A("He built this") + 0.2, 0.45),
        ("hammer_wall", A("He built this") + 0.9, 0.4),
        ("page_turn", A("for his wife") - 0.2, 0.45),
        ("page_turn", A("That first winter,") - 0.2, 0.45),
        ("candle", A("That first winter,"), 0.4),
        ("shovel", A("One by one,") + 0.3, 0.45),
        ("page_turn", A("He wrote that") - 0.2, 0.45),
        ("whispers", A("Inside the walls.") - 0.3, 0.45),
        ("child_giggle", A("Inside the walls.") + 1.0, 0.25),
        ("page_turn", A("So he began") - 0.2, 0.45),
        ("saw_wood", A("So he began") + 0.6, 0.35),
        ("page_turn", A("A nursery") - 0.15, 0.4),
        ("page_turn", A("A parlor") - 0.15, 0.4),
        ("hammer_wall", A("A room for every"), 0.35),
        ("hammer_wall", A("And when he ran") + 1.5, 0.4),
        ("hammer_wall", A("And when he ran") + 2.2, 0.45),
        ("page_turn", A("The last page") - 0.1, 0.6),
        ("pen_scratch", A("the pencil had torn"), 0.7),
        ("paper_rustle", A("the pencil had torn") + 0.6, 0.6),
        ("pen_scratch", A("Twelve rooms"), 0.45),
        ("pen_scratch", A("The thirteenth,"), 0.55),
        ("door_slam", A("I closed") + 0.4, 0.35),
        ("heartbeat", A("And somewhere behind"), 0.5),
        ("floor_creak", A("in the dark of") + 0.3, 0.45),
        ("saw_wood", A("someone began to saw.") + 0.05, 0.9),
        ("saw_wood", A("someone began to saw.") + 2.2, 0.8),
    ]
    return dict(beds=beds, music=music, events=ev)
