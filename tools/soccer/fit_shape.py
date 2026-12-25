"""Where real men stand for a ball at (x,y), and how they move about that place: fitted to SkillCorner's open tracking (20 matches, MIT licence).
   python -I tools/soccer/fit_shape.py <folder of .npz> <out.npz>
   Frame: metres from the centre spot, the side on the ball attacking +x. Slots are the game's eleven: 0 keeper, 1 and 4 full backs, 2 and 3 centre backs, 5 and 8 wide, 6 and 7 middle, 9 and 10 up front;
   1, 2, 5, 6, 9 on the side y<0 in a side's own frame."""
import sys,glob,csv,json,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.optimize import linear_sum_assignment as lsa
from scipy.ndimage import gaussian_filter1d as gf
HZ=10; SB,SH=1.6,2.2      # seconds: how the ball's place and who has it are smoothed before men answer them
T=np.array([[-20,-25],[-24,-8],[-24,8],[-20,25],[0,-25],[-5,-7],[-5,7],[0,25],[15,-6],[13,6]],float)      # the ten outfield slots about their middle
def load(fn):
    z=np.load(fn); L,W=float(z['L']),float(z['W']); x=z['x'].astype(float); b=z['b'].astype(float)[:,:2]; x[...,0]*=105/L; x[...,1]*=68/W; b=b*[105/L,68/W]
    for pe in(1,2):
        if z['side'][pe-1]=='right_to_left': m=z['p']==pe; x[m]*=-1; b[m]*=-1
    live=np.zeros(int(z['f'].max())+2,int)
    for r in csv.DictReader(open(fn[:-4]+'_p.csv')): live[int(r['frame_start']):int(r['frame_end'])+1]=2 if r['team_in_possession_phase_type']=='set_play' else 1
    return x,b,z['po'].astype(int),live[z['f']],z['id'],z['p'],z['d'],z['f']
NF=16; MIR=np.array([1,1,1,1,-1,-1,1,1,-1,-1, 1,-1,1,-1,1,-1])      # which features change sign left for right
def feats(bx,by,b4,vl):      # the ball a second or so smoothed, over about four seconds, and which way it is travelling over those
    X,Y=bx/52.5,by/34; return np.stack([np.ones_like(X),X,X*X,X**3,Y,X*Y,Y*Y,X*Y*Y,Y**3,X*X*Y,b4[...,0]/52.5,b4[...,1]/34,vl[...,0]/10,vl[...,1]/10,b4[...,2]/52.5,b4[...,3]/34],-1)
def prep(fn):
    x,b,po,live,ids,per,det,fr=load(fn); n=len(x)
    # who has it: carried through the gaps
    h=po.astype(float); last=0
    for i in range(n):
        if po[i]<0: h[i]=last
        last=h[i]
    ok=np.isfinite(b).all(1); bi=b.copy()
    for k in(0,1): bi[:,k]=np.interp(np.arange(n),np.where(ok)[0],b[ok,k])
    sb=gf(bi,SB*HZ,axis=0); sh=gf(1-h,SH*HZ); s4=gf(bi,4*HZ,axis=0); s9=gf(bi,9*HZ,axis=0); vl=np.gradient(gf(bi,1.6*HZ,axis=0),axis=0)*HZ
    P=np.full((n,2,11,2),np.nan)
    runs=np.where((np.diff(ids,axis=0)!=0).any(1)|(np.diff(per)!=0))[0]+1; cuts=[0,*runs,n]
    for a,c in zip(cuts,cuts[1:]):
        if c-a<300: continue
        for s in(0,1):
            Q=x[a:c,s*11:s*11+11]*(1 if s==0 else -1)       # his side attacks +x
            if not np.isfinite(Q).all(): 
                if np.isfinite(Q).all((1,2)).mean()<.95: continue
            m=np.nanmean(Q,0); g=np.argmin(m[:,0]); o=[i for i in range(11) if i!=g]; C=Q[:,o]-np.nanmean(Q[:,o],1,keepdims=True); mm=np.nanmean(C,0); w=np.array([1.2,1.])
            sc=np.ptp(T,0)/np.maximum(np.ptp(mm,0),1); r,cc=lsa(np.linalg.norm((mm*sc)[:,None]*w-T[None]*w,axis=2))
            P[a:c,s,0]=Q[:,g]
            for i,j in zip(r,cc): P[a:c,s,j+1]=Q[:,o[i]]
    return dict(P=P,b=bi,sb=sb,s4=np.c_[s4,s9],vl=vl,sh=sh,h=1-h,live=live,det=det,ok=ok,per=per,ids=ids,fn=fn)
def side(D,s): g=1 if s==0 else -1; H=D['sh'] if s==0 else 1-D['sh']; return D['sb']*g,H,D['s4']*g,D['vl']*g
def main():
    F=sorted(glob.glob(sys.argv[1]+'/*.npz'))
    with ProcessPoolExecutor(7) as ex: M=list(ex.map(prep,F))
    XX=np.zeros((2*NF,2*NF)); XY=np.zeros((2*NF,11,2)); YY=0; cnt=0
    def rows(D,s):
        B,H,b4,vl=side(D,s); m=(D['live']==1)&np.isfinite(D['P'][:,s]).all((1,2)); m[1::3]=0; m[2::3]=0
        f=feats(B[m,0],B[m,1],b4[m],vl[m]); return np.c_[f*H[m,None],f*(1-H[m,None])],D['P'][m,s]
    for D in M:
        for s in(0,1):
            X,Y=rows(D,s)
            for Xm,Ym in((X,Y),):
                XX+=X.T@X; XY+=np.einsum('na,nsk->ask',X,Y)
                # and its mirror: left for right
                sg=np.r_[MIR,MIR]; X2=X*sg; Y2=Y[:,[0,4,3,2,1,8,7,6,5,10,9]]*[1,-1]; XX+=X2.T@X2; XY+=np.einsum('na,nsk->ask',X2,Y2)
    C=np.linalg.solve(XX+np.eye(2*NF)*5,XY.reshape(2*NF,-1)).reshape(2*NF,11,2)
    e=[];v=[]
    for D in M:
        for s in(0,1): X,Y=rows(D,s); R=Y-np.einsum('na,ask->nsk',X,C); e.append((R**2).mean(0)); v.append(Y.var(0))
    e=np.sqrt(np.mean(e,0)); print('left over, m (along, across) by slot:'); print(np.round(e,1).tolist()); print('matches',len(M))
    np.savez(sys.argv[2],C=C)
    for bx,by in((-30,0),(0,0),(0,-25),(30,0),(30,-25)):
        for H in(1,0):
            f=feats(np.array([bx*1.]),np.array([by*1.]),np.array([[bx,by,bx,by]])*1.,np.zeros((1,2)))[0]; q=np.einsum('a,ask->sk',np.r_[f*H,f*(1-H)],C); o=q[1:]
            print('ball',(bx,by),'on ' if H else 'off','length %.0f width %.0f'%(np.ptp(o[:,0]),np.ptp(o[:,1])),' '.join('%d,%d'%tuple(np.round(t)) for t in q))
if __name__=='__main__': main()
