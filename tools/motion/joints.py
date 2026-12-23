import numpy as np
from fbx import load
TT=46186158000.0
def eul(r):
    a=np.radians(r); cx,cy,cz=np.cos(a).T; sx,sy,sz=np.sin(a).T; n=len(r); Z=np.zeros(n); O=np.ones(n)
    X=np.stack([O,Z,Z,Z,cx,-sx,Z,sx,cx],1).reshape(n,3,3); Y=np.stack([cy,Z,sy,Z,O,Z,-sy,Z,cy],1).reshape(n,3,3); W=np.stack([cz,-sz,Z,sz,cz,Z,Z,Z,O],1).reshape(n,3,3)
    return W@Y@X
def joints(path,fps=60):
    v,T=load(path); D={n[0]:n for n in T}; M={}; CN={}; CU={}
    for o in D['Objects'][2]:
        i=o[1][0]
        if o[0]=='Model':
            p={c2[1][0].decode():c2[1][4:] for c in o[2] if c[0]=='Properties70' for c2 in c[2]}; assert not any(k in p for k in ('PreRotation','PostRotation','RotationOrder')) or all(abs(x)<1e-6 for k in('PreRotation','PostRotation') for x in p.get(k,[0])),path
            M[i]=dict(n=o[1][1].split(b'\0')[0].decode(),t=np.array(p.get('Lcl Translation',[0,0,0]),float),r=np.array(p.get('Lcl Rotation',[0,0,0]),float),s=np.array(p.get('Lcl Scaling',[1,1,1]),float),up=None,A={})
        elif o[0]=='AnimationCurveNode': CN[i]={}
        elif o[0]=='AnimationCurve':
            k={c[0]:c[1][0] for c in o[2] if c[0] in('KeyTime','KeyValueFloat')}; CU[i]=(np.array(k['KeyTime'])/TT,np.array(k['KeyValueFloat']))
    for c in D['Connections'][2]:
        k,a,b=c[1][:3]
        if a in M and b in M: M[a]['up']=b
        elif a in CU and b in CN: CN[b][c[1][3].decode()]=CU[a]
    for c in D['Connections'][2]:
        k,a,b=c[1][:3]
        if a in CN and b in M: M[b]['A'][c[1][3].decode()]=CN[a]
    t0=min(c[0][0] for c in CU.values()); t1=max(c[0][-1] for c in CU.values()); t=np.arange(t0,t1+1e-6,1/fps); N=len(t); W={}
    def ch(m,prop,base):
        A=m['A'].get(prop,{}); o=np.tile(base,(N,1))
        for j,x in enumerate(['d|X','d|Y','d|Z']):
            if x in A:
                y=A[x][1]; y=np.degrees(np.unwrap(np.radians(y))) if 'Rot' in prop else y; o[:,j]=np.interp(t,A[x][0],y)
        return o
    def wr(i):
        if i in W: return W[i]
        m=M[i]; R=eul(ch(m,'Lcl Rotation',m['r'])); P=ch(m,'Lcl Translation',m['t'])
        if m['up'] is None: W[i]=(np.tile(np.eye(3),(N,1,1)) if 0 else R,P*0); return W[i]
        R0,P0=wr(m['up']); W[i]=(R0@R,P0+np.einsum('nij,nj->ni',R0,P)); return W[i]
    J={};Q={}
    for i,m in M.items(): r,p=wr(i); J[m['n']]=p/100; Q[m['n']]=r
    return t-t0,J,Q
