"""full table and the 60 worst of each voice, each clip against its own voice AND all clips of the same length"""
import csv,numpy as np; from table import C,G,B,med
bs=('<0.7s','0.7-1.2','1.2-2','2s+'); allm={b:np.median([c['utmos'] for c in C if B(c['sec'])==b]) for b in bs}
for c in C: c['rel']=round(float(c['utmos']-allm[B(c['sec'])]),2); v=c['id'][0]; L=[x['lufs'] for x in G[v] if x.get('lufs') is not None]; c['dl']=round(c['lufs']-float(np.median(L)),1) if c.get('lufs') is not None else ''
K=['utmos','rel','sig','ovr','sec','f0','range','move','buzz','lufs','dl']
w=csv.writer(open('all-clips.csv','w')); w.writerow(['voice','file','words or name file']+K); [w.writerow(list(c['id'])+[c.get(k,'') for k in K]) for c in sorted(C,key=lambda c:(c['id'][0],c['rel']))]
with open('worst60.txt','w') as o:
    for v,L in G.items():
        if v=='ALL ANALYSTS': continue
        o.write(f'\n== {v}\n'); [o.write(f"{c['rel']:+.2f}  {c['utmos']:.2f}  {c['sec']:.2f}s  {c['id'][2]}\n") for c in sorted(L,key=lambda c:c['rel'])[:60]]
print({b:round(float(x),2) for b,x in allm.items()})
for v,L in sorted(G.items(),key=lambda x:np.median([c['rel'] for c in x[1]])): r=[c['rel'] for c in L]; print(v.ljust(15),'against same length',round(float(np.median(r)),2),'over 0.8 below:',sum(x<-.8 for x in r),'of',len(r),'loudness off >3 LU:',sum(abs(c['dl'])>3 for c in L if c['dl']!=''),'flat (<3 st):',sum((c.get('range') or 9)<3 for c in L))
