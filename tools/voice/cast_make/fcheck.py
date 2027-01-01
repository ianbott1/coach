"""chk/bin/python fcheck.py <keys> [redo]: words, likeness to the person's clip, pitch, pace, pauses. redo: the wrong ones go to full/<key>/rej/ to be said again"""
import sys,os,json,hashlib,shutil,numpy as np,librosa,torch; from measure import S; from norm import norm
hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; PICK=json.load(open('pick.json')); K=json.load(open('keenpick.json'))
def emb(w): e=S.encode_batch(torch.tensor(w)[None]).squeeze(); return (e/e.norm()).numpy()
for k in sys.argv[1].split(','):
    P=json.load(open(f'full/{k}/phrases.json')); H=json.load(open(f'full/{k}/heard.json')); ref=emb(librosa.load(f'ref/{PICK[k]}.wav',sr=16000)[0]); X=[]; bad=[]; none=0
    for p in P:
        i=hid(p['t']); f=f'full/{k}/l/{i}.wav'
        if not os.path.exists(f): none+=1; continue
        w=librosa.load(f,sr=16000)[0]; r=librosa.feature.rms(y=w,frame_length=400,hop_length=160)[0]; on=np.where(r>r.max()*.04)[0]; q=r[on[0]:on[-1]]<=r.max()*.04; c=m=0
        for z in q: c=c+1 if z else 0; m=max(m,c)
        f0=librosa.yin(w,fmin=55,fmax=400,sr=16000)[:len(r)]; rr=librosa.feature.rms(y=w)[0][:len(f0)]; f0=float(np.median(f0[:len(rr)][rr>rr.max()*.2])); t=p['t'][2:]; sec=(on[-1]-on[0])/100
        X.append((p,i,H[i][0],float(ref@emb(w)),f0,m/100,sec,len(t),float(r[-3:].max()/r.max())))
    med={h:np.median([x[4] for x in X if bool(x[0]['e'])==h] or [1]) for h in(False,True)}
    for p,i,h,l,f0,pa,sec,n,tail in X:
        why=[]; a,b=''.join(norm(p['t'][2:])),''.join(norm(h))
        if a!=b: why.append('words')
        if l<.33 and sec>1: why.append(f'voice {l:.2f}')
        if abs(np.log2(f0/med[bool(p['e'])]))>.62: why.append(f'pitch {f0:.0f}/{med[bool(p["e"])]:.0f}')
        if pa>.9: why.append(f'pause {pa}')
        if sec>1+.1*n: why.append(f'slow {sec}')
        if tail>.25: why.append('cut?')
        if why: bad.append(i); print(' ',k,i,why,'|',p['t'][2:],'|',h)
    print('CHECKED',k,len(X),'missing',none,'differ',len(bad),'like median',round(float(np.median([x[3] for x in X])),2),'low 5%',round(float(np.percentile([x[3] for x in X],5)),2),'f0',{('lively' if h else 'calm'):round(float(v)) for h,v in med.items()},flush=True)
    if len(sys.argv)>2:
        os.makedirs(f'full/{k}/rej',exist_ok=True)
        for i in bad: n=len([x for x in os.listdir(f'full/{k}/rej') if x.startswith(i)]); shutil.move(f'full/{k}/l/{i}.wav',f'full/{k}/rej/{i}-{n}.wav')
