import json, subprocess, sys, os, urllib.request
GEORGE="JBFqnCBsd6RMkjVDRZzb"; LILY="pFZP5JQG7iQjIQuC4Bku"
lines = {
 "v1": (GEORGE, [
  "In nineteen eighty-nine, His Holiness the Dalai Lama was awarded the Nobel Peace Prize.",
  "Its funds became the seed of something lasting.",
  "In November, nineteen ninety... the Foundation for Universal Responsibility was born.",
  "Built on one conviction.",
  "\"Universal responsibility... is the real key to human survival.\"",
  "Non-sectarian. Non-denominational. Rooted in the wisdom of India and Tibet.",
  "Nurturing non-violence and coexistence... harmony between faiths... justice for women... care for our precious earth... and conversations between science and Buddhism.",
  "For thirty years, Gurukul has brought young Indians to Dharamshala, to learn from Tibet's living heritage.",
  "Since nineteen ninety-nine, Wiscomp has championed women's leadership in peacebuilding across South Asia.",
  "Fellowships and university chairs carry forward the study of his life, and the Nalanda tradition.",
  "And every month, Films of the Spirit opens a window onto compassion.",
  "Because, as His Holiness reminds us... individuals can make a difference.",
  "The Foundation for Universal Responsibility... of His Holiness the Dalai Lama.",
 ]),
 "v2": (LILY, [
  "His Holiness the Dalai Lama often speaks of Indians as the gurus... and Tibetans, as their chelas.",
  "Gurukul asks: what might we learn in return?",
  "For thirty years, the Foundation has invited university students from across India to Dharamshala... for an immersive journey into Tibet's civilisational heritage.",
  "Live among monasteries and nunneries.",
  "Study Buddhist philosophy, and practise meditation.",
  "Learn tanka painting, wood carving... and Tibetan cuisine.",
  "Experience Tibetan opera and folk dance.",
  "Discover traditional Tibetan medicine and astrology.",
  "And see how democracy and education live on, in exile.",
  "A gateway... to discover an inner universe.",
  "Gurukul. By the Foundation for Universal Responsibility.",
 ]),
 "v3": (GEORGE, [
  "\"I always believe that it is much better to have a variety of religions... a variety of philosophies... rather than one single religion, or philosophy.\"",
  "\"Each religion has certain unique ideas or techniques... and learning about them can only enrich one's own faith.\"",
  "Interfaith Confluence. The Foundation for Universal Responsibility.",
 ]),
}
os.makedirs("audio/vo", exist_ok=True)
meta = {}
for vid,(voice,ls) in lines.items():
    meta[vid]=[]
    for i,t in enumerate(ls):
        out=f"audio/vo/{vid}_{i:02d}.mp3"
        if not os.path.exists(out):
            body=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":0.55,"similarity_boost":0.8,"style":0.15,"use_speaker_boost":True}}).encode()
            req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",data=body,headers={"Content-Type":"application/json"})
            open(out,"wb").write(urllib.request.urlopen(req,timeout=120).read())
        d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",out]).decode())
        meta[vid].append(round(d,3)); print(vid,i,round(d,2),t[:50])
json.dump(meta,open("audio/vo/durations.json","w"),indent=1)
