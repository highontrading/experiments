import json, subprocess, urllib.request, os
V="JBFqnCBsd6RMkjVDRZzb"
L=["Right from the moment of our birth... we are under the care and kindness of our parents.",
   "And later in life, when we are oppressed by sickness and become old... we are again dependent on the kindness of others.",
   "Since at the beginning and end of our lives we are so dependent on others' kindness...",
   "how can it be that in the middle... we neglect kindness towards others?"]
out=[]
for i,t in enumerate(L):
    f=f"kq/audio/l{i}.mp3"
    if not os.path.exists(f):
        b=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":0.62,"similarity_boost":0.8,"style":0.12,"use_speaker_boost":True,"speed":0.9}}).encode()
        r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_128",data=b,headers={"Content-Type":"application/json"})
        open(f,"wb").write(urllib.request.urlopen(r,timeout=120).read())
    d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]).decode())
    sil=subprocess.run(["ffmpeg","-hide_banner","-i",f,"-af","silencedetect=noise=-38dB:d=0.2","-f","null","-"],capture_output=True,text=True).stderr
    import re; ends=[float(x) for x in re.findall(r"silence_end: ([0-9.]+)",sil)]
    out.append({"d":round(d,3),"pauses":ends}); print(i,round(d,2),ends)
json.dump(out,open("kq/audio/vo.json","w"))
