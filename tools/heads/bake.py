"""Bakes a real human head for the 3D match (22 December 2026; Ian: "The 3d faces should look like actual people not barbies").
   Source: MakeHuman's base mesh, its shape files and its photographic skins (makehumancommunity.org, CC0).
     python3 -I tools/heads/bake.py <unpacked source dir> <out.js>
   Out: the head's mesh, twenty-odd shapes a face can be pulled towards, the skins' detail, and the brows. Head axes: forward, right, up, metres. """
import sys, os, io, base64, numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mh
from PIL import Image, ImageFilter
S,OUT=sys.argv[1:3]
V,T,F,FT,G=mh.base(S); n=len(V); tg=lambda k: mh.target(S,k,n)
YM='macrodetails/universal-male-young-averagemuscle-averageweight'
B=V+tg('macrodetails/caucasian-male-young')+tg(YM)
EL,ER=slice(14598,14670),slice(14670,14742)
eye=lambda X:(X[EL].mean(0)+X[ER].mean(0))/2
E0=eye(B)
K=0.0992
def q(X,e=None):
    """to the game's head: forward, right, up; the eyes at 0.1635"""
    e=E0 if e is None else e; d=X-e; return np.stack([(d[:,2]+0.686)*K,-d[:,0]*K,d[:,1]*K+0.1635],1)
# the head's own faces: the piece of the skin's map that holds the nose
par=list(range(len(T)))
def fd(a):
    while par[a]!=a: par[a]=par[par[a]]; a=par[a]
    return a
body=[i for i,g in enumerate(G) if g=='body']
for i in body:
    t=FT[i]
    for k in t[1:]: par[fd(k)]=fd(t[0])
nose=next(FT[i][F[i].index(297)] for i in body if 297 in F[i]); R=fd(nose)
Q0=q(B); keep=[i for i in body if fd(FT[i][0])==R and all(Q0[v][2]>-0.035 for v in F[i])]
near={}
for i in keep:
    for v,t in zip(F[i],FT[i]): near.setdefault(v,t)
kv=np.array(list(near)); neck=[i for i in body if fd(FT[i][0])!=R and all(-0.03<Q0[v][2]<0.13 and abs(Q0[v][1])<.085 and Q0[v][0]<.09 for v in F[i])]
ring=set(kv); grow=[]; pool=set(neck)
while 1:   # only what hangs on the head, not the mouth or the shoulders
    add=[i for i in pool if any(v in ring for v in F[i]) and np.mean([Q0[v][2] for v in F[i]])<.1 and max(np.hypot(Q0[v][0]+.02,Q0[v][1]) for v in F[i])>.03]
    if not add: break
    for i in add: pool.discard(i); ring|=set(F[i]); grow.append(i)
print('neck faces',len(grow))
for i in grow:
    for v in F[i]:
        if v not in near: near[v]=near[kv[int(np.argmin(np.sum((Q0[kv]-Q0[v])**2,1)))]]
    FT[i]=[near[v] for v in F[i]]
keep+=grow
ids={}; tri=[]
for i in keep:
    a=[ids.setdefault((v,t),len(ids)) for v,t in zip(F[i],FT[i])]
    tri+= [[a[0],a[1],a[2]],[a[0],a[2],a[3]]] if len(a)==4 else [a]
vi=np.array([k[0] for k in ids]); ti=np.array([k[1] for k in ids]); tri=np.array(tri)
P=Q0[vi]
_z=np.clip((.045-P[:,2])/.05,0,1); _r=np.hypot(P[:,0]+.018,P[:,1]); _k=1-_z*(1-np.minimum(1,.05/np.maximum(_r,1e-6))); P=np.stack([(P[:,0]+.018)*_k-.018,P[:,1]*_k,P[:,2]],1); UV=T[ti].copy(); UV[:,1]=1-UV[:,1]
print('head',len(vi),'points,',len(set(vi)),'places,',len(tri),'triangles; uv',UV.min(0).round(3),UV.max(0).round(3)); print('q',P.min(0).round(4),P.max(0).round(4))
# facing out?
nm=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]); c=P[tri].mean(1)-np.array([0,0,.16]); print('outward',(np.sum(nm*c,1)>0).mean().round(3))
if (np.sum(nm*c,1)>0).mean()<.5: tri=tri[:,[0,2,1]]
# ---- shapes
def mac(name,extra=YM):
    X=V+tg('macrodetails/'+name)+tg(extra); return q(X,eye(X))
