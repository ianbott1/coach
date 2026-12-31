"""python keen.py <seeds> <refs>: an excited clip in the same voice (VoxCPM2 clone told how to say it) -> keen/<ref>-<seed>.wav"""
import sys,os,time,numpy as np,soundfile as sf,mlx.core as mx
from common import *
from mlx_audio.tts.utils import load_model
mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/VoxCPM2-8bit")
for r in sys.argv[2].split(','):
    for s in sys.argv[1].split(','):
        f=f'keen/{r}-{s}.wav'
        if os.path.exists(f): continue
        t=time.time(); mx.random.seed(int(s)); R=list(m.generate(KEEN,ref_audio=f'ref/{r}.wav',instruct="excited, lively, same accent")); a=np.concatenate([np.array(y.audio).squeeze() for y in R]); sf.write(f,a,R[0].sample_rate); mx.clear_cache(); print(f,round(len(a)/R[0].sample_rate,1),round(time.time()-t,1),flush=True)
