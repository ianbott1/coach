"""Our basketball against ten real games, the same measures on both (tools/basketball/trips.py's file, and tools/measure/bb-track-dump.js's). Writes <root>/ranges.json, which test/bb-real-ranges.json is made of.
     python -I tools/measure/bb-real.py <root> <dump.json> [more dumps]"""
# real: trips.pkl ; ours: dumps. Same rate (10 a second), same smoothing, same code. Half court only, not a break, till the ending of the first act and 1.5 s after a shot
import json,sys,pickle,numpy as np
root=sys.argv[1]
def smooth(a): 
    p=np.pad(a,((3,3),)+((0,0),)*(a.ndim-1),'edge'); return sum(p[i:len(a)+i] for i in range(7))/7
def feat(trips):
    L={}; add=lambda k,x:L.setdefault(k,[]).append(x); SP={'o':[],'d':[],'b':[]}; AC=[]; cc=np.zeros(6); lag={}
    for t in trips:
        X=smooth(t['X']); n=len(X); V=np.zeros_like(X); V[2:-2]=(X[4:]-X[:-4])/.4; s=t['s']; own=t['own']; ok=t['seen']; w=t['who']
        A=np.zeros((n,10)); A[5:-5]=np.hypot(*np.moveaxis(V[8:-2]-V[2:-8],-1,0))/.6 if n>12 else 0
        I=[i for i in range(5,n-5) if s[i]>=-t['av'] and s[i]<=(-.5 if t['kind'] in('ft','foul') else 0)]
        if len(I)<8: continue
        sp=np.hypot(V[...,0],V[...,1])
        for i in I:
            h=own[i]
            for k in range(10):
                if not ok[i,k]: continue
                AC.append(A[i,k]); (SP['b'] if k==h else SP['o'] if k<5 else SP['d']).append(sp[i,k])
        for i in I[::5]:
            O,D=X[i,:5],X[i,5:]; h=own[i]; R=np.hypot(O[:,0],O[:,1]); Q=np.hypot(D[:,0],D[:,1])
            dd=np.hypot(*(O[:,None]-O[None]).transpose(2,0,1))+np.eye(5)*99; add('attackers: nearest team-mate m',dd.min(1).mean())
            add('attackers: mean distance to the hoop m',R.mean()); add('defenders: mean distance to the hoop m',Q.mean())
            pa=lambda Z:((abs(Z[:,1])<2.45)&(Z[:,0]<4.2)).sum(); add('attackers in the lane',pa(O)); add('defenders in the lane',pa(D))
            add('attackers beyond the arc',(R>6.6).sum()); add('attackers in a corner',((abs(O[:,1])>5.6)&(O[:,0]<3)).sum())
            add('width of the attack m',np.ptp(O[:,1])); add('width of the defence m',np.ptp(D[:,1]))
            if h>=0:
                add('the man on the ball: his marker m',np.hypot(*(O[h]-D[h]))); 
                for k in range(5):
                    if k==h: continue
                    b=np.hypot(*(O[k]-O[h])); m=np.hypot(*(O[k]-D[k])); add('off the ball, %s: his marker m'%('ball within 5 m' if b<5 else 'ball 5 to 9 m' if b<9 else 'ball past 9 m'),m)
                    # between him and the hoop, and turned to the ball: the angle at him from the hoop to his marker, + towards the ball
                    u=-O[k]/max(.5,R[k]); v=D[k]-O[k]; z=O[h]-O[k]; sg=np.sign(u[0]*z[1]-u[1]*z[0]); add('off the ball: marker to the ball side m',float((u[0]*v[1]-u[1]*v[0])*sg)); add('off the ball: marker to the hoop side m',float(u@v))
            for k in range(5):
                if ok[i,k] and ok[i,k+5] and np.hypot(*(O[k]-D[k]))<5:
                    for c in (0,1): a,b=V[i,k,c],V[i,5+k,c]; cc+=[1,a,b,a*a,b*b,a*b]
        # how long after him his marker goes: the shift that fits best, over the trip
        if len(I)>25:
            for k in range(5):
                if ok[I,k].mean()<.9 or ok[I,k+5].mean()<.9: continue
                for g in range(0,11):
                    J=[i for i in I if i-g>=I[0]]; c=lag.setdefault(g,np.zeros(6)); 
                    for q in (0,1): a,b=V[np.array(J)-g,k,q],V[J,5+k,q]; c+=[len(J),a.sum(),b.sum(),(a*a).sum(),(b*b).sum(),(a*b).sum()]
        # a man off the ball: longest he stands
        for k in range(5):
            r=m=0
            for i in I:
                r=r+1 if sp[i,k]<.6 and own[i]!=k else 0; m=max(m,r)
            add('longest a man stands in a trip s',m/10)
        if t['kind']=='shot':
            z=int(np.argmin(abs(s))); O,D=X[z,:5],X[z,5:]; m=min(np.hypot(*(O[w]-D[k])) for k in range(5)); add('nearest hand to a three m' if t['three'] else 'nearest hand to a two m',m)
            z2=int(np.argmin(abs(s-1.3)))
            if s[z2]>1.1: add('attackers within 4 m of the hoop as it comes down',(np.hypot(*X[z2,:5].T)<4).sum()); add('attackers getting back as it comes down',(X[z2,:5,0]>8.3).sum()); add('defenders within 4 m of the hoop as it comes down',(np.hypot(*X[z2,5:].T)<4).sum())
        ch=[own[i] for i in I if own[i]>=0]; add('passes in the half court a minute',sum(a!=b for a,b in zip(ch,ch[1:]))/(len(I)/10)*60)
    O={k:float(np.mean(v) if ('lane' in k or 'corner' in k or 'beyond' in k or 'attackers within' in k or 'getting' in k or 'defenders within' in k or 'side m' in k or 'passes' in k) else np.median(v)) for k,v in L.items()}
    for nm,k in(('off the ball','o'),('defenders','d'),('on the ball','b')):
        v=np.array(SP[k]); O[f'{nm}: mean speed m/s']=v.mean()
        for a,b,l in((0,.6,'standing'),(.6,2,'walk'),(2,4,'jog'),(4,6,'run'),(6,99,'sprint')): O[f'{nm}: {l} %']=100*((v>=a)&(v<b)).mean()
    AC=np.array(AC); O['acceleration, median m/s2']=np.median(AC); O['acceleration, 95th']=np.percentile(AC,95)
    r=lambda c:(c[5]-c[1]*c[2]/c[0])/np.sqrt((c[3]-c[1]**2/c[0])*(c[4]-c[2]**2/c[0])); O['a marker moves with his man (correlation)']=r(cc)
    if lag: q={g:r(c) for g,c in lag.items()}; g=max(q,key=q.get); O['a marker goes after his man by s']=g/10
    return O
