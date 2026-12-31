"""v/bin/python check.py <w folder> [redo] : words heard against words written, whole phrase, numbers and sound-alikes evened. redo: sets the misses aside (rej/) with a new seed, for run.sh to say again"""
import sys,os,json,re,hashlib,difflib,shutil,librosa,mlx_whisper
S=sys.argv[1].rstrip('/')+'/'; hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; P=json.load(open(S+'phrases.json'))
sys.path.insert(0,os.path.expanduser('~/.cache/coach-voice/cast')); from norm import norm; import numpy as np
lead=lambda w:np.concatenate([np.zeros(8000,'float32'),w*(.9/np.abs(w).max())])
bad=[]
for p in P:
    f=S+'l/'+hid(p['t'])+'.wav'; t=p['t'][2:] if p['t'][1:2]==':' else p['t']
    if not os.path.exists(f): bad.append((p,'(none)')); continue
    w=librosa.load(f,sr=16000)[0]; h=mlx_whisper.transcribe(lead(w),path_or_hf_repo='mlx-community/whisper-small.en-mlx',condition_on_previous_text=False)['text'].strip()
    a,b=''.join(norm(t)),''.join(norm(h))
    if a!=b: bad.append((p,h)); print(hid(p['t']),'|',p['t'],'|',h,'|',round(len(w)/16000,2),'s',flush=True)
print('CHECKED',len(P),'differ',len(bad))
if len(sys.argv)>2:
    os.makedirs(S+'rej',exist_ok=True)
    for p,h in bad:
        f=S+'l/'+hid(p['t'])+'.wav'
        if os.path.exists(f): shutil.move(f,S+f"rej/{hid(p['t'])}-{p.get('seed',0)}.wav")
        p['seed']=p.get('seed',0)+100
    json.dump(P,open(S+'phrases.json','w'))
