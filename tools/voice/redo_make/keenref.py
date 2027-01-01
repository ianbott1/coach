"""q/bin/python keenref.py: livelier clips of the US commentator, by both makers, to choose a keen reference from"""
import os,numpy as np,soundfile as sf,mlx.core as mx; from mlx_audio.tts.utils import load_model
W=os.path.expanduser('~/.cache/coach-voice/cast/com/w_us/'); T="Oh, what a shot! He steps back, puts it up from three, and it's good! Can you believe it? They have come all the way back, and this crowd is on its feet!"; os.makedirs('keen',exist_ok=True); mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/VoxCPM2-8bit")
for s,d in enumerate(["excited sports commentator calling a great play, big voice","thrilled, lively, loud, building to a shout","excited and quick, pitch rising"]):
    for k in(1,2):
        mx.random.seed(s*10+k); R=list(m.generate(T,ref_audio=W+'rx.wav',instruct=d)); sf.write(f'keen/v{s}{k}.wav',np.concatenate([np.array(y.audio).squeeze() for y in R]),R[0].sample_rate); mx.clear_cache()
print('KEEN')
