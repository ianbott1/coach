"""v/bin/python packnew.py : the commentators' new lines only, in pack.py's own form -> voice-new/lines-soccer.js, voice-new/us/lines-<sport>.js, dur.json ({text: seconds})"""
import os,json,sys
R=os.path.expanduser('~/.cache/coach-voice/analysts-wt/'); O=R+'voice-new/'; os.makedirs(O+'us',exist_ok=True); src=open(R+'tools/voice/pack.py').read(); ns={}; exec(src[:src.index('S,O=')],ns); exec(src[src.index('def mp3'):src.index('P=json.load')],ns)
hid=lambda s:ns['hashlib'].sha1(s.encode()).hexdigest()[:10]; F={}; D={}
for v in('us','uk','ref'):
    for p in json.load(open(f'com/w_{v}/phrases.json')):
        f=f'com/w_{v}/l/{hid(p["t"])}.wav'
        if not os.path.exists(f): print('NONE',v,p['t']); continue
        a,d=ns['mp3'](f)
        for s in p['sp']: F.setdefault(s,{})[p['t']]=a; D.setdefault(s,{})[p['t']]=round(d,2)
for s,L in F.items():
    open(O+('' if s=='soccer' else 'us/')+f'lines-{s}.js','w').write('voxLines('+json.dumps(L,ensure_ascii=False)+')'); print(s,len(L),'longest',max(D[s].values()))
json.dump(D,open(O+'dur.json','w'),indent=0,ensure_ascii=False)
