"""Real NHL games and ours through the same measures, on our rink: pace, turns, where the puck is, who is near it.
   python3 tools/measure/hk-real-games.py <folder of real_load.py's .pkl files> ours.json [ours2.json ...]     (ours.json: node tools/measure/hk-track.js dist ours.json)"""
import sys,json,pickle,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","hockey")); from real_hops import *
import warnings; warnings.filterwarnings('ignore'); MPH=2.23694
Z={'behind':[-9,0,-.45,.45],'corner':[-9,4,.45,1.1],'far corner':[-9,4,-1.1,-.45],'net':[0,3,-.17,.17],'slot':[3,8,-.3,.3],'high slot':[8,13,-.3,.3],'wall':[4,12,.45,1.1],'far wall':[4,12,-1.1,-.45],'pt mid':[13,17.3,-.35,.35],'pt side':[13,17.3,.35,1.1],'pt far':[13,17.3,-1.1,-.35]}
def place(a,y):
    u=GL-(a-.5)*60; w=abs(y-.5)*2
    return None if u>=17.3 else 'behind' if u<0 else 'low wall' if u<6 and w>.5 else 'front' if u<9 and w<=.5 else 'half wall' if u<13 and w>.5 else 'point'
# a run: dict(t step .3, B n×2 metres in our rink, side n (who has it, -1), M list of (side, role 0 D 1 F, n×2 on our rink, n×2 in true metres))
def real_runs(w):
    for f,R in games(w):
        for q in R:
            ix=np.arange(0,q['N'],3); S=spans(q); p=np.full(q['N'],-1)
            for s in S: p[s[2]:]=s[0]
            B=q['B'][ix]; yield dict(B=np.c_[rx(B[:,0]),ry(B[:,1])],p=p[ix],ctl=q['C'][ix,0]>=0,M=[(m[0],0 if m[1]=='D' else 1,np.c_[rx(m[2][ix,0]),ry(m[2][ix,1])],m[2][ix]) for m in q['M'] if m[1]!='G'],real=1)
def our_runs(f):
    for V in json.load(open(f)).values():
        cur=[]
        def done(c):
            if len(c)<12: return None
            n=len(c); M=[]
            for s in (0,1):
                for j in range(1,6):
                    X=np.array([v['m'][s][j] for v in c],float); off=np.array([(v['sh'][0] if v['s']==s else v['sh'][1])>0 for v in c]); 
                    if j==5: X[off]=np.nan
                    M.append((1-s if False else s,0 if j<3 else 1,X,X))
            return dict(B=np.array([v['b'] for v in c],float),p=np.array([v['s'] for v in c]),ctl=np.array([v['c']>0 for v in c]),M=M,real=0)
        for v in V:
            if v['fo'] or v['g']<1.5 or (cur and (v['d']!=cur[-1]['d'] or not 0<v['t']-cur[-1]['t']<.4)):
                r=done(cur); cur=[]
                if r: yield r
                if v['fo'] or v['g']<1.5: continue
            cur.append(v)
        r=done(cur)
        if r: yield r
