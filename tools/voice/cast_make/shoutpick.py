"""chk/bin/python shoutpick.py : a livelier take replaces the old one only if the words are right, it is as much the same person, and pitch is clearly up (energy counts through pitch and its movement; loudness is evened later)"""
import json,os,glob,sys,shutil,hashlib,numpy as np,librosa,torch; from measure import S; from norm import norm
hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; PICK=json.load(open('pick.json')); KR=json.load(open('shoutref.json'))
def emb(w): e=S.encode_batch(torch.tensor(w)[None]).squeeze(); return (e/e.norm()).numpy()
def m(f):
    w=librosa.load(f,sr=16000)[0]; f0=librosa.yin(w,fmin=55,fmax=400,sr=16000); r=librosa.feature.rms(y=w)[0][:len(f0)]; v=f0[:len(r)][r>r.max()*.2]; q=np.abs(np.fft.rfft(w*np.hanning(len(w)))); fr=np.fft.rfftfreq(len(w),1/16000)
    return dict(e=emb(w),f0=float(np.median(v)),hi=float(np.percentile(v,90)),tilt=float(10*np.log10(q[(fr>1000)&(fr<4000)].__pow__(2).sum()/q[(fr>80)&(fr<1000)].__pow__(2).sum())),rms=float(20*np.log10(np.sqrt((w[np.abs(w)>.05*np.abs(w).max()]**2).mean()))),sec=len(w)/16000)
for k in ('nfl-A','mlb-A','nba-A'):
    P=json.load(open(f'full/{k}/phrases.json')); H=json.load(open(f'full/{k}/alt/heard.json')); ref=emb(librosa.load(f'ref/{PICK[k]}.wav',sr=16000)[0]); calm=[m(f"full/{k}/l/{hid(p['t'])}.wav") for p in P if not p['e']][:40]; c=np.median([x['f0'] for x in calm]); ct=np.median([x['tilt'] for x in calm]); floor=.42; flat=rep=0; up=[]
    for p in P:
        if '!' not in p['t']: continue
        i=hid(p['t']); o=m(f'full/{k}/l/{i}.wav'); ol=float(ref@o['e'])
        if o['f0']>c*1.15 and o['tilt']>ct+1.5: continue
        flat+=1; best=None
        for f in glob.glob(f'full/{k}/alt/{i}-?.wav'):
            h=H.get(os.path.basename(f)[:-4])
            if not h or ''.join(norm(p['t'][2:]))!=''.join(norm(h[0])): continue
            a=m(f); l=float(ref@a['e'])
            if l<max(floor,ol-.2) or a['f0']<o['f0']*1.1 or a['f0']>c*2 or a['sec']>o['sec']*1.6: continue
            z=l+.6*min(np.log2(a['f0']/c),.6)+.02*(a['tilt']-ct)
            if best is None or z>best[0]: best=(z,f,a['f0'],l,a['tilt'])
        if best:
            rep+=1; up.append((o['f0'],best[2],ol,best[3],o['tilt'],best[4])); os.makedirs(f'full/{k}/calmer',exist_ok=True); shutil.copy2(f'full/{k}/l/{i}.wav',f'full/{k}/calmer/{i}.wav'); shutil.copy(best[1],f'full/{k}/l/{i}.wav')
    print(k,'shouted',sum('!' in p['t'] for p in P),'as calm as the rest',flat,'replaced',rep,'calm f0',round(float(c)),'medians old f0,new f0,old like,new like,old tilt,new tilt',np.round(np.median(up,axis=0),2).tolist() if up else '',flush=True)
