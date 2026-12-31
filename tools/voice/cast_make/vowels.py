"""glide: how far F2 climbs in my/time/right/side (Bark; a Southern voice flattens it). r: F3 minus F2 at the lowest in here/before/never/everybody/are (Bark; small = the r is said)"""
import sys,json,numpy as np,parselmouth
b=lambda f:26.81*f/(1960+f)-.53
def one(f):
    W=json.load(open(f+'.json'))['words']; s=parselmouth.Sound(f); G=[];R=[]
    hi=5000 if parselmouth.praat.call(s.to_pitch(),"Get quantile",0,0,.5,"Hertz")<155 else 5500
    F=s.to_formant_burg(maximum_formant=hi)
    for w,a,z in W:
        t=np.linspace(a,z,24); f2=np.array([F.get_value_at_time(2,x) for x in t]); f3=np.array([F.get_value_at_time(3,x) for x in t])
        if w in('my','time','right','side','decide'): x=f2[~np.isnan(f2)]; G.append(b(np.percentile(x[len(x)//2:],85))-b(np.percentile(x[:len(x)//2+1],25))) if len(x)>10 else 0
        if w in('before','never','here','are','there','paper','award'): d=b(f3)-b(f2); d=d[~np.isnan(d)]; R.append(np.percentile(d,10)) if len(d)>10 else 0
    return (round(float(np.median(G)),1) if G else None),(round(float(np.median(R)),1) if R else None)
if __name__=='__main__':
    for f in sys.argv[1:]: print(f,one(f))
