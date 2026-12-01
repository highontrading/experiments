import json,urllib.request,sys
plan={
 "positive_global_styles":["cinematic orchestral score","documentary impact film","emotional","premium","Indian cinematic textures","bansuri flute","felt piano","warm strings","instrumental","70 bpm"],
 "negative_global_styles":["vocals","lyrics","EDM","dubstep","comedy","cheesy","8-bit","lo-fi hip hop","rock guitar"],
 "sections":[
  {"section_name":"Dawn","duration_ms":12000,"lines":[],"positive_local_styles":["soft ambient pad","gentle felt piano motif","distant airy bansuri","sunrise","hopeful but restrained","sparse"],"negative_local_styles":["drums","loud"]},
  {"section_name":"Weight","duration_ms":9400,"lines":[],"positive_local_styles":["darker minor key","low cello drone","sparse piano","slow heartbeat pulse","melancholic","tension"],"negative_local_styles":["happy","drums"]},
  {"section_name":"Question","duration_ms":5200,"lines":[],"positive_local_styles":["near silence","single sustained high string note","breathless suspense","very quiet"],"negative_local_styles":["melody","drums","loud"]},
  {"section_name":"Answer","duration_ms":35400,"lines":[],"positive_local_styles":["soft cinematic impact at start","uplifting piano ostinato","strings rising","light tabla and frame drum entering","building steadily","hopeful","major key"],"negative_local_styles":["sad"]},
  {"section_name":"Impact","duration_ms":16000,"lines":[],"positive_local_styles":["full anthemic swell","big cinematic drums","soaring strings","wordless choir pads","bansuri melody on top","triumphant","emotional peak"],"negative_local_styles":["vocals with words"]},
  {"section_name":"Resolve","duration_ms":17000,"lines":[],"positive_local_styles":["gentle resolution","warm piano and strings","decrescendo","final chord ringing out","peaceful"],"negative_local_styles":["drums","abrupt"]}
 ]}
body={"composition_plan":plan,"model_id":"music_v1","respect_sections_durations":True}
req=urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","xi-api-key":"dummy"})
try:
    data=urllib.request.urlopen(req,timeout=600).read()
    open(sys.argv[1],'wb').write(data); print('ok',len(data))
except urllib.error.HTTPError as e:
    print(e.code,e.read()[:600])
