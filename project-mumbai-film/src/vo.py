import json,urllib.request,sys,os,subprocess
VOICE='P2GxGzdnZV4qog1sTJ5z'  # Niraj - Robust Brands Ad Narrator
LINES=[
 ("L01","Every morning, Mumbai wakes up to two crore stories."),
 ("L02","It carries us. It feeds us. It never stops."),
 ("L03","It gives us everything."),
 ("L04","But a city this big carries a heavy load."),
 ("L05","Plastic on its shores. Silent struggles in young minds."),
 ("L06","So who gives back... to Mumbai?"),
 ("L07","Since 2018, Project Mumbai has answered with the city's greatest force."),
 ("L08","Its own citizens."),
 ("L09","Volunteers clearing tonnes of plastic from our coasts, every single week."),
 ("L10","Counsellors bringing mental wellbeing to classrooms and helplines."),
 ("L11","Citizens trained to fight fire, map their streets, and pledge to save lives."),
 ("L12","Government, corporates and people, working as one."),
 ("L13","One point seven crore lives touched. One point seven lakh volunteers."),
 ("L14","Because a city thrives when its people come together."),
 ("L15","Our brand is the citizens of Mumbai. Our language is kindness."),
 ("L16","Project Mumbai. Mumbai ke liye kuchh bhi karega."),
]
out=sys.argv[1]; only=sys.argv[2:] 
for i,(k,t) in enumerate(LINES):
    if only and k not in only: continue
    body={"text":t,"model_id":"eleven_multilingual_v2",
          "voice_settings":{"stability":0.55,"similarity_boost":0.8,"style":0.25,"use_speaker_boost":True,"speed":1.0},
          "previous_text":LINES[i-1][1] if i else None,"next_text":LINES[i+1][1] if i+1<len(LINES) else None,"seed":1234}
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","xi-api-key":"dummy"})
    data=urllib.request.urlopen(req,timeout=120).read()
    p=f"{out}/{k}.mp3"; open(p,'wb').write(data)
    d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout.strip()
    print(k,d,t,flush=True)
