"""q/bin/python press/say.py <us|uk>: three takes of every line, Qwen3-TTS Base copying the picked voice; the calls across the room also by VoxCPM2 told to call out -> press/<who>/t/<id>-<take>.wav"""
import sys,os,json,time,hashlib,subprocess,numpy as np,soundfile as sf,mlx.core as mx
sys.path.insert(0,'press'); from desc import REF; from mlx_audio.tts.utils import load_model
hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; K=json.load(open('press/pick.json')); a=sys.argv[1]; mx.set_cache_limit(400*1024*1024); takes=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '0,1,2').split(',')]; only=json.load(open(sys.argv[3])) if len(sys.argv)>3 else None
P={n:json.loads(subprocess.check_output(['node','../analysts-wt/tools/voice/phrases4.js',str(n)])) for n in range(8)}
m=load_model("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit")
for n in range(8):
    w=f'{a}{n}'; os.makedirs(f'press/{w}/t',exist_ok=True); json.dump(P[n],open(f'press/{w}/phrases.json','w')); t=time.time()
    for z in takes:
        L=sorted((p['t'] for p in P[n] if (only is None or p['t'] in only.get(w,[])) and not os.path.exists(f"press/{w}/t/{hid(p['t'])}-{z}.wav")),key=len)
        for i in range(0,len(L),6):
            g=L[i:i+6]; mx.random.seed(n*100000+z*1000+i)
            for q in m.batch_generate([x[3:] for x in g],ref_audio=f'press/ref/{K[w]}.wav',ref_text=REF,lang_code="english"): sf.write(f'press/{w}/t/{hid(g[q.sequence_idx])}-{z}.wav',np.array(q.audio).squeeze(),q.sample_rate)
            mx.clear_cache()
    print(w,round(time.time()-t),flush=True)
if only is None:
    del m; mx.clear_cache(); m=load_model("mlx-community/VoxCPM2-8bit")
    for n in range(8):
        w=f'{a}{n}'
        for p in P[n]:
            if p.get('e')!=2: continue
            for z in (7,8,9):
                mx.random.seed(z); R=list(m.generate(p['t'][3:],ref_audio=f'press/ref/{K[w]}.wav',instruct="calling out across a busy room, keen, same accent")); sf.write(f"press/{w}/t/{hid(p['t'])}-{z}.wav",np.concatenate([np.array(y.audio).squeeze() for y in R]),R[0].sample_rate); mx.clear_cache()
print('SAID',a,flush=True)
