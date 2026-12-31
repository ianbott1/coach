import json,os,sys,numpy as np,soundfile as sf,lameenc
I=json.load(open('info.json')); O=os.path.expanduser('~/.cache/coach-voice/analysts-wt/voice-samples/'); os.makedirs(O,exist_ok=True); J={}
M={'q':'Qwen3-TTS-12Hz-1.7B-VoiceDesign','v':'VoxCPM2','x':'VoxCPM2','z':'VoxCPM2 / Qwen3-TTS (voice first made in Spanish)'}
for k in I:
    for ab,o in I[k].items():
        w,sr=sf.read(f'samples/{k}-{ab}.wav',dtype='float32'); c=lameenc.Encoder(); c.set_bit_rate(64); c.set_in_sample_rate(sr); c.set_channels(1); c.set_quality(2); open(O+f'{k}-{ab}.mp3','wb').write(bytes(c.encode((w*32767).astype('<i2').tobytes())+c.flush()))
        t=o['ref'].split('-')[2]; J.setdefault(k,{})[ab]={'model':f"voice made by {M[t[0]]}, lines by Qwen3-TTS-12Hz-1.7B-Base copying it",'seed':{'voice':int(t[1:]),'lines':[int(l['take'][-5]) for l in o['lines']]},'ref':o['ref'],'seconds':o['seconds'],'heard':' '.join(l['heard'] for l in o['lines'])}
json.dump(J,open(O+'index.json','w'),indent=1,ensure_ascii=False); print(sum(len(v) for v in J.values()),'clips')
