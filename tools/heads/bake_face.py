"""Bakes what makes a face read as real close up (24 December 2026; Ian: the faces are "a stark difference" from other games).
   Source: MakeHuman's base mesh and its photographed eyebrows (makehumancommunity.org, CC0), and our own head (97_headdata.js).
     python3 -I tools/heads/bake_face.py <base dir> <eyebrows dir> <97_headdata.js> <out.js> <light skin> <dark skin> <old skin>
   Out: how much sky each point of the head sees (sockets, under the nose, lip and chin), and eight brows on the head's own front plane. """
import sys, os, io, re, base64, glob, numpy as np
from PIL import Image
BASE,BR,HD,OUT=sys.argv[1:5]; SKN=sys.argv[5:8]
def rd(f):
    V=[];T=[];F=[];FT=[]
    for l in open(f):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': T.append([float(x) for x in p[1:3]])
        elif p[0]=='f':
            a=[x.split('/') for x in p[1:]]; F.append([int(x[0])-1 for x in a]); FT.append([int(x[1])-1 for x in a])
    return np.array(V),np.array(T),F,FT
V,_,_,_=rd(BASE+'/3dobjs/base.obj'); n=len(V)
def tg(k):
    D=np.zeros((n,3))
    for l in open(f'{BASE}/targets/macrodetails/{k}.target'):
        p=l.split()
        if len(p)==4 and p[0].isdigit(): D[int(p[0])]=[float(x) for x in p[1:]]
    return D
B=V+tg('caucasian-male-young')+tg('universal-male-young-averagemuscle-averageweight')
EL,ER=slice(14598,14670),slice(14670,14742); E0=(B[EL].mean(0)+B[ER].mean(0))/2; K=.0992
q=lambda X:np.stack([(X[:,2]-E0[2]+.686)*K,-(X[:,0]-E0[0])*K,(X[:,1]-E0[1])*K+.1635],1)
# ---- brows
CW,CH=160,88; Y0,Y1,Z0,Z1=.002,.066,.160,.2065; rows=[]
def brow(d):
    f=glob.glob(d+'/*.mhclo')[0]; sc={}; vs=[]; on=0
    for l in open(f,errors='ignore'):
        p=l.split()
        if not p or p[0][0]=='#': continue
        if p[0] in('x_scale','y_scale','z_scale'): a,b=int(p[1]),int(p[2]); i='xyz'.index(p[0][0]); sc[i]=abs(B[a][i]-B[b][i])/float(p[3])
        elif p[0]=='verts': on=1
        elif on and len(p)==9: i=[int(x) for x in p[:3]]; w=[float(x) for x in p[3:6]]; o=np.array([float(x) for x in p[6:]])*[sc[0],sc[1],sc[2]]; vs.append(sum(B[a]*b for a,b in zip(i,w))+o)
        elif on: break
    P=q(np.array(vs)); _,T,F,FT=rd(glob.glob(d+'/*.obj')[0]); im=np.asarray(Image.open(glob.glob(d+'/*.png')[0]).convert('RGBA')).astype(np.float32)/255; h,w=im.shape[:2]; o=np.zeros((CH,CW),np.float32)
    for a,b in zip(F,FT):
        for t in ((0,1,2),(0,2,3))[:len(a)-2]:
            p=P[[a[i] for i in t]]; uv=T[[b[i] for i in t]]
            if p[:,1].mean()<0: continue
            X=(p[:,1]-Y0)/(Y1-Y0)*CW; Y=(Z1-p[:,2])/(Z1-Z0)*CH; x0,x1=int(max(0,X.min()-1)),int(min(CW-1,X.max()+1)); y0,y1=int(max(0,Y.min()-1)),int(min(CH-1,Y.max()+1))
            if x1<x0 or y1<y0: continue
            yy,xx=np.mgrid[y0:y1+1,x0:x1+1]; de=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2])
            if abs(de)<1e-9: continue
            acc=np.zeros(xx.shape,np.float32)
            for sx in (.25,.75):
                for sy in (.25,.75):
                    px,py=xx+sx,yy+sy; u=((Y[1]-Y[2])*(px-X[2])+(X[2]-X[1])*(py-Y[2]))/de; v=((Y[2]-Y[0])*(px-X[2])+(X[0]-X[2])*(py-Y[2]))/de; z=1-u-v; ok=(u>=-1e-4)&(v>=-1e-4)&(z>=-1e-4)
                    tu=u*uv[0,0]+v*uv[1,0]+z*uv[2,0]; tv=1-(u*uv[0,1]+v*uv[1,1]+z*uv[2,1]); s=im[np.clip((tv*h).astype(int),0,h-1),np.clip((tu*w).astype(int),0,w-1),3]; acc+=np.where(ok,s,0)/4
            o[y0:y1+1,x0:x1+1]=np.maximum(o[y0:y1+1,x0:x1+1],acc)
    print(os.path.basename(d),'covers',(o>.3).mean().round(3),'y',(Y0+np.where(o.max(0)>.3)[0][[0,-1]]/CW*(Y1-Y0)).round(4),'z',(Z1-np.where(o.max(1)>.3)[0][[0,-1]]/CH*(Z1-Z0)).round(4)); return o
