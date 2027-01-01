"""v/bin/python deskpack.py: adds the new keys to the packed desk files; every clip already there stays byte for byte"""
import os,json,re,subprocess
R=os.path.expanduser('~/.cache/coach-voice/analysts-wt/'); src=open(R+'tools/voice/pack.py').read(); ns={}; exec(src[:src.index('S,O=')],ns); exec(src[src.index('def mp3'):src.index('P=json.load')],ns); hid=lambda s:ns['hashlib'].sha1(s.encode()).hexdigest()[:10]; N=json.load(open('desknew.json')); dj=json.JSONDecoder()
for lg in('nfl','cfb','nba','ncaab','nhl','epl','mlb'):
    f=R+'voice/'+('' if lg=='epl' else 'us/')+f'desk-{lg}.js'; s=open(f).read(); L,a=dj.raw_decode(s[9:]); D,_=dj.raw_decode(s[9+a+len(');voxDur('):]); old=dict(L); n=0
    for w in'WA':
        for p in N[f'{lg}-{w}']:
            if p['t'] not in L: b,d=ns['mp3'](f"full/{lg}-{w}/l/{hid(p['t'])}.wav"); L[p['t']]=b; D[p['t']]=round(d,2); n+=1
    assert all(L[k]==old[k] for k in old); open(f,'w').write('voxLines('+json.dumps(L,ensure_ascii=False)+');voxDur('+json.dumps(D,ensure_ascii=False)+')'); print(lg,'had',len(old),'added',n,'now',len(L),len(D))
