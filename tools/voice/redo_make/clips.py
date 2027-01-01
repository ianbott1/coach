"""every live recording, as (voice, file, key, base64)"""
import json,glob,random,re,os
S=os.path.expanduser('~/.cache/coach-voice/audit/src/voice/'); js=lambda f:json.JSONDecoder().raw_decode((lambda s:s[s.index('(')+1:])(open(f).read()))[0]
def allclips(names=True):
    o=[]
    for s in('football','basketball','hockey','baseball'): o+=[('US commentator',f'lines-{s}',k,b) for k,b in js(S+f'us/lines-{s}.js').items()]
    o+=[('UK commentator','lines-soccer',k,b) for k,b in js(S+'lines-soccer.js').items()]; o+=[('Referee','lines-ref',k,b) for k,b in js(S+'us/lines-ref.js').items()]
    for l in('nba','nfl','nhl','mlb','cfb','ncaab','epl'): o+=[(f'{l}-{k[0]}',f'desk-{l}',k,b) for k,b in js(S+('' if l=='epl' else 'us/')+f'desk-{l}.js').items()]
    if names:
        random.seed(1)
        for v,d,n in(('US names','us/n',200),('UK names','n',100)):
            for f in random.sample(sorted(os.listdir(S+d)),n): t=open(S+d+'/'+f).read(); o.append((v,'n',f[:-3],re.findall(r'"([^"]*)"',t)[1]))
    seen=set(); r=[]
    for c in o:
        x=(c[0],c[2],c[3][:200]+str(len(c[3])))
        if x not in seen: seen.add(x); r.append(c)
    return r
