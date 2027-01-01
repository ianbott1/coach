"""chk/bin/python deskpick.py: right words, the same person, natural -> full/<key>/l/, and phrases.json gains the line; the failed -> deskredo.json"""
import sys,os,json,glob,hashlib,shutil; sys.path.insert(0,os.path.expanduser('~/.cache/coach-voice/audit')); sys.path.insert(0,'.'); import numpy as np,librosa,torch; from measure import S; from norm import norm; from score import utmos,trim
hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; PICK=json.load(open('pick.json')); H=json.load(open('desknew/heard.json')); N=json.load(open('desknew.json')); redo={}; allu=[]
def emb(w): e=S.encode_batch(torch.tensor(w)[None]).squeeze(); return (e/e.norm()).numpy()
for k,P in N.items():
    ref=emb(librosa.load(f'ref/{PICK[k]}.wav',sr=16000)[0]); U=[];Lk=[]; A=json.load(open(f'full/{k}/phrases.json')); have={p['t'] for p in A}
    for p in P:
        C=[]
        for f in sorted(glob.glob(f"desknew/{k}/{hid(p['t'])}-*.wav")):
            w=trim(librosa.load(f,sr=16000)[0]); u=utmos(w); l=float(ref@emb(w)); ok=''.join(norm(p['t'][2:]))==''.join(norm(H[f])); sec=len(w)/16000; slow=sec>1+.1*len(p['t'][2:]); C.append((u+1.2*min(l,.7)-3*(not ok)-1*slow-2*(l<.33),f,ok and l>=.33 and not slow,u,l,H[f]))
        b=max(C); shutil.copy(b[1],f"full/{k}/l/{hid(p['t'])}.wav"); U.append(b[3]); Lk.append(b[4])
        if p['t'] not in have: A.append(p)
        if not b[2]: redo.setdefault(k,[]).append(p); print('  ',k,p['t'],'|',b[5],round(b[3],2),round(b[4],2))
    json.dump(A,open(f'full/{k}/phrases.json','w'),ensure_ascii=False); print(k,len(P),'mos',round(float(np.median(U)),2),'worst',round(min(U),2),'like',round(float(np.median(Lk)),2),flush=True)
json.dump(redo,open('deskredo.json','w'),ensure_ascii=False); print('REDO',sum(map(len,redo.values())))
