"""Step 3 of 3: the game's file of real possessions (src/basketball/71_realdata.js).   python -I tools/basketball/bake_real.py <root> src/basketball/71_realdata.js"""
import sys,pickle,json,base64,numpy as np
from collections import Counter
root,out=sys.argv[1:3]; HZ=3.125; q=.025; MAX=20; TAIL=1.92; SC=1.016; WANT=dict(three=165,rim=140,mid=112,to=48,foul=48,brk=87)
C=pickle.load(open(root+'/trips.pkl','rb')); K=[]; why=Counter(); err=[]; step=int(25/HZ)
for c in C:
    r=c['r']; M=c['M']*SC; n=len(M); tr=c['tr']; nt=int(round(TAIL*25))
    if c['typ'] in('tip','lob','heave'): why['tip, lob, heave']+=1; continue
    # a second go: the man who took the board puts it up himself, inside five seconds, from the board on
    H0=[t[0] for t in c['T'] if t[1]<=r+2]; two=c['st'] in('FGORB','FTORB') and c['kind']=='shot' and not c['three'] and 8<=r<=125 and set(H0)=={c['w']}
    if n-1-r<nt-8: why['cut at the end']+=1; continue
    lo=max(0,r-int(MAX*25),0 if tr else c['h0']-75); see=c['seen'][:min(n,r+15)]; a=r; gap=np.zeros(10); v=np.hypot(*np.moveaxis(M[5:]-M[:-5],-1,0))/.2
    while a>lo:
        s=see[a-1]>0; gap=np.where(s,0,gap+1)
        if gap.max()>45: a+=45; break
        if v[a-1].max()>8.8: break
        a-=1
    if two: a=0 if v[:r+nt].max()<=8.8 and (see>0).mean()>.7 else r # over in a second or two: the tracks' own filling-in serves for the men out of the picture
    while not two and a<r and ((see[a:r+1]>0).mean(0).min()<.62): a+=5
    if two and a<=3: a=0
    else: two=False
    if not two and (r-a)/25<(1.9 if c['kind']!='shot' else 2.6): why['too little seen']+=1; continue
    if v[a:min(len(v),r+nt)].max()>8.8: why['a man too fast']+=1; continue
    X=M[a:min(n,r+nt+1)]; X=np.concatenate([X,np.repeat(X[-1:],(r-a)+nt+1-len(X),0)])
    w=c['w']; T=[t for t in c['T'] if t[2]>=a and t[1]<=r+2]
    if not T: why['no touch in it']+=1; continue
    if T[-1][0]!=w: why['last touch not his']+=1; continue
    H=[]
    for p,s0,s1 in T:
        if H and H[-1][0]==p: H[-1][2]=s1; continue
        H.append([p,s0,s1])
    big=np.array(c['big']); rest=sorted([k for k in range(5) if k!=w],key=lambda k:-big[k]); od=[w]+rest; rk=int((big>big[w]).sum())
    X=X[:,od+[5+k for k in od]]; ps=[[od.index(H[0][0]),None,None]]+[[od.index(h[0]),min((g[2]-r)/25,(h[1]-r)/25-.12),(h[1]-r)/25] for g,h in zip(H,H[1:])]
    D=None
    if c['kind']=='shot':
        p=X[r-a,0].copy(); D=float(np.hypot(*p)); t=(np.arange(len(X))-(r-a))/25; f=np.exp(-(t/1.4)**2)[:,None]
        if c['three']:
            want=p.copy()
            if p[0]<1.9 and abs(p[1])>6: want[1]=np.sign(p[1])*np.clip(abs(p[1]),6.95,7.35)
            elif D<7.05: want=p*7.05/D
        else: want=p*min(1,6.35/max(D,.01)) if not(p[0]<1.9) else np.array([p[0],np.sign(p[1])*min(abs(p[1]),6.3)])
        if np.hypot(*(want-p))>.9: why['spot too far from its side of the line']+=1; continue
        X[:,0]+=(want-p)*f; X[:,5]+=(want-p)*f; D=float(np.hypot(*X[r-a,0]))
    X[...,1]=np.clip(X[...,1],-7.45,7.45); X[...,0]=np.maximum(X[...,0],-1.35)
    ev=c['ev']; near=[z for z in ev['pickall'] if -4.5<z[0]<.5]; pw=[z for z in near if z[3]]; po=[z[1] for z in ev['post'] if z[0]==w and z[1]>-6]
    nm='break' if tr else 'post' if po else ('pnr' if pw and pw[-1][1]==w else ('pop' if c['three'] else 'roll') if pw and pw[-1][2]==w else 'pin' if any(o[0]==w and o[1] for o in ev['obs']) else 'iso' if w in ev['iso'] or any(z[0]==w and z[1]>-5 for z in ev['drive']) else 'kick' if any(z[1]>-5 for z in ev['drive']) and c['three'] else 'cut' if D and D<2 and len(H)>1 else 'swing' if len(H)>2 else 'iso')
    k0=(r-a)//step; k1=nt//step; Y=X[(r-a)+np.arange(-k0,k1+1)*step]; Z=np.round(Y/q).astype(int)
    if abs(np.diff(Z,axis=0)).max()>127: why['step too long']+=1; continue
    P=Z*q; g=np.arange((r-a)-k0*step,(r-a)+k1*step); u=(g-g[0])/step; j=np.minimum(len(P)-2,u.astype(int)); f=(u-j)[:,None,None]; A,B,Cc,Dd=P[np.maximum(0,j-1)],P[j],P[j+1],P[np.minimum(len(P)-1,j+2)]; err.append(np.hypot(*np.moveaxis(.5*((-f+2*f*f-f**3)*A+(2-5*f*f+3*f**3)*B+(f+4*f*f-3*f**3)*Cc+(f**3-f*f)*Dd)-X[g],-1,0)).ravel())
    half=max(0,(r-max(a,c['h0']))/25); mv=float(np.hypot(*np.moveaxis(X[5:]-X[:-5],-1,0))[max(0,min(r-a-10,int(r-a-half*25))):r-a,1:5].mean()/.2)
    U=X[max(0,min(r-a-10,int(r-a-half*25))):r-a,:5]; ins=float((np.hypot(U[...,0],U[...,1])<4.67).sum(1).mean())
    kd=('three' if c['three'] else 'rim' if D<2.0 else 'mid') if c['kind']=='shot' else c['kind']; sty={'hook':'hook','postFadeaway':'fade','stepback':'step'}.get(c['typ'],'')
    K.append(dict(two=two,kd=kd,nm=nm,rk=rk,k0=k0,n=len(Z),Z=Z,ps=[[p[0]]+([] if p[1] is None else [round(p[1],2),round(p[2],2)]) for p in ps],mv=round(mv,2),tr=tr,made=c['made'],g=c['g'],half=round(half,1),ins=round(ins,1),sty=sty,po=round(max(po),1) if po else 0,q=float((see[a:r+15]>0).mean()),len=(r-a)/25))
