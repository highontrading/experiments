"""Night 6 - Pinu Draws a Bus. Sunday at home by the lamp; the drawing; Dadaji; one empty window."""
from epi import at, end, T_TITLE


def plan():
    home = at("Sunday, I came home")
    return dict(
        beds=[("bus_idle", 0.3, home + 0.3, 0.55),
              ("rain_tin_roof", 0.3, home + 0.3, 0.4),
              ("room_night", home - 0.4, T_TITLE, 1.0),
              ("clock", home + 1.0, T_TITLE, 0.45)],
        music=[("score_drone", 0.0, T_TITLE, 0.5),
               ("tension", at("He comes when you are at work,"), at("Waving."), 0.55)],
        events=[("door_wood", home, 0.45),
                ("match", at("by the kerosene lamp."), 0.6),
                ("pencil", at("A red bus."), 0.7),
                ("pencil", at("In the windows she had drawn faces."), 0.6),
                ("baby_far", at("A woman with a baby."), 0.2),
                ("punch", at("with a ticket punch."), 0.5),
                ("bell_one", at("And he says the bus is almost full."), 0.3),
                ("paper", at("She held up her drawing."), 0.7)],
        quiet=[(at("She had never seen my bus."), at("In the windows"), 0.5)])