for k in ('001','004','005','008','009','010','011','012'): rows.append(brow(f'{BR}/eyebrow{k}'))
A=np.concatenate(rows,0); im=Image.fromarray((np.clip(A,0,1)*255).astype(np.uint8)); b=io.BytesIO(); im.save(b,'JPEG',quality=82); im.save(OUT+'.brows.png'); print('brows',im.size,len(b.getvalue()),'bytes')
# ---- skins: photographs, on the same warped map the head was made with (bake.py), only larger and with more in them
G={'__file__':os.path.join(os.path.dirname(os.path.abspath(__file__)),'bake.py')}; sa=sys.argv; sys.argv=['bake',BASE,'-']; exec(open(G['__file__']).read().split('# ---- shapes')[0],G); sys.argv=sa
UV,PH,tri=G['UV'],G['P'],G['tri']; SW,SH=640,800
def warp(a,b,c,wd,g):
    x=np.linspace(a,b,4001); d=1+g*np.exp(-((x-c)/wd)**2); y=np.concatenate([[0],np.cumsum((d[1:]+d[:-1])/2)]); return x,y/y[-1]
ux,uy=warp(UV[:,0].min()-.004,UV[:,0].max()+.004,.862,.075,2.2); vx,vy=warp(UV[:,1].min()-.004,UV[:,1].max()+.004,.5165,.1,2.6); uvw=np.stack([np.interp(UV[:,0],ux,uy),np.interp(UV[:,1],vx,vy)],1)
gx=np.interp((np.arange(SW)+.5)/SW,uy,ux); gy=np.interp((np.arange(SH)+.5)/SH,vy,vx); PM=np.zeros((SH,SW,3),np.float32); HIT=np.zeros((SH,SW),bool)
for t in tri:
    a,b1,c=uvw[t]*[SW,SH]; x0,x1=int(max(0,min(a[0],b1[0],c[0])-1)),int(min(SW-1,max(a[0],b1[0],c[0])+1)); y0,y1=int(max(0,min(a[1],b1[1],c[1])-1)),int(min(SH-1,max(a[1],b1[1],c[1])+1)); yy,xx=np.mgrid[y0:y1+1,x0:x1+1]; px=xx+.5;py=yy+.5; d=(b1[1]-c[1])*(a[0]-c[0])+(c[0]-b1[0])*(a[1]-c[1])
    if abs(d)<1e-9: continue
    u=((b1[1]-c[1])*(px-c[0])+(c[0]-b1[0])*(py-c[1]))/d; v=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d; z=1-u-v; ok=(u>-.02)&(v>-.02)&(z>-.02)
    if ok.any(): PM[yy[ok],xx[ok]]=(u[ok,None]*PH[t[0]]+v[ok,None]*PH[t[1]]+z[ok,None]*PH[t[2]]); HIT[yy[ok],xx[ok]]=1
skin={}
for k,f,ql in zip('ldo',SKN,(80,80,74)):
    m=np.asarray(Image.open(f).convert('RGB')).astype(np.float32); h,w0=m.shape[:2]; X=np.clip(gx*w0-.5,0,w0-1.001); Y=np.clip(gy*h-.5,0,h-1.001); x0=X.astype(int); y0=Y.astype(int); fx=(X-x0)[None,:,None]; fy=(Y-y0)[:,None,None]; Q=lambda j,i:m[np.ix_(j,i)]
    r=(((Q(y0,x0)*(1-fx)+Q(y0,x0+1)*fx)*(1-fy)+(Q(y0+1,x0)*(1-fx)+Q(y0+1,x0+1)*fx)*fy)/255)**2.2; ck=HIT&(np.abs(np.abs(PM[...,1])-.045)<.015)&(np.abs(PM[...,2]-.125)<.018)&(PM[...,0]>.04); r/=np.median(r[ck],0)
    r[~HIT]=1; J=Image.fromarray((np.clip(np.sqrt(np.clip(r,0,4)/2.6),0,1)*255).astype(np.uint8)); bb=io.BytesIO(); J.save(bb,'JPEG',quality=ql); skin[k]=bb.getvalue(); J.save(OUT+'.'+k+'.png'); print('skin',k,os.path.basename(f),len(skin[k]),'bytes')
