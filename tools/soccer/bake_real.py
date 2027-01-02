"""The game's file of real movement (src/soccer/71_realdata.js), from fit_shape.py's fit: the shape, and passages of some seconds of where twenty real men were, with the fit's middle of each side for them, so a passage can be slid to another ball.
   python -I tools/soccer/bake_real.py <folder of .npz> <fit.npz> <out.js> [passages] [seconds each]"""
from scipy.ndimage import gaussian_filter1d as gf
import sys,glob,base64,json,numpy as np, importlib.util, os
from concurrent.futures import ProcessPoolExecutor
sp=importlib.util.spec_from_file_location('fs',os.path.join(os.path.dirname(os.path.abspath(__file__)),'fit_shape.py')); fs=importlib.util.module_from_spec(sp); sp.loader.exec_module(fs)
SEC,ST,Q=int(sys.argv[5]) if len(sys.argv)>5 else 24,5,0.05      # seconds, frames between samples (2 a second), metres a step: each sample is kept as its move from the one before, so a byte is fine enough (whole places to 42 cm shook every man)
K=SEC*10//ST+1
def cut(a):
    fn,C=a; D=fs.prep(fn); n=len(D['h']); R=np.full((n,2,11,2),np.nan); G=np.zeros((n,2,2))
    for s in(0,1):
        B,H,b4,vl=fs.side(D,s); f=fs.feats(B[:,0],B[:,1],b4,vl); Z=np.einsum('na,ask->nsk',np.c_[f*H[:,None],f*(1-H[:,None])],C); R[:,s]=D['P'][:,s]-Z; G[:,s]=Z[:,1:].mean(1)
    out=[]; ok=D['ok']&(D['live']==1); fin=np.isfinite(R[:,:,1:]).all((1,2,3)); ds=np.add.reduceat(D['det'],[0,11],1).sum(1)/22
    for i in range(0,n-SEC*10-1,15):
        j=slice(i,i+SEC*10+1)
        if ok[j].mean()<.97 or not fin[j].all() or (np.diff(D['per'][j])!=0).any() or ds[j].mean()<.52: continue
        s=0 if D['h'][i]>.5 else 1; g=1 if s==0 else -1; t=slice(i,i+SEC*10+1,ST)
        h=D['h'][t] if s==0 else 1-D['h'][t]; r=R[t][:,[s,1-s],1:]
        if np.abs(r).max()>31.5: continue
        # nobody in the real data teleports: a man the tracking lost and found again spoils the passage
        P=D['P'][j][:,:,1:]; v=np.linalg.norm(P[5:]-P[:-5],axis=-1)/.5
        if v.max()>9.6: continue
        out.append((D['b'][t]*g,h.round(),r,gf(D['P'][i:i+SEC*10+1],1.5,axis=0)[::ST][:,[s,1-s],1:],G[t][:,[s,1-s]]))
    return out
if __name__=='__main__':
    F=sorted(glob.glob(sys.argv[1]+'/*.npz')); C=np.load(sys.argv[2])['C']; N=int(sys.argv[4]) if len(sys.argv)>4 else 320
    with ProcessPoolExecutor(7) as ex: L=[o for l in ex.map(cut,[(f,C) for f in F]) for o in l]
    B=np.array([o[0] for o in L]); H=np.array([o[1] for o in L]); R=np.array([o[2] for o in L]); X=np.array([o[3] for o in L]); G=np.array([o[4] for o in L]); print('passages that qualify',len(L),'left over rms m',np.sqrt((R**2).mean()).round(2))
    # a spread of them: where the ball goes and who has it, farthest first, from both wings
    fe=np.c_[B[:,::3,0]/18,np.abs(B[:,::3,1])/14,H[:,::3]*2.2,np.sqrt((R[:,0]**2).mean((1,2,3)))[:,None]/2]
    calm=np.sqrt((R**2).mean((1,2,3,4))); pick=[int(np.argmin(np.abs(fe-np.median(fe,0)).sum(1)))]; d=np.linalg.norm(fe-fe[pick[0]],axis=1)
    # half of them as the matches have them, half for the corners of what can happen
    rg=np.random.default_rng(7); same=(np.ptp(H,1)==0); o=rg.permutation(np.where(same&(calm<np.percentile(calm,80)))[0]); tak=[]
    for i in o:
        if len(tak)>=N//2: break
        if min([99]+[np.linalg.norm(fe[i]-fe[t]) for t in tak])>1.6: tak.append(int(i))
    pick=tak; d=np.min([np.linalg.norm(fe-fe[t],axis=1) for t in pick],0)
    while len(pick)<N: i=int(np.argmax(d/(1+(calm/7)**2))); pick.append(i); d=np.minimum(d,np.linalg.norm(fe-fe[i],axis=1))
    pick=np.array(pick); Y=np.concatenate([X[pick].reshape(N,K,40),G[pick].reshape(N,K,4)],2); z0=np.round(Y[:,0]/Q).astype(np.int16); at=z0.astype(int); r=np.zeros((N,K-1,44),np.int8)
    for k in range(1,K): d=np.clip(np.round(Y[:,k]/Q)-at,-127,127).astype(int); r[:,k-1]=d; at=at+d
    print('worst place after packing m',np.abs(at*Q-Y[:,-1]).max().round(2)); b=np.clip(np.round(B[pick]*2),-127,127).astype(np.int8); h=H[pick].astype(np.uint8)
    e=lambda a:base64.b64encode(a.tobytes()).decode()
    c=np.round(C,2).astype(np.float32)
    open(sys.argv[3],'w').write('/* made by tools/soccer/bake_real.py; not edited by hand. How real men move: seven matches of the Bundesliga and 2. Bundesliga, 2022/23, provided with the authorization of the DFL: Bassek, Rein, Weber and Memmert 2025, "An integrated dataset of spatiotemporal and event data in elite soccer", CC BY 4.0 (creativecommons.org/licenses/by/4.0), changed: cut into passages, no name of a man or club kept.\n   Where they stand for a ball: those and SkillCorner Open Data (github.com/SkillCorner/opendata), 20 A-League matches, MIT License, Copyright (c) 2020 SkillCorner: permission is granted to use, copy, modify and distribute it, with this notice; provided as is, without warranty of any kind. */\nconst SCRD={n:%d,k:%d,dt:%g,q:%g,nf:%d,C:"%s",\nB:"%s",\nH:"%s",\nZ:"%s",\nR:"%s"};\n'%(N,K,ST/10,Q,fs.NF,e(c),e(b),e(h),e(z0),e(r)))
    print('kept',N,'samples',K,'KB',os.path.getsize(sys.argv[3])//1024,'ball x spread',np.percentile(B[pick][...,0],[5,50,95]).round(),'turnovers in %.0f%%'%(100*(np.ptp(h,1)>0).mean()))
