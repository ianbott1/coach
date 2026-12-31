"""v/bin/python check.py <w folder> [redo] : words heard against words written, whole phrase, numbers and sound-alikes evened. redo: sets the misses aside (rej/) with a new seed, for run.sh to say again"""
import sys,os,json,re,hashlib,difflib,shutil,librosa,mlx_whisper
S=sys.argv[1].rstrip('/')+'/'; hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]; P=json.load(open(S+'phrases.json'))
U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); T=' '.join('_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()).split()
def num(n): return U[n] if n<20 else T[n//10]+(' '+U[n%10] if n%10 else '') if n<100 else 'one '+('hundred' if n==100 else 'o '+U[n-100] if n<110 else num(n-100)) if n<200 else str(n)
def norm(s):
    s=re.sub(r'\d+',lambda m:' '+num(int(m[0]))+' ',s.lower()); s=re.sub(r'[^a-z ]','',re.sub(r'-',' ',s).replace("'s",'s'))
    for a,b in (('oh','o'),('too','to'),('for','four'),('one hundred and ','one '),('a hundred','one hundred'),('threes','three s'),('sax','sacks')): s=re.sub(r'\b'+a+r'\b',b,s)
    return s.split()
bad=[]
for p in P:
    f=S+'l/'+hid(p['t'])+'.wav'; t=p['t'][2:] if p['t'][1:2]==':' else p['t']
    if not os.path.exists(f): bad.append((p,'(none)')); continue
    w=librosa.load(f,sr=16000)[0]; h=mlx_whisper.transcribe(w,path_or_hf_repo='mlx-community/whisper-small.en-mlx',condition_on_previous_text=False)['text'].strip()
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
