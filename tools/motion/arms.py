"""The arms of the run and the sprint (24 December 2026). The clip the run came from (16_45) has a bad wrist: its forearm measures 9 to 19 cm where every other man's
   is a steady 26 to 27, so everybody at full speed ran with his hands folded into his ribs. The swing here is the soundest fast man's (128_02, 4.2 m/s): when and how
   his shoulder goes, opened out as a runner's and a sprinter's do, on an arm that keeps its length.
     python3 -I tools/motion/arms.py src/core/97_gait3d.js      rewrites the two rows in place; bake_gaits.py calls arms() itself """
import math,re,sys
CHN=['hy','lean','py','side','tw','hq','f','r','u','p','k','af','ar','au','hf','hr','hu']; N=6
def ev(a,p): return a[0]+sum(a[1+2*n]*math.cos(2*math.pi*p*(n+1))+a[2+2*n]*math.sin(2*math.pi*p*(n+1)) for n in range(N))
def fit(y):
    M=len(y); o=[sum(y)/M]
    for n in range(1,N+1): o+=[2/M*sum(v*math.cos(2*math.pi*n*i/M) for i,v in enumerate(y)),2/M*sum(v*math.sin(2*math.pi*n*i/M) for i,v in enumerate(y))]
    return o
# mid, half: the upper arm's swing in degrees from straight down (forward is more); fl0, fl1: how far the elbow is bent at the back and at the front
def arms(src,mid,half,fl0,fl1,M=240):
    w=[math.atan2(ev(src['af'],i/M),-ev(src['au'],i/M)) for i in range(M)]; lo,hi=min(w),max(w); out={k:[] for k in CHN[11:]}
    for i in range(M):
        s=(w[i]-lo)/(hi-lo); a=math.radians(mid+half*(2*s-1)); b=a+math.radians(fl0+(fl1-fl0)*s); ar=0.05; f=math.sin(a)*0.306; u=-math.cos(a)*0.306
        inw=-0.03-0.09*s; k=math.sqrt(0.265**2-inw**2); out['af'].append(f); out['ar'].append(ar); out['au'].append(u); out['hf'].append(f+math.sin(b)*k); out['hr'].append(ar+inw); out['hu'].append(u-math.cos(b)*k)
    return {k:fit(v) for k,v in out.items()}
RUN=(-22,31,82,102); SPRINT=(-15,50,84,112)
if __name__=='__main__':
    s=open(sys.argv[1]).read(); rd=lambda n:re.search(r'\b'+n+r':\[[\d.]+,[\d.]+,[\d.]+,"([^"]+)"\]',s); v=[int(x)/500 for x in rd('jogD')[1].split()]; src={k:v[i*13:i*13+13] for i,k in enumerate(CHN)}
    for n,q in (('run',RUN),('sprint',SPRINT)):
        m=rd(n); w=m[1].split(); a=arms(src,*q)
        for i,k in enumerate(CHN):
            if k in a: w[i*13:i*13+13]=[str(int(round(x*500))) for x in a[k]]
        assert s.count(m[1])==1; s=s.replace(m[1],' '.join(w))
    open(sys.argv[1],'w').write(s)
