"""q/bin/python desksay.py <first take> <takes>: the new desk lines (desknew.json from deskmiss.py), same clip and settings as full.py -> desknew/<key>/<id>-<take>.wav"""
import sys,os,json,hashlib,numpy as np,soundfile as sf,mlx.core as mx; from common import *; from mlx_audio.tts.utils import load_model
PICK=json.load(open('pick.json')); hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; N=json.load(open('deskredo.json' if os.path.exists('deskredo.json') else 'desknew.json')); mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit"); a,n=int(sys.argv[1]),int(sys.argv[2])
for k,P in N.items():
    os.makedirs(f'desknew/{k}',exist_ok=True); L=sorted(P,key=lambda p:len(p['t']))
    for z in range(a,a+n):
        for i in range(0,len(L),6):
            g=L[i:i+6]; mx.random.seed((31+z)*10000+i)
            for q in m.batch_generate([p['t'][2:] for p in g],ref_audio=f'ref/{PICK[k]}.wav',ref_text=CALM,lang_code="english"): sf.write(f"desknew/{k}/{hid(g[q.sequence_idx]['t'])}-{z}.wav",np.array(q.audio).squeeze(),q.sample_rate)
            mx.clear_cache()
    print(k,flush=True)
print('DESKSAID')
