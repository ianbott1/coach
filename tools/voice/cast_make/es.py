import numpy as np,soundfile as sf,mlx.core as mx
from common import *
from mlx_audio.tts.utils import load_model
ES="Buenas noches a todos. Llevo toda la vida en este deporte, y les digo una cosa: los detalles pequeños lo deciden todo. Miren el lado derecho esta noche."
mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit")
for s in (4,5): mx.random.seed(s); r=list(m.generate_voice_design(ES,instruct="A Latino man in his mid fifties with a deep, warm, raspy voice.",language="spanish"))[0]; sf.write(f't/es{s}.wav',np.array(r.audio).squeeze(),r.sample_rate)
del m; mx.clear_cache(); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit")
for s in (1,2,3,4,5):
    mx.random.seed(11); r=list(m.generate(CALM,ref_audio=f't/es{s}.wav',ref_text=ES,lang_code="english"))[0]; sf.write(f'ref/mlb-A-z{s}.wav',np.array(r.audio).squeeze(),r.sample_rate); mx.clear_cache()
