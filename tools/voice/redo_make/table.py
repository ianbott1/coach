import json,collections,numpy as np,csv,glob
C=[json.loads(l) for f in glob.glob('clips-?.jsonl') for l in open(f)]; C=[c for c in C if 'utmos' in c]; G=collections.defaultdict(list)
B=lambda s:'<0.7s' if s<.7 else '0.7-1.2' if s<1.2 else '1.2-2' if s<2 else '2s+'
for c in C: G[c['id'][0]].append(c)
ana=[c for c in C if c['id'][0][-2:] in('-A','-W')]; G['ALL ANALYSTS']=ana; med={v:{b:np.median([c['utmos'] for c in L if B(c['sec'])==b] or [np.nan]) for b in('<0.7s','0.7-1.2','1.2-2','2s+')} for v,L in G.items()}
if __name__=='__main__':
    print('voice'.ljust(15),'n','median','worst tenth','sig','range','buzz',' by length')
    for v,L in sorted(G.items(),key=lambda x:np.median([c['utmos'] for c in x[1]])):
        u=[c['utmos'] for c in L]; m=lambda k:round(float(np.median([c[k] for c in L if c.get(k) is not None])),2); print(v.ljust(15),len(L),round(float(np.median(u)),2),round(float(np.percentile(u,10)),2),m('sig'),m('range'),m('buzz'),{b:(round(float(x),2),sum(B(c['sec'])==b for c in L)) for b,x in med[v].items()})
