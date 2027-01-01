"""chk/bin/python redo/oldnew.py <us|uk> [n]: every packed clip, live against new: how natural, how clear (wav2vec2's confidence in the word), how long"""
import sys,os,json,re,io,base64,random; A=os.path.expanduser('~/.cache/coach-voice/'); sys.path[:0]=[A+'audit']; import numpy as np,soundfile as sf,librosa,torch; from al import words; from score import utmos,trim; import unicodedata
v=sys.argv[1]; R0=A+'audit/src/voice/'+('us/' if v=='us' else ''); R1=A+'analysts-wt/voice-new/'+('us/' if v=='us' else ''); src=open(A+'analysts-wt/tools/voice/pack.py').read(); ns={}; exec(src[src.index('def fn'):src.index('def mp3')],ns); J=json.load(open(f'{A}cast/redo/{v}/jobs.json')); K={}
pl=lambda s:unicodedata.normalize('NFD',s.replace('đ','d').replace('Đ','D').replace('ł','l').replace('ø','o')).encode('ascii','ignore').decode()
def L(r,s):
    f=r+f'lines-{s}.js'
    if f not in K: t=open(f).read(); K[f]=json.JSONDecoder().raw_decode(t[t.index('(')+1:])[0]
    return K[f]
SP=('football','basketball','hockey','baseball') if v=='us' else('soccer',)
def get(r,k):
    b=re.findall(r'"([^"]*)"',open(r+'n/'+ns['fn'](k[1:])+'.js').read())[1] if k[0]=='~' else next(L(r,s)[k] for s in SP if k in L(r,s))
    w,sr=sf.read(io.BytesIO(base64.b64decode(b)),dtype='float32'); w=trim(librosa.resample(w,orig_sr=sr,target_sr=16000)); u=utmos(w if len(w)>8000 else np.pad(w,(0,8000-len(w))))
    try: q=float(np.mean([x[3] for x in words(np.pad(w,2400),pl(j['iso']))]))
    except Exception: q=float('nan')
    return u,q,len(w)/16000
random.seed(2); ln=[j for j in J if j['key'][0]!='~']; nm=[j for j in J if j['key'][0]=='~']; n=int(sys.argv[2]) if len(sys.argv)>2 else 150; only=sys.argv[3].split('|') if len(sys.argv)>3 else None
for t,P in (('lines',random.sample(ln,min(n,len(ln)))),('names',random.sample(nm,n))):
    X=[]
    for j in P: X.append((j['key'],get(R0,j['key']),get(R1,j['key'])))
    m=lambda z,i:round(float(np.nanmedian([x[z][i] for x in X])),2); print(t,len(X),'natural',m(1,0),'->',m(2,0),'worst tenth',*[round(float(np.percentile([x[z][0] for x in X],10)),2) for z in(1,2)],'clear',m(1,1),'->',m(2,1),'unclear (<.5)',*[sum(x[z][1]<.5 for x in X) for z in(1,2)],'sec',m(1,2),'->',m(2,2),'better',sum(x[2][0]>x[1][0] for x in X),flush=True)