E=np.concatenate(err); print(len(K),dict(why)); print('lost by it cm: median',round(np.median(E)*100,1),'99th',round(np.percentile(E,99)*100,1),'most',round(E.max()*100,1))
# a choice of them: every kind has its share, the longest-seen and best-seen first
S=[]
for k,nw in WANT.items():
    L=[z for z in K if not z['two'] and (z['tr'] if k=='brk' else z['kd']==k and not z['tr'])]; L.sort(key=lambda z:-(z['q']+.03*min(z['len'],12)+(.15 if z['sty'] or z['nm'] in('post','pop','kick','cut') else 0))); S+=L[:nw]
rng=np.random.default_rng(5); S=[S[i] for i in rng.permutation(len(S))]
print(len(S),'kept',Counter((k['kd'],'break' if k['tr'] else 'half') for k in S)); print(Counter(k['nm'] for k in S),Counter(k['sty'] for k in S)); print('length s',np.percentile([k['len'] for k in S if not k['tr']],[5,25,50,75,95]).round(1),'half-court part',np.percentile([k['half'] for k in S if not k['tr']],[5,25,50,75,95]).round(1),'man',Counter(k['rk'] for k in S)); print('men inside',np.percentile([k['ins'] for k in S if not k['tr']],[5,25,50,75,95]).round(2)); print('mv',np.percentile([k['mv'] for k in S if not k['tr']],[5,50,95]).round(2))
KD=['three','rim','mid','to','foul']; S2=[z for z in K if z['two']]; print('second goes',len(S2),'s',np.percentile([z['len'] for z in S2],[5,25,50,75,95]).round(2),Counter(z['kd'] for z in S2)); H=[]; raw=bytearray(); N1=len(S)
for z in S+S2:
    H.append([KD.index(z['kd']),z['nm'],z['rk'],z['k0'],z['half'],z['mv'],int(z['tr']),int(z['made']),z['sty'],z['po'],[x for p in z['ps'] for x in p],z['ins']])
    raw+=z['Z'][0].astype('<i2').tobytes()+np.diff(z['Z'],axis=0).astype(np.int8).tobytes()
js='''/* made by tools/basketball/bake_real.py; not edited by hand. Real possessions, the ten men of each: where they ran and when the ball was passed, from SkillCorner Open Data (github.com/SkillCorner/opendata-basketball,
   commit %s), ten games. Nobody in it is named. MIT License, Copyright (c) 2026 SkillCorner: permission is granted to use, copy, modify and distribute it, with this notice; provided as is, without warranty of any kind. */
const BBRD={hz:%s,q:%s,t:%d,n1:%d,
H:%s,
B:"%s"};
'''%(open(root+'/SHA').read().strip()[:12],HZ,q,k1,N1,json.dumps(H,separators=(',',':')),base64.b64encode(raw).decode())
open(out,'w').write(js); print('file KB',len(js)//1000)
