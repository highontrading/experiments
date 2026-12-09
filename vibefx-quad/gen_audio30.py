import json,subprocess,os,time
H=['-H','xi-api-key: dummy','-H','Content-Type: application/json']
def post(url,body,out):
    if os.path.exists(out) and os.path.getsize(out)>2000: return
    for _ in range(5):
        r=subprocess.run(['curl','-s','-o',out,'-w','%{http_code}','-X','POST',url,*H,'-d',json.dumps(body)],capture_output=True,text=True)
        if r.stdout=='200': return
        time.sleep(5)
    print('FAIL',out,r.stdout)
music=["sleek premium fashion-tech beat with a build, warm deep sub bass, crisp hats, glossy synth plucks, energy lifts at 10 and 20 seconds, 122 bpm, instrumental, no vocals",
"luxury editorial house groove, punchy kick, airy pads, shimmering arps, builds steadily, modern and expensive, 124 bpm, instrumental, no vocals",
"stylish dark trap-lite beat, smooth 808, clean snaps, glassy bell melody, rising energy, premium, 140 bpm half-time, instrumental, no vocals",
"upbeat future-garage beat, swung hats, deep bass, chopped airy synth texture, polished, builds to a peak near the end, 130 bpm, instrumental, no vocals"]
vs={"stability":0.45,"similarity_boost":0.8,"style":0.3,"use_speaker_boost":True}
V='https://api.elevenlabs.io/v1/text-to-speech/nPczCjzI2devNBz1zQrb'
for i,h in enumerate(json.load(open('hooks30.json'))): post(V,{"text":h['vo'],"model_id":"eleven_multilingual_v2","voice_settings":vs},f'au/h30_{i+1}.mp3')
post(V,{"text":"Comment F X, and I'll send the effects in your DM.","model_id":"eleven_multilingual_v2","voice_settings":vs},'au/cta30.mp3')
post('https://api.elevenlabs.io/v1/sound-generation',{"text":"very soft subtle airy tick swish, tiny UI transition","duration_seconds":0.5,"prompt_influence":0.5},'au/sfx_soft.mp3')
for i,p in enumerate(music): post('https://api.elevenlabs.io/v1/music',{"prompt":p,"music_length_ms":31000,"force_instrumental":True},f'au/m30_{i+1}.mp3')
print('done')
