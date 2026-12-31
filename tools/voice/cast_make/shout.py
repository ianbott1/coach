"""q/bin/python shout.py: two more takes of each shouted line -> full/<key>/alt/<id>-<n>.wav. Curtis and Dre copy a livelier clip; Rafael (whose excited clip lost the accent) his own clip, looser"""
import json,os,time,hashlib,numpy as np,soundfile as sf,mlx.core as mx,sys
from common import *
from mlx_audio.tts.utils import load_model
KR=json.load(open('shoutref.json')); hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit"); U=float(os.environ['UNTIL'])
for n in (0,1):
    for k in ('nfl-A','mlb-A','nba-A'):
        os.makedirs(f'full/{k}/alt',exist_ok=True); L=sorted((p['t'] for p in json.load(open(f'full/{k}/phrases.json')) if '!' in p['t']),key=len); t=time.time()
        for i in range(0,len(L),6):
            if time.time()>U: print('TIME',flush=True); sys.exit()
            g=L[i:i+6]; mx.random.seed(70000+n*1000+i); r=KR[k]
            for q in m.batch_generate([x[2:].strip() for x in g],ref_audio=r['f'],ref_text=KEEN if r['keen'] else CALM,lang_code="english",temperature=r['temp']): sf.write(f"full/{k}/alt/{hid(g[q.sequence_idx])}-{n}.wav",np.array(q.audio).squeeze(),q.sample_rate)
            mx.clear_cache()
        print(k,n,len(L),round(time.time()-t),flush=True)
print('SHOUTED',flush=True)
