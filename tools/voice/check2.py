"""Does every take say its line? python check2.py <work folder> : each recording is written down by whisper and compared with the words it was given. Prints the ones that differ; exit 1 if any."""
import sys,os,json,re,hashlib,difflib,mlx_whisper,librosa
S=sys.argv[1].rstrip('/')+'/'; hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; bad=0; P=json.load(open(S+'phrases.json'))
norm=lambda s:re.sub(r'[^a-z0-9 ]','',s.lower().replace('-',' ').replace("it is","its").replace("it's","its").replace(' ok ',' okay ')).split()
for p in P:
    f=S+'l/'+hid(p['t'])+'.wav'
    if not os.path.exists(f): print('NONE',p['t']); bad+=1; continue
    r=mlx_whisper.transcribe(librosa.load(f,sr=16000)[0],path_or_hf_repo=os.environ.get('MODEL','mlx-community/whisper-small.en-mlx'),condition_on_previous_text=False)['text']; a,b=norm(p['t'][2:]),norm(r); q=difflib.SequenceMatcher(None,''.join(a),''.join(b)).ratio()
    if q<0.93 or abs(len(a)-len(b))>2: bad+=1; print(round(q,2),hid(p['t']),'|',p['t'],'|',r.strip(),flush=True)
print('CHECKED',len(P),'differ',bad); sys.exit(1 if bad else 0)
