"""Generate the shared series sound library with ElevenLabs (run once; files are cached in sfx/)."""
import json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

SFX = {
    "knocks3": ("three slow heavy knocks on an old wooden door in an empty house, dry and close, eerie silence after", 4),
    "knock1": ("a single heavy knock on an old wooden door, close and dry", 1.5),
    "hammer_wall": ("muffled slow hammering inside the wall of an old wooden house at night, steady blows, plaster creaks", 6),
    "door_creak": ("long slow creak of an old wooden door opening in a silent house", 5),
    "door_slam": ("heavy old wooden door slamming shut in a house, reverberant", 2.5),
    "floor_creak": ("a single old wooden floorboard creaking under a slow footstep", 1.5),
    "footsteps": ("slow soft barefoot footsteps on old creaking wooden floorboards in a quiet house", 5),
    "running": ("a child running fast barefoot down an old wooden hallway, panicked", 4),
    "clock_tick": ("old mechanical clock ticking slowly in a quiet room at night", 6),
    "clock_chime": ("grandfather clock chiming three times, distant and reverberant", 6),
    "heartbeat": ("slow heavy muffled heartbeat, cinematic", 6),
    "sting": ("sudden horror sting, dissonant screeching strings with a deep boom", 3),
    "riser": ("rising horror tension riser, strings and air, building to an abrupt cut", 4),
    "boom": ("deep cinematic horror impact boom with a long dark tail", 4),
    "whoosh_burn": ("short dark whoosh like old film burning through, soft", 1.5),
    "wind_house": ("wind moaning softly around an old farmhouse at night, distant creaks, ambience", 20),
    "room_night": ("quiet night room tone in an old house, faint crickets outside, subtle hum", 20),
    "morning": ("quiet country morning, distant birds and a rooster, old house", 15),
    "crows": ("crows cawing in the distance at dusk", 5),
    "candle": ("candle flame flickering with a soft crackle, close", 4),
    "match": ("a match striking and flaring", 2),
    "page_turn": ("old paper diary page turning, close", 2),
    "pen_scratch": ("fountain pen scratching on paper, writing quickly", 4),
    "typewriter": ("1930s typewriter typing a few lines with a carriage return bell", 6),
    "phonograph": ("old wax cylinder phonograph crackle and hiss, warped and slow", 8),
    "radio_static": ("old 1930s radio static and tuning whine", 5),
    "whispers": ("faint unintelligible ghostly whispers in a dark room", 6),
    "child_giggle": ("a distant echoing child's giggle in an empty house, eerie", 3),
    "block_roll": ("a small wooden toy block tumbling and rolling across a wooden floor", 3),
    "thunder": ("distant rolling thunder at night", 6),
    "rain_window": ("rain against an old window at night", 15),
    "car_old": ("1930s car engine idling then driving away on a dirt road", 6),
    "fire": ("old house fire crackling and roaring, timber burning", 8),
    "water_drip": ("water dripping in a dark flooded room, echo", 6),
    "saw_wood": ("hand saw cutting wood slowly in a workshop, then stopping", 5),
    "chalk_crayon": ("child drawing quickly with a wax crayon on paper", 4),
    "paper_rustle": ("old newspaper rustling and being unfolded", 3),
    "shovel": ("a lantern swinging on a creaking metal handle in the dark", 4),
}
MUSIC = {
    "theme": ("Horror series theme: a slow, warped, slightly out-of-tune music box lullaby in a minor key over low sustained "
              "strings, haunting and sparse, no drums, builds gently then stops", 30000),
    "drone": ("Dark ambient horror underscore: low sustained strings, distant wordless choir, slow breathing pulses, no "
              "melody, no drums, uneasy and quiet", 60000),
    "dread": ("Slow-building horror tension cue: tremolo strings, low piano notes, ticking pulse, grows to a sudden stop", 40000),
    "tender": ("Melancholy 1930s memory cue: soft solo piano and a faraway music box, gentle but sad, sparse", 40000),
}


def post(url, body, path):
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as r:
        open(path, "wb").write(r.read())


def job(item):
    kind, name, spec = item
    path = f"sfx/{name}.mp3"
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return name, "cached"
    try:
        if kind == "sfx":
            post("https://api.elevenlabs.io/v1/sound-generation",
                 {"text": spec[0], "duration_seconds": spec[1], "prompt_influence": 0.6}, path)
        else:
            post("https://api.elevenlabs.io/v1/music", {"prompt": spec[0], "music_length_ms": spec[1]}, path)
        return name, "ok"
    except Exception as e:
        return name, f"ERROR {e}"


if __name__ == "__main__":
    items = [("sfx", k, v) for k, v in SFX.items()] + [("music", k, v) for k, v in MUSIC.items()]
    with ThreadPoolExecutor(3) as ex:
        for name, st in ex.map(job, items):
            print(name, st, flush=True)
