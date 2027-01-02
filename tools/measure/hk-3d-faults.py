"""The same faults as hk-faults.py, off what the 3D picture really draws (hk-3d.js), against the line that is painted.   LINE=7.625 python3 tools/measure/hk-3d-faults.py a.json"""
import json,math,sys,os,collections
LINE=float(os.environ.get('LINE','7.625')); GL=25.01
for f in sys.argv[1:]:
    C=collections.Counter(); ex=collections.defaultdict(list); T=0
    for g,V in json.load(open(f)).items():
        V=[v for v in V if v.get('b')]; cnt=collections.Counter(k for v in V for k in v['m'] if k[0]=='#'); far={}
        # the goalies are the two who are in front of a goal for most of it
        home=collections.Counter(); 
        for v in V:
            for k,(x,y) in v['m'].items():
                if k[0]=='#' and 21<abs(x)<25.2 and abs(y)<2: home[(k,x>0)]+=1
        gk={}
        for (k,e),n in home.most_common():
            if e not in gk: gk[e]=k
        T+=V[-1]['t']-V[0]['t']; st={}; was=None; own=None; lastown=None; prev=None
        def hit(name,key,now,t):
            if now and t-st.get((name,key),-9)>.6: C[name]+=1; ex[name].append((g,t,key))
            if now: st[(name,key)]=t
        for v in V:
            b=v['b']; M={k:q for k,q in v['m'].items() if k[0]=='#'}; t=v['t']
            if not M: continue
            if prev and math.hypot(b[0]-prev['b'][0],b[2]-prev['b'][2])>4: was=None; prev=v; continue
            for k,(x,y) in M.items(): hit('goalie in net' if k in gk.values() else 'man in net',k,GL+.1<abs(x)<GL+.95 and abs(y)<.8,t)
            hit('puck in net','',GL+.15<abs(b[0])<GL+.9 and abs(b[2])<.8 and b[1]<1.1,t)
            for e,k in gk.items():
                if k in M: hit('puck through goalie',k,math.hypot(M[k][0]-b[0],M[k][1]-b[2])<.3 and b[1]<1,t)
            n=min(M,key=lambda k:math.hypot(M[k][0]-b[0],M[k][1]-b[2])); 
            if math.hypot(M[n][0]-b[0],M[n][1]-b[2])<1.9: own=n.split('|')[0]
            e=b[0]>0; u=1 if e else -1; z=(b[0]*u>LINE+.15) and e
            zone=('in',e) if b[0]*u>LINE+.15 else ('out',e) if b[0]*u<LINE-.2 else was
            if was and zone[0]=='in' and was[0]=='out' and e in gk and own and own!=gk[e].split('|')[0]:
                C['entries']+=1; a=[(k,round(q[0]*u-LINE,1)) for k,q in M.items() if k.split('|')[0]==own and q[0]*u>LINE+.9 and math.hypot(q[0]-b[0],q[1]-b[2])>1.9]
                if a: C['offside entries']+=1; ex['offside entries'].append((g,t,a))
            was=zone; prev=v
    print(f.split('/')[-1],round(T),'s',dict(C)); [print('  ',k,v[:14]) for k,v in ex.items()]
