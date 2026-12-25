"""Real soccer against ours, measured the same way. Open play only, both sides smoothed over 0.7 s, men normalised so the side on the ball attacks +x.
  python -I tools/measure/sc-real.py <folder of SkillCorner .npz> <ours.json ...>     (SkillCorner open data, MIT)"""
import sys,json,glob,csv,numpy as np
from concurrent.futures import ProcessPoolExecutor
def smooth(a,n=7):
    k=np.ones(n)/n; p=n//2; b=np.pad(a,((p,p),)+((0,0),)*(a.ndim-1),mode='edge'); return np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,b)
def real(fn):
    z=np.load(fn); i=fn[:-4]; ph=[r for r in csv.DictReader(open(i+'_p.csv'))]; live=np.zeros(int(z['f'].max())+2,bool)
    for r in ph:
        if r['team_in_possession_phase_type']!='set_play': live[int(r['frame_start']):int(r['frame_end'])+1]=1
    L,W=float(z['L']),float(z['W']); x=z['x'].astype(float).copy(); b=z['b'].astype(float); x[...,0]*=105/L; x[...,1]*=68/W
    for pe in(1,2):
        if z['side'][pe-1]=='right_to_left': m=z['p']==pe; x[m]*=-1; b[m,:2]*=-1
    return x,b[:,:2],z['po'].astype(int),live[z['f']],z['id'],z['p']
def ours(fn):
    R=json.load(open(fn))['out']; x=np.array([r[10] for r in R],float).reshape(-1,22,2); x[...,0]=(x[...,0]-.5)*105; x[...,1]=(x[...,1]-.5)*68
    b=np.array([[(r[3]-.5)*105,(r[4]-.5)*68] for r in R]); po=np.array([r[2] for r in R]); live=np.array([r[9]==0 and r[8] not in('corner','cdead','kickoff','throw','gk','free') for r in R])
    return x,b,po,live,np.zeros((len(R),22),int)+np.arange(22),np.array([r[0] for r in R])
