import os
import subprocess as sp,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.io import wavfile
FF=os.environ.get('FFMPEG') or __import__('imageio_ffmpeg').get_ffmpeg_exe(); D=os.path.abspath('music')+'/'; O=os.environ['OV']+'/'
sr=48000; a=np.frombuffer(sp.run([FF,'-loglevel','error','-i',D+'ncaab-2.mp3','-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
N=65*sr; out=np.zeros((N,2)); PH=.186-.012; X=int(.024*sr)
def put(v0,v1,b0):
    n=int((v1-v0)*2*sr); s=int((PH+b0*2)*sr); seg=a[s-X:s+n+X].copy(); f=np.ones(len(seg)); r=np.sin(np.linspace(0,np.pi/2,2*X)); f[:2*X]=r; f[-2*X:]=np.cos(np.linspace(0,np.pi/2,2*X)); 
    if s+n+X>len(a): f=np.ones(len(seg)); f[:2*X]=r
    seg*=f[:len(seg),None]; p=int(v0*2*sr)-X; q=max(0,-p); e=min(N,p+len(seg)); out[p+q:e]+=seg[q:q+e-p-q]
put(0,3,9); put(3,24,20); put(24,33,57)
t=np.arange(N)/sr
# the opening starts behind a door that opens
lp=lambda x,f:sosfiltfilt(butter(2,f/(sr/2),output='sos'),x,axis=0)
k=np.clip((t-1.9)/.15,0,1)[:,None]; L1=lp(out[:7*sr],420); L2=lp(out[:7*sr],2400); w=k[:7*sr]; w2=np.clip((t[:7*sr]-5.2)/.8,0,1)[:,None]; out[:7*sr]=(L1*.75)*(1-w)+w*(L2*.8*(1-w2)+out[:7*sr]*w2)
out[:int(.4*sr)]*=np.linspace(0,1,int(.4*sr))[:,None]
R=np.random.default_rng(3); fx=np.zeros((N,2))
def bp(x,lo,hi): return sosfilt(butter(2,[lo/(sr/2),hi/(sr/2)],btype='band',output='sos'),x,axis=0)
def add(x,at,g):
    p=int(at*sr); q=max(0,-p); e=min(N,p+len(x)); fx[p+q:e]+=g*x[q:q+e-p-q]
def boom(g,at,big=1):
    n=int(1.8*sr); T=np.arange(n)/sr; f=42+58*np.exp(-T*14); s=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-T*3.4); c=bp(R.standard_normal((n,2)),1800,9000)*np.exp(-T*5.5)[:,None]*.16*big; add(s[:,None]*[1,1]+c,at,g)
def whoosh(at,g,side):
    n=int(1.0*sr); T=np.arange(n)/sr-.55; x=R.standard_normal((n,2)); e=np.where(T<0,np.exp(-(T/.2)**2),np.exp(-(T/.16)**2)); c=[bp(x,lo,hi) for lo,hi in ((180,600),(500,1600),(1300,4200))]; m=np.exp(-(T/.13)**2); y=(c[0]*.9*(1-m*.4)[:,None]+c[1]*(.3+.9*m)[:,None]+c[2]*(m*.75)[:,None])*e[:,None]; pan=np.clip(.5+side*np.tanh(T*5)*.42,0,1); y*=np.stack([np.sqrt(1-pan),np.sqrt(pan)],1)*1.35; add(y,at-.55,g)
def crowd(a0,a1,g,swell):
    n=int((a1-a0)*sr); T=np.arange(n)/sr; x=sum(bp(R.standard_normal((n,2)),lo,hi)*w for lo,hi,w in ((250,700,1.),(700,1500,.9),(1500,3200,.35))); m=np.interp(T,np.arange(0,a1-a0+1,.11),1+.22*R.standard_normal(len(np.arange(0,a1-a0+1,.11)))); e=np.interp(T,[0,.35,swell-a0-.15,swell-a0+.35,a1-a0-.45,a1-a0],[0,.42,.42,1,.8,0]); add(x*(m*e)[:,None],a0,g)
whoosh(5.98,.30,1); boom(.42,2.0); boom(.55,6.0)
for i in range(7):
    c=6+i*6; s=-1 if i%2 else 1
    if i: whoosh(c,.30,s); boom(.26,c,.6)
    crowd(c+.1,c+6.1,.085,{0:c+4.9,1:c+3.95,2:c+3.7,3:c+4.3,4:c+3.4,5:c+4.2,6:c+4.4}[i])
whoosh(48,.28,-1); boom(.42,48)
for c in (50,52): whoosh(c+.02,.13,1)
whoosh(54,.26,1); boom(.5,54)
for i in range(7): whoosh(54.5+i*.25+.18,.075,-1 if i<3 else 1)
boom(.5,62)
# the college band after its touchdown: the music steps back and the school's song comes through (36 + 4.4 s, till the next game)
bd=np.frombuffer(sp.run([FF,'-loglevel','error','-i',os.path.abspath('band')+'/'+os.environ.get('SONG','fight5')+'.mp3','-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
b0,b1=40.32,42.05; n=int((b1-b0)*sr); k0=int(float(os.environ.get('SONGAT','.4'))*sr); bs=bd[k0:k0+n].copy(); bs*=np.sqrt(np.mean(out**2))/np.sqrt(np.mean(bs**2))*1.35; T=np.arange(len(bs))/sr; bs*=np.interp(T,[0,.05,b1-b0-.12,b1-b0],[0,1,1,0])[:,None]
out*=np.interp(t,[b0-.12,b0+.05,b1-.12,b1],[1,.05,.05,1])[:,None]; out[int(b0*sr):int(b0*sr)+len(bs)]+=bs
ms=np.sqrt(np.mean(out**2)); print('music rms',ms,'fx rms',np.sqrt(np.mean(fx**2)))
mix=out*.8+fx*(ms/.13); e=np.interp(t,[0,63.6,64.95,65],[1,1,0,0]); mix*=e[:,None]; mix=np.tanh(mix*.95/ max(.9,np.abs(mix).max())*1.15); wavfile.write(O+'mix.wav',sr,(mix/np.abs(mix).max()*.95*32767).astype(np.int16))
print(sp.run([FF,'-hide_banner','-i',O+'mix.wav','-af','loudnorm=I=-14:TP=-1.2:print_format=summary','-f','null','-'],capture_output=True,text=True).stderr[-700:])
