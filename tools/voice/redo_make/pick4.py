"""nice chk/bin/python redo/pick.py <us|uk>: cuts each piece out of its sentence, scores the takes, keeps the best -> <v>/best/<id>.wav, <v>/takes.jsonl. Goes on while gen.py runs; starts where it left off"""
import os,sys,json,time,glob,unicodedata,re; A=os.path.expanduser('~/.cache/coach-voice/'); sys.path[:0]=[A+'audit',A+'cast']
import numpy as np,soundfile as sf,librosa,torch; from al import words,quiet; from score import utmos,trim; from measure import S
torch.set_num_threads(3); v=sys.argv[1]; os.chdir(A+'cast/redo/'+v); os.makedirs('best',exist_ok=True); J=json.load(open('jobs.json')); F='takes.jsonl'; D={}
pl=lambda s:unicodedata.normalize('NFD',s.replace('đ','d').replace('Đ','D').replace('ł','l').replace('Ł','L').replace('ø','o').replace('Ø','O')).encode('ascii','ignore').decode()
if os.path.exists(F):
    for l in open(F): r=json.loads(l); D[r['f']]=r
def emb(w): e=S.encode_batch(torch.tensor(w)[None]).squeeze(); return (e/e.norm()).numpy()
AG=len(sys.argv)>2; X=json.load(open('extra.json')) if os.path.exists('extra.json') else {}
if AG: J=[j for j in J if j['id'] in json.load(open('again.json'))]
REF=[emb(librosa.load(f'ref/{v}-e{e}.wav',sr=16000)[0]) for e in(0,1,2)]
def cut(j,f):
    w,sr=sf.read(f,dtype='float32'); x=librosa.resample(w,orig_sr=sr,target_sr=16000); c='-i' not in f; j={**j,**X[j['id']]} if '-x' in f else j; W=words(x,pl(j['ctx'] if c else j['iso'])); a=j['a'] if c else 0; n=j['n'] if c else len(W); q=float(np.mean([s[3] for s in W[a:a+n]])); s,e=0,len(w)
    if c:
        if a: s=quiet(w,sr,W[a-1][2]-.03,max(W[a][1],W[a-1][2])+.03)
        if a+n<len(W): e=quiet(w,sr,W[a+n-1][2]-.01,max(W[a+n][1],W[a+n-1][2])+.03)
    like=float(REF[j['e']]@emb(x)); w=w[s:e]
    if len(w)<sr*.1: return None
    r=librosa.feature.rms(y=w,frame_length=480,hop_length=120)[0]; on=np.where(r>r.max()*.04)[0]; w=w[max(0,on[0]*120-240):on[-1]*120+720]; return w,sr,q,like
def done(j): return sorted(glob.glob(f"t/{j['id']}-?4[0-3].wav")) if AG else [f"t/{j['id']}-{'c' if j['ctx'] and z<2 else 'i'}{z}.wav" for z in(0,1,2)]
t0=time.time(); n=0
while True:
    last='ALLMADE' in open('gen.log').read(); go=0
    for j in J:
        L=[f for f in done(j) if os.path.exists(f)]
        if len(L)<3 and not last or not L: continue
        if all(f in D for f in L): continue
        go=1; best=None
        for f in L:
            o=None
            try: o=cut(j,f)
            except Exception as e: err=str(e)[:80]
            if o is None: r=dict(f=f,bad=1)
            else:
                w,sr,q,like=o; y=trim(librosa.resample(w,orig_sr=sr,target_sr=16000)); u=utmos(y if len(y)>8000 else np.pad(y,(0,8000-len(y)))); r=dict(f=f,u=round(u,2),q=round(q,2),like=round(like,2),sec=round(len(y)/16000,2)); f0=float(np.nanmedian(librosa.yin(y,fmin=80,fmax=500,sr=16000))); r['f0']=round(f0); r['z']=round(u-.9*abs(np.log2(f0/225))+(.2 if '-i' not in f else 0)+min(0,q-.75)*3+min(0,like-.5)*1.5-max(0,len(y)/16000-.5-.11*len(j['key']))*2,2)
                if best is None or r['z']>best[0]: best=(r['z'],w,sr)
            D[f]=r; open(F,'a').write(json.dumps(r)+'\n')
        if best: sf.write(f"best/{j['id']}.wav",best[1],best[2])
        n+=1
        if n%50==0: print(n,round(time.time()-t0),'s',flush=True)
    if last and not go: break
    if not go: time.sleep(5)
print('PICKED',len(os.listdir('best')),flush=True)
