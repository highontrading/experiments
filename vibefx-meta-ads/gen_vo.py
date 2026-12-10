# Generates the Brian voiceover lines for the 3 VIBE FX Meta ads with ElevenLabs (newest model, with timestamps).
# Usage: python3 gen_vo.py   (reads ELEVENLABS key via the proxy/env; writes <ad>/NN.mp3 + NN.json next to this file)
import json, os, base64, urllib.request, time, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
KEY=os.environ.get('ELEVENLABS_API_KEY','dummy')
VOICE='nPczCjzI2devNBz1zQrb'  # Brian
def api(path, body=None):
    req=urllib.request.Request('https://api.elevenlabs.io'+path, data=json.dumps(body).encode() if body else None,
        headers={'xi-api-key':KEY,'Content-Type':'application/json'}, method='POST' if body else 'GET')
    return json.load(urllib.request.urlopen(req, timeout=180))
models=[m['model_id'] for m in api('/v1/models') if m.get('can_do_text_to_speech')]
MODEL=next(m for m in ['eleven_v4','eleven_v3','eleven_multilingual_v2'] if m in models)
print('model', MODEL)
lines=json.load(open(f'{HERE}/lines.json'))
for ad, ls in lines.items():
    os.makedirs(f'{HERE}/{ad}', exist_ok=True)
    for i, text in enumerate(ls):
        out=f'{HERE}/{ad}/{i:02d}'
        if os.path.exists(out+'.json'): continue
        body={'text':text,'model_id':MODEL,'voice_settings':{'stability':0.5,'similarity_boost':0.8,'style':0.25,'use_speaker_boost':True}}
        al=None; audio=b''
        for a in range(3):
            try:
                r=api(f'/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128', body)
                audio=base64.b64decode(r.get('audio_base64') or ''); al=r.get('alignment') or r.get('normalized_alignment')
                if audio: break
            except Exception as e: print('with-timestamps failed', e); time.sleep(3*(a+1))
        if not audio:  # fallback: plain TTS, timings estimated later
            req=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128', data=json.dumps(body).encode(),
                headers={'xi-api-key':KEY,'Content-Type':'application/json'}, method='POST')
            audio=urllib.request.urlopen(req, timeout=180).read()
        open(out+'.mp3','wb').write(audio)
        if not al or not al.get('characters'):
            al={'characters':list(text),'character_start_times_seconds':None}
        dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out+'.mp3']))
        st=al['character_start_times_seconds'] or [dur*0.95*k/len(text) for k in range(len(text))]
        json.dump({'model':MODEL,'text':text,'dur':dur,'chars':al['characters'],'starts':st}, open(out+'.json','w'))
        print(ad, i, round(dur,2), text)
print('done')
