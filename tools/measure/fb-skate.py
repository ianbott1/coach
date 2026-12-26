"""Who slides: a man moving with no foot still on the ground for a third of a second or more (26 December 2026). A runner is off the ground
for a tenth of a second at a time, so a third with nothing planted is skating. Reads films made by m3-capture.js.
     python3 tools/measure/fb-skate.py <film dir> [more film dirs]"""
import json,math,collections,sys
h=math.hypot; T=collections.Counter(); K=collections.Counter(); W=collections.Counter(); ex=[]
for d in sys.argv[1:]:
    F=[json.loads(l) for l in open(d+'/frames.jsonl')]; run={}
    def end(w):
        r=run.pop(w,None)
        if r and r['t']>=0.34: K[r['c'].most_common(1)[0][0]]+=r['t']; W[min(4,int(r['v']/r['n']))]+=r['t']; T['skate']+=r['t']; ex.append((round(r['t'],2),d.split('/')[-1],r['i'],w,r['c'].most_common(2),round(r['v']/r['n'],1)))
    for i in range(1,len(F)):
        f,p=F[i],F[i-1]; dt=f['T']-p['T']; ok=f.get('men') and p.get('men') and f.get('key')==p.get('key') and f.get('cam')==p.get('cam') and not f.get('rp') and 0.001<dt<0.07 and f.get('cam') not in('open','party','near1','ask')
        if not ok:
            for w in list(run): end(w)
            continue
        for w in list(run):
            if w not in f['men']: end(w)
        for w,m in f['men'].items():
            o=p['men'].get(w); a,b=m.get('sole'),o and o.get('sole')
            if not o or m.get('ex') or not a or not b or len(a)<2 or len(b)<2: end(w); continue
            v=h(m['x']-o['x'],m['z']-o['z'])/dt/m['k']
            if v>14: end(w); continue
            if v>1: T['moving']+=dt
            low=min(a[s][e][1] for s in(0,1) for e in(0,1))/m['k']; still=min(h(a[s][e][0]-b[s][e][0],a[s][e][2]-b[s][e][2])/dt/m['k'] for s in(0,1) for e in(0,1) if a[s][e][1]/m['k']<0.06) if low<0.06 else 9
            if v<1 or still<0.7 or m.get('j') or low>0.12: end(w); continue
            ev=[e[0] for e in (f.get('ev') or []) if len(e)>1 and e[1]==w]
            pl=m.get('pl'); c=(m.get('po') or '-', ev[-1] if ev else '', 'nopin' if 'pl' in m and not pl else 'down' if pl and any(z[0] for z in pl) else 'up' if pl else '')
            r=run.setdefault(w,{'t':0,'c':collections.Counter(),'v':0,'n':0,'i':i}); r['t']+=dt; r['c'][c]+=1; r['v']+=v; r['n']+=1
print(f"men moving {T['moving']:.0f} s, skating {T['skate']:.1f} s = {100*T['skate']/max(1,T['moving']):.2f}% of it, in {len(ex)} spells")
print('by pose, event, foot:',[(' '.join(x for x in k if x) or 'plain',round(v,1)) for k,v in K.most_common(14)]); print('by speed m/s:',{k:round(v,1) for k,v in sorted(W.items())})
for e in sorted(ex,key=lambda e:-e[0])[:12]: print('  ',e)
