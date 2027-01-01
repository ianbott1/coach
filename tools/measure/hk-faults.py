"""What looks wrong on the ice, per ten minutes: men bunched on the puck (real: 3.2% of the time), men and goalies through the net, into the zone ahead of the puck.   STEP=0.1 node tools/measure/hk-track.js dist a.json; python3 tools/measure/hk-faults.py a.json [b.json]"""
import sys,json,collections,math
def run(f):
    C=collections.Counter(); T=0; ex=collections.defaultdict(list)
    for g,V in json.load(open(f)).items():
        last=None; out=[1e9,1e9]; st={}
        for v in V:
            if last is None or v['d']!=last['d'] or not 0<v['t']-last['t']<.25 or v['fo'] or v['g']<.3: st={}; out=[None,None]; last=v; continue
            dt=v['t']-last['t']; T+=dt; b=v['b']; s=v['s']; u=1 if s else -1
            n=sum(math.hypot(q[0]-b[0],q[1]-b[1])<4 for S in v['m'] for q in S[1:]); C['five near puck %']+=dt*(n>=5)
            # into the zone with a mate already a metre and a half in
            if b[0]*u>7.2 and last['b'][0]*u<=7.2 and v['s']==last['s'] and any(q[0]*u>8.5 for q in v['m'][s][1:]): C['offside entries']+=1; ex['off'].append((g,v['d'],round(v['t'],1)))
            box=lambda q,m:24.6-m*0<abs(q[0])<25.9 and abs(q[1])<.95
            for S in (0,1):
                for i,q in enumerate(v['m'][S]):
                    k=('m' if i else 'g',S,i); now=box(q,0) and (i or abs(q[0])>25.35)
                    if now and not st.get(k): C['man in net' if i else 'goalie in net']+=1; ex[k[0]].append((g,v['d'],round(v['t'],1)))
                    st[k]=now
                    if i:
                        o=v['m'][1-S][0],v['m'][S][0]
                        z=any(math.hypot(q[0]-w[0],q[1]-w[1])<.7 for w in o)
                        if z and not st.get(('z',)+k): C['through a goalie']+=1
                        st[('z',)+k]=z
            p=box(b,0)and v['fr']==0; 
            if p and not st.get('p'): C['puck in net on a pass' if not v['k'] else 'puck in net '+str(v['k'])]+=1; ex['p'].append((g,v['d'],round(v['t'],1),v['k']))
            st['p']=p; last=v
    print(f,'min %.0f'%(T/60),{k:round(x/T*100,1) if '%' in k else round(x/T*600,2) for k,x in sorted(C.items())},'(per 10 min)'); 
    if len(sys.argv)==2:
        for k in ex: print(k,ex[k][:8])
for f in sys.argv[1:]: run(f)
def row(f):
    n=t=0
    for g,V in json.load(open(f)).items():
        for v in V:
            if v['fo']: continue
            s=v['s']; u=1 if s else -1; p=v['b'][0]*u
            if not -20<p<6.5: continue
            t+=1; X=sorted(q[0]*u for q in v['m'][s][1:]); n+=any(X[i+2]-X[i]<.9 and 4<X[i] for i in range(3))
    print('three in a row at the line: %.1f%% of the time the puck is coming (real 1.4)'%(100*n/t))
for f in sys.argv[1:]: row(f)
