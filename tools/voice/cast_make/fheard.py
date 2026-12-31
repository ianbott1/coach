"""v/bin/python fheard.py <keys>: what whisper hears in each line -> full/<key>/heard.json {id:text}; only new or changed files"""
import numpy as np,sys,os,json,glob,librosa,mlx_whisper
lead=lambda w:np.concatenate([np.zeros(8000,'float32'),w*(.9/np.abs(w).max())])   # whisper drops a quiet first clause without it
D=sys.argv[2] if len(sys.argv)>2 else 'l'
for k in sys.argv[1].split(','):
    J=f'full/{k}/'+('heard.json' if D=='l' else D+'/heard.json'); H=json.load(open(J)) if os.path.exists(J) else {}
    for f in sorted(glob.glob(f'full/{k}/{D}/*.wav')):
        i=os.path.basename(f)[:-4]; m=os.path.getmtime(f)
        if i in H and H[i][1]==m: continue
        H[i]=[mlx_whisper.transcribe(lead(librosa.load(f,sr=16000)[0]),path_or_hf_repo='mlx-community/whisper-small.en-mlx',condition_on_previous_text=False)['text'].strip(),m]
    json.dump(H,open(J,'w'),ensure_ascii=False)
