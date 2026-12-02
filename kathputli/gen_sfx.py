"""KATHPUTLI: generate the series sound library with ElevenLabs (run once; files are cached in sfx/)."""
import json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

SFX = {
    "logo": ("sonic logo: three sharp shakes of brass ghungroo ankle bells, one deep dholak drum tap, then a single long "
             "bowed string note that bends downward and fades, eerie, dry, close", 4),
    "ghungroo": ("a short shake of small brass ankle bells, close", 1.5),
    "dholak": ("a single deep dholak drum hit, dry", 1.5),
    "bells_wind": ("small brass bells on a wooden roof ringing softly and slowly with no wind, eerie desert silence", 6),
    "string_snap": ("a taut thin string snapping, then a soft wooden clatter", 2),
    "string_creak": ("thin cords creaking under tension, wooden puppet joints clacking softly", 4),
    "wood_clack": ("wooden puppet limbs clacking together, hollow", 2),
    "puppet_drop": ("a small wooden puppet dropping and clattering into a deep stone well, distant splash", 3),
    "crowd_clap": ("a village crowd of thirty people clapping outdoors at night, a few cheers, then dying away", 4),
    "crowd_murmur": ("a small village crowd murmuring outdoors at night, desert, crickets", 15),
    "desert_night": ("desert night ambience, soft wind over sand, crickets, a distant dog barking once", 20),
    "desert_dawn": ("desert village at dawn, light wind over sand, distant peacock call, sparrows", 20),
    "kites": ("a black kite bird calling high in the sky, distant", 4),
    "well_rope": ("an old wooden well pulley creaking, a rope swaying", 4),
    "water_ripple": ("still water in a deep stone well, a few tiny drips and ripples echoing", 5),
    "match": ("a match striking and flaring", 2),
    "lamp_flame": ("an oil lamp flame flickering softly, close", 4),
    "door_wood": ("an old heavy wooden door creaking shut on iron hinges", 3),
    "footsteps_sand": ("slow light barefoot footsteps on soft sand at night", 5),
    "cloth_lift": ("heavy cloth curtain being lifted and brushed aside", 2),
    "box_lid": ("the heavy wooden lid of an old chest creaking slowly open, brass latch click first", 4),
    "chalk": ("chalk writing quickly on a school slate", 3),
    "sting": ("sudden horror sting, a dissonant bowed string screech with a deep drum boom", 3),
    "riser": ("rising horror tension riser, bowed strings and breath, building to an abrupt cut", 4),
    "boom": ("deep cinematic horror impact boom with a long dark tail", 4),
    "whoosh_burn": ("short dark whoosh like old film burning through, soft", 1.5),
    "heartbeat": ("slow heavy muffled heartbeat, cinematic", 6),
    "whispers": ("faint unintelligible whispers in a dark wooden space", 6),
    "sutradhar_sing": ("an old man's distant wordless sung call, a slow eerie folk melody, one voice, outdoors at night, "
                       "reverberant, no words", 6),
}
MUSIC = {
    "theme": ("Horror series theme for an Indian folk tale: a slow detuned bowed string (sarangi-like) melody in a minor "
              "mode over a low drone, sparse frame drum, tiny ankle bells, haunting, no vocals, ends abruptly", 30000),
    "drone": ("Dark ambient horror underscore: low tanpura-like drone, distant bowed strings, slow breathing pulse, "
              "no melody, no drums, uneasy and quiet", 60000),
    "dread": ("Slow-building horror tension cue: tremolo bowed strings, low frame drum heartbeat, ticking bells, grows "
              "to a sudden stop", 40000),
    "show_music": ("Eerie village puppet show music: a lone dholak rhythm, a wavering folk melody on a bowed string, "
                   "slightly out of tune and slowed down, desert night", 30000),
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
