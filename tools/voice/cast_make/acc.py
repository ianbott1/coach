"""second round for the accents that hardly came through -> ref/<key>-x<seed>.wav (Vox) ; Rafael also -y<seed>: a Spanish-speaking voice, then that voice in English"""
import os,time,numpy as np,soundfile as sf,mlx.core as mx
from common import *
from mlx_audio.tts.utils import load_model
X={"cfb-A":"An old man with a low gravelly voice and a strong Southern drawl from Alabama.","cfb-W":"A friendly young woman with a strong Southern drawl from Tennessee.","nfl-A":"A big Black man with a very deep voice and a strong Southern drawl from Georgia.","ncaab-W":"A woman in her late thirties with a crisp, bright voice and a strong Boston accent.","nhl-W":"A woman in her mid forties with a cool, even voice and a strong Minnesota accent.","nhl-A":"A man in his fifties with a husky, low voice and a strong Canadian accent.","mlb-A":"A Puerto Rican man in his fifties with a deep, raspy voice and a strong Spanish accent."}
ES="Buenas noches a todos. Llevo toda la vida en este deporte, y les digo una cosa: los detalles pequeños lo deciden todo. Miren el lado derecho esta noche."
mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/VoxCPM2-8bit")
def go(f,x,s,**k):
    if os.path.exists(f): return
    mx.random.seed(s); R=list(m.generate(x,**k)); sf.write(f,np.concatenate([np.array(y.audio).squeeze() for y in R]),R[0].sample_rate); mx.clear_cache(); print(f,flush=True)
for s in (1,2,3):
    for k,d in X.items(): go(f'ref/{k}-x{s}.wav',CALM,s,instruct=d)
    go(f't/es{s}.wav',ES,s,instruct="Un hombre puertorriqueño de unos cincuenta y cinco años, voz grave, cálida y ronca."); go(f'ref/mlb-A-y{s}.wav',CALM,s,ref_audio=f't/es{s}.wav')
print('END')
