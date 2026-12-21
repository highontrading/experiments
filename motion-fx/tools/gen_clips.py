"""Generate the raw studio clips for the in-scene edits with the AIVideoz API (model omni-1.2-flash).

The API key is never in this repo: the session's network proxy injects it for aivideoz.tech. If you run this
elsewhere, set AIVIDEOZ_API_KEY.

usage: python3 tools/gen_clips.py [names...]      (default: all looks) -> footage/<name>.mp4
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

API = "https://aivideoz.tech/api/v1"
KEY = os.environ.get("AIVIDEOZ_API_KEY", "proxy-injected")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "footage")

# never name camera gear, not even as a negative: the model puts a literal camera and tripod in the shot
COMMON = ("Full body in frame, centred, the person small in the frame with plenty of clean empty space above the head. "
          "The studio floor in front of him is completely empty and clean, an unobstructed view of his whole body. "
          "Perfectly static framing, the shot never moves, shot on a 35mm lens. He talks directly to the viewer "
          "with confident, natural hand gestures and small nods. Clean premium commercial look, crisp focus, natural skin "
          "texture, photorealistic. No text, no logos, no graphics.")
LOOKS = {
    "white": "Photorealistic 9:16 vertical studio video. A stylish young man in his twenties with short curly dark hair, "
             "cream linen overshirt over a beige t-shirt, black trousers and chunky white sneakers, sits cross-legged on the "
             "floor of a bright white seamless photo-studio cyclorama, soft diffused light, gentle soft shadow on the floor. " + COMMON,
    "navy": "Photorealistic 9:16 vertical studio video. A confident man in his thirties with a short beard, navy blue knit "
            "sweater, beige chinos and white sneakers, perched on a tall black metal bar stool in a deep navy-blue seamless "
            "photo-studio cyclorama, soft top light with a gentle gradient on the backdrop. " + COMMON,
    "crimson": "Photorealistic 9:16 vertical studio video. A young man with short dark hair in an all-white sweatshirt and "
               "white trousers sits on a plain white cube in a deep crimson red seamless photo-studio, a soft window-light "
               "pattern falling on the red back wall, moody premium lighting. " + COMMON,
    "grey": "Photorealistic 9:16 vertical studio video. A relaxed young man with short wavy hair in a black crewneck sweater, "
            "cream trousers and white sneakers lounges in a black leather lounge armchair with one leg crossed over the other, "
            "one hand near his chin, in a very light grey seamless photo-studio cyclorama, bright soft even light. " + COMMON,
}


# second set: eight new people and sets. "They" wording, empty upper third for graphics, same static framing.
COMMON2 = ("Full body in frame from head to shoes, centred, the person fairly small in the frame, the top third of the image is completely "
           "empty clean backdrop above the head. The studio floor in front is completely empty and clean, an unobstructed view of the whole "
           "body. Perfectly static framing, the shot never moves, shot on a 35mm lens. Talking directly to the viewer the whole time with calm, "
           "natural hand gestures and small nods, staying in the same seat and pose. Clean premium commercial look, crisp focus, natural skin "
           "texture, photorealistic. No text, no logos, no graphics.")
V = "Photorealistic 9:16 vertical studio video. "
LOOKS.update({k: V + v + " " + COMMON2 for k, v in {
    "sage": "An elegant woman in her thirties with shoulder-length dark brown hair, cream tailored suit and white sneakers, sits upright on a simple light oak stool in a soft sage-green seamless photo-studio cyclorama, soft diffused daylight.",
    "amber": "A creative man in his forties with a short grey-flecked beard and round glasses, brown suede overshirt, white t-shirt, dark jeans and tan boots, sits on a terracotta plaster plinth in a warm mustard-amber seamless photo-studio cyclorama, warm soft light.",
    "lilac": "A confident young woman with a short black bob, black turtleneck, wide grey trousers and black loafers, sits on a minimal chrome chair in a pale lilac seamless photo-studio cyclorama, soft bright even light.",
    "noir": "A calm young man with a shaved head, charcoal grey hoodie, black trousers and white sneakers, sits on a low black cube in a pure black seamless photo studio, soft key light from the left and a clean cool rim light outlining the head and shoulders.",
    "cobalt": "An energetic young woman with long braided hair, plain white t-shirt, white trousers and white sneakers, sits on a glossy cobalt-blue cube in a vivid cobalt-blue seamless photo-studio cyclorama, monochrome blue set, soft bright light.",
    "sand": "A distinguished man in his fifties with neat silver hair, navy overshirt, white t-shirt, stone chinos and suede shoes, sits on a tall wooden stool in a warm sand-beige seamless photo-studio cyclorama, soft golden light.",
    "emerald": "A poised woman in her late twenties with curly auburn hair, ivory knit sweater, camel trousers and white sneakers, sits in a small deep-green velvet armchair in a dark emerald-green seamless photo-studio cyclorama, moody premium lighting.",
    "coral": "A cheerful young man with wavy light-brown hair, light-blue denim jacket over a white t-shirt, off-white trousers and white sneakers, sits cross-legged on the floor of a soft coral-peach seamless photo-studio cyclorama, soft bright light.",
}.items()})


def call(method, url, body=None):
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body else None,
                                 headers={"Content-Type": "application/json", "Authorization": f"Bearer {KEY}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())


def main():
    names = sys.argv[1:] or list(LOOKS)
    os.makedirs(OUT, exist_ok=True)
    jf = os.path.join(OUT, "jobs.json")              # submitted jobs are remembered, so a re-run never pays twice
    known = json.load(open(jf)) if os.path.exists(jf) else {}
    todo = [n for n in names if not os.path.exists(os.path.join(OUT, n + ".mp4"))]
    jobs = {n: known[n] for n in todo if n in known}
    pending = [n for n in todo if n not in known]
    wait = 8
    while jobs or pending:
        # the API runs a limited number of jobs per account: submit the next look whenever it accepts one
        for n in list(pending):
            try:
                r = call("POST", f"{API}/generate", {"model": "omni-1.2-flash", "prompt": LOOKS[n], "aspect_ratio": "9:16", "upscale": "1080p"})
            except urllib.error.HTTPError as e:
                if e.code == 429:
                    wait = min(60, max(wait, int(e.headers.get("Retry-After") or 15)))
                    break
                raise
            jobs[n] = r.get("job_id") or r.get("jobId") or r.get("id"); pending.remove(n)
            known[n] = jobs[n]; json.dump(known, open(jf, "w"), indent=1)
            print(f"  {n}: submitted {jobs[n]}", flush=True)
        time.sleep(wait)
        for n, jid in list(jobs.items()):
            try:
                r = call("GET", f"{API}/jobs/{jid}")
            except urllib.error.HTTPError as e:
                if e.code == 429:
                    continue
                raise
            st = r.get("status")
            if st == "completed":
                url = (r.get("output_url") or r.get("outputUrl") or r.get("video_url") or r.get("download_url") or r.get("url")
                       or (r.get("output_urls") or [None])[0] or r.get("relative_url"))
                if url and url.startswith("/"):
                    url = "https://aivideoz.tech" + url
                dst = os.path.join(OUT, n + ".mp4")
                urllib.request.urlretrieve(url, dst)
                print(f"  {n}: done -> {dst} ({r.get('resolution')}, {r.get('duration')})", flush=True); jobs.pop(n); wait = 8
            elif st == "failed":
                print(f"  {n}: FAILED {r.get('error')}", flush=True); jobs.pop(n); known.pop(n, None); json.dump(known, open(jf, "w"), indent=1)
            else:
                print(f"  {n}: {st} {r.get('progress', '')}%", flush=True)


if __name__ == "__main__":
    main()