# ---- sky seen
s=open(HD).read(); g=lambda k,t:np.frombuffer(base64.b64decode(re.search(r'\n'+k+r':"([^"]+)"',s).group(1)),t); num=lambda k:np.array([float(x) for x in re.search(k+r':\[([^\]]+)\]',s).group(1).split(',')])
lo,hi=num('lo'),num('hi'); hp=g('P','<u2').reshape(-1,3)/65535*(hi-lo)+lo; I=g('I','<u2'); T=g('T','<u2').reshape(-1,3); W=g('W','<u2'); P=hp[I>>1].copy(); P[(I&1)==1,1]*=-1; N=np.zeros_like(P)
a,b_,c=P[T[:,0]],P[T[:,1]],P[T[:,2]]; fn=np.cross(b_-a,c-a)
for k in range(3): np.add.at(N,W[T[:,k]],fn)
N=N[W]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12); ec=num('ec'); er=float(re.search(r'er:([\d.]+)',s).group(1))
R=128; gi=(np.arange(R)+.5)/R; ph=np.arange(R)*2.399963; ct=np.sqrt(1-gi); st=np.sqrt(gi); L=np.stack([st*np.cos(ph),st*np.sin(ph),ct],1); e1,e2=b_-a,c-a; uw=np.unique(W); ao=np.ones(len(P)); FAR=.07
KEEP=OUT+'.ao.npy'; had=os.path.exists(KEEP)
if had: ao=np.load(KEEP)[:,3]
for w in ([] if had else uw):
    nn=N[w]; t=np.cross(nn,[0,0,1] if abs(nn[2])<.9 else [1,0,0]); t/=np.linalg.norm(t); bt=np.cross(nn,t); D=L@np.stack([t,bt,nn]); O=P[w]+nn*.0006
    near=np.linalg.norm((a+b_+c)/3-O,axis=1)<FAR+.012; A_,E1,E2=a[near],e1[near],e2[near]; h=np.cross(D[:,None],E2[None]); de=(h*E1[None]).sum(2); de=np.where(np.abs(de)<1e-14,1e-14,de); sv=O-A_; u=(h*sv[None]).sum(2)/de; qv=np.cross(sv,E1); v=(D@qv.T)/de; tt=(qv*E2).sum(1)[None]/de; hit=(u>=0)&(v>=0)&(u+v<=1)&(tt>.0008)&(tt<FAR); dist=np.where(hit,tt,9).min(1)
    for sg in (1,-1):
        oc=O-ec*[1,sg,1]; bq=D@oc; cq=oc@oc-er*er; ds=bq*bq-cq; th=-bq-np.sqrt(np.maximum(ds,0)); dist=np.where((ds>0)&(th>.0004),np.minimum(dist,th),dist)
    ao[W==w]=1-np.where(dist<FAR,np.clip(1-dist/FAR,0,1)**.6,0).mean()
print('sky',ao.min().round(2),np.percentile(ao,[5,25,50]).round(2)); np.save(OUT+'.ao.npy',np.concatenate([P,ao[:,None]],1))
B64=lambda x:base64.b64encode(x).decode()
js="/* made by tools/heads/bake_face.py from MakeHuman's CC0 mesh and eyebrows; not edited by hand */\nconst M3FD={br:[%d,%g,%g,%g,%g],ao:\"%s\",\nbrows:\"data:image/jpeg;base64,%s\",\nskin:{%s}};\n"%(len(rows),Y0,Y1,Z0,Z1,B64(np.round(ao*255).astype(np.uint8).tobytes()),B64(b.getvalue()),','.join('%s:"data:image/jpeg;base64,%s"'%(k,B64(v)) for k,v in skin.items()))
open(OUT,'w').write(js); print('written',len(js))
