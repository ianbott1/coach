"""q/bin/python redo/gen.py <us|uk> <lines|names> [from to]: Qwen3-TTS Base, the same man; two takes inside a sentence and one alone, or three alone. Stops and starts where it left off"""
import os,sys,json,time,numpy as np,soundfile as sf,mlx.core as mx; from mlx_audio.tts.utils import load_model
v,kind=sys.argv[1:3]; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/'+v); J=[j for j in json.load(open('jobs.json')) if (j['key'][0]=='~')==(kind=='names')]
if len(sys.argv)>3: J=J[int(sys.argv[3]):int(sys.argv[4])]
RT=json.load(open('ref/text.json')); mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit"); t0=time.time(); n=0; Q=[]
for e in(0,1,2):
    for z in(0,1,2):
        L=[]
        for j in J:
            if j['e']!=e: continue
            c=j['ctx'] and z<2; f=f"t/{j['id']}-{'c' if c else 'i'}{z}.wav"
            if not os.path.exists(f): L.append((j['ctx'] if c else j['iso'],f))
        L.sort(key=lambda x:len(x[0])); Q+=[(e,z,a,L[a:a+8]) for a in range(0,len(L),8)]
T=sum(len(q[3]) for q in Q); print(kind,T,'takes to make',flush=True)
for k,(e,z,a,g) in enumerate(Q):
    mx.random.seed(z*100000+e*10000+a)
    for q in m.batch_generate([x[0] for x in g],ref_audio=f'ref/{v}-e{e}.wav',ref_text=RT[f'e{e}'],lang_code="english",max_tokens=200):
        f=g[q.sequence_idx][1]; sf.write(f+'.part.wav',np.array(q.audio).squeeze(),q.sample_rate); os.rename(f+'.part.wav',f); n+=1
    mx.clear_cache()
    if k%10==9: print(n,'of',T,round(time.time()-t0),'s',flush=True)
print('MADE',kind,n,round(time.time()-t0),'s',flush=True)
