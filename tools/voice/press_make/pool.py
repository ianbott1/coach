"""q/bin/python press/pool.py <q|v> <seeds> -> press/ref/<us|uk><n>-<model><seed>.wav"""
import sys,os,time,numpy as np,soundfile as sf,mlx.core as mx
sys.path.insert(0,'press'); from desc import *; from mlx_audio.tts.utils import load_model
w=sys.argv[1]; J=[(f'{a}{n}',d) for a,D in(('us',US),('uk',UK)) for n,d in D.items()]; mx.set_cache_limit(400*1024*1024); m=load_model({"q":"mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit","v":"mlx-community/VoxCPM2-8bit"}[w])
for s in sys.argv[2].split(','):
    t=time.time(); B=4 if w=='q' else 1; L=[j for j in J if not os.path.exists(f'press/ref/{j[0]}-{w}{s}.wav')]
    for i in range(0,len(L),B):
        g=L[i:i+B]; mx.random.seed(int(s)*1000+i)
        R=[(g[r.sequence_idx],r) for r in m.batch_generate([REF]*len(g),instructs=[d for _,d in g],lang_code="english",max_tokens=300)] if w=='q' else [(g[0],r) for r in m.generate(REF,instruct=g[0][1])]
        for (k,_),r in R: sf.write(f'press/ref/{k}-{w}{s}.wav',np.array(r.audio).squeeze(),r.sample_rate)
        mx.clear_cache()
    print(w,s,round(time.time()-t),flush=True)
