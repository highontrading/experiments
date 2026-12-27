"""Sound effects for one film: describe each once, it is made with ElevenLabs and kept in sound/layers.
In sound/SCENE.py:  from fx import make; from mixer import Mix; make({'splash': (1.0, 'big water splash, close, single')})"""
import concurrent.futures as cf, json, os, urllib.error, urllib.request
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'layers'); os.makedirs(D, exist_ok=True)
def _one(name, spec):
    p = f'{D}/{name}.mp3'
    if os.path.exists(p): return name, 'kept'
    seconds, text = spec; body = json.dumps({'text': text, 'duration_seconds': seconds, 'prompt_influence': 0.5}).encode()
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', data=body, headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    try:
        with urllib.request.urlopen(req, timeout=120) as f: data = f.read()
        open(p, 'wb').write(data); return name, f'{len(data)} bytes'
    except urllib.error.HTTPError as e: return name, f'ERROR {e.code} {e.read()[:200]}'
def make(sounds):
    with cf.ThreadPoolExecutor(3) as ex:
        for r in ex.map(lambda kv: _one(*kv), sounds.items()): print(*r)
