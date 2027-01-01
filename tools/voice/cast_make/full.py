"""q/bin/python full.py <keys> [seed]: every line of full/<key>/phrases.json in the picked voice, a few of like length at a time; carries on where it stopped"""
import sys,os,json,time,hashlib,numpy as np,soundfile as sf,mlx.core as mx
from common import *
from mlx_audio.tts.utils import load_model
PICK=json.load(open('pick.json')); K=json.load(open('keenpick.json')); hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; seed=int(sys.argv[2]) if len(sys.argv)>2 else 1; BS=int(os.environ.get('BS','6'))
mx.set_cache_limit(400*1024*1024); m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit")
for k in sys.argv[1].split(','):
    r=PICK[k]; P=json.load(open(f'full/{k}/phrases.json')); t0=time.time(); n=0; d=0
    for hot in (False,True):
        L=sorted((p for p in P if bool(p['e'])==hot and not os.path.exists(f"full/{k}/l/{hid(p['t'])}.wav")),key=lambda p:len(p['t'])); up=hot and r in K
        for i in range(0,len(L),BS):
            if time.time()>float(os.environ.get('UNTIL','1e12')): print('TIME',flush=True); sys.exit()
            g=L[i:i+BS]; mx.random.seed(seed*10000+i); T=[]
            for p in g: x=p['t'][2:].strip().rstrip(','); x=x[0].upper()+x[1:]; T.append(x if x[-1] in '.!?' else x+('!' if p['e']>1 else '.'))
            for q in m.batch_generate(T,ref_audio=K[r] if up else f'ref/{r}.wav',ref_text=KEEN if up else CALM,lang_code="english"):
                a=np.array(q.audio).squeeze(); f=f"full/{k}/l/{hid(g[q.sequence_idx]['t'])}.wav"; sf.write(f+'.tmp',a,q.sample_rate,format='WAV'); os.replace(f+'.tmp',f); n+=1; d+=len(a)/q.sample_rate
            mx.clear_cache(); print(k,n,'audio',round(d),'took',round(time.time()-t0),'GB',round(mx.get_peak_memory()/1e9,1),flush=True)
    print('DONE',k,flush=True)
