import os
import subprocess as sp,numpy as np,imageio_ffmpeg as i,glob
from scipy.signal import stft
FF=i.get_ffmpeg_exe(); D=os.path.abspath('music')+'/'
for f in sorted(glob.glob(D+'*.mp3')):
    a=np.frombuffer(sp.run([FF,'-loglevel','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,np.float32); T=len(a)/22050
    e=[int(99*np.sqrt(np.mean(a[int(k*2*22050):int((k+1)*2*22050)]**2))*2.2) for k in range(int(T/2))]
    F,t,Z=stft(a,22050,nperseg=1024,noverlap=1024-220); M=np.log1p(50*np.abs(Z)); on=np.maximum(0,np.diff(M,axis=1)).sum(0); on=on-np.convolve(on,np.ones(100)/100,'same'); r=22050/220
    ac=np.correlate(on,on,'full')[len(on)-1:]; L=np.arange(int(r*60/190),int(r*60/70)); w=np.exp(-.5*(np.log2((60*r/L)/125)/.6)**2); b=L[np.argmax(ac[L]*w)]
    print(f.split('/')[-1],f'{T:.0f}s bpm {60*r/b:.1f} str {ac[b]/ac[0]:.2f}',' '.join(map(str,e[:36])))
