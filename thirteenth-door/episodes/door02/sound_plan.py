"""Door 2 sound plan: the cold nursery, Dad's pencil and paper, the field, the nails, the hammering."""
import epi

A = epi.at


def plan():
    n0, n1 = 0.0, A("Dad didn't believe")           # night in the nursery
    d0, d1 = n1, A("I went outside")                 # morning: hall, blueprints, breakfast
    f0, f1 = d1, A("That night")                     # outside in the wheat
    beds = [("room_night", n0, n1, 0.8), ("wind_house", n0, n1, 0.35),
            ("morning", d0, d1, 0.5),
            ("wind_house", f0, f1, 0.6), ("crows", f0, f1, 0.35),
            ("room_night", f1, epi.T_TITLE - 4.0, 0.8), ("morning", A("And when the"), epi.T_TITLE, 0.5)]
    music = [("drone", 0.3, A("None came out") - 0.6, 0.55),
             ("tender", A("A little bed"), A("And a wardrobe"), 0.35),
             ("dread", A("He spread"), A("I went outside"), 0.45),
             ("drone", A("That night"), epi.T_TITLE, 0.6)]
    ev = [("door_creak", 0.2, 0.7), ("block_roll", 1.0, 0.6),
          ("floor_creak", A("dusty and cold"), 0.6), ("footsteps", A("dusty and cold") + 0.3, 0.35),
          ("candle", A("dusty and cold") + 1.0, 0.4),
          ("floor_creak", A("A rocking horse") + 0.2, 0.7), ("floor_creak", A("A rocking horse") + 0.9, 0.5),
          ("door_creak", A("And a wardrobe") + 0.3, 0.5),
          ("whispers", A("led into it"), 0.35), ("child_giggle", A("None came out") + 0.9, 0.4),
          ("footsteps", A("The next morning"), 0.5),
          ("pen_scratch", A("with his tape") + 0.5, 0.6), ("pen_scratch", A("it all."), 0.7),
          ("pen_scratch", A("Every window"), 0.6),
          ("paper_rustle", A("He spread"), 0.8), ("knock1", A("and tapped") + 0.5, 0.25),
          ("knock1", A("and tapped") + 0.9, 0.25), ("knock1", A("and tapped") + 1.3, 0.25),
          ("pen_scratch", A("There was no"), 0.7), ("heartbeat", A("Not an inch"), 0.5),
          ("pen_scratch", A("By every rule"), 0.6), ("page_turn", A("By every rule") - 0.2, 0.5),
          ("pen_scratch", A("twelve feet"), 0.5), ("crows", A("Just clapboards"), 0.4),
          ("candle", A("That night"), 0.4),
          ("clock_tick", A("At three in"), 0.8), ("clock_chime", A("At three in") + 0.3, 0.5),
          ("heartbeat", A("And when the"), 0.45)]
    t0 = A("That night")
    for k in range(6):                                # Dad's nails
        ev.append(("hammer_wall", t0 + 0.5 + k * 0.45, 0.35))
    t1 = A("the hammering started")
    ev.append(("hammer_wall", t1, 1.0))
    ev.append(("hammer_wall", t1 + 1.4, 0.9))
    return dict(beds=beds, music=music, events=ev)
