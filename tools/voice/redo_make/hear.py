"""v/bin/python redo/hear.py <us|uk>: what whisper hears in the whole sentence each chosen piece came from -> <v>/heard.json"""
import sys,os,json,librosa,numpy as np,mlx_whisper
v=sys.argv[1]; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/'+v); D={}
for l in open('takes.jsonl'):
    r=json.loads(l)
    if 'z' in r: i=r['f'][2:12]; D[i]=max(D.get(i,(-99,)),(r['z'],r['f']))
H=json.load(open('heard.json')) if os.path.exists('heard.json') else {}; n=0
for j in json.load(open('jobs.json')):
    if j['id'] not in D or j['key'][0]=='~': continue
    f=D[j['id']][1]
    if f in H: continue
    w=librosa.load(f,sr=16000)[0]; H[f]=mlx_whisper.transcribe(np.concatenate([np.zeros(8000,'float32'),w*(.9/np.abs(w).max()),np.zeros(3200,'float32')]),path_or_hf_repo='mlx-community/whisper-small.en-mlx',condition_on_previous_text=False)['text'].strip(); n+=1
    if n>=int(sys.argv[2] if len(sys.argv)>2 else 9999): break
json.dump(H,open('heard.json','w'),ensure_ascii=False); print('heard',n,len(H))
