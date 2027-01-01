"""loudness of the packed press lines against the packed desk lines"""
import sys,re,io,json,base64,numpy as np,soundfile as sf,pyloudnorm as P,random
def L(f):
    s=open(f).read(); d,_=json.JSONDecoder().raw_decode(s[s.index('(')+1:]); random.seed(1); o=[]
    for k in random.sample(sorted(d),min(37,len(d))):
        w,r=sf.read(io.BytesIO(base64.b64decode(d[k])));
        if len(w)>r: o.append(P.Meter(r).integrated_loudness(w))
    return round(float(np.median(o)),1),round(float(np.min(o)),1),round(float(np.max(o)),1)
for f in sys.argv[1:]: print(f[-20:],L(f))