two=lambda a:tg(a.replace('*','l'))+tg(a.replace('*','r'))
D=lambda t:np.stack([t[:,2]*K,-t[:,0]*K,t[:,1]*K],1)
def fix(d,X=None):
    e=(d[EL].mean(0)+d[ER].mean(0))/2; return d-np.array([e[0],0,e[2]])
YA=mac('caucasian-male-young'); M={}
M['african']=mac('african-male-young')-YA; M['asian']=mac('asian-male-young')-YA
M['old']=mac('caucasian-male-old','macrodetails/universal-male-old-averagemuscle-averageweight')-YA
M['heavy']=fix(D(tg('head/head-fat-incr')))
M['lean']=mac('caucasian-male-young','macrodetails/universal-male-young-averagemuscle-minweight')-YA
M['strong']=mac('caucasian-male-young','macrodetails/universal-male-young-maxmuscle-averageweight')-YA
names=os.listdir(S+'/targets/chin')+os.listdir(S+'/targets/forehead')+os.listdir(S+'/targets/cheek')
print(sorted(x[:-10] for x in names if x[:2]!='r-'))
def pair(k,a,b): M[k]=fix(D(a)-D(b))/2
M['square']=fix(D(tg('head/head-square'))); M['oval']=fix(D(tg('head/head-oval'))); M['tri']=fix(D(tg('head/head-invertedtriangular'))); M['round']=fix(D(tg('head/head-round')))
pair('nwide',tg('nose/nose-scale-horiz-incr')+tg('nose/nose-nostrils-width-incr'),tg('nose/nose-scale-horiz-decr')+tg('nose/nose-nostrils-width-decr'))
pair('nlong',tg('nose/nose-scale-depth-incr'),tg('nose/nose-scale-depth-decr')); pair('nhump',tg('nose/nose-hump-incr'),tg('nose/nose-hump-decr')); pair('npoint',tg('nose/nose-point-up'),tg('nose/nose-point-down')); pair('nbulb',tg('nose/nose-volume-incr')+tg('nose/nose-point-width-incr'),tg('nose/nose-volume-decr')+tg('nose/nose-point-width-decr'))
pair('mwide',tg('mouth/mouth-scale-horiz-incr'),tg('mouth/mouth-scale-horiz-decr')); pair('lips',tg('mouth/mouth-upperlip-volume-incr')+tg('mouth/mouth-lowerlip-volume-incr'),tg('mouth/mouth-upperlip-volume-decr')+tg('mouth/mouth-lowerlip-volume-decr')); pair('smile',tg('mouth/mouth-angles-up'),tg('mouth/mouth-angles-down'))
pair('eopen',two('eyes/*-eye-height2-incr'),two('eyes/*-eye-height2-decr')); pair('etilt',two('eyes/*-eye-corner2-up'),two('eyes/*-eye-corner2-down')); pair('espace',two('eyes/*-eye-trans-out'),two('eyes/*-eye-trans-in')); pair('efold',two('eyes/*-eye-eyefold-down'),two('eyes/*-eye-eyefold-up'))
pair('ears',two('ears/*-ear-wing-incr')+two('ears/*-ear-scale-incr'),two('ears/*-ear-wing-decr')+two('ears/*-ear-scale-decr'))
def opt(k,a,b,f=lambda x:tg(x)):
    try: pair(k,f(a),f(b))
    except Exception as e: print('no',k,e)
