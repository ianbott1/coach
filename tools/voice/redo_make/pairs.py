"""v/bin/python redo/pairs.py <us|uk>: the 20 calls joined as the game joins them, from voice/ and from voice-new/ -> voice-samples/commentator/<v>-<nn>-old.mp3 and -new.mp3, and wavs in audit/pairs/"""
import os,sys,json,io,re,base64,numpy as np,soundfile as sf,librosa,lameenc
A=os.path.expanduser('~/.cache/coach-voice/'); v=sys.argv[1]; C=[c for c in json.load(open(A+'audit/calls.json')) if c['voice']==v]; K={}; O=A+'analysts-wt/voice-samples/commentator/'; W=A+'audit/pairs/'; os.makedirs(O,exist_ok=True); os.makedirs(W,exist_ok=True)
def lines(f):
    if f not in K: s=open(f).read(); K[f]=json.JSONDecoder().raw_decode(s[s.index('(')+1:])[0]
    return K[f]
def dec(b): w,r=sf.read(io.BytesIO(base64.b64decode(b)),dtype='float32'); return librosa.resample(w,orig_sr=r,target_sr=24000) if r!=24000 else w
R=[]
for n,c in enumerate(C,1):
    for k,root in(('old',A+'audit/src/voice/'),('new',A+'analysts-wt/voice-new/')):
        o=[]
        for p in c['parts']:
            f=root+p['f'].split('src/voice/')[1]
            if o:o.append(np.zeros(480,'float32'))
            o.append(dec(lines(f)[p['line']] if 'line' in p else re.findall(r'"([^"]*)"',open(f).read())[1]))
        w=np.concatenate(o); w=librosa.resample(w,orig_sr=24720,target_sr=24000) if c['e']==2 else w; sf.write(W+f'{v}-{n:02d}-{k}.wav',w,24000); e=lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(24000); e.set_channels(1); e.set_quality(2); open(O+f'{v}-{n:02d}-{k}.mp3','wb').write(bytes(e.encode((np.clip(w,-1,1)*32767).astype('<i2').tobytes())+e.flush()))
    R.append(f'{v}-{n:02d}  {c["text"]}')
open(O+f'{v}-words.txt','w').write('\n'.join(R)+'\n'); print(len(C),'pairs')
