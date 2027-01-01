"""naturalness and plain measures of a clip. UTMOS22 strong (MIT); DNSMOS P.835 (Microsoft, CC BY 4.0 / MIT)"""
import sys,os; A=os.path.expanduser('~/.cache/coach-voice/audit/'); sys.path.insert(0,A+'hub/SpeechMOS-1.2.0')
import torch,numpy as np,librosa,onnxruntime as ort,pyloudnorm as pyln; from speechmos.utmos22.strong.model import UTMOS22Strong
torch.set_num_threads(3); U=UTMOS22Strong(); U.load_state_dict(torch.load(A+'mdl/utmos.pt',map_location='cpu',weights_only=True)); U.eval()
so=ort.SessionOptions(); so.intra_op_num_threads=2; D=ort.InferenceSession(A+'mdl/sig_bak_ovr.onnx',so,providers=['CPUExecutionProvider'])
def utmos(w):
    with torch.inference_mode(): return float(U(torch.tensor(w,dtype=torch.float32)[None],16000)[0])
def dns(w):
    n=int(9.01*16000); x=w
    while len(x)<n: x=np.append(x,w)
    s,b,o=D.run(None,{'input_1':x[:n][None].astype('float32')})[0][0]; P=lambda c,v:float(np.polyval(c,v)); return P([-.08397278,1.22083953,.0052439],s),P([-.06766283,1.11546468,.04602535],o)
def trim(w):
    r=librosa.feature.rms(y=w,frame_length=400,hop_length=160)[0]; on=np.where(r>r.max()*.03)[0]; return w[on[0]*160:on[-1]*160+400]
def plain(w):
    f,v,p=librosa.pyin(w,fmin=55,fmax=480,sr=16000,frame_length=1024,hop_length=160); x=f[v&~np.isnan(f)]; o=dict(sec=round(len(w)/16000,2))
    if len(x)>5: s=12*np.log2(x/np.median(x)); o.update(f0=round(float(np.median(x))),range=round(float(np.percentile(s,95)-np.percentile(s,5)),1),move=round(float(np.median(np.abs(np.diff(s)))*100),1))
    S=np.abs(librosa.stft(w,n_fft=512,hop_length=160))**2; e=S.sum(0); S=S[:,e>e.max()*.01]; fl=np.exp(np.log(S[32:192]+1e-12).mean(0))/(S[32:192].mean(0)+1e-12); o['buzz']=round(float(np.median(fl)),3)   # 1 to 6 kHz flatness: hiss/metal is high
    try:
        y=w if len(w)>=6560 else np.tile(w,int(6560/len(w))+1); o['lufs']=round(float(pyln.Meter(16000,block_size=.4).integrated_loudness(y)),1)
    except Exception: o['lufs']=None
    return o
def score(w,full=True):
    w=trim(w); o=dict(utmos=round(utmos(w if len(w)>8000 else np.pad(w,(0,8000-len(w)))),2)); s,v=dns(w); o.update(sig=round(s,2),ovr=round(v,2)); 
    if full: o.update(plain(w))
    return o
if __name__=='__main__':
    for f in sys.argv[1:]: print(f,score(librosa.load(f,sr=16000)[0]))