def measure(runs):
    sp=[[],[]]; dv=[[],[]]; n=collections.Counter(); al=collections.Counter(); z=collections.Counter(); tm=[]; d1=[]; d2=[]; cr=sec=0; pv=[]; off=[]; rt=[[],[]]; h=[collections.Counter(),collections.Counter()]; T=[0,0]
    for r in runs:
        B=r['B']; N=len(B); up=1 if r['real'] else -1  # which side attacks +x: side 0 in the real files, side 1 in ours
        for sd,k,_,X in r['M']:
            v=np.diff(X,axis=0)/.3; s=np.hypot(*v.T)*MPH; s=s[~np.isnan(s)&(s<30)]; sp[k].append(s); T[k]+=len(s)*.3
            a=(X[3:]-X[:-3])/.9; w=np.hypot(*(a[3:]-a[:-3]).T)/.9 if len(a)>3 else np.array([]); dv[k].append(w[~np.isnan(w)])
            if len(a)>3:
                q=np.hypot(*a.T); c=(q[3:]>2)&(q[:-3]>2); ang=np.abs(np.arctan2(a[:-3,0]*a[3:,1]-a[:-3,1]*a[3:,0],(a[:-3]*a[3:]).sum(1)))/.9; rt[k].append(ang[c])
            b9=np.hypot(*((X[2:]-X[:-2])/.6).T)*MPH
            for th in (18,20,22): on=(b9>th)&(b9<28); h[k][th]+=int(np.sum(on[1:]&~on[:-1]))
        b=np.hypot(*np.diff(B,axis=0).T)/.3; pv.append(b[~np.isnan(b)&(b<60)]); sec+=np.sum(~np.isnan(b))*.3; o=0
        for y in B[:,1]:
            if np.isnan(y): continue
            m=1 if y>2 else -1 if y<-2 else o
            if o and m!=o: cr+=1
            o=m
        for i in range(N):
            if r['p'][i]<0 or np.isnan(B[i,0]): continue
            u=up*(1 if r['p'][i]==0 else -1); a=B[i,0]*u/60+.5; y=B[i,1]*u/26+.5; P=place(a,y)
            if a>.617: al[P]+=1
            Q=[(m[0]==r['p'][i],m[2][i]) for m in r['M'] if not np.isnan(m[2][i,0])]; A=[q for s,q in Q if s]; D=[q for s,q in Q if not s]
            if len(A)!=5 or len(D)!=5: continue
            if r['ctl'][i]: q=sorted(np.hypot(*(d-B[i])) for d in D); d1.append(q[0]); d2.append(q[1])
            for G in (A,D):
                G=np.array(G); E=np.hypot(G[:,None,0]-G[None,:,0],G[:,None,1]-G[None,:,1])+np.eye(5)*99; tm.extend(E.min(1))
            if not P or a<=.617: continue
            n[P]+=1; fy=1 if (y>=.5) else -1
            for _,q in Q:
                U=GL-q[0]*u; W=fy*q[1]*u/13
                for k,(e0,e1,w0,w1) in Z.items():
                    if e0<=U<e1 and w0<=W<w1: z[P,k]+=1
    J=np.concatenate; t=sum(al.values())
    return dict(sp=[J(x) for x in sp],dv=[J(x) for x in dv],rt=[J(x) for x in rt],n=dict(n),pl={k:100*v/t for k,v in al.items()},c={(p,k):z[p,k]/n[p] for p in n for k in Z},tm=tm,d1=d1,d2=d2,cr=cr/sec*60,pv=J(pv),b=[{th:h[k][th]/T[k]*3600 for th in (18,20,22)} for k in (0,1)])
def show(name,m,R=None):
    pc=lambda x,q:' '.join('%.1f'%v for v in np.percentile(x,q))
    print('==',name)
    for k,w in enumerate('DF'): print(f" {w} mph mean {m['sp'][k].mean():.1f} still {100*np.mean(m['sp'][k]<3):.0f}% | 50/90/99 {pc(m['sp'][k],[50,90,99])} | change m/s2 {pc(m['dv'][k],[50,90,99])} | turn rad/s {pc(m['rt'][k],[50,90])} | bursts "+' '.join(f'{a}:{b:.1f}' for a,b in m['b'][k].items()))
    print(' puck: '+', '.join(f'{k} {v:.0f}%' for k,v in sorted(m['pl'].items(),key=str))+f" | changes side {m['cr']:.1f}/min | m/s {pc(m['pv'],[50,90])}")
    print(f" mate {pc(m['tm'],[10,50,90])} | nearest defender {pc(m['d1'],[10,50,90])} | second {pc(m['d2'],[10,50,90])} | ten in view {sum(m['n'].values())}")
    if R: print(' men by place: out by %.3f'%np.mean([abs(m['c'].get(k,0)-v) for k,v in R['c'].items()]),'; worst '+', '.join(f"{k[0]}/{k[1]} {m['c'].get(k,0):.2f} ({v:.2f})" for k,v in sorted(R['c'].items(),key=lambda x:-abs(m['c'].get(x[0],0)-x[1]))[:8]))

if __name__=='__main__':
    R=measure(real_runs(sys.argv[1])); show('real',R)
    for o in sys.argv[2:]: show(o,measure(our_runs(o)),R)
