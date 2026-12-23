"""What a filmed game shows, counted: cameras, replays, every kind of event a man did, captions. Two films side by side.
     python3 tools/measure/film-count.py <film dir before> [film dir after]"""
import json,sys,re,collections as C
def load(d):
    F=[]
    for l in open(d+'/film.jsonl'):
        try: f=json.loads(l)
        except ValueError: continue
        if 'cam' in f: F.append(f)
    out=C.Counter(); last=None
    out['pictures']=len(F)
    for f in F:
        out['cam '+str(f['cam'])]+=1
        if f.get('rp'): out['replay pictures']+=1
        if f.get('err'): out['3D faults']+=1
        if not f.get('rp'):
            for e in f.get('ev') or []: out['did '+str(e[0])]+=1
        for t in {str(f.get('tk') or f.get('txt') or '')}:
            k=re.sub(r'\d+','#',re.sub(r'\b[A-Z][\w\u00c0-\u024f\'-]+','X',t))[:44]
            if k!=last and k: out['says '+k]+=1
            last=k
    return out
A=[load(d) for d in sys.argv[1:]]; keys=sorted(set().union(*A),key=lambda k:(k.split()[0],-max(a[k] for a in A)))
n=C.Counter()
for k in keys:
    g=k.split()[0]; n[g]+=1
    if n[g]>(18 if g!='did' else 40): continue
    print('%-52s'%k,*['%7d'%a[k] for a in A])
