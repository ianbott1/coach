"""nice chk/bin/python audit.py <part> <parts> -> clips-<part>.jsonl; carries on where it stopped"""
import sys,io,json,base64,os,soundfile as sf,librosa; from clips import allclips; from score import score
p,n=int(sys.argv[1]),int(sys.argv[2]); F=f'clips-{p}.jsonl'; done={tuple(json.loads(l)['id']) for l in open(F)} if os.path.exists(F) else set(); C=allclips()[p::n]; print(len(C),flush=True)
with open(F,'a') as o:
    for i,(v,f,k,b) in enumerate(C):
        if (v,f,k) in done: continue
        try: w,sr=sf.read(io.BytesIO(base64.b64decode(b)),dtype='float32'); w=librosa.resample(w,orig_sr=sr,target_sr=16000) if sr!=16000 else w; r=score(w)
        except Exception as e: r={'err':str(e)}
        o.write(json.dumps(dict(id=(v,f,k),**r))+'\n'); o.flush()
        if i%100==0: print(i,flush=True)
print('AUDITED',flush=True)
