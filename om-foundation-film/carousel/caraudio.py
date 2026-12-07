"""Re-master each slide's audio: excerpt + fades, two-pass loudnorm (-14 LUFS, -2 dBTP), limiter; video copied."""
import subprocess, json, re, os, sys
S = '/tmp/claude-0/s/717863909962/scratchpad/'
src = open(S + 'carousel.py').read()
AUDIO = eval(re.search(r'AUDIO = (\{.*?\})\n', src, re.S).group(1))
for i, (a0, af) in AUDIO.items():
    wav = S + f'carousel/a{i}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a0), '-t', '7', '-i', S + 'audio/score.mp3', '-af', af, '-ar', '48000', '-c:a', 'pcm_f32le', wav], check=True)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-14:TP=-2:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
    ln = (f"loudnorm=I=-14:TP=-2:LRA=9:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,alimiter=limit=0.70:level=false:attack=2:release=60")
    v = S + f'carousel/OM_Srishti_Sutra_Carousel_{i}of5.mp4'; tmp = v + '.tmp.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', ln, '-ar', '48000',
                    '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', tmp], check=True)
    os.replace(tmp, v); os.remove(wav)
    print(i, 'measured', m['input_i'], m['input_tp'])
