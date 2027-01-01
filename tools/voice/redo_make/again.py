"""q/bin/python redo/again.py <us|uk> <round>: four more takes of everything in again.json; a short word that stands alone is said inside a longer call"""
import os,sys,json,time,numpy as np,soundfile as sf,mlx.core as mx; from mlx_audio.tts.utils import load_model
v,rd=sys.argv[1],int(sys.argv[2]); os.chdir(os.path.dirname(os.path.abspath(__file__))+'/'+v); J={j['id']:j for j in json.load(open('jobs.json'))}; G=json.load(open('again.json')); X=json.load(open('extra.json')) if os.path.exists('extra.json') else {}; RT=json.load(open('ref/text.json')); nw=lambda s:len(s.replace('-',' ').split())
for i in G:
    j=J[i]; k=j['key']
    if k[0]=='~': X.setdefault(i,dict(ctx=f"Here is {j['iso'].rstrip('.')} again.",a=2,n=j['n']))
    elif not j['ctx'] and nw(k)<=3: X.setdefault(i,dict(ctx='The pitch is in. '+j['iso'] if v=='us' else 'And here we go. '+j['iso'],a=4,n=j['n']))
json.dump(X,open('extra.json','w')); L=[]
for i in G:
    for z in range(4): c=z<3 and (i in X or J[i]['ctx']); k='x' if c and i in X and (z%2==0 or not J[i]['ctx']) else 'c' if c else 'i'; L.append(((X[i]['ctx'] if k=='x' else J[i]['ctx'] if k=='c' else J[i]['iso']),f"t/{i}-{k}{rd}{z}.wav",J[i]['e']))
mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit")
for e in(0,1,2):
    Q=sorted([x for x in L if x[2]==e and not os.path.exists(x[1])],key=lambda x:len(x[0]))
    for a in range(0,len(Q),8):
        g=Q[a:a+8]; mx.random.seed(rd*1000000+e*10000+a)
        for q in m.batch_generate([x[0] for x in g],ref_audio=f'ref/{v}-e{e}.wav',ref_text=RT[f'e{e}'],lang_code="english",max_tokens=200): sf.write(g[q.sequence_idx][1],np.array(q.audio).squeeze(),q.sample_rate)
        mx.clear_cache()
print('AGAIN',len(L))
