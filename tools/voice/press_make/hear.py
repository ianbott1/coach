"""v/bin/python press/hear.py <us|uk>"""
import sys,os,json,glob,librosa,numpy as np,mlx_whisper
for n in range(8):
    d=f'press/{sys.argv[1]}{n}/'; J=d+'heard.json'; H=json.load(open(J)) if os.path.exists(J) else {}
    for f in sorted(glob.glob(d+'t/*.wav')):
        b=os.path.basename(f)[:-4]
        if b in H: continue
        w=librosa.load(f,sr=16000)[0]; H[b]=[mlx_whisper.transcribe(np.concatenate([np.zeros(8000,'float32'),w*(.9/np.abs(w).max())]),path_or_hf_repo='mlx-community/whisper-small.en-mlx',condition_on_previous_text=False)['text'].strip()]
    json.dump(H,open(J,'w'),ensure_ascii=False)
