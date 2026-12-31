"""python pool.py <q or v> <seeds> <keys or all> -> ref/<key>-<model><seed>.wav"""
import sys,os,time,numpy as np,soundfile as sf,mlx.core as mx
from common import *; from short import D
from mlx_audio.tts.utils import load_model
w,seeds=sys.argv[1],sys.argv[2].split(','); keys=list(D) if sys.argv[3]=='all' else sys.argv[3].split(','); T=CALM
mx.set_cache_limit(400*1024*1024); m=load_model({"q":"mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit","v":"mlx-community/VoxCPM2-8bit"}[w]); print('loaded',flush=True)
for s in seeds:
    todo=[k for k in keys if not os.path.exists(f'ref/{k}-{w}{s}.wav')]; n=3 if w=='q' else 1
    for i in range(0,len(todo),n):
        g=todo[i:i+n]; t=time.time(); mx.random.seed(int(s)*1000+i)
        if w=='q': R=[(g[r.sequence_idx],r) for r in m.batch_generate([T]*len(g),instructs=[D[k] for k in g],lang_code="english",max_tokens=400)]
        else: R=[(g[0],r) for r in m.generate(T,instruct=D[g[0]])]
        for k,r in R: sf.write(f'ref/{k}-{w}{s}.wav',np.array(r.audio).squeeze(),r.sample_rate)
        mx.clear_cache(); print(s,g,round(time.time()-t,1),round(mx.get_peak_memory()/1e9,1),flush=True)
print('END',flush=True)