def real(C):
    out={}
    for c in C:
        if c['tr'] or c['r']-c['h0']<30: continue
        n=len(c['M']); r=c['r']; idx=np.arange(r%2.5,n-1,2.5); i0=idx.astype(int); e=(idx-i0)[:,None,None]; X=c['M'][i0]*(1-e)+c['M'][np.minimum(n-1,i0+1)]*e; s=(idx-r)/25; own=np.full(len(idx),-1)
        for p,a,b in c['T']: own[(idx>=a)&(idx<=b)]=p
        out.setdefault(c['g'],[]).append(dict(X=X,s=s,own=own,seen=c['seen'][i0]>0,who=c['w'],av=(r-c['h0'])/25,kind=c['kind'],three=c['three']))
    return out
def ours(f):
    R=json.load(open(f)); G={}
    for q in R['out']:
        if q[9]: continue
        G.setdefault((q[0],q[1]),[]).append(q)
    return [dict(X=np.array([q[12] for q in v]).reshape(-1,10,2)/1.016,s=np.array([q[4] for q in v]),own=np.array([q[10] for q in v]),seen=np.ones((len(v),10),bool),who=v[0][7],av=v[0][11],kind='shot' if v[0][6] in('make','miss') else v[0][6],three=v[0][8]) for v in G.values()]
if __name__=='__main__':
    C=pickle.load(open(root+'/trips.pkl','rb')); RG={g:feat(t) for g,t in real(C).items()}; keys=[k for k in next(iter(RG.values()))]; O=[feat(ours(f)) for f in sys.argv[2:]]
    json.dump({k:[float(f([RG[g].get(k,np.nan) for g in RG])) for f in(np.nanmin,np.nanmean,np.nanmax)] for k in keys},open(root+'/ranges.json','w'))
    bad=[0]*len(O); print(''.ljust(56),'low','mean','high','| ours',[f.split('_')[-1][:12] for f in sys.argv[2:]])
    for k in sorted(keys):
        v=[RG[g].get(k,np.nan) for g in RG]; lo,me,hi=np.nanmin(v),np.nanmean(v),np.nanmax(v); r=[]
        for j,o in enumerate(O): x=o.get(k,float('nan')); f=not(lo<=x<=hi); bad[j]+=f; r.append(f'{x:7.2f}{" *" if f else "  "}')
        print(k.ljust(56),f'{lo:6.2f} {me:6.2f} {hi:6.2f} |',' '.join(r))
    print('outside every real game:',bad,'of',len(keys))
