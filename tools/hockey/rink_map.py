"""Real skaters on a real rink (25 December 2026). HockeyRink (rink marks) and HockeyAI (boxes round every skater, goalie, official and the puck), SimulaMet, both MIT, share 661 pictures: a map from picture to ice comes
from the marks, a man stands where his box meets the ice, and the two sides are told apart by their shirts. Metres: x along the ice from the centre spot, y across it, + away from the camera.
    python -I tools/hockey/rink_map.py <HockeyRink Dataset.zip> <HockeyAI_Dataset.zip> <out.json>"""
import sys,os,json,zipfile,io,collections
import numpy as np
from PIL import Image
L=30.0; GX=26.0; DX=20.0; DY=7.0; R=4.5; H=0.85; HY=(R*R-H*H)**.5
M={2:(-GX,None),14:(-DX,DY),15:(-DX,-DY),10:(-DX-H,DY+HY),16:(-DX+H,DY+HY),11:(-DX-H,DY-HY),17:(-DX+H,DY-HY),12:(-DX-H,-DY+HY),18:(-DX+H,-DY+HY),13:(-DX-H,-DY-HY),19:(-DX+H,-DY-HY),26:(0,0),25:(0,R),27:(0,-R),
   40:(DX,DY),41:(DX,-DY),36:(DX-H,DY+HY),42:(DX+H,DY+HY),37:(DX-H,DY-HY),43:(DX+H,DY-HY),38:(DX-H,-DY+HY),44:(DX+H,-DY+HY),39:(DX-H,-DY-HY),45:(DX+H,-DY-HY)}
M={k:v for k,v in M.items() if v[1] is not None}
def fit(P,Q):
    P=np.array(P,float); Q=np.array(Q,float)
    def nz(A): m=A.mean(0); s=2**.5/max(1e-9,np.sqrt(((A-m)**2).sum(1)).mean()); return np.array([[s,0,-s*m[0]],[0,s,-s*m[1]],[0,0,1]])
    T,U=nz(P),nz(Q); p=np.c_[P,np.ones(len(P))]@T.T; q=np.c_[Q,np.ones(len(Q))]@U.T; A=[]
    for a,b in zip(p,q): A+=[[*(-a),0,0,0,*(b[0]*a)],[0,0,0,*(-a),*(b[1]*a)]]
    h=np.linalg.svd(np.array(A))[2][-1].reshape(3,3); return np.linalg.inv(U)@h@T
def ap(h,P): v=np.c_[np.array(P,float).reshape(-1,2),np.ones(len(np.array(P,float).reshape(-1,2)))]@h.T; return v[:,:2]/v[:,2:]
def solve(k,M):
    I=[i for i in k if i in M]; 
    if len(I)<5: return None
    for _ in range(3):
        Q=np.array([M[i] for i in I]); 
        if len(I)<5 or np.linalg.svd(Q-Q.mean(0))[1][1]<3: return None
        h=fit([k[i] for i in I],Q); e=np.hypot(*(ap(h,[k[i] for i in I])-Q).T)
        if e.max()<0.6: return h,float(np.sqrt((e**2).mean())),len(I)
        I=[i for i,x in zip(I,e) if x<max(0.6,np.median(e)*2.5)]
    return None
