"""The ten basketball moves of src/basketball/97_moves3d_bb.js (1 January 2027).
     python3 tools/motion/bake_bball.py <booca-all-sports checkout> <cmu-mocap/data> <out.js>        needs numpy and scipy
   From Booca All Sports (booca.org, CC BY 4.0, commit e373472): dunk, hook, step-back, euro step, rebound, chase-down block. They are built by hand there, not recorded.
   From Carnegie Mellon's library (mocap.cs.cmu.edu, NSF EIA-0196217), as .bvh: spin, drive, pivot, slide, all real players.
   The same thirty numbers a picture as tools/motion/bake_moves.py. What is changed: each is put on our man's bones, smoothed, flattened to the floor, his jump taken out (the game gives him
   his own), stretched to the clock the play keeps (T), and the step-back's shot is the recorded jump shot the game has already."""
import sys,os,json,struct,types,re,numpy as np
from scipy.spatial.transform import Rotation as Ro
HERE=os.path.dirname(os.path.abspath(__file__)); B=os.path.join(sys.argv[1],'app/a/'); G=sys.argv[2]+'/'; OUT=sys.argv[3]
b=open(B+'muskel/muskel.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; nd=json.loads(b[20:20+n])['nodes'][:66]
N=[x['name'][2:] for x in nd]; T=np.array([x['translation'] for x in nd]); par=[-1]*66
for i,x in enumerate(nd):
    for c in x.get('children',[]): par[c]=i
MAP={'Thigh':'UpLeg','Shin':'Leg','Foot':'Foot','Shldr':'Arm','ForeArm':'ForeArm','Hand':'Hand'}
def resample(J,Q,dt,fps):
    k=len(next(iter(J.values()))); t=np.arange(0,(k-1)*dt,1/fps); ix=np.clip((t/dt).round().astype(int),0,k-1); return t,{a:v[ix] for a,v in J.items()},{a:v[ix] for a,v in Q.items()}
def booca(key):
    b=open(B+'clips/%s.bin'%key,'rb').read(); hl=int.from_bytes(b[:4],'little'); h=json.loads(b[4:4+hl]); o=4+hl; k=h['n']; q=np.zeros((k,66,4)); f=len(h['frei']); q[:,h['frei']]=np.frombuffer(b,'<i2',k*f*4,o).reshape(k,f,4)/32767; o+=k*f*8; m=len(h['fest']); q[:,h['fest']]=np.frombuffer(b,'<i2',m*4,o).reshape(1,m,4)/32767; o+=m*8; r=np.frombuffer(b,'<f4',k*3,o).reshape(k,3)
    W={};D={}
    def g(i):
        if i in W: return
        if par[i]<0: D[i]=Ro.from_quat(q[:,i]); W[i]=r
        else: g(par[i]); D[i]=D[par[i]]*Ro.from_quat(q[:,i]); W[i]=W[par[i]]+D[par[i]].apply(T[i])
    for i in range(66): g(i)
    J={};Q={}
    for s,S in(('l','Left'),('r','Right')):
        for a,c in MAP.items(): J[s+a]=W[N.index(S+c)]
        R=D[N.index(S+'Foot')].as_matrix(); Q[s+'Foot']=np.stack([R[:,:,0],R[:,:,2],R[:,:,1]],2)
    Q['head']=D[N.index('Head')].as_matrix(); return J,Q,1/h.get('fps',60),k,len(b),h
def cmu(f):
    h,m=open(G+f).read().split('MOTION'); nm=[];pr=[];off=[];ch=[];st=[]
    for l in h.splitlines():
        a=l.split()
        if not a: continue
        if a[0] in('ROOT','JOINT','End'): pr.append(st[-1] if st else -1); nm.append(a[1] if a[0]!='End' else nm[pr[-1]]+'_E'); off.append(0); ch.append([]); cur=len(nm)-1
        elif a[0]=='{': st.append(cur)
        elif a[0]=='}': st.pop(); cur=st[-1] if st else -1
        elif a[0]=='OFFSET': off[cur]=np.array(a[1:],float)
        elif a[0]=='CHANNELS': ch[cur]=a[2:]
    L=m.strip().splitlines(); dt=float(L[1].split()[-1]); A=np.array([x.split() for x in L[2:]],float)[1:]; i=0; W={};D={}; sc=0.0254/0.45
    for j,k in enumerate(nm):
        c=ch[j]; p=np.tile(off[j],(len(A),1)); R=Ro.identity(len(A))
        if c:
            d=A[:,i:i+len(c)]; i+=len(c)
            if len(c)==6: p=d[:,:3]; d=d[:,3:]; c=c[3:]
            R=Ro.from_euler(''.join(x[0] for x in c),d,degrees=True) if 0 else Ro.from_euler(''.join(x[0] for x in c).upper(),d,degrees=True)
        if pr[j]<0: W[k]=p;D[k]=R
        else: q=nm[pr[j]]; W[k]=W[q]+D[q].apply(p); D[k]=D[q]*R
    J={};Q={}
    for s,S in(('l','Left'),('r','Right')):
        for a,c in MAP.items(): J[s+a]=W[S+c]*sc
        v=W[S+'ToeBase']-W[S+'Foot']; v=v/np.linalg.norm(v,axis=1,keepdims=True); rest=np.array(off[nm.index(S+'ToeBase')]); e=np.degrees(np.arctan2(-rest[1],np.hypot(rest[0],rest[2]))); x=np.cross(v,[0,1,0]); x/=np.linalg.norm(x,axis=1,keepdims=True); v=Ro.from_rotvec(np.radians(e)*x).apply(v); Q[s+'Foot']=np.stack([x,v,np.cross(x,v)],2)
    Q['head']=D['Head'].as_matrix(); return J,Q,dt,len(A),0,{}
cur={}
def joints(path,fps): t,J,Q=resample(cur['J'],cur['Q'],cur['dt'],fps); return t,J,Q
sys.modules['joints']=types.SimpleNamespace(joints=joints); sys.path.insert(0,HERE); import rig as RG
def conv(src):
    J,Q,dt,k,sz,h=booca(src[2:]) if src[:2]=='b:' else cmu(src[2:]); cur.update(J=J,Q=Q,dt=dt)
    rt=(J['rThigh']-J['lThigh'])*[1,0,1]; m=len(rt)//2; f=np.array([rt[m,2],0,-rt[m,0]]); toe=(Q['rFoot'][m][:,1]+Q['lFoot'][m][:,1]); f=f if f@toe>0 else -f
    r=RG.rig('x_x',face=float(np.arctan2(f[2],f[0]))); return r,k*dt,sz,h

ix={n:i for i,n in enumerate(RG.NM)}; AL='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; sm=RG.smooth
# name: clip, the instant (seconds into it), first and last picture on the game's clock, how hard it is smoothed, frame, T: [game's time, clip's time from the instant] where the two differ
#   frame: 'inst' = the way his hips face at the instant; 'toe' = the way he faces on average; 'turn' = a frame that turns with his hips (the game turns him)
#   root: what channel 29 holds: 0 nothing, 'go' metres travelled, 'turn' the share of the turn that is done. The game plays those by what its own man has done, not by the clock
M={'bbDunk':('b:dunk',1.183,-0.66,0.34,2,'toe',0,None),
 'bbHook':('b:bk_skyhook',1.117,-0.72,0.56,2,'turn',0,None),
 'bbStep':('b:bk_stepback',1.367,-0.9,0.6,3,'toe',0,[[-0.9,-1.08],[-0.62,-0.80],[-0.22,-0.45],[-0.14,-0.24],[0,0],[0.6,0.6]]),
 'bbEuro':('b:bk_eurostep',1.233,-1.0,0.5,2,'toe',0,[[-1.0,-1.16],[-0.59,-0.76],[-0.36,-0.5],[-0.2,-0.29],[0,0],[0.5,0.5]]),
 'bbReb':('b:bk_ausboxen',1.9,-0.62,0.8,2,'toe',0,None),
 'bbBlock':('b:bk_block',1.067,-0.56,0.6,2,'toe',0,None),
 'bbSpin':('c:102/102_12.bvh',0.05,0,0.8,2,'turn','turn',None),
 'bbDrive':('c:102/102_30.bvh',0.28,0,1.0,2,'go','go',None),
 'bbPivA':('c:102/102_29.bvh',0.42,0,0.68,3,'turn','turn',None),
 'bbPivB':('c:102/102_29.bvh',3.42,0,0.68,3,'turn','turn',None),
 'bbSlide':('c:102/102_27.bvh',0.70,0,0.5,2,'toe','side',None)}
def jumper():   # the recorded jump shot the game has
    s=open(os.path.join(HERE,'../../src/core/97_moves3d.js')).read(); m=re.search(r'jumperB:\[([-\d.]+),(\d+),"([^"]+)"',s); q=[AL.index(c) for c in m[3]]; a=(np.array(q[0::2])*62+np.array(q[1::2])-1922)/250; return float(m[1]),a.reshape(int(m[2]),30)
out=[]
for n,(src,te,a,b,k,fr,root,TT) in M.items():
    J,Q,dt,nn,_,h=booca(src[2:]) if src[:2]=='b:' else cmu(src[2:]); cur.update(J=J,Q=Q,dt=dt); t=np.arange(0,(nn-1)*dt,1/60); e=int(round(te*60)); hipv=resample(J,Q,dt,60)[1]; rt=(hipv['rThigh']-hipv['lThigh'])*[1,0,1]; toe=resample(J,Q,dt,60)[2]; toe=(toe['rFoot'][:,:,1]+toe['lFoot'][:,:,1]); f=np.stack([rt[:,2],-rt[:,0]],1); f*=np.sign(np.mean(np.sum(f*toe[:,[0,2]],1))); yaw=np.unwrap(np.arctan2(f[:,1],f[:,0])); i1=min(len(yaw)-1,int(round((te+b)*60)))
    hip=(hipv['lThigh']+hipv['rThigh'])/2
    if fr=='inst': face=float(yaw[e])
    elif fr=='toe':
        w=yaw[max(0,int((te-0.5)*60)):i1]; face=float(np.median(w)) if n!='bbReb' else float(yaw[e])
    elif fr=='go': d=hip[i1]-hip[e]; face=float(np.arctan2(d[2],d[0]))
    else: face=sm(yaw,4)
    r=RG.rig('x_x',face=face); C=sm(r['C'],k).copy(); c=lambda m:C[:,ix[m]]
    for m in ('py','tw','hq'):   # an angle is smoothed unwrapped
        z=np.unwrap(r['C'][:,ix[m]]); z=sm(z,k); C[:,ix[m]]=z-2*np.pi*np.round(z[min(e+8,len(z)-1)]/2/np.pi)
    for m in ('lk','rk'): C[:,ix[m]]=sm(np.unwrap(r['C'][:,ix[m]]),k)
    for d in 'lr':
        pz=c(d+'p'); u=c(d+'u'); st=r['con'][d]&(u<np.percentile(u,25)+0.02); C[:,ix[d+'p']]=np.clip(pz-(np.median(pz[st]) if st.any() else 0),-0.7,1.5); C[:,ix[d+'u']]+=0.075-np.percentile(u,8)
    sole=lambda d:c(d+'u')-np.where(c(d+'p')>0,0.13*np.sin(c(d+'p'))+0.075*np.cos(c(d+'p')),0.075*np.cos(c(d+'p'))-0.04*np.sin(c(d+'p')))
    air=np.maximum(0,np.minimum(sole('l'),sole('r'))-0.012); air=np.where(air>0.03,air,0)
    for m in ('hy','lu','ru'): C[:,ix[m]]-=air
    if src[:2]=='c:':   # a recorded foot that is down is on the floor, and one that is moving is clear of it: the game pins the one and not the other
        for d in 'lr':
            u=C[:,ix[d+'u']]; on=r['con'][d]&(c(d+'u')<0.13); C[:,ix[d+'u']]=sm(np.where(on,0.075,np.maximum(u,0.135)),1)
    P=r['pos']; ch=np.zeros((len(C),2))
    if root=='go': ch[:,0]=np.maximum.accumulate(np.r_[0,np.hypot(*np.diff(sm(P,2),axis=0).T)].cumsum()); ch[:,0]-=ch[e,0]
    if root=='side': ch[:,0]=np.r_[0,np.hypot(*np.diff(sm(P,2),axis=0).T)].cumsum(); ch[:,0]-=ch[e,0]
    if root=='turn': s=np.sign(face[i1]-face[e]); z=np.maximum.accumulate((face-face[e])*s)/abs(face[i1]-face[e]); ch[:,0]=np.clip(z,0,1); ch[:,1]=0
    X=np.concatenate([C,ch],1); g=np.arange(0,int(round((b-a)*30))+1)/30+a; s=np.interp(g,[x[0] for x in TT],[x[1] for x in TT]) if TT else g; s=(s+te)*60; s=np.clip(s,0,len(X)-1); V=np.stack([np.interp(s,np.arange(len(X)),X[:,j]) for j in range(30)],1)
    if n=='bbStep':
        t0,ju=jumper(); w=np.clip((g+0.3)/0.18,0,1); w=w*w*(3-2*w); jj=np.stack([np.interp((g-t0)*30,np.arange(len(ju)),ju[:,j]) for j in range(30)],1); V=V*(1-w[:,None])+jj*w[:,None]; V[:,28:]=0
    if root=='side':   # a loop: the last fifth runs into the first
        m=len(V); q=4; d=V[-1,:28]-V[0,:28]
        for j in range(q+1): u=(j/q)**2*(3-2*j/q); V[m-1-q+j,:28]-=d*u
    gap=''
    if fr=='turn': gap=' turn %.2f'%(face[i1]-face[e])
    I=np.clip(np.round(V*250),-1900,1900).astype(int)+1922; s='' .join(AL[v//62]+AL[v%62] for v in I.ravel()); out.append('%s:[%.3f,%d,"%s"]'%(n,a,len(V),s)); z=int(round(-a*30)); z=min(z,len(V)-1)
    print('%-8s %d pictures, %d bytes, air %.2f, hy %.2f, side %+.2f, py %+.2f, R hand %s L hand %s, root %.2f%s'%(n,len(V),len(s),air[max(0,int(s and (te+a)*60)):i1].max(),V[z,0],V[z,3],V[z,1],V[z,ix['rhf']:ix['rhu']+1].round(2),V[z,ix['lhf']:ix['lhu']+1].round(2),V[-1,28],gap),'feet down L %s R %s'%(''.join('#' if v<0.1 else '.' for v in V[:,ix['lu']]),''.join('#' if v<0.1 else '.' for v in V[:,ix['ru']])),file=sys.stderr)
js='/* Ten basketball moves (made by tools/motion/bake_bball.py; do not edit by hand). Dunk, hook, step-back, euro step, rebound and block: motions and muscle data Booca All Sports, booca.org,\n   CC BY 4.0 (creativecommons.org/licenses/by/4.0), changed by us: put on our players, smoothed and retimed. Spin, drive, pivot and slide: Carnegie Mellon University Graphics Lab, mocap.cs.cmu.edu,\n   funded by NSF EIA-0196217, free for all uses. The same thirty channels as M3_MV (97_moves3d.js) */\nObject.assign(M3_MV,{'+',\n  '.join(out)+'});\n'
open(OUT,'w').write(js); print(len(js),'bytes',file=sys.stderr)
