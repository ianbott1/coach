"""where each word starts and ends: torchaudio's wav2vec2 base 960h (MIT weights)"""
import torch,torchaudio,numpy as np,re
B=torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H; M=B.get_model().eval(); D={c:i for i,c in enumerate(B.get_labels())}
def words(w,text):   # w at 16k -> [(word,start s,end s,score)]
    W=[x for x in re.sub(r"[^A-Z' ]",' ',text.upper().replace('-',' ')).split()]; t=[]; own=[]
    for k,x in enumerate(W):
        if k: t.append(D['|']); own.append(-1)
        for c in x: t.append(D[c]); own.append(k)
    with torch.inference_mode(): e=torch.log_softmax(M(torch.tensor(w)[None])[0],-1)
    a,s=torchaudio.functional.forced_align(e,torch.tensor([t]),blank=0); S=torchaudio.functional.merge_tokens(a[0],s[0].exp()); r=len(w)/e.shape[1]/16000; o={}
    for sp,k in zip(S,own):
        if k<0: continue
        q=o.setdefault(k,[sp.start*r,sp.end*r,[]]); q[1]=sp.end*r; q[2].append(float(sp.score))
    return [(W[k],v[0],v[1],float(np.mean(v[2]))) for k,v in sorted(o.items())]
def quiet(w,sr,t0,t1):   # the quietest 10 ms between two moments
    h=int(sr*.005); a,b=int(max(0,t0)*sr),int(min(len(w)/sr,t1)*sr); E=[np.mean(w[i-h:i+h]**2) for i in range(max(h,a),max(h+1,b),h)]; return max(h,a)+int(np.argmin(E))*h
