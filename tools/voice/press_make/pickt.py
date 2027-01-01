"""chk/bin/python press/pickt.py <us|uk>: words (press/<who>/heard.json), same person, natural, and lands as a question: a yes/no question rises or stays up at the end; who/what/how may fall. Best take -> l/, the failed -> press/redo-<a>.json"""
import sys,glob,json,os,re,hashlib,shutil; sys.path.insert(0,os.path.expanduser('~/.cache/coach-voice/audit')); sys.path.insert(0,'.')
import numpy as np,librosa,torch; from measure import S; from norm import norm; from score import utmos,trim
hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; K=json.load(open('press/pick.json')); a=sys.argv[1]; redo={}; tot=[]
def emb(w): e=S.encode_batch(torch.tensor(w)[None]).squeeze(); return (e/e.norm()).numpy()
def end(w):
    g=librosa.yin(w,fmin=60,fmax=500,sr=16000); g=g[:len(librosa.feature.rms(y=w)[0])]; rr=librosa.feature.rms(y=w)[0][:len(g)]; mid=np.median(g[rr>rr.max()*.2]); w=w[-int(1.1*16000):]
    f,v,_=librosa.pyin(w,fmin=60,fmax=500,sr=16000,frame_length=1024,hop_length=160); i=np.where(v&~np.isnan(f))[0]
    if len(i)<12: return 0,0
    s=12*np.log2(f[i]/mid); z=s[-14:]; return float(np.median(z[-5:])),float(np.median(z[-4:])-z[:10].min())   # where it ends against the line; how far it climbs at the end
for n in (range(8) if len(sys.argv)<3 else map(int,sys.argv[2].split(','))):
    w=f'{a}{n}'; H=json.load(open(f'press/{w}/heard.json')); P=json.load(open(f'press/{w}/phrases.json')); ref=emb(librosa.load(f'press/ref/{K[w]}.wav',sr=16000)[0]); os.makedirs(f'press/{w}/l',exist_ok=True); M=json.load(open(f'press/{w}/m.json')) if os.path.exists(f'press/{w}/m.json') else {}; U=[];Lk=[]
    for p in P:
        i=hid(p['t']); t=p['t'][3:]; last=re.split(r'(?<=[.?!]) ',t)[-1]; q=last.endswith('?'); wh=bool(re.match(r'(what|who|how|why|when|where)\b',last.lower())); C=[]
        for f in sorted(glob.glob(f'press/{w}/t/{i}-*.wav')):
            b=os.path.basename(f)[:-4]; h=H.get(b,[''])[0]; ok=''.join(norm(t))==''.join(norm(h))
            if b not in M: x=trim(librosa.load(f,sr=16000)[0]); e=end(x); M[b]=[utmos(x if len(x)>8000 else np.pad(x,(0,8000-len(x)))),float(ref@emb(x)),e[0],e[1],len(x)/16000,float(np.median(librosa.yin(x,fmin=60,fmax=500,sr=16000)))]
            u,l,lv,up,sec,f0=M[b]; ask=(not q) or up>=2 or lv>=1.5 or (wh and lv>-12); low=.25 if sec<1.3 else .45
            z=u+1.2*l+(0 if ok else -3)+(0 if ask else -1.2)+(0 if l>low else -1.5)+(min(up,6)*.06 if q and not wh else 0)-max(0,sec-1-.095*len(t))*.5+(.4*np.log2(f0/130)*.5 if p.get('e')==2 else 0); C.append((z,f,ok,ask,l>low,u,l,h,up,lv))
        C.sort(key=lambda c:-c[0]); b=C[0]; shutil.copy(b[1],f'press/{w}/l/{i}.wav'); U.append(b[5]); Lk.append(b[6])
        if not(b[2] and b[3] and b[4]) or b[5]<2.9: redo.setdefault(w,[]).append(p['t']); print('  ',w,'words' if not b[2] else '','not asked' if not b[3] else '','voice' if not b[4] else '',round(b[5],2),round(b[6],2),'climb',round(b[8],1),'level',round(b[9],1),'|',t,'|',b[7] if not b[2] else '')
    json.dump(M,open(f'press/{w}/m.json','w')); print(w,K[w],'mos median',round(float(np.median(U)),2),'worst',round(min(U),2),'like',round(float(np.median(Lk)),2),'redo',len(redo.get(w,[])),flush=True)
json.dump(redo,open(f'press/redo-{a}.json','w')); print('REDO',sum(map(len,redo.values())))
