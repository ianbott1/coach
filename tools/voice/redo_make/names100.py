import sys,os,json,re,io,base64,hashlib; A=os.path.expanduser('~/.cache/coach-voice/'); sys.path[:0]=[A+'audit']; import numpy as np,soundfile as sf,librosa; from score import score
src=open(A+'analysts-wt/tools/voice/pack.py').read(); i=src.index('def fn'); ns={}; exec(src[i:src.index('def mp3')],ns)
J=[j for j in json.load(open('us/jobs.json')) if j['key'][0]=='~'][:100]; o=[]
for j in J:
    f=f"us/best/{j['id']}.wav"
    if not os.path.exists(f): continue
    w,r=sf.read(io.BytesIO(base64.b64decode(re.findall(r'"([^"]*)"',open(A+'audit/src/voice/us/n/'+ns['fn'](j['key'][1:])+'.js').read())[1])),dtype='float32'); a=score(librosa.resample(w,orig_sr=r,target_sr=16000)); b=score(librosa.load(f,sr=16000)[0]); o.append((j['key'],a,b))
m=lambda k,z:round(float(np.median([x[z][k] for x in o if x[z].get(k) is not None])),2); print(len(o),{k:(m(k,1),m(k,2)) for k in('utmos','sig','sec','range','lufs')},'new better in',sum(x[2]['utmos']>x[1]['utmos'] for x in o)); [print(x[0],x[1]['utmos'],x[2]['utmos'],x[1]['sec'],x[2]['sec']) for x in o[::9]]