def main(rz,az,out):
    Z,A=zipfile.ZipFile(rz),zipfile.ZipFile(az); ok=lambda n:not n.endswith('/') and '__MACOSX' not in n and not os.path.basename(n).startswith('.'); base=lambda n:os.path.splitext(os.path.basename(n))[0]
    ix=lambda z,e:[n for n in z.namelist() if ok(n) and n.endswith(e)]; rj={Z.getinfo(n).CRC:n for n in ix(Z,'.jpg')}; rt={base(n):n for n in ix(Z,'.txt')}; at={base(n):n for n in ix(A,'.txt')}
    F=[(n,rj[A.getinfo(n).CRC]) for n in ix(A,'.jpg') if A.getinfo(n).CRC in rj]; num=lambda z,n:[list(map(float,l.split())) for l in z.read(n).decode().splitlines() if l.strip()]
    K=[]
    for a,r in F: k=num(Z,rt[base(r)])[0]; K.append({i:(k[5+3*i]*1920,k[6+3*i]*1080) for i in range(56) if k[7+3*i]>0})
    M2=dict(M)
    for rnd in range(2): # the marks whose place differs from rink to rink are read off the ones that do not
        seen=collections.defaultdict(list)
        for k in K:
            s=solve(k,M2 if rnd else M)
            if s:
                for i in k: seen[i].append(ap(s[0],[k[i]])[0])
        for i,v in seen.items():
            v=np.array(v); md=np.median(v,0); mad=np.median(np.abs(v-md),0)
            if rnd: print(i,len(v),md.round(2),'spread',mad.round(2),'' if i in M else 'read off')
            if i not in M and len(v)>=12 and mad.max()<0.35: M2[i]=tuple(md)
    D=[]; q=collections.Counter()
    for (a,r),k in zip(F,K):
        s=solve(k,M2)
        if not s: q['no map']+=1; continue
        B=num(A,at[base(a)]); im=np.asarray(Image.open(io.BytesIO(A.read(a))).convert('RGB').resize((1920,1080)),float); men=[]; puck=None
        for c,x,y,w,h in B:
            c=int(c)
            if c==5: puck=ap(s[0],[(x*1920,y*1080)])[0]
            if c not in(3,4,6): continue
            p=ap(s[0],[(x*1920,(y+h/2-0.04*h)*1080)])[0]
            if abs(p[0])>30.5 or abs(p[1])>15.5: q['off the ice']+=1; continue
            t=im[int((y-0.30*h)*1080):int((y-0.02*h)*1080),int((x-0.16*w)*1920):int((x+0.16*w)*1920)].reshape(-1,3); men.append([c,*p,*(np.median(t,0) if len(t) else (0,0,0)),*(t.std(0) if len(t) else (0,0,0))])
        men=np.array(men,float).reshape(-1,9); sk=men[men[:,0]==4]; side=np.full(len(men),-1)
        if len(sk)>=4:
            C=men[:,3:9]*np.array([1,1,1,.4,.4,.4]); S=np.where(men[:,0]==4)[0]; best=None
            for i in S:
                for j in S:
                    if j<=i: continue
                    c=np.array([C[i],C[j]])
                    for _ in range(6):
                        g=np.argmin(((C[S][:,None]-c[None])**2).sum(2),1)
                        if g.min()==g.max(): break
                        c=np.array([C[S][g==0].mean(0),C[S][g==1].mean(0)])
                    if g.min()==g.max(): continue
                    e=((C[S]-c[g])**2).sum()
                    if best is None or e<best[0]: best=(e,c)
            if best: c=best[1]; side=np.argmin(((C[:,None]-c[None])**2).sum(2),1); sep=float(np.sqrt(((c[0]-c[1])**2).sum())/max(1,np.sqrt(best[0]/len(S)))); 
            else: sep=0
        else: sep=0
        D.append({'see':[[round(float(v),2) for v in ap(np.linalg.inv(s[0]),[(X,Y)])[0]] for X,Y in ((-30,-15),(30,-15),(30,15),(-30,15))],'h':[[float(v) for v in r] for r in np.linalg.inv(s[0])/np.linalg.inv(s[0])[2,2]],'n':len(D),'err':round(s[1],3),'marks':s[2],'sep':round(sep,2),'puck':None if puck is None else [round(float(v),2) for v in puck],'men':[[int(m[0]),int(t),round(float(m[1]),2),round(float(m[2]),2)] for m,t in zip(men,side)]})
    print(len(D),'pictures mapped',dict(q),'typical miss of a mark %.2f m'%np.median([d['err'] for d in D]),'| skaters a picture',np.bincount([sum(m[0]==4 for m in d['men']) for d in D])); json.dump(D,open(out,'w'))
main(*sys.argv[1:4])
