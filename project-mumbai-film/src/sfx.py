import json,urllib.request,sys
SFX={
 "amb_dawn":("Early morning coastal city ambience in Mumbai, gentle sea waves, distant traffic hum, birds, faint temple bell far away, calm",12),
 "train_pass":("Mumbai suburban local train passing by on tracks, horn in the distance, rhythmic rattling, doppler",5),
 "rain":("Steady monsoon rain falling on a city street, soft and moody, no thunder",9),
 "riser":("Cinematic reverse swell riser building tension, ending abruptly, airy and deep",4),
 "impact":("Huge deep cinematic impact boom with sub bass drop and long reverb tail, trailer hit",4),
 "whoosh1":("Soft elegant cinematic whoosh transition, airy, short",1.5),
 "whoosh2":("Fast smooth swish transition sound, subtle, premium",1.2),
 "shimmer":("Soft magical shimmer with a single warm felt piano note, gentle, logo reveal",4),
 "crowd":("Group of volunteers cheering and clapping happily outdoors on a beach, joyful, distant",5),
 "tick":("Subtle soft digital counter ticking, rapid soft clicks, very quiet and clean",3),
 "heartbeat":("Slow deep heartbeat, muffled, cinematic, low",6),
}
out=sys.argv[1]
for k,(t,d) in SFX.items():
    body={"text":t,"duration_seconds":d,"prompt_influence":0.5}
    req=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","xi-api-key":"dummy"})
    try:
        open(f"{out}/{k}.mp3",'wb').write(urllib.request.urlopen(req,timeout=180).read()); print('ok',k,flush=True)
    except urllib.error.HTTPError as e: print('ERR',k,e.code,e.read()[:200],flush=True)
