"""v/bin/python pack1.py <leagues>: pack3.py's own form for finished leagues only -> voice/us/desk-<league>.js, voice/desk-epl.js. A league with a line missing is not written"""
import os,json,sys
R=os.path.expanduser('~/.cache/coach-voice/analysts-wt/'); O=R+'voice/'; src=open(R+'tools/voice/pack.py').read(); ns={}; exec(src[:src.index('S,O=')],ns); exec(src[src.index('def mp3'):src.index('P=json.load')],ns); hid=lambda s:ns['hashlib'].sha1(s.encode()).hexdigest()[:10]
for lg in sys.argv[1].split(','):
    L={}; miss=0
    for v in 'WA':
        for p in json.load(open(f'full/{lg}-{v}/phrases.json')):
            f=f'full/{lg}-{v}/l/{hid(p["t"])}.wav'
            if os.path.exists(f): L[p['t']]=ns['mp3'](f)
            else: miss+=1
    if miss: print(lg,'NOT PACKED, missing',miss); continue
    s='voxLines('+json.dumps({k:v[0] for k,v in L.items()},ensure_ascii=False)+');voxDur('+json.dumps({k:round(v[1],2) for k,v in L.items()},ensure_ascii=False)+')'; f=O+('' if lg=='epl' else 'us/')+f'desk-{lg}.js'; open(f,'w').write(s); print(lg,len(L),'lines',len(s)//1024,'KB',round(sum(v[1] for v in L.values())),'s')