def one(a):
    fn,kind=a; x,b,po,live,ids,per=(real if kind=='r' else ours)(fn); o={}
    good=live&(po>=0)&np.isfinite(b).all(1)&np.isfinite(x).all((1,2)); xs=np.nan_to_num(x); 
    xs=smooth(xs); v=np.zeros_like(xs); v[2:-2]=(xs[4:]-xs[:-4])/.4; ac=np.zeros_like(xs); ac[3:-3]=(v[6:]-v[:-6])/.6
    cont=np.ones(len(x),bool)
    for d in(-9,9): cont&=(np.roll(ids,d,0)==ids).all(1)&(np.roll(per,d)==per)&np.roll(good,d)
    I=np.where(good&cont)[0][::5]; s=po[I]; sg=np.where(s==0,1,-1)[:,None,None]
    A=np.where(s[:,None,None]==0,xs[I][:,:11],xs[I][:,11:])*sg; D=np.where(s[:,None,None]==0,xs[I][:,11:],xs[I][:,:11])*sg
    VA=np.where(s[:,None,None]==0,v[I][:,:11],v[I][:,11:])*sg; VD=np.where(s[:,None,None]==0,v[I][:,11:],v[I][:,:11])*sg
    AC=np.linalg.norm(ac[I],axis=2); B=b[I]*sg[:,0]
    # the keeper: the man nearest his own goal
    def nogk(P,V,own):
        g=np.argmin(P[...,0],1) if own<0 else np.argmax(P[...,0],1); m=np.ones(P.shape[:2],bool); m[np.arange(len(P)),g]=0; return P[m].reshape(-1,10,2),V[m].reshape(-1,10,2),P[~m]
    A,VA,gA=nogk(A,VA,-1); D,VD,gD=nogk(D,VD,1); third=np.digitize(B[:,0],[-17.5,17.5])
    q=lambda a:np.median(a)
    for n,P in(('on the ball',A),('off the ball',D)):
        srt=np.sort(P[...,0],1); o[f'length {n} m']=q(srt[:,-1]-srt[:,0]); o[f'width {n} m']=q(np.ptp(P[...,1],1))
    for t in range(3):
        m=third==t; dl=np.sort(D[m][...,0],1)[:,::-1]; o[f'back line to goal, ball in {"own mid final".split()[t]} third']=q(52.5-dl[:,:4].mean(1)); 
    dl=np.sort(D[...,0],1)[:,::-1][:,:4]; o['back four: spread in depth m']=q(np.ptp(dl,1))
    dB=np.sort(np.linalg.norm(D-B[:,None],axis=2),1); o['nearest defender to ball m']=q(dB[:,0]); o['second nearest m']=q(dB[:,1]); o['defenders within 10 m of ball']=(dB<10).sum(1).mean(); o['attackers within 15 m of ball']=(np.linalg.norm(A-B[:,None],axis=2)<15).sum(1).mean()
    dd=np.linalg.norm(A[:,:,None]-D[:,None],axis=3); nn=dd.min(2); 
    for t in(1,2):
        m=third==t; far=np.argsort(-A[m][...,0],1)[:,:3]; o[f'top three attackers: nearest marker, {"mid final".split()[t-1]} third m']=q(np.take_along_axis(nn[m],far,1))
    j=dd.argmin(1); near=np.take_along_axis(dd,j[:,None,:],1)[:,0]; vd=VD-VD.mean(1,keepdims=True); va=VA-VA.mean(1,keepdims=True); vm=np.take_along_axis(va,j[...,None],1); c=near<6
    o['a marker within 6 m moves with his man (correlation)']=np.corrcoef(vd[c].ravel(),vm[c].ravel())[0,1]
    o['defenders move as one (share of motion shared)']=(VD.mean(1)**2).sum()/ (VD**2).sum(2).mean(1).sum()
    o['attackers move as one']=(VA.mean(1)**2).sum()/ (VA**2).sum(2).mean(1).sum()
    for n,V in(('attackers',VA),('defenders',VD)):
        sp=np.linalg.norm(V,axis=2).ravel(); 
        for a_,b_,l in((0,.7,'still'),(.7,2,'walk'),(2,4,'jog'),(4,5.5,'run'),(5.5,7,'fast'),(7,99,'sprint')): o[f'{n} {l} %']=100*((sp>=a_)&(sp<b_)).mean()
    o['acceleration, median m/s2']=q(AC); o['acceleration, 95th']=np.percentile(AC,95)
    o['keeper off his line, ball in his third m']=q((52.5-gD[:,0])[third==2]); o['keeper off his line, ball far m']=q((52.5-gD[:,0])[third==0])
    o['open play s']=good.sum()/10; return o
if __name__=='__main__':
    r=sorted(glob.glob(sys.argv[1]+'/*.npz')); u=sys.argv[2:]
    with ProcessPoolExecutor(6) as ex: R=list(ex.map(one,[(f,'r') for f in r]+[(f,'o') for f in u]))
    a,b=R[:len(r)],R[len(r):]
    if not u:   # no match of ours: the real ranges, kept for test/sc-real.js
        json.dump({'from':'SkillCorner Open Data, 20 A-League matches (MIT License, Copyright (c) 2020 SkillCorner); made by tools/measure/sc-real.py','m':{k:[round(float(f([o[k] for o in a])),3) for f in(np.min,np.mean,np.max)] for k in R[0]}},open('test/sc-real-ranges.json','w'),indent=0); print('test/sc-real-ranges.json'); sys.exit()
    print('%-58s %22s %8s  %s'%('','real (low to high)','ours','each of ours'))
    for k in R[0]:
        x=np.array([o[k] for o in a]); y=np.array([o[k] for o in b]); m=x.mean(); print('%-58s %6.2f (%5.2f-%5.2f) %8.2f %s %s'%(k,m,x.min(),x.max(),y.mean(),'   ' if x.min()<=y.mean()<=x.max() else 'OUT',' '.join('%.2f'%v for v in y)))
