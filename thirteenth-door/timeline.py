"""Episode 1 timing: VO placement with dread beats, word times (Whisper-verified),
captions with one red word, scare cues (stutters, flashes)."""
import json, re, difflib, os

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
VO_OFFSET = 1.60        # three knocks come first
VO_SPEED = 1.0
# silent dread beats inserted into the narration: (raw VO time, seconds)
GAPS = [(4.80, 1.4),    # after "hammering." - it stops; June sits up
        (8.50, 1.1),    # after "one more door." - the reveal sting
        (12.25, 0.7),   # after "thirty-one." - the farmhouse
        (17.64, 0.8),   # after "keyhole." - push into the keyhole
        (24.08, 1.3),   # after "frame." - Dad stops laughing
        (27.10, 1.5),   # after "keyhole." - heartbeat, kneeling
        (28.85, 1.6),   # after "looked back." - THE EYE
        (32.06, 0.9),   # after "three times." - knocks
        (34.56, 0.5)]   # before "So I did."
VO_END_RAW = 35.44
END_DOOR = 5.0          # door creaks open after the last line
TITLE = 4.2             # title card
RED_WORD_CHUNK = "looked back."


def vo_to_final(t):
    return VO_OFFSET + t / VO_SPEED + sum(g for p, g in GAPS if t >= p)


F = vo_to_final
T_TITLE = F(VO_END_RAW) + END_DOOR
DUR = round(T_TITLE + TITLE, 2)

# scare cues on the final timeline: 2-frame stutters and a flash on the eye
T_EYE = F(28.08)        # "back"
STUTTERS = [(T_EYE - 0.02, 0.4)]
FLASHES = [(T_EYE, 0.07)]


def _norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def words():
    tts = json.load(open(os.path.join(HERE, "audio/ep01_words_tts.json")))
    try:
        wh = json.load(open(os.path.join(HERE, "audio/ep01_words_whisper.json")))
    except FileNotFoundError:
        wh = []
    sm = difflib.SequenceMatcher(a=[_norm(w["w"]) for w in tts], b=[_norm(w["w"]) for w in wh], autojunk=False)
    m = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            m[blk.a + k] = blk.b + k
    out = []
    for i, w in enumerate(tts):
        s, e, src = w["s"], w["e"], "tts"
        # ElevenLabs' character alignment is exact; Whisper is used to verify the words, not to move them
        if i in m:
            src = "tts+whisper"
        out.append(dict(w=w["w"], s=F(s), e=F(e), src=src))
    return out


CHUNKS = ("Every night | at three a.m., | something | in our house | started hammering. | And every morning... | "
          "there was | one more door. | I was ten. | It was nineteen thirty-one. | The first one grew | in the upstairs hall. | "
          "No handle. | Just a keyhole. | Dad said | the old owners | must have | papered over it. | But the wallpaper | "
          "ran right | behind the frame. | That night, | I looked | through the keyhole. | Something | looked back. | "
          "Then it knocked. | Three times. | Dad said | never open it. | So I did.")


def captions():
    ws = words()
    parts = [p.split() for p in CHUNKS.split("|")]
    assert sum(map(len, parts)) == len(ws), (sum(map(len, parts)), len(ws))
    caps, i, chunks = [], 0, []
    for p in parts:
        chunks.append((" ".join(p), ws[i:i + len(p)]))
        i += len(p)
    for k, (raw, c) in enumerate(chunks):
        text = raw.upper().replace("...", "…").replace("NINETEEN THIRTY-ONE", "1931").replace("THREE A.M.", "3 A.M.")
        text = re.sub(r"[,.:]+$", "", text)
        start = c[0]["s"] - 0.04
        end = c[-1]["e"] + 0.45
        if k + 1 < len(chunks):
            end = min(end, chunks[k + 1][1][0]["s"] - 0.04)
        caps.append(dict(text=text, s=start, e=end, red=(raw == RED_WORD_CHUNK)))
    return caps


if __name__ == "__main__":
    print("DUR", DUR, "title at", round(T_TITLE, 2), "eye at", round(T_EYE, 2))
    for c in captions():
        print(f'{c["s"]:6.2f}-{c["e"]:6.2f}  {"*" if c["red"] else " "} {c["text"]}')