opt('chin','chin/chin-prominent-incr','chin/chin-prominent-decr'); opt('chinw','chin/chin-width-incr','chin/chin-width-decr'); opt('chinh','chin/chin-height-incr','chin/chin-height-decr'); opt('jaw','chin/chin-bones-incr','chin/chin-bones-decr')
opt('brow','forehead/forehead-nubian-incr','forehead/forehead-nubian-decr'); opt('cheek','cheek/*-cheek-bones-incr','cheek/*-cheek-bones-decr',two); opt('cheekv','cheek/*-cheek-volume-incr','cheek/*-cheek-volume-decr',two)
# nothing moves the top of the head or the bottom of the neck: hair and hats are made on the first, the second goes into the shirt
SS=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
up=1-SS(.195,.235,P[:,2]-.25*np.clip(-P[:,0]-.0,0,.2)*-1); w=up*SS(-.02,.05,P[:,2])*(1-.0*P[:,0])
bk=SS(-.075,-.02,P[:,0]); w=w*(.25+.75*bk)
# the same place on the other side
key={tuple(np.round(p*1e5/6).astype(int)):i for i,p in reversed(list(enumerate(P)))}
def mir(i):
    p=P[i]*[1,-1,1]; k=np.round(p*1e5/6).astype(int)
    for a in (0,-1,1):
        for b in (0,-1,1):
            for c in (0,-1,1):
                j=key.get((k[0]+a,k[1]+b,k[2]+c))
                if j is not None: return j
    return -1
half=[i for i in range(len(P)) if P[i][1]>=-1e-4]; mi=np.array([mir(i) if P[i][1]<-1e-4 else i for i in range(len(P))]); print('no twin',(mi<0).sum())
bad=np.where(mi<0)[0]
for i in bad: mi[i]=half[int(np.argmin(np.sum((P[half]-P[i]*[1,-1,1])**2,1)))]
pos={h:k for k,h in enumerate(half)}; tw=np.array([pos[m] if m in pos else 0 for m in mi]); 
names=list(M); O=[]; SC=[]; EY=[]
for k in names:
    d=M[k][vi]*w[:,None]; r=d[half]; l=np.array([d[i] for i in half]); mx=np.abs(r).max(); SC.append(mx); O.append(np.round(r/mx*127).astype(np.int8)); e=M[k][ER].mean(0); EY.append([round(float(x),5) for x in e]); print(k,round(float(mx)*1000,1),'mm',end='; ')
O=np.array(O); print('\nhalf',len(half),'shapes',len(names),O.nbytes,'bytes')
# eyeballs
er=q(B)[ER]; ec=er.mean(0); rad=np.linalg.norm(er-ec,axis=1).max(); print('eye',ec.round(4),rad.round(4))
# ---- the maps: the face gets most of the picture
W,H=512,640
def warp(a,b,c,wd,g,m):
    x=np.linspace(a,b,4001); d=1+g*np.exp(-((x-c)/wd)**2); y=np.concatenate([[0],np.cumsum((d[1:]+d[:-1])/2)]); return x,y/y[-1]
ux,uy=warp(UV[:,0].min()-.004,UV[:,0].max()+.004,.862,.075,2.2,0); vx,vy=warp(UV[:,1].min()-.004,UV[:,1].max()+.004,.5165,.1,2.6,0)
uvw=np.stack([np.interp(UV[:,0],ux,uy),np.interp(UV[:,1],vx,vy)],1)
gx=np.interp((np.arange(W)+.5)/W,uy,ux); gy=np.interp((np.arange(H)+.5)/H,vy,vx)
def samp(im):
    a=np.asarray(im).astype(np.float32); h,w0=a.shape[:2]; X=np.clip(gx*w0-.5,0,w0-1.001); Y=np.clip(gy*h-.5,0,h-1.001); x0=X.astype(int); y0=Y.astype(int); fx=(X-x0)[None,:,None]; fy=(Y-y0)[:,None,None]
    A=lambda j,i:a[np.ix_(j,i)]; return (A(y0,x0)*(1-fx)+A(y0,x0+1)*fx)*(1-fy)+(A(y0+1,x0)*(1-fx)+A(y0+1,x0+1)*fx)*fy
