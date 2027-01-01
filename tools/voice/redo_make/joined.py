"""the 40 calls as the game joins them: joined/<i>.wav, spaced (0 gap trimmed) not touched; gap 0.02 inside a phrase"""
import json,io,base64,os,re,numpy as np,soundfile as sf,librosa
os.makedirs('joined',exist_ok=True); C=json.load(open('calls.json')); K={}
def lines(f):
    if f not in K: s=open(f).read(); K[f]=json.JSONDecoder().raw_decode(s[s.index('(')+1:])[0]
    return K[f]
def dec(b): w,r=sf.read(io.BytesIO(base64.b64decode(b)),dtype='float32'); return librosa.resample(w,orig_sr=r,target_sr=24000) if r!=24000 else w
for i,c in enumerate(C):
    P=[dec(lines(p['f'])[p['line']] if 'line' in p else re.findall(r'"([^"]*)"',open(p['f']).read())[1]) for p in c['parts']]; o=[]
    for j,p in enumerate(P):
        if j: o.append(np.zeros(480,'float32'))
        o.append(p); sf.write(f'joined/{i}-p{j}.wav',p,24000)
    w=np.concatenate(o); sf.write(f'joined/{i}.wav',librosa.resample(w,orig_sr=24000*1.03,target_sr=24000) if c['e']==2 else w,24000)
print(len(C))
