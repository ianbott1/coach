"""Step 2 of 3: every possession, from the hoop attacked, with who ends it and how, who has the ball when, and who guards whom.   python -I tools/basketball/trips.py <root> <root>/trips.pkl"""
# metres from the hoop attacked: x = out from the baseline side toward half court (positive up the floor), y = across (their left positive)
import json,sys,os,numpy as np
from scipy.signal import savgol_filter
from collections import Counter
root,out=sys.argv[1:3]; FT=.3048; HX=-40.77; C=[]; why=Counter()
for g in sorted(os.listdir(root+'/npz')):
    g=g[:-4]; d=json.load(open(f'{root}/{g}/dynamic_events.json')); z=np.load(f'{root}/npz/{g}.npz'); T,P,B=z['T'],z['P'],z['B']; ix={int(f):i for i,f in enumerate(T[:,0])}
    by=lambda k:(lambda D:[D.setdefault(r['chanceId'],[]).append(r) for r in d[k]] and D or D)({})
    sh,to,fo,tc,mu,pk,ps,iso,obs,ho,dr=[by(k) for k in('shots','turnovers','fouls','touches','matchups','picks','posts','isolations','off_ball_screens','handoffs','drives')]
    # how big: mean distance to the hoop he attacks, over the half court
    big={}
    for c in d['chances']:
        if not c['usable']: why['not usable']+=1; continue
        cid=c['id']; s=[q for q in sh.get(cid,[])]; s=s[-1] if s else None; f=[q for q in fo.get(cid,[]) if q['shooting'] or (q['offTeamId']==c['offTeamId'] and q['fouledId'] in c['offPlayerIds'])]; f=f[-1] if f else None; t=to.get(cid,[]); t=t[-1] if t else None
        if s and s['location'] and s['shotType']!='heave' and s['shooterId'] in c['offPlayerIds']: kind='shot'; R=s['startFrame']; who=s['shooterId']
        elif t and t['turnedOverId'] in c['offPlayerIds']: kind='to'; R=t['frame']; who=t['turnedOverId']
        elif f: kind='foul'; R=f['frame']; who=f['fouledId']
        else: why['no ending']+=1; continue
        if R not in ix or who is None: why['ending off the tracks']+=1; continue
        a=max(c['startFrame'],R-25*22); lo=ix[R]
        while lo>0 and T[lo-1,0]==T[lo,0]-1 and T[lo-1,0]>=a: lo-=1
        hi=ix[R]
        while hi<len(T)-1 and T[hi+1,0]==T[hi,0]+1 and T[hi+1,0]<=R+50: hi+=1
        A=P[lo:hi+1]; r=ix[R]-lo
        ids=set(c['offPlayerIds'])
        # the ten are the same through it, each found by his number
        off=[p for p in c['offPlayerIds']]; de=[p for p in c['defPlayerIds']]
        if len(off)!=5 or len(de)!=5: why['not ten men']+=1; continue
        try: J=[[int(np.where(A[i,:,3]==p)[0][0]) for p in off+de] for i in range(len(A))]
        except IndexError:
            # a change in the tail only: cut there
            ok=[all((A[i,:,3]==p).any() for p in off+de) for i in range(len(A))]
            if not ok[r]: why['change of men']+=1; continue
            l=r
            while l>0 and ok[l-1]: l-=1
            h=r
            while h<len(A)-1 and ok[h+1]: h+=1
            A=A[l:h+1]; lo+=l; hi=lo+h-l; r-=l; J=[[int(np.where(A[i,:,3]==p)[0][0]) for p in off+de] for i in range(len(A))]
        A=np.array([A[i][J[i]] for i in range(len(A))]); BB=B[lo:hi+1]
        # which way: the events have the hoop at minus x; the tracks have the camera's way
        if s: L=np.array(s['location']); w=off.index(who); fl=np.hypot(*(A[r,w,:2]-L))>np.hypot(*(-A[r,w,:2]-L))
        else:
            tt=[q for q in tc.get(cid,[]) if q['startFrame'] in ix and lo<=ix[q['startFrame']]<=hi]
            if not tt: why['no touch']+=1; continue
            q=tt[-1]; i=ix[q['startFrame']]-lo; L=np.array(q['location'] or [-20,0]); 
            if q['playerId'] not in off: why['no touch']+=1; continue
            p=A[i,off.index(q['playerId']),:2]; fl=np.hypot(*(p-L))>np.hypot(*(-p-L))
        X=A[:,:,:2]*(-1 if fl else 1); b=BB[:,:3].copy(); b[:,:2]*=(-1 if fl else 1)
        n=len(X)
        if n<30: why['short']+=1; continue
        S=savgol_filter(X,13,2,axis=0); M=np.stack([(S[:,:,0]-HX)*FT,S[:,:,1]*FT],-1); bm=np.stack([(b[:,0]-HX)*FT,b[:,1]*FT,b[:,2]*FT],-1)
        seen=A[:,:,2]
        # half court from when the ball is over the line for good before the ending
        over=bm[:,0]<12.0; h0=r
        while h0>0 and over[h0-1]: h0-=1
        for k,p in enumerate(off):
            v=M[max(h0,0):r+1,k,0]
            if len(v)>10: big.setdefault(p,[]).append(float(np.mean(np.hypot(M[h0:r+1,k,0],M[h0:r+1,k,1]))))
        # who has it: the touches
        TT=[(off.index(q['playerId']),q['startFrame']-T[lo,0],q['endFrame']-T[lo,0]) for q in sorted(tc.get(cid,[]),key=lambda q:q['startFrame']) if q['playerId'] in off]
        # who has whom: the matchup each man had longest in the half court
        W=np.zeros((5,5))
        for m in mu.get(cid,[]):
            if m['defPlayerId'] in de and m['offPlayerId'] in off: W[off.index(m['offPlayerId']),de.index(m['defPlayerId'])]+=max(0,min(m['endFrame'],R)-max(m['startFrame'],T[lo+h0,0]))
        dist=np.array([[np.mean(np.hypot(*(M[h0:r+1,i]-M[h0:r+1,5+j]).T)) for j in range(5)] for i in range(5)])
        from itertools import permutations
        best=min(permutations(range(5)),key=lambda p:sum(-W[i,p[i]]/25/max(1,(r-h0)/25)*6+dist[i,p[i]] for i in range(5)))
        M=np.concatenate([M[:,:5],M[:,5:][:,list(best)]],1); seen=np.concatenate([seen[:,:5],seen[:,5:][:,list(best)]],1)
        ev=dict(pick=[(q['frame']-R)/25 for q in pk.get(cid,[]) if q['direct']],pickall=[((q['frame']-R)/25,off.index(q['ballhandlerId']) if q['ballhandlerId'] in off else -1,off.index(q['screenerId']) if q['screenerId'] in off else -1,q['direct']) for q in pk.get(cid,[])],post=[(off.index(q['ballhandlerId']),(q['startFrame']-R)/25) for q in ps.get(cid,[]) if q['ballhandlerId'] in off and q['direct']],iso=[off.index(q['ballhandlerId']) for q in iso.get(cid,[]) if q['ballhandlerId'] in off and q['direct']],obs=[(off.index(q['cutterId']) if q['cutterId'] in off else -1,q['ledToShot'],(q['frame']-R)/25) for q in obs.get(cid,[])],drive=[(off.index(q['ballhandlerId']),(q['startFrame']-R)/25,q['category']) for q in dr.get(cid,[]) if q['ballhandlerId'] in off],ho=len(ho.get(cid,[])))
        C.append(dict(g=g,id=cid,kind=kind,off=off,w=off.index(who),r=r,h0=h0,M=M,seen=seen,b=bm,T=TT,tr=bool(c['transition']),st=c['startType'],ev=ev,three=bool(s and s['three']),made=bool(s and s['outcome']),dist=s['distance']*FT if s else None,typ=s['complexShotType'] if s else None,cdd=s['closestDefDist']*FT if s and s['closestDefDist'] else None,blk=bool(s and s['blocked']),stl=bool(t and t.get('stealerId'))))
    for c in C:
        if c['g']==g: c['big']=[float(np.mean(big.get(p,[7]))) for p in c['off']]; del c['off']
import pickle; pickle.dump(C,open(out,'wb')); print(len(C),why)
hc=lambda c:(c['r']-c['h0'])/25
for k in('shot','to','foul'):
    D=[c for c in C if c['kind']==k]; print(k,len(D),'half court s',np.percentile([hc(c) for c in D],[5,25,50,75,95]).round(1),'transition',sum(c['tr'] for c in D))
# how well each man was seen in the half court and to a second after
def ok(c):
    s=c['seen'][c['h0']:min(len(c['seen']),c['r']+15)]; gap=0
    for k in range(10):
        g=0
        for v in s[:,k]:
            g=0 if v else g+1; gap=max(gap,g)
    return s.mean(0).min(),gap/25
Q=[ok(c) for c in C]; print('worst man seen',np.percentile([q[0] for q in Q],[5,25,50,75,95]).round(2),'longest gap s',np.percentile([q[1] for q in Q],[5,25,50,75,95]).round(2))
for lim in(.6,.75): 
    for gp in(1,2,3): G=[c for c,q in zip(C,Q) if q[0]>=lim and q[1]<=gp and hc(c)>1.5]; print(lim,gp,len(G),Counter(c['kind'] for c in G),'half-court shots',sum(c['kind']=='shot' and not c['tr'] for c in G))