# where on the head each dot of the map is
PM=np.zeros((H,W,3),np.float32); HIT=np.zeros((H,W),bool)
for t in tri:
    a,b,c=uvw[t]*[W,H]; x0,x1=int(max(0,min(a[0],b[0],c[0])-1)),int(min(W-1,max(a[0],b[0],c[0])+1)); y0,y1=int(max(0,min(a[1],b[1],c[1])-1)),int(min(H-1,max(a[1],b[1],c[1])+1)); yy,xx=np.mgrid[y0:y1+1,x0:x1+1]; px=xx+.5;py=yy+.5
    d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if abs(d)<1e-9: continue
    u=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d; v=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d; z=1-u-v; ok=(u>-.02)&(v>-.02)&(z>-.02)
    if ok.any(): PM[yy[ok],xx[ok]]=(u[ok,None]*P[t[0]]+v[ok,None]*P[t[1]]+z[ok,None]*P[t[2]]); HIT[yy[ok],xx[ok]]=1
def skin(name):
    a=samp(Image.open(f'{S}/skins/{name}.png').convert('RGB'))/255; lin=a**2.2
    cheek=HIT&(np.abs(np.abs(PM[...,1])-.045)<.015)&(np.abs(PM[...,2]-.125)<.018)&(PM[...,0]>.04); m=np.median(lin[cheek],0); r=lin/m   # against his own cheek
    return r,m
def put(r):   # 1 is mid-scale: the shader squares it and doubles
    x=np.clip(np.sqrt(np.clip(r,0,4)/2.6),0,1); im=Image.fromarray((x*255).astype(np.uint8)); b=io.BytesIO(); im.save(b,'JPEG',quality=80,subsampling=0); return im,b.getvalue()
sk={}
for k,nm in (('l','young_caucasian_male'),('d','young_african_male'),('o','old_caucasian_male')):
    r,m=skin(nm); im,j=put(r); sk[k]=j; im.save(OUT+'.'+k+'.png'); print(k,nm,'cheek',m.round(3),len(j),'bytes')
np.savez(OUT+'.npz',P=P,tri=tri,uv=uvw,PM=PM,HIT=HIT,ec=ec,rad=rad)
b64=lambda b:base64.b64encode(b).decode()
lo,hi=P.min(0),P.max(0); hp=np.round((P[half]-lo)/(hi-lo)*65535).astype('<u2'); uvq=np.round(uvw*65535).astype('<u2'); sg=(P[:,1]<-1e-4).astype(int); idx=(tw*2+sg).astype('<u2')
weld={}; we=np.array([weld.setdefault(v,i) for i,v in enumerate(vi)]).astype('<u2')
js="/* made by tools/heads/bake.py from MakeHuman's CC0 head, shapes and skins; not edited by hand */\nconst M3HD={lo:%s,hi:%s,n:%d,h:%d,names:%s,sc:%s,ey:%s,ec:%s,er:%.5f,\nP:\"%s\",\nT:\"%s\",\nI:\"%s\",\nW:\"%s\",\nU:\"%s\",\nM:\"%s\",\nskin:{%s}};\n"%([round(float(x),5) for x in lo],[round(float(x),5) for x in hi],len(P),len(half),str(names).replace("'",'"'),[round(float(x),6) for x in SC],EY,[round(float(x),5) for x in ec],rad,b64(hp.tobytes()),b64(tri.astype('<u2').tobytes()),b64(idx.tobytes()),b64(we.tobytes()),b64(uvq.tobytes()),b64(O.tobytes()),','.join('%s:"data:image/jpeg;base64,%s"'%(k,b64(v)) for k,v in sk.items()))
open(OUT,'w').write(js); print('written',len(js))
