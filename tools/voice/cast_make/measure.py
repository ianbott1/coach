"""python measure.py <wavs>: accent guess, pitch, and who sounds like whom (cosine)"""
import sys,os,glob,json,torch,librosa,numpy as np,warnings; warnings.filterwarnings('ignore')
torch.set_num_threads(3)
from speechbrain.inference.classifiers import EncoderClassifier as EC
from speechbrain.inference.speaker import EncoderClassifier as SC
H=os.path.expanduser('~/.cache/huggingface/hub/'); snap=lambda m:glob.glob(H+m+'/snapshots/*/')[0]
A=EC.from_hparams(source=snap('models--Jzuluaga--accent-id-commonaccent_ecapa'),savedir='mdl/acc'); S=SC.from_hparams(source=snap('models--speechbrain--spkrec-ecapa-voxceleb'),savedir='mdl/spk')
def one(f):
    w=librosa.load(f,sr=16000)[0]; t=torch.tensor(w)[None]
    p=A.classify_batch(t)[0].squeeze(); top=torch.topk(p,3); e=S.encode_batch(t).squeeze(); e=(e/e.norm()).numpy()
    f0=librosa.yin(w,fmin=55,fmax=400,sr=16000); r=librosa.feature.rms(y=w)[0][:len(f0)]; f0=f0[:len(r)][r>r.max()*.15]
    return dict(acc=[(A.hparams.label_encoder.ind2lab[int(i)],round(float(v),2)) for v,i in zip(*top)],f0=int(np.median(f0)),sd=round(float(np.std(12*np.log2(f0/np.median(f0)))),1),sec=round(len(w)/16000,1),e=e)
if __name__=='__main__':
    R={}
    for f in sys.argv[1:]:
        R[f]=o=one(f); print(os.path.basename(f)[:-4].ljust(22),o['sec'],'s f0',o['f0'],'sd',o['sd'],o['acc'],flush=True)
