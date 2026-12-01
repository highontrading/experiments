"""Single source of truth for timing: VO placement, word times (Whisper), captions."""
import json, re, difflib, os

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
DUR = 60.0
VO_OFFSET = 0.60
PUNCH_RAW = 54.92        # raw VO time where the punchline beat is inserted ("Officially... | the emus won")
PUNCH_GAP = 0.70


def vo_to_final(t):
    return t + VO_OFFSET + (PUNCH_GAP if t >= PUNCH_RAW else 0.0)


def _norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def words():
    """Script words with Whisper start/end times (TTS alignment as fallback)."""
    tts = json.load(open(os.path.join(HERE, "audio/words_tts.json")))
    try:
        wh = json.load(open(os.path.join(HERE, "audio/words_whisper.json")))
    except FileNotFoundError:
        wh = []
    a = [_norm(w["w"]) for w in tts]
    b = [_norm(w["w"]) for w in wh]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    m = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            m[blk.a + k] = blk.b + k
    out = []
    for i, w in enumerate(tts):
        s, e = w["s"], w["e"]
        src = "tts"
        if i in m:
            ws = wh[m[i]]
            if abs(ws["s"] - s) < 0.35:
                s, e, src = ws["s"], ws["e"], "whisper"
        out.append(dict(w=w["w"], s=vo_to_final(s), e=vo_to_final(e), src=src))
    return out


CHUNKS = ("The machine gun | jammed. | A thousand emus... | just staring | at him. | Australia, | nineteen thirty-two. | "
          "Twenty thousand emus | invaded | the wheat farms | and ate | everything | in sight. | So the farmers | "
          "called in | the army. | The army sent | one major. | Two soldiers. | Two machine guns. | Ten thousand bullets. | "
          "He set | an ambush. | A thousand emus | walked right in. | And then... | well. | You saw. | The emus | "
          "simply... | split up. | So he bolted | a gun | onto a truck. | The emus | outran the truck. | The newspapers | "
          "laughed. | The army | retreated. | Came back. | Retreated again. | Final count: | nearly ten thousand | "
          "bullets. | About ten | for every emu. | The major said, | with soldiers | like these birds, | he could face | "
          "any army | on Earth. | Officially... | the emus won.")


def captions():
    """Hand-chunked 1-3 word captions, timed from the word list."""
    ws = words()
    parts = [p.split() for p in CHUNKS.split("|")]
    assert sum(map(len, parts)) == len(ws), (sum(map(len, parts)), len(ws))
    caps, i = [], 0
    chunks = []
    for p in parts:
        chunks.append(ws[i:i + len(p)])
        i += len(p)
    for k, c in enumerate(chunks):
        text = " ".join(w["w"] for w in c).upper().replace("...", "…")
        text = text.replace("NINETEEN THIRTY-TWO", "1932").replace("TWENTY THOUSAND", "20,000")
        text = text.replace("TEN THOUSAND", "10,000")
        text = re.sub(r"[,.:]+$", "", text)
        start = c[0]["s"] - 0.04
        end = c[-1]["e"] + 0.3
        if k + 1 < len(chunks):
            end = min(end, chunks[k + 1][0]["s"] - 0.04)
        caps.append(dict(text=text, s=start, e=end))
    return caps


if __name__ == "__main__":
    ws = words()
    print(sum(w["src"] == "whisper" for w in ws), "/", len(ws), "word times from Whisper")
    for c in captions():
        print(f'{c["s"]:6.2f}-{c["e"]:6.2f}  {c["text"]}')
