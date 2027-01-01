import json,subprocess,os
R='../analysts-wt/'; T={}
for lg in('nfl','cfb','nba','ncaab','nhl','epl','mlb'):
    s=open(R+'voice/'+('' if lg=='epl' else 'us/')+f'desk-{lg}.js').read(); D=json.JSONDecoder().raw_decode(s[s.index('(')+1:])[0]
    for w in 'WA': P=json.loads(subprocess.check_output(['node',R+'tools/voice/phrases3.js',f'{lg}-{w}'])); T[f'{lg}-{w}']=[p for p in P if p['t'] not in D]
json.dump(T,open('desknew.json','w'),ensure_ascii=False); print({k:len(v) for k,v in T.items()},sum(map(len,T.values()))); [print(k,p) for k,v in T.items() for p in v[:12]]
