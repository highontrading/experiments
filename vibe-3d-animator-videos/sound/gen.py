"""Generate every sound effect once with ElevenLabs (cached in sound/layers)."""
import json, os, urllib.request, concurrent.futures as cf
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'layers'); os.makedirs(D, exist_ok=True)
S = {
 'rattle': (0.7, 'wooden toy box lid rattling and shaking nervously, close up, dry, no music'),
 'punch': (1.0, 'huge cartoon boxing glove punch impact, deep bassy thump with leather slap, very close, dry, single hit'),
 'whoosh': (0.6, 'very fast punchy whoosh swing past the camera, single, dry'),
 'boing': (3.0, 'loud cartoon jack-in-the-box spring wobble, long twangy metallic boi-oi-oi-oing that keeps oscillating for three seconds and slows down'),
 'doorslap': (0.6, 'loud wooden door slams flat on a hard floor, one sharp slap'),
 'thud1': (1.2, 'one huge heavy concrete block slams on the floor, one deep boom thud, loud'),
 'thud2': (1.0, 'heavy ceramic block landing on another block, deep solid clack, single hit, close'),
 'scrape': (1.0, 'heavy stone block sliding and scraping on a smooth floor, short'),
 'clunk': (1.0, 'heavy block rocks upright and shuts with a satisfying solid clunk, single hit, bassy'),
 'tick': (0.5, 'one small wooden toy letter block dropped on a table, single light tap, dry, close'),
 'fallwhistle': (0.6, 'short comic falling slide whistle going down, tiny, soft'),
 'plop': (0.6, 'loud squishy splat of wet clay thrown on a table, one heavy hit'),
 'antenna': (0.9, 'tiny thin spring antenna wobble, cute small doing, soft, single'),
 'hop': (0.5, 'loud single wooden knock on a table with a soft mallet, one tap'),
 'chain': (0.6, 'pull chain lamp switch, metal bead chain tug then one crisp click, close up'),
 'lampbuzz': (1.0, 'old bulb flickers on with a tiny electric buzz, warm, short, quiet'),
 'chirp': (1.2, 'tiny cute robot happy chirp, two rising friendly beeps, soft, no words'),
 'curious': (0.8, 'tiny cute robot curious questioning beep, one soft rising note, no words'),
 'night': (7.0, 'quiet room at night, faint crickets outside a window, soft air, no music'),
 'bun': (0.6, 'soft fresh burger bun dropped on a ceramic plate, single soft thump, close up'),
 'lettuce': (0.7, 'crisp lettuce leaf dropped, single fresh crunchy rustle, close up'),
 'patty': (1.0, 'juicy thick burger patty lands with a heavy meaty slap, single hit, close up'),
 'sizzle': (6.0, 'burger patty sizzling gently on a hot plate, close up, steady, no music'),
 'cheese': (0.5, 'soft slice of cheese slaps down, single light wet pat, close up'),
 'veg': (0.5, 'one fresh tomato slice lands with a small wet plop, single, close up'),
 'stab': (0.6, 'loud crisp knife poke into crusty bread, one crunchy stab'),
 'seeds': (0.9, 'a few sesame seeds scatter and bounce on a ceramic plate, tiny light ticks'),
 'train': (6.5, 'small toy steam train chugging steadily around a track, gentle puffing and light rail clicks, constant speed, no whistle, no music'),
 'toot': (1.0, 'tiny toy steam train whistle, two short cute toots, soft'),
 'cafeamb': (6.5, 'cosy little cafe terrace at dusk, soft murmur, cups clinking gently, a few birds, no music'),
 'air': (6.5, 'warm airy ambience, soft breeze moving palm leaves in late afternoon sun, calm, no music, no birds'),
 'shimmer': (4.0, 'elegant soft glass shimmer, delicate crystal resonance swelling then fading, luxury perfume advert, no melody'),
 'pad': (7.0, 'warm elegant ambient synth pad, one slow sustained major chord gently swelling, luxury, minimal, no drums'),
}
def one(k):
    p = f'{D}/{k}.mp3'
    if os.path.exists(p): return k, 'cached'
    L, t = S[k]; b = json.dumps({'text': t, 'duration_seconds': L, 'prompt_influence': 0.55}).encode()
    r = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', data=b, headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    try:
        with urllib.request.urlopen(r, timeout=90) as f: d = f.read()
        open(p, 'wb').write(d); return k, len(d)
    except urllib.error.HTTPError as e: return k, f'ERR {e.code} {e.read()[:150]}'
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(3) as ex:
        for r in ex.map(one, S): print(*r)
