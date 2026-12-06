"""Night 10 - Dattu. A night at home; 12:10; the bell rope rings itself; the conductor from 1979; Pinu's ticket."""
from epi import at, end, T_TITLE


def plan():
    home, back = at("The next night I stayed home."), at("So the night after,")
    return dict(
        beds=[("rain_tin_roof", 0.3, home + 0.3, 0.5),
              ("room_night", home - 0.3, back + 0.3, 1.0),
              ("clock", home + 0.6, back, 0.5),
              ("bus_climb", back - 0.3, at("Twelve-ten.") + 1.5, 0.85),
              ("fog_night", back - 0.3, T_TITLE, 0.9),
              ("bus_idle", at("Twelve-ten.") + 1.0, T_TITLE, 0.55)],
        music=[("score_drone", 0.0, T_TITLE, 0.5),
               ("tension", at("At the back of the bus,"), at("Papa."), 0.5),
               ("tension", at("He punched one more ticket."), at("Pooja More."), 0.55)],
        events=[("door_wood", at("I locked the door,"), 0.6),
                ("match", at("lit the lamp,"), 0.7),
                ("air_brake", at("Milestone thirteen."), 0.7),
                ("bell_one", at("Ting.", 1), 0.95),
                ("bell_one", at("Ting.", 2), 0.85),
                ("steps_wet", at("He walked down the aisle"), 0.5),
                ("punch", at("He punched one more ticket.") + 0.6, 1.0),
                ("punch", at("Twice."), 1.0),
                ("paper", at("And he held it out to me."), 0.55),
                ("heartbeat", at("I read the name."), 0.5)],
        quiet=[(at("Nobody was waiting."), at("Then the bell rope moved."), 0.35),
               (at("Papa."), at("He walked down the aisle"), 0.5)])
