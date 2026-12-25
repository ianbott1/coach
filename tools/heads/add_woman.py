"""Adds one more shape, a woman's face, to a baked src/core/97_headdata.js (25 December 2026: your own coach can be anyone).
   Same source and same rules as bake.py: MakeHuman's caucasian-female-young against caucasian-male-young, CC0.
     python3 -I tools/heads/add_woman.py <unpacked source dir> src/core/97_headdata.js """
import sys, os, re, json, base64, numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mh
S,J=sys.argv[1:3]; s=open(J).read()
if '"woman"' in s: sys.exit('already there')
V,T,F,FT,G=mh.base(S); n=len(V); tg=lambda k: mh.target(S,'macrodetails/'+k,n); K=0.0992; EL,ER=slice(14598,14670),slice(14670,14742); eye=lambda X:(X[EL].mean(0)+X[ER].mean(0))/2
def full(sex): return V+tg('caucasian-%s-young'%sex)+tg('universal-%s-young-averagemuscle-averageweight'%sex)
B=full('male'); W=full('female')
def q(X): d=X-eye(X); return np.stack([(d[:,2]+0.686)*K,-d[:,0]*K,d[:,1]*K+0.1635],1)
QB,QW=q(B),q(W); arr=lambda k:json.loads(re.search(r'[{,]%s:(\[[^\]]*\])'%k,s).group(1)); lo,hi=map(np.array,(arr('lo'),arr('hi'))); h=int(re.search(r',h:(\d+)',s).group(1))
P=np.frombuffer(base64.b64decode(re.search(r'\nP:"([^"]+)"',s).group(1)),'<u2').reshape(-1,3)/65535*(hi-lo)+lo; assert len(P)==h
body=np.array(sorted({v for f,g in zip(F,G) if g=='body' for v in f})); vi=np.array([body[int(np.argmin(((QB[body]-p)**2).sum(1)))] for p in P]); e=np.sqrt(((QB[vi]-P)**2).sum(1)); print('points matched: median %.5f m, worst above the neck %.5f m'%(np.median(e),e[P[:,2]>.05].max()))
SS=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); up=1-SS(.195,.235,P[:,2]+.25*np.clip(-P[:,0],0,.2)); w=up*SS(-.02,.05,P[:,2]); w=w*(.25+.75*SS(-.075,-.02,P[:,0]))
d=(QW-QB)[vi]*w[:,None]; mx=np.abs(d).max(); O=np.round(d/mx*127).astype(np.int8); ey=[round(float(x),5) for x in (QW-QB)[ER].mean(0)]; print('largest move %.4f m, eyes'%mx,ey)
M=base64.b64decode(re.search(r'\nM:"([^"]+)"',s).group(1)); k=len(arr('names')); assert len(M)==k*h*3,(len(M),k,h)
a=re.search(r'names:\[[^\]]*\]',s).group(0); s=s.replace(a,a[:-1]+', "woman"]'); a=re.search(r',sc:\[[^\]]*\]',s).group(0); s=s.replace(a,a[:-1]+', %.6f]'%mx); i=s.index(',ey:'); j=s.index(']]',i); s=s[:j+1]+', '+json.dumps(ey)+s[j+1:]
a=re.search(r'\nM:"[^"]+"',s).group(0); s=s.replace(a,'\nM:"'+base64.b64encode(M+O.tobytes()).decode()+'"'); open(J,'w').write(s); print('written',k+1,'shapes')
