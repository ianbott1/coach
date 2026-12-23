"""The one-off moves of src/core/97_moves3d.js (a pitch, a swing, a jump shot, a kick), from Carnegie Mellon's motion library.
     python3 -I tools/motion/bake_moves.py tools/motion <folder of the clips' .fbx files> <out.js>
   Each is 30 pictures a second around one instant (the ball leaves the hand, the bat or the boot meets it), 30 numbers a picture."""
import sys,os; sys.path.insert(0,sys.argv[1]); from rig import *; D=sys.argv[2]
ix={n:i for i,n in enumerate(NM)}
# name: clip, the instant, seconds before and after it that are kept, which way is forward (a limb's travel then, or his hips at an offset), root kept?
M={'pitchA':('124_01',3.72,1.75,0.6,'rHand',1),'pitchB':('124_02',8.86,1.75,0.6,'rHand',1),'throwA':('124_13',5.14,0.75,0.55,'rHand',0),
 'swing':('124_07',2.89,0.95,0.6,'hips-0.9',1),'bunt':('124_08',4.1,0.9,0.4,'hips-0.9',1),'jumper':('124_05',3.40,0.62,0.6,'hips0',0),'jumperB':('06_15',2.86,0.62,0.6,'hips0',0),'layup':('124_06',3.40,0.62,0.5,'hips-0.1',0),'free':('124_03',4.16,0.95,0.9,'hips0',1),'freeB':('124_04',4.45,0.95,0.9,'hips0',1),
 'kick':('11_01',3.40,0.42,0.55,'rFoot',0),'drive':('10_06',3.44,0.42,0.45,'rFoot',0),'driveB':('10_03',1.15,0.42,0.45,'rFoot',0),'push':('10_04',2.95,0.36,0.42,'rFoot',0)}
AL='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; out=[]
for n,(f,te,a,b,way,root) in M.items():
    p=os.path.join(D,f+'.fbx'); t,J,Q=joints(p,60); e=int(te*60)
    if way.startswith('hips'):
        k=int((te+float(way[4:]))*60); r=(J['rThigh']-J['lThigh'])[k]; F=np.array([r[2],0,-r[0]]); toe=(Q['rFoot'][k][:,1]+Q['lFoot'][k][:,1]); F=F if F@toe>0 else -F
    else: F=J[way][e+2]-J[way][e-2]
    face=np.arctan2(F[2],F[0]); r=rig(p,face=float(face)); C=smooth(r['C'],1).copy(); c=lambda m:C[:,ix[m]]
    for d in 'lr':
        pz=c(d+'p'); u=c(d+'u'); st=r['con'][d]&(u<np.percentile(u,25)+0.02); C[:,ix[d+'p']]=np.clip(pz-(np.median(pz[st]) if st.any() else 0),-0.7,1.5); C[:,ix[d+'u']]+=0.075-np.percentile(u,8)
    sole=lambda d:c(d+'u')-np.where(c(d+'p')>0,0.13*np.sin(c(d+'p'))+0.075*np.cos(c(d+'p')),0.075*np.cos(c(d+'p'))-0.04*np.sin(c(d+'p')))
    air=np.maximum(0,np.minimum(sole('l'),sole('r'))-0.012); air=np.where(air>0.03,air,0)
    for m in ('hy','lu','ru'): C[:,ix[m]]-=air
    for m in ('py','tw','hq'): C[:,ix[m]]=np.unwrap(C[:,ix[m]]); 
    for m in ('py','tw','hq'):
        z=C[e if root==0 else e,ix[m]]; C[:,ix[m]]-=2*np.pi*np.round(z/2/np.pi)
    P=r['pos']; Fw=np.array([np.cos(face),np.sin(face)]); Rt=np.array([-np.sin(face),np.cos(face)]); o=P-P[max(0,int((te-a)*60)) if n.startswith('pitch') else e]; xy=np.stack([o@Fw,o@Rt],1)*(1 if root else 0)
    i0,i1=int(round((te-a)*60)),int(round((te+b)*60)); i0=max(0,i0+((e-i0)%2)); X=np.concatenate([C,xy],1)[i0:min(len(C),i1+1):2]; V=np.clip(np.round(X*250),-1900,1900).astype(int)+1922
    s=''.join(AL[v//62]+AL[v%62] for v in V.ravel()); out.append('%s:[%.3f,%d,"%s"]'%(n,(i0-e)/60,len(V),s)); print(n,f,'%.2f..%.2f'%((i0-e)/60,(i0-e)/60+(len(V)-1)/30),len(s),'air max %.2f'%air[i0:i1].max(),'hy',C[e,ix['hy']].round(2),'py',C[e,ix['py']].round(2),'tw',C[e,ix['tw']].round(2),'hand R',C[e,ix['rhf']:ix['rhu']+1].round(2),'foot R',C[e,ix['rf']:ix['ru']+1].round(2),'root',xy[i0].round(2),xy[min(i1,len(xy)-1)].round(2),file=sys.stderr)
js='/* Recorded moves (made by tools/motion/bake_moves.py; do not edit by hand): Carnegie Mellon University Graphics Lab, mocap.cs.cmu.edu, funded by\n   NSF EIA-0196217, free for all uses. For each: the first picture\'s time from the instant that matters, how many at 30 a second, and 30 channels\n   a picture in 1/250, two characters each: '+' '.join(NM)+' and where he has got to */\nconst M3_MV={'+',\n  '.join(out)+'};\n'
open(sys.argv[3],'w').write(js); print(len(js),'bytes',file=sys.stderr)
