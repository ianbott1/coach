import json,numpy as np
S={"nfl-W":"v1 q3","nfl-A":"v2 x2","cfb-W":"q2 v2","cfb-A":"x1 q1","nba-W":"q1 v1","nba-A":"v2 q1","ncaab-W":"q2 v1","ncaab-A":"v2 q2","nhl-W":"x1 x2","nhl-A":"x2 v2","epl-W":"v1 v2","epl-A":"v2 v1","mlb-W":"q3 q1","mlb-A":"z1 z4"}
S={k:[f'{k}-{x}' for x in v.split()] for k,v in S.items()}; json.dump(S,open('chosen.json','w')); P=json.load(open('pool.json')); A=[x for a in S.values() for x in a]
for i,x in enumerate(A):
    for y in A[i+1:]:
        c=float(np.dot(P[x]['e'],P[y]['e']))
        if c>.45: print(x,y,round(c,2),P[x]['f0'],P[y]['f0'])
print(','.join(a for a in A if a not in('nfl-A-v1','epl-A-v1','epl-W-v1')))
