import os,json,sys,numpy as np,soundfile as sf,mlx.core as mx; from mlx_audio.tts.utils import load_model; exec(open('keenref.py').read().split('os.makedirs')[0].split('load_model',1)[1].strip('\n') if 0 else ''); W=os.path.expanduser('~/.cache/coach-voice/cast/com/w_us/')
T="Oh, what a shot! He steps back, puts it up from three, and it's good! Can you believe it? They have come all the way back, and this crowd is on its feet!"; mx.set_cache_limit(400*1024*1024)
m=load_model("mlx-community/VoxCPM2-8bit")
for s,d in enumerate(["warm and lively","a bit excited, smiling","keen, energetic, not shouting"]):
    for k in(1,2,3): mx.random.seed(50+s*10+k); R=list(m.generate(T,ref_audio=W+'rc.wav',instruct=d)); sf.write(f'keen/w{s}{k}.wav',np.concatenate([np.array(y.audio).squeeze() for y in R]),R[0].sample_rate); mx.clear_cache()
del m; mx.clear_cache(); RT=json.load(open('reftext.json')); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit")
for a,(ref,rt) in {'x':(W+'rx.wav',RT['us-rx']),'y':('keen/v01.wav',T)}.items():
    mx.random.seed(3)
    for q in m.batch_generate([T]*5,ref_audio=ref,ref_text=rt,lang_code="english"): sf.write(f'keen/q{a}{q.sequence_idx}.wav',np.array(q.audio).squeeze(),q.sample_rate)
    mx.clear_cache()
print('K2')
