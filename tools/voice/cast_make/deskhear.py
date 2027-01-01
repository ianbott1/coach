import json,glob,librosa,numpy as np,mlx_whisper,os
H=json.load(open('desknew/heard.json')) if os.path.exists('desknew/heard.json') else {}
for f in sorted(glob.glob('desknew/*/*.wav')):
    if f not in H: w=librosa.load(f,sr=16000)[0]; H[f]=mlx_whisper.transcribe(np.concatenate([np.zeros(8000,'float32'),w*(.9/np.abs(w).max())]),path_or_hf_repo='mlx-community/whisper-small.en-mlx',condition_on_previous_text=False)['text'].strip()
json.dump(H,open('desknew/heard.json','w'))
