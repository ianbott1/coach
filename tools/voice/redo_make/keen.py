import sys,os,json,io,base64; A=os.path.expanduser('~/.cache/coach-voice/'); sys.path[:0]=[A+'audit']; import numpy as np,soundfile as sf,librosa; from score import plain,trim
def L(f): t=open(f).read(); return json.JSONDecoder().raw_decode(t[t.index('(')+1:])[0]
def g(b): w,r=sf.read(io.BytesIO(base64.b64decode(b)),dtype='float32'); return plain(trim(librosa.resample(w,orig_sr=r,target_sr=16000)))
for v,s in(('us','us/lines-football'),('us','us/lines-hockey'),('uk','lines-soccer')):
    O,N=L(A+f'audit/src/voice/{s}.js'),L(A+f'analysts-wt/voice-new/{s}.js'); E={j['key'] for j in json.load(open(A+f'cast/redo/{v}/jobs.json')) if j['e']==2}; K=[k for k in O if k in E][:30]; X=[(g(O[k]),g(N[k])) for k in K]; m=lambda f,z:round(float(np.median([x[z][f] for x in X if f in x[z]])),1); print(s,len(K),{f:(m(f,0),m(f,1)) for f in('f0','range','sec')})
    if v=='uk': print('Goal!',g(O['Goal!']),g(N['Goal!']))
