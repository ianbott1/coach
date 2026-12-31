"""q/bin/python make.py <seeds> <keys or all>: the samples' lines by the route of the full recording (Qwen3-TTS Base copying the person's calm or excited clip) -> out/<ref>/<line>-<seed>.wav"""
import sys,os,json,time,numpy as np,soundfile as sf,mlx.core as mx
from common import *
from mlx_audio.tts.utils import load_model
S=json.load(open('chosen.json')); K=json.load(open('keenpick.json')); mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit")
for k in (S if sys.argv[2]=='all' else sys.argv[2].split(',')):
    for r in S[k]:
        os.makedirs(f'out/{r}',exist_ok=True); t=time.time(); d=0
        for i,x in enumerate(sample(k)):
            hot='!' in x and r in K
            for s in sys.argv[1].split(','):
                f=f'out/{r}/{i}-{s}.wav'
                if os.path.exists(f): continue
                mx.random.seed(int(s)); R=list(m.generate(x,ref_audio=K[r] if hot else f'ref/{r}.wav',ref_text=KEEN if hot else CALM,lang_code="english")); a=np.concatenate([np.array(y.audio).squeeze() for y in R]); sf.write(f,a,R[0].sample_rate); d+=len(a)/24000; mx.clear_cache()
        print(r,'audio',round(d,1),'took',round(time.time()-t,1),flush=True)
print('END',flush=True)
