import json,librosa,glob,numpy as np; from score import score
C=json.load(open('calls.json')); o=[]
for i,c in enumerate(C):
    r=dict(i=i,voice=c['voice'],e=c['e'],text=c['text']); r['joined']=score(librosa.load(f'joined/{i}.wav',sr=16000)[0]); r['whole']=score(librosa.load(f'whole/{i}.wav',sr=16000)[0]); r['pieces']=[score(librosa.load(f'joined/{i}-p{j}.wav',sr=16000)[0]) for j in range(len(c['parts']))]; o.append(r)
json.dump(o,open('joined.json','w'),indent=1)
for v in('us','uk'):
    R=[r for r in o if r['voice']==v]; m=lambda k,f:round(float(np.median([r[k][f] for r in R if r[k].get(f) is not None])),2); print(v,len(R),{k:{f:m(k,f) for f in('utmos','sig','sec','range','buzz','lufs')} for k in('joined','whole')},'whole better in',sum(r['whole']['utmos']>r['joined']['utmos'] for r in R))
    for r in sorted(R,key=lambda r:r['joined']['utmos']-r['whole']['utmos'])[:6]: print('  ',r['joined']['utmos'],r['whole']['utmos'],[p['utmos'] for p in r['pieces']],r['text'])
