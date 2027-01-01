"""v/bin/python redo/pack.py <us|uk>: voice-new/ with exactly the live files' keys, all new, or nothing"""
import os,sys,json,hashlib
A=os.path.expanduser('~/.cache/coach-voice/'); R=A+'analysts-wt/'; v=sys.argv[1]; src=open(R+'tools/voice/pack.py').read(); ns={}; exec(src[:src.index('S,O=')],ns); exec(src[src.index('def fn'):src.index('P=json.load')],ns); O=R+'voice-new/'+('us/' if v=='us' else ''); B=A+f'cast/redo/{v}/best/'; J={j['key']:j['id'] for j in json.load(open(A+f'cast/redo/{v}/jobs.json'))}
miss=[k for k,i in J.items() if not os.path.exists(B+i+'.wav')]
if miss: sys.exit(f'NOT PACKED, missing {len(miss)}: {miss[:10]}')
os.makedirs(O+'n',exist_ok=True); M={}; D={}; get=lambda k:M.get(k) or M.setdefault(k,ns['mp3'](B+J[k]+'.wav'))
for s in (('football','basketball','hockey','baseball') if v=='us' else ('soccer',)):
    t=open(A+'audit/src/voice/'+('us/' if v=='us' else '')+f'lines-{s}.js').read(); K=list(json.JSONDecoder().raw_decode(t[t.index('(')+1:])[0]); x='voxLines('+json.dumps({k:get(k)[0] for k in K},ensure_ascii=False)+')'; open(O+f'lines-{s}.js','w').write(x); print(s,len(K),len(x)//1024,'KB')
    D.update({k:round(get(k)[1],2) for k in K})
n=b=0
for k in J:
    if k[0]=='~': h=ns['fn'](k[1:]); x=f'voxName("{h}","{get(k)[0]}")'; open(O+'n/'+h+'.js','w').write(x); n+=1; b+=len(x); D[k]=round(get(k)[1],2)
json.dump(D,open(A+f'cast/redo/{v}/dur.json','w'),ensure_ascii=False); old=set(os.listdir(A+'audit/src/voice/'+('us/' if v=='us' else '')+'n')); new=set(os.listdir(O+'n')); print('names',n,b//1024,'KB','same files as live',old==new)
