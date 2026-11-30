import json, subprocess, sys
V="9PvnT6XRzlljoaDG6Knu"
lines=[
"It begins as snow. Silent. Patient. High above the world.",
"Then it moves... and it does not stop at borders.",
"Across South Asia, the Indus, the Ganga, the Brahmaputra, the Cauvery flow through states and nations,",
"feeding fields, cities and faith, sustaining hundreds of millions of lives.",
"But shared waters raise difficult questions.",
"Who decides? Who shares? Who carries the weight of the drought, the flood, the dam upstream?",
"At the Centre for Policy Research, TREADS, Transboundary Rivers, Ecologies and Development Studies, studies how shared waters are governed.",
"From inter-state river conflicts and cooperation, to federalism and urban water security,",
"building evidence, shaping dialogue, and strengthening how India and its neighbours govern the water they share.",
"Rivers know no borders. Neither should understanding.",
]
only=[int(x) for x in sys.argv[1:]] or range(len(lines))
for i in only:
    t=lines[i]
    body=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":0.55,"similarity_boost":0.8,"style":0.25,"use_speaker_boost":True,"speed":0.92}})
    out=f"audio/vo/l{i:02d}.mp3"
    r=subprocess.run(["curl","-s","--max-time","120","-X","POST",f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_128","-H","xi-api-key: dummy","-H","Content-Type: application/json","-d",body,"-o",out,"-w","%{http_code}"],capture_output=True,text=True)
    d=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",out],capture_output=True,text=True).stdout.strip()
    print(i,r.stdout,d,t[:50])
