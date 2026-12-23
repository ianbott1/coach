"""A clip in the terms of the game's own man: hips, trunk, feet, hands, each scaled to his bones (thigh 0.45, shin 0.44, arm 0.31 and 0.27)."""
import numpy as np
from joints import joints
NM=['hy','py','lean','side','tw','hq','lf','lr','lu','lp','lk','rf','rr','ru','rp','rk','laf','lar','lau','lhf','lhr','lhu','raf','rar','rau','rhf','rhr','rhu']
n1=lambda v:v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))
def smooth(x,k):
    if k<2: return x
    p=np.pad(x,[(k,k)]+[(0,0)]*(x.ndim-1),'edge'); w=np.hanning(2*k+3)[1:-1]; w/=w.sum(); return np.apply_along_axis(lambda c:np.convolve(c,w,'valid'),0,p)
def rig(path,face=None,fps=60):
    """face: None = the way he travels, smoothed; or an array/number of angles. x = -left? The scene: F forward, R his right, U up."""
    slow=2 if path.split('/')[-1].split('_')[0] in('141','143') else 1; t,J,Q=joints(path,fps*slow); t=t*slow; hip=(J['lThigh']+J['rThigh'])/2; g=min(np.percentile(J['lFoot'][:,1],3),np.percentile(J['rFoot'][:,1],3)); 
    rt=n1((J['rThigh']-J['lThigh'])*[1,0,1]); fw=np.stack([rt[:,2],0*rt[:,0],-rt[:,0]],1)   # up x right... checked below against the toes
    sgn=np.sign(np.mean(np.sum(fw*n1((Q['rFoot'][:,:,1]+Q['lFoot'][:,:,1])*[1,0,1]),1))); fw=fw*sgn
    if face is None:
        v=np.gradient(smooth(hip,10),t,axis=0); a=np.unwrap(np.arctan2(v[:,2],v[:,0]))
    elif np.isscalar(face): a=np.full(len(t),face)
    else: a=face
    F=np.stack([np.cos(a),0*a,np.sin(a)],1); R=np.stack([-np.sin(a),0*a,np.cos(a)],1); 
    # handedness: is his right thigh on R's side when he faces F?
    hand=np.sign(np.mean(np.sum((J['rThigh']-J['lThigh'])*np.stack([-fw[:,2],0*fw[:,0],fw[:,0]],1),1))); R=R*hand
    U=np.tile([0,1.,0],(len(t),1)); B=lambda v:np.stack([np.sum(v*F,1),np.sum(v*R,1),np.sum(v*U,1)],1); s=0.89/(0.3683+0.4541)
    D=lambda a,b:n1(B(J[b]-J[a])); C={}
    pr=B(J['rThigh']-J['lThigh']); C['py']=np.arctan2(-pr[:,0],pr[:,1])
    C['hy']=(hip[:,1]-g)*s+0.075-0.0
    ms=(J['lShldr']+J['rShldr'])/2-hip; m=B(ms); C['lean']=np.arctan2(m[:,0],m[:,2]); C['side']=np.arctan2(m[:,1],m[:,2]); sh=B(J['rShldr']-J['lShldr']); C['tw']=np.arctan2(-sh[:,0],sh[:,1])
    hz=B(Q['head'][:,:,2]); C['hq']=np.arctan2(hz[:,1],hz[:,0])
    for d,x in (('l',-1),('r',1)):
        T=D(d+'Thigh',d+'Shin'); S=D(d+'Shin',d+'Foot'); py=C['py']; H=np.stack([-x*0.086*np.sin(py),x*0.086*np.cos(py),C['hy']],1); K=H+T*0.45; A=K+S*0.44
        C[d+'f'],C[d+'r'],C[d+'u']=A.T; ft=B(Q[d+'Foot'][:,:,1]); C[d+'p']=np.arctan2(-ft[:,2],np.hypot(ft[:,0],ft[:,1]))
        mid=(H+A)/2; o=K-mid; ax=n1(A-H); o=o-ax*np.sum(o*ax,1,keepdims=True); C[d+'k']=np.arctan2(o[:,1],np.maximum(0.02,o[:,0]))
        a1=D(d+'Shldr',d+'ForeArm')*0.31; a2=D(d+'ForeArm',d+'Hand')*0.27; C[d+'af'],C[d+'ar'],C[d+'au']=a1.T; C[d+'hf'],C[d+'hr'],C[d+'hu']=(a1+a2).T
    # the ankle's rest: flat foot pitch is whatever it is when the foot is low and still
    P=B(hip)*0; gp=np.stack([np.sum((hip-hip[0])*[1,0,0],1),np.sum((hip-hip[0])*[0,0,1],1)],1)*s
    con={}
    for d in 'lr':
        ank=J[d+'Foot']; toe=ank+Q[d+'Foot'][:,:,1]*0.15; vt=np.linalg.norm(np.gradient(smooth(toe,2),t,axis=0)[:,[0,2]],axis=1); con[d]=(vt<1.1)&(np.minimum(ank[:,1],toe[:,1])-g<0.09)
    return dict(t=t,C=np.stack([C[n] for n in NM],1),pos=gp,ang=a,con=con,sp=np.linalg.norm(np.gradient(smooth(gp,4),t,axis=0),axis=1),J=J,Q=Q)
