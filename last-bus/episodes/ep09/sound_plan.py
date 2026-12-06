"""Night 9 - The Newspaper. A dry old man at milestone 13; the 1979 front page; the photograph; he jumped."""
from epi import at, end, T_TITLE


def plan():
    m13, night = at("At milestone thirteen,"), at("Night nine.")
    flash = at("I was on the road that night")
    return dict(
        beds=[("bus_climb", 0.3, m13 + 0.3, 0.85),
              ("ghat_monsoon", 0.3, T_TITLE, 0.6),
              ("rain_tin_roof", night, T_TITLE, 0.55),
              ("bus_idle", m13 - 0.3, T_TITLE, 0.6)],
        music=[("score_drone", 0.0, T_TITLE, 0.5),
               ("tension", at("Under the headline,"), at("It was Tukaram."), 0.6),
               ("tension", flash, at("He jumped, he said."), 0.6)],
        events=[("clock", at("Twelve-oh-seven."), 0.5, 2.5),
                ("air_brake", m13 - 1.0, 0.7),
                ("bus_door", at("climbed in,"), 0.6),
                ("paper", at("holding a folded newspaper."), 0.5),
                ("coin", at("He paid."), 0.8),
                ("paper", at("Then he opened his newspaper,"), 0.8),
                ("heartbeat", at("The face was young."), 0.6),
                ("engine_roar", at("I saw the bus slide"), 0.45),
                ("bus_door", at("open his door."), 0.6),
                ("paper", at("He folded the newspaper."), 0.8),
                ("bell_one", at("Your father stayed."), 0.4)],
        quiet=[(at("He folded the newspaper."), at("He jumped, he said."), 0.6)])
