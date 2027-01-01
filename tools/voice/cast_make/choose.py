import json,itertools,random,numpy as np
P=json.load(open('pool.json')); E={k:np.array(v['e']) for k,v in P.items()}
OK={"nfl-W":"v1 q2 v2 q1 q3","nfl-A":"v2 x2 q1 x3 x1 q2","cfb-W":"q2 v2 x3 x2 v1 q3","cfb-A":"x1 q1 v1 v2 x3","nba-W":"v1 q2 v2 q1 q3","nba-A":"v2 q1 v1 q3","ncaab-W":"q1 v2 q2 x1 v1 q3","ncaab-A":"v2 v1 q2 q1 q3","nhl-W":"x1 v2 q2 v1 x2 q3","nhl-A":"x2 v2 v1 x1 q1","epl-W":"v1 v2","epl-A":"v2 v1","mlb-W":"v2 q1 v1 q2 q3","mlb-A":"z1 z4"}
OK={k:[f'{k}-{s}' for s in v.split() if f'{k}-{s}' in P] for k,v in OK.items()}; random.seed(1)
def cost(S):
    c=0
    for i,(k,a) in enumerate(S.items()):
        for q,b in list(S.items())[i+1:]:
            if k[-1]!=q[-1]: continue
            for x in a:
                for y in b: s=float(E[x]@E[y])+.15*(abs(np.log2(P[x]['f0']/P[y]['f0']))<.08); c+=max(0,s-.3)**2*10
        c+=max(0,float(E[a[0]]@E[a[1]])-.5)*1.5+.06*sum(OK[k].index(x) for x in a)
    return c
best=None
for t in range(12):
    S={k:random.sample(v,2) for k,v in OK.items()}; c=cost(S); go=True
    while go:
        go=False
        for k in S:
            for p in itertools.combinations(OK[k],2):
                T=dict(S); T[k]=list(p); d=cost(T)
                if d<c-1e-9: S,c,go=T,d,True
    if best is None or c<best[0]: best=(c,S)
c,S=best; json.dump(S,open('chosen.json','w')); A=[x for a in S.values() for x in a]
for k,a in S.items():
    for x in a: n=sorted(((round(float(E[x]@E[y]),2),y) for y in A if y[:-3]!=x[:-3]),reverse=True)[:2]; print(x.ljust(12),P[x]['f0'],P[x]['acc'],'glide',P[x]['glide'],'nearest',n)
