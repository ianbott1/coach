"""v/bin/python press/pack.py <us|uk> -> voice/us/press-<n>.js or voice/press-<n>.js, and one sample each in voice-samples/press/"""
import os,json,sys
R=os.path.expanduser('~/.cache/coach-voice/analysts-wt/'); src=open(R+'tools/voice/pack.py').read(); ns={}; exec(src[:src.index('S,O=')],ns); exec(src[src.index('def mp3'):src.index('P=json.load')],ns); hid=lambda s:ns['hashlib'].sha1(s.encode()).hexdigest()[:10]; a=sys.argv[1]; os.makedirs(R+'voice-samples/press',exist_ok=True)
import base64; S='Losing is one thing. Losing to them? What do you say to the people who paid to watch that?'
for n in range(8):
    P=json.load(open(f'press/{a}{n}/phrases.json')); miss=[p['t'] for p in P if not os.path.exists(f"press/{a}{n}/l/{hid(p['t'])}.wav")]
    if miss: print(a,n,'NOT PACKED, missing',len(miss)); continue
    L={p['t']:ns['mp3'](f"press/{a}{n}/l/{hid(p['t'])}.wav") for p in P}
    s='voxLines('+json.dumps({k:v[0] for k,v in L.items()},ensure_ascii=False)+');voxDur('+json.dumps({k:round(v[1],2) for k,v in L.items()},ensure_ascii=False)+')'
    open(R+'voice/'+('us/' if a=='us' else '')+f'press-{n}.js','w').write(s); open(R+f'voice-samples/press/{a}-{n}.mp3','wb').write(base64.b64decode(L[f'P{n}:{S}'][0])); print(a,n,len(L),'lines',len(s)//1024,'KB',round(sum(v[1] for v in L.values())),'s')
