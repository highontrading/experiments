import json,subprocess,os,concurrent.futures as cf
H=['-H','xi-api-key: dummy','-H','Content-Type: application/json']
def post(url,body,out):
    if os.path.exists(out) and os.path.getsize(out)>2000: return
    for _ in range(5):
        r=subprocess.run(['curl','-s','-o',out,'-w','%{http_code}','-X','POST',url,*H,'-d',json.dumps(body)],capture_output=True,text=True)
        if r.stdout=='200': return
        import time; time.sleep(4)
    print('FAIL',out,r.stdout, open(out,errors='ignore').read()[:200])
jobs=[]
music=[
 "minimal premium fashion-tech beat, warm deep sub bass, crisp tight hats, glossy synth plucks, confident and sleek, 120 bpm, instrumental, no vocals",
 "luxury editorial house groove, soft punchy kick, airy pads, shimmering arps, modern and expensive feeling, 122 bpm, instrumental, no vocals",
 "dark cinematic trap-lite beat, smooth 808, clean snaps, glassy bell melody, stylish and premium, 140 bpm half-time, instrumental, no vocals",
 "upbeat future-garage beat, swung hats, deep bass, chopped airy synth texture, polished and modern, 130 bpm, instrumental, no vocals",
 "sleek minimal techno pulse, tight rimshots, rolling bassline, glossy stabs, high fashion runway vibe, 124 bpm, instrumental, no vocals"]
for i,p in enumerate(music): jobs.append(('https://api.elevenlabs.io/v1/music',{"prompt":p,"music_length_ms":16000,"force_instrumental":True},f'au/music{i+1}.mp3'))
sfx={'whoosh':("soft airy cinematic whoosh transition, clean, premium",0.7),
 'swish':("quick short silky swish, subtle UI transition",0.5),
 'pop':("glassy soft UI pop click, premium app sound",0.5),
 'tick':("tiny crisp tick, minimal interface",0.5),
 'riser':("short smooth cinematic riser into reveal, clean, no impact",1.5),
 'hit':("deep soft cinematic boom hit with shimmer tail, premium",1.6),
 'shimmer':("delicate magical sparkle shimmer, short",1.0),
 'intro':("stylish glitchy tape-start whoosh into a soft bass hit",1.0)}
for k,(t,d) in sfx.items(): jobs.append(('https://api.elevenlabs.io/v1/sound-generation',{"text":t,"duration_seconds":d,"prompt_influence":0.5},f'au/sfx_{k}.mp3'))
hooks=json.load(open('hooks.json'))
vs={"stability":0.45,"similarity_boost":0.8,"style":0.3,"use_speaker_boost":True}
for i,h in enumerate(hooks): jobs.append(('https://api.elevenlabs.io/v1/text-to-speech/nPczCjzI2devNBz1zQrb',{"text":h['vo'],"model_id":"eleven_multilingual_v2","voice_settings":vs},f'au/hook{i+1:02d}.mp3'))
jobs.append(('https://api.elevenlabs.io/v1/text-to-speech/nPczCjzI2devNBz1zQrb',{"text":"Comment vibe F X, and I'll DM you.","model_id":"eleven_multilingual_v2","voice_settings":vs},'au/cta.mp3'))
with cf.ThreadPoolExecutor(1) as ex: list(ex.map(lambda j:post(*j),jobs))
print('done')
