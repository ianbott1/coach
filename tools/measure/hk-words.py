"""Captions that do not match the picture, off hk-words.js: python3 tools/measure/hk-words.py a.json [b.json]   (share of the time the words are up; whole captions in brackets)"""
import json,math,sys,re,collections
def near(s): return s.split(' · ')[0]
for f in sys.argv[1:]:
    N=collections.Counter(); B=collections.Counter(); ex=collections.defaultdict(list); wr=[0,0]; fresh=0
    for g,v in json.load(open(f)).items():
        R=v['out']; i=0
        while i<len(R):
            j=i
            while j<len(R) and R[j][2]==R[i][2] and R[j][0]==R[i][0]: j+=1
            s=near(R[i][2]); run=R[i:j]; i=j
            if not s: continue
            def kind(name,bad):
                N[name]+=len(run); B[name]+=sum(bad); N[name+'#']+=1; w=sum(bad)>=.5*len(run); B[name+'#']+=w
                if w and len(ex[name])<400: ex[name].append((g,run[0][0],run[0][1],s,len(run)/10))
            r0=run[0]; sd=r0[5]; u=1 if sd else -1
            def man(r,nm,sides=(0,1)): 
                return min((math.hypot(r[6][k][q][0]-r[3],r[6][k][q][1]-r[4]) for k in sides for q in range(6) if r[7][k][q]==nm),default=None)
            m=re.match(r'^(\S+(?: \S+)?) has it$',s)
            if m: kind('"has it", and he is over 2.5 m from it',[(man(r,m[1]) or 0)>2.5 for r in run])
            if re.search(r'through center|neutral zone',s): kind('"through center", and it is not there',[abs(r[3])>8.5 for r in run])
            if re.search(r'gains the line|over the blue line$',s): kind('"gains the line", and it is not near it',[not 2<r[3]*u<13 for r in run])
            if re.search(r'cycles it low',s): kind('"cycles it low", and it is outside their end',[r[3]*u<7.5 for r in run])
            if re.search(r'walks the line|at the point$',s): kind('"at the point", and it is not',[not 6.5<r[3]*u<16 for r in run])
            if re.search(r'behind (his own|the) net',s): kind('"behind the net", and it is not',[abs(run[0][3])<22]*len(run))
            if re.search(r'shoots',s) and not re.search(r'shoots wide, ',s) and len(run)>2:
                sp=max((math.hypot(b[3]-a[3],b[4]-a[4])*10 for a,b in zip(run,run[1:])),default=0); kind('"shoots", and nothing is hit',[sp<13]*len(run))
        for c in v['clips']:
            if re.search(r'wrap|round the net',c['text']): 
                wr[0]+=1; wr[1]+=not any(q[0]>.925 for q in c.get('W',c['end'])[-4:])
    print(f.split('/')[-1]); 
    for k in N:
        if k[-1]!='#': print('  %-48s %5.1f%% of %6.0f s   (%d of %d)'%(k,100*B[k]/N[k],N[k]/10,B[k+'#'],N[k+'#']),ex[k][:3])
    print('   wraparounds that did not come from behind the net: %d of %d'%(wr[1],wr[0]))
