"""q/bin/python keenuk.py: a keener clip of the British commentator"""
import os,json,numpy as np,soundfile as sf,mlx.core as mx; from mlx_audio.tts.utils import load_model
W=os.path.expanduser('~/.cache/coach-voice/cast/com/w_uk/'); RT=json.load(open('reftext.json')); T="Oh, what a goal! He picks it up on the halfway line, he beats one, he beats two, and he buries it! Can you believe it? This place has gone absolutely wild!"; os.makedirs('keenuk',exist_ok=True); mx.set_cache_limit(400*1024*1024)
m=load_model("mlx-community/VoxCPM2-8bit")
for s,d in enumerate(["excited football commentator, big moment","thrilled, lively, loud"]):
    for k in(1,2,3): mx.random.seed(s*10+k); R=list(m.generate(T,ref_audio=W+'rx.wav',instruct=d)); sf.write(f'keenuk/v{s}{k}.wav',np.concatenate([np.array(y.audio).squeeze() for y in R]),R[0].sample_rate); mx.clear_cache()
del m; mx.clear_cache(); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit"); mx.random.seed(3)
for q in m.batch_generate([T]*8,ref_audio=W+'rx.wav',ref_text=RT['uk-rx'],lang_code="english"): sf.write(f'keenuk/q{q.sequence_idx}.wav',np.array(q.audio).squeeze(),q.sample_rate)
print('K')
