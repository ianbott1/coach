import json,re,os
W=os.path.expanduser('~/.cache/coach-voice/analysts-wt/'); P=json.load(open('com/all.json'))
def have(f): s=open(W+f).read(); return set(json.loads(s[s.index('(')+1:s.rindex(')')]))
H={'soccer':have('voice/lines-soccer.js'),**{s:have(f'voice/us/lines-{s}.js') for s in('football','basketball','hockey','baseball','ref')}}
M={'us':{},'uk':{},'ref':{}}
for p in P:
    for s in H:
        if (s in p['sp'] or('all' in p['sp'] and s!='ref')) and p['t'] not in H[s]:
            v={'soccer':'uk','ref':'ref'}.get(s,'us'); M[v].setdefault(p['t'],dict(p,sp=[]))['sp'].append(s)
for v,m in M.items():
    from collections import Counter; print(v,len(m),Counter(s for p in m.values() for s in p['sp']),'lists',sum(p['l'] for p in m.values()),list(m)[:6]); os.makedirs(f'com/w_{v}',exist_ok=True); json.dump(list(m.values()),open(f'com/w_{v}/phrases.json','w'))
    for n in('names','teams'): json.dump([],open(f'com/w_{v}/{n}.json','w'))
