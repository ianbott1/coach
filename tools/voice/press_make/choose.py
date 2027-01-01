"""the eight of each side: natural, as described (pitch, accent), unlike each other"""
import json,itertools,numpy as np
T=json.load(open('press/table.json')); E={k:np.array(o['e']) for k,o in T.items()}; PITCH={0:(150,190),1:(90,140),2:(190,250),3:(85,130),4:(175,230),5:(130,175),6:(125,190),7:(85,140)}; P={}
def own(k):
    n=int(k[2]); o=T[k]; lo,hi=PITCH[n]; c=max(0,np.log2(lo/o['f0']),np.log2(o['f0']/hi))*3; top=max(o['acc'],key=o['acc'].get); c+=1.2*(('england'==top)!=(k[:2]=='uk')); return c-o['utmos']+max(0,o['sec']-13.5)*.2
for a in('us','uk'):
    C=[[k for k in T if k[:3]==f'{a}{n}'] for n in range(8)]; best=None
    for S in itertools.product(*C):
        c=sum(own(k) for k in S)+sum(8*max(0,float(E[x]@E[y])-.35)**1 for x,y in itertools.combinations(S,2))
        if best is None or c<best[0]: best=(c,S)
    for k in best[1]: P[k[:3]]=k; o=T[k]; print(k,'mos',o['utmos'],'f0',o['f0'],'range',o['range'],o['acc'],'nearest',max((round(float(E[k]@E[y]),2),y) for y in best[1] if y!=k))
json.dump(P,open('press/pick.json','w'),indent=1)
