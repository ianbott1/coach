import sys,os,json; sys.path.insert(0,sys.argv[1]); from rig import *; D=sys.argv[2]
NH=6; CEN_E=['hy','lean']; CEN_O=['py','side','tw','hq']; PAIR=['f','r','u','p','k','af','ar','au','hf','hr','hu']; FLIP={'r','k','ar','hr'}
ix={n:i for i,n in enumerate(NM)}
def basis(ph,hs): return np.concatenate([np.ones((len(ph),1))]+[np.stack([np.cos(2*np.pi*h*ph),np.sin(2*np.pi*h*ph)],1) for h in hs],1)
def fit1(r,i0,i1,T,lam):
    t=r['t'][i0:i1]-r['t'][i0]; C=r['C'][i0:i1]; ph=t/T; out={}; err=0
    def ls(B,y): A=B.T@B+lam*np.diag([0]+[((k//2)+1)**2*0.02 for k in range(B.shape[1]-1)]); return np.linalg.solve(A,B.T@y)
    Hs=list(range(1,NH+1))
    for n in PAIR:
        s=-1 if n in FLIP else 1; B=np.concatenate([basis(ph,Hs),basis(ph+0.5,Hs)]); y=np.concatenate([C[:,ix['r'+n]],s*C[:,ix['l'+n]]]); c=ls(B,y); out[n]=c; err+=np.mean((B@c-y)**2)
    for n,hs in [(n,[2,4,6]) for n in CEN_E]+[(n,[1,3,5]) for n in CEN_O]:
        B=basis(ph,hs); y=C[:,ix[n]].copy()
        if n in CEN_O: y=y-0
        c=ls(B,y); 
        if n in CEN_O: c[0]=0
        f=np.zeros(2*NH+1); f[0]=c[0]
        for k,h in enumerate(hs): f[2*h-1]=c[1+2*k]; f[2*h]=c[2+2*k]
        out[n]=f; err+=0.3*np.mean((B@c-y)**2) if n in CEN_E else 0
    return out,err
def ev(c,ph): return basis(np.atleast_1d(ph),range(1,NH+1))@c
def shift(c,d):
    o=c.copy()
    for h in range(1,NH+1): a,b=c[2*h-1],c[2*h]; w=2*np.pi*h*d; o[2*h-1]=a*np.cos(w)+b*np.sin(w); o[2*h]=b*np.cos(w)-a*np.sin(w)
    return o
def gait(f,win=None,Ts=(0.5,1.3),lam=0.3,face=None):
    r=rig(os.path.join(D,f+'.fbx'),face=face); n=len(r['t']); i0,i1=(int(win[0]*60),min(n,int(win[1]*60))) if win else (4,n-4)
    best=min(((fit1(r,i0,i1,T,lam)[1],T) for T in np.arange(Ts[0],Ts[1],0.01))); o,e=fit1(r,i0,i1,best[1],lam); T=best[1]
    P=np.arange(0,1,0.005); u=ev(o['u'],P); fx=ev(o['f'],P); dv=np.gradient(fx,P)/T; v=np.linalg.norm(r['pos'][i1-1]-r['pos'][i0])/(r['t'][i1-1]-r['t'][i0])
    on=(dv<-0.62*v)&(u<u.min()+0.17); 
    # the longest run of 'on', wrapped
    k=len(P); bl=(0,0)
    for s in range(k):
        if on[s] and not on[s-1]:
            m=0
            while on[(s+m)%k] and m<k: m+=1
            if m>bl[1]: bl=(s,m)
    d=P[bl[0]]; o={a:shift(c,d) for a,c in o.items()}; u0=u.min(); o['u'][0]+=0.075-u0; o['hy'][0]+=0.075-u0
    return dict(f=f,T=T,v=v,L=v*T,duty=bl[1]/k,c=o,err=e)
def avg(G):
    c={k:np.mean([g['c'][k] for g in G],0) for k in G[0]['c']}; return dict(f='+'.join(g['f'] for g in G),T=np.mean([g['T'] for g in G]),L=np.mean([g['L'] for g in G]),v=np.mean([g['v'] for g in G]),duty=np.mean([g['duty'] for g in G]),c=c,err=np.mean([g['err'] for g in G]))
