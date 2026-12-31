import json,glob; from measure import one
S=json.load(open('chosen.json')); K={}
for k,a in S.items():
    if k[-1]!='A': continue
    for r in a:
        o=one(f'ref/{r}.wav'); C=[]
        for f in sorted(glob.glob(f'keen/{r}-*.wav')):
            q=one(f); l=float(o['e']@q['e']); up=q['f0']/o['f0']; C.append((round(l-1.2*max(0,1.12-up)-.8*max(0,up-1.45),2),round(l,2),round(up,2),q['acc'][0],f))
        C.sort(reverse=True); print(r,[c[:4] for c in C],flush=True)
        if C[0][0]>=.45: K[r]=C[0][4]
json.dump(K,open('keenpick.json','w')); print('no good one:',[r for k,a in S.items() if k[-1]=='A' for r in a if r not in K])
