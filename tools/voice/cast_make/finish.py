"""chk/bin/python finish.py : best take of each line, joined, evened, mp3 -> samples/<key>-a|b.wav + info.json. Words first, then likeness; a line with ! prefers the livelier take"""
import json,glob,os,re,difflib,numpy as np,soundfile as sf,librosa; from measure import one; from common import *
S=json.load(open('chosen.json'));  n=lambda s:re.sub('[^a-z ]','',s.lower().replace('-',' ').replace('pregame','pre game').replace("that's",'that is').replace("he's",'he has')).split(); I=json.load(open('info.json')) if os.path.exists('info.json') else {}
def trim(w,sr):
    r=librosa.feature.rms(y=w,frame_length=512,hop_length=120)[0]; on=np.where(r>r.max()*.02)[0]; return w[max(0,on[0]*120-int(.04*sr)):on[-1]*120+int(.14*sr)]
def pause(w,sr):
    r=librosa.feature.rms(y=w,frame_length=512,hop_length=120)[0]<np.percentile(librosa.feature.rms(y=w),95)*.03; m=c=0
    for x in r: c=c+1 if x else 0; m=max(m,c)
    return m*120/sr
os.makedirs('samples',exist_ok=True)
for k in [x for x in S if len(__import__('sys').argv)<2 or x in __import__('sys').argv[1].split(',')]:
    for ab,r in zip('ab',S[k]):
        ref=one(f'ref/{r}.wav'); parts=[];info=[];ok=True
        for i,x in enumerate(sample(k)):
            C=[]
            for f in glob.glob(f'out/{r}/{i}-?.wav'):
                h=json.load(open(f+'.json'))['text']; q=difflib.SequenceMatcher(None,' '.join(n(x)),' '.join(n(h))).ratio(); o=one(f); w,sr=sf.read(f,dtype='float32'); w=trim(w,sr); p=pause(w,sr); l=float(ref['e']@o['e']); up=np.log2(o['f0']/ref['f0'])
                C.append((q*3+l+(min(o['sd'],6)*.05+min(max(up,-.2),.5)*.5 if '!' in x else 0)-max(0,p-.6)*2-max(0,abs(up)-.75),f,h,q,round(l,2),p,w))
            C.sort(key=lambda c:-c[0]); b=C[0]; info.append((b[1][-7:-4],round(b[3],2),b[4],round(b[5],2))); ok&=b[3]>.93
            w=b[6]; m=int(.006*sr); w[:m]*=np.linspace(0,1,m); w[-m*4:]*=np.linspace(1,0,m*4); e=np.sqrt(np.mean(w[np.abs(w)>np.abs(w).max()*.05]**2)); parts+=[w*(.12/e),np.zeros(int(.4*sr),'float32')]
            (I.setdefault(k,{}).update({ab:{'ref':r,'lines':[]}}) if i==0 else None); I[k][ab]['lines'].append({'take':b[1],'heard':b[2]})
        w=np.concatenate(parts[:-1]); w=np.where(np.abs(w)>.6,np.sign(w)*(.6+.35*np.tanh((np.abs(w)-.6)/.35)),w); f=f'samples/{k}-{ab}.wav'; sf.write(f,w,sr); o=one(f)
        I[k][ab].update(seconds=round(len(w)/sr,1),like=round(float(ref['e']@o['e']),2),acc=o['acc'],f0=o['f0'],e=o['e'].tolist()); print('ok ' if ok else 'BAD',k,ab,r,I[k][ab]['seconds'],'s like',I[k][ab]['like'],'f0',ref['f0'],o['f0'],o['acc'][:2],info,flush=True)
json.dump(I,open('info.json','w'))
