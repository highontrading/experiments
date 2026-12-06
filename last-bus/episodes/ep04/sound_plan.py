"""Night 4 - The Logbook. Home at morning; the depot office; the key; the 1979 page; Pooja More, age ten."""
from epi import at, end, T_TITLE


def plan():
    depot, page = at("Shinde Saheb kept a red logbook"), at("Fourteenth of July,")
    return dict(
        beds=[("room_night", 0.3, depot + 0.3, 0.8),
              ("depot_day", at("I had to know") - 0.3, T_TITLE, 0.55),
              ("clock", at("At lunch,"), T_TITLE, 0.6)],                   # the office clock while Shinde sleeps
        music=[("score_drone", 0.0, T_TITLE, 0.55),
               ("tension", at("At the bottom, in red ink:"), at("Pooja More."), 0.6),
               ("tension", at("The ink was still wet."), at("That name was not there"), 0.55)],
        events=[("boots_wet", 0.6, 0.35),
                ("drawer_key", at("I took the key"), 0.8),
                ("drawer_key", at("and opened the drawer."), 0.9),
                ("paper", page - 0.4, 0.8),
                ("paper", at("Under it, a list."), 0.5),
                ("coin", at("The coin had frightened him."), 0.4),
                ("baby_far", at("A woman and her baby."), 0.3),
                ("bell_one", at("Conductor: Dattu More."), 0.35),
                ("pencil", at("scratched out, with a blade."), 0.6),
                ("heartbeat", at("Pooja is my daughter's"), 0.6),
                ("door_wood", at("Behind me,") - 0.2, 0.45)],
        quiet=[(at("Passenger thirteen."), at("Pooja More.") - 0.5, 0.4)])
