"""Door 1 sound plan: beds, score and one-shots from the shared library, timed to the narration."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import epi

A = epi.at


def plan():
    import shots as S
    T = S.T
    beds = [("wind_house", T["moved"] - 0.5, T["seven"], 0.8),
            ("crows", T["moved"], T["stairs"], 0.5),
            ("room_night", T["seven"], T["morning"], 0.8),
            ("morning", T["morning"], T["night"], 0.7),
            ("room_night", T["night"], epi.T_TITLE, 0.9),
            ("clock_tick", T["three"], T["hammer"], 0.6)]
    music = [("tender", T["intro"], T["stairs"], 0.6),
             ("drone", T["stairs"], T["morning"], 0.7),
             ("dread", T["morning"], T["first"], 0.6),
             ("drone", T["first"], epi.T_TITLE, 0.8)]
    ev = [("page_turn", T["autumn"] - 0.1, 0.8), ("pen_scratch", T["autumn"] + 0.8, 0.6),
          ("car_old", T["moved"] - 0.4, 0.7), ("paper_rustle", T["cheap"] + 0.2, 0.5),
          ("floor_creak", T["stairs"] + 0.4, 0.6), ("footsteps", T["stairs"] + 0.2, 0.5),
          ("page_turn", T["seven"] - 0.1, 0.7), ("pen_scratch", T["seven"] + 0.2, 0.6),
          ("clock_chime", T["three"] + 0.4, 0.6)]
    for h in S.HAMMER_BED:
        ev.append(("knock1", T["hammer"] + h, 0.9))
    for h in (0.15, 1.15, 2.15, 3.1):
        ev.append(("knock1", T["steady"] + h, 0.9))
    ev += [("hammer_wall", T["steady"] + 0.3, 0.25),
           ("floor_creak", T["pipes"] + 0.2, 0.5), ("footsteps", T["pipes"], 0.4),
           ("door_creak", T["morning"] + 0.3, 0.35),
           ("match", T["night"] + 0.2, 0.8), ("candle", T["night"] + 0.6, 0.6),
           ("footsteps", T["crept"] - 0.1, 0.5), ("floor_creak", T["knelt"] + 0.2, 0.6),
           ("whispers", T["first"] + 0.5, 0.35), ("heartbeat", T["something"] - 0.4, 0.7),
           ("knocks3", S.KNOCK0, 1.0)]
    for k in S.KNOCKBACK:
        ev.append(("knock1", k - 0.03, 0.55))
    ev += [("door_creak", T["opens"] - 2.0, 0.9), ("block_roll", T["wide_open"] + 0.6, 0.9),
           ("child_giggle", T["wide_open"] + 2.4, 0.4)]
    return dict(beds=beds, music=music, events=ev)
