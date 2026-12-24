"""The gaits of src/core/97_gait3d.js, from Carnegie Mellon's motion library (mocap.cs.cmu.edu, free for all uses; funded by NSF EIA-0196217).
     python3 -I tools/motion/bake_gaits.py tools/motion <folder of the clips' .fbx files> <out.js>
   Each gait is one stride of a real man as six harmonics of 17 numbers (17 channels x 13), a run being the same on both sides half a stride apart.
   The library's fastest clean run is about 4.7 m/s; the sprint is built on it (keys below) from what sprinters do."""
import sys; sys.path.insert(0,sys.argv[1]); from fit import *
CH=['hy','lean','py','side','tw','hq']+PAIR
G=lambda *a:gait(a[0],a[1:3] if len(a)>2 else None,a[3:5] if len(a)>4 else (0.55,0.9))
walk=avg([G('16_47',.05,3.3,1.0,1.25),G('16_58',.05,2.7,1.0,1.25)])
A=avg([G('09_01'),G('09_06'),G('09_11')]); B=avg([G('35_21'),G('35_24')]); C=G('143_01',.1,1.55); D=G('128_02',.1,1.3); run=G('16_45',.05,1.05,.55,.85); drive=avg([G('127_07',.1,1.0,.55,.85),G('127_08',.05,.95,.55,.85)])
P=np.arange(0,1,0.01)
def flat(g):   # the foot flat on the ground is nought
    p=ev(g['c']['p'],P); z=np.median(p[(P>0.12*g['duty']+0.03)&(P<0.5*g['duty']+0.04)]); g['c']['p'][0]-=z; return g
for g in (walk,A,B,C,D,run,drive): flat(g)
# the sprint
KEY=[[0,0,0.15,1.05],[0.18,-0.1,0.38,1.5],[0.4,0.16,0.6,1.55],[0.62,0.7,0.52,0.75],[0.8,1.12,0.31,0.1],[0.92,1.14,0.11,-0.08],[1,1,0,0]]
def curve(u):
    i=0
    while i<len(KEY)-2 and u>KEY[i+1][0]: i+=1
    a,b=KEY[i],KEY[i+1]; z=KEY[max(0,i-1)]; c=KEY[min(len(KEY)-1,i+2)]; h=b[0]-a[0]; t=(u-a[0])/h; o=[]
    for j in (1,2,3):
        m0=(b[j]-z[j])/(b[0]-z[0])*h; m1=(c[j]-a[j])/(c[0]-a[0])*h; o.append((2*t**3-3*t*t+1)*a[j]+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*b[j]+(t**3-t*t)*m1)
    return o
duty,L=0.27,3.95; xf=duty*L*0.37; f=[];u=[];p=[]
for q in P:
    if q<duty:
        v=q/duty; e=min(1,max(0,(v-.55)/.45)); e=e*e*(3-2*e); f.append(xf-L*q+0.12*e); u.append(0.075+0.15*e); p.append(1.05*e)
    else:
        m=curve((q-duty)/(1-duty)); x0=xf-L*duty+0.12; f.append(x0+(xf-x0)*m[0]); u.append(0.075+max(0,m[1])); p.append(m[2])
BB=basis(P,range(1,NH+1)); ls=lambda y:np.linalg.lstsq(BB,np.array(y),rcond=None)[0]
c={k:v.copy() for k,v in run['c'].items()}; c['f'],c['u'],c['p']=ls(f),ls(u),ls(p)
hy=0.9+0.022*-np.cos(4*np.pi*(P-duty/2)); c['hy']=ls(hy); c['lean'][0]=0.13
for k in ('py','tw'): c[k][1:]*=1.25
from arms import arms,RUN,SPRINT
for q,w in ((run['c'],RUN),(c,SPRINT)): q.update({k:np.array(v) for k,v in arms(D['c'],*w).items()})
sprint=dict(f='built',T=L/8.5,L=L,v=8.5,duty=duty,c=c,err=0)
S=500; out={}
for n,g in (('walk',walk),('jogA',A),('jogB',B),('jogC',C),('jogD',D),('run',run),('drive',drive),('sprint',sprint)):
    out[n]=[round(g['L'],2),round(g['v'],1),round(max(g['duty'],{'walk':0.6}.get(n,0.25)),2),[int(round(x*S)) for k in CH for x in g['c'][k]]]; print(n,g['f'],'T %.2f L %.2f v %.1f duty %.2f'%(g['T'],g['L'],g['v'],g['duty']),file=sys.stderr)
js='/* One stride of a real man at eight paces (made by tools/motion/bake_gaits.py; do not edit by hand). Recorded by the Carnegie Mellon University\n   Graphics Lab, mocap.cs.cmu.edu, funded by NSF EIA-0196217, free for all uses; the sprint is built on the fastest of them. For each: the length of\n   the stride, the pace it was run at, how much of it each foot is down, and six harmonics of 17 channels in 1/500: '+' '.join(CH)+' */\n'
js+='const M3_GT={'+',\n  '.join('%s:[%s,%s,%s,"%s"]'%(k,v[0],v[1],v[2],' '.join(map(str,v[3]))) for k,v in out.items())+'};\n'
open(sys.argv[3],'w').write(js); print(len(js),'bytes',file=sys.stderr)
