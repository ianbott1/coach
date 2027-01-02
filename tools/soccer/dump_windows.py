"""Stretches of real open play for tools/soccer/track-real.js: the ball, who has it, the slot on it, and where the twenty two really were.
   python -I tools/soccer/dump_windows.py <out.json> <how many a match> <.npz ...>"""
import sys,json,numpy as np,importlib.util,os
sp=importlib.util.spec_from_file_location('fs',os.path.join(os.path.dirname(os.path.abspath(__file__)),'fit_shape.py')); fs=importlib.util.module_from_spec(sp); sp.loader.exec_module(fs)
out=[]; N=int(sys.argv[2])
for fn in sys.argv[3:]:
    D=fs.prep(fn); P=D['P'].copy(); P[:,1]*=-1; n=len(P); ok=(D['live']==1)&np.isfinite(P).all((1,2,3))&D['ok']; W=450; got=[]
    for i in range(0,n-W,150):
        if ok[i:i+W].mean()>.8 and np.isfinite(P[i:i+W]).all() and (D['per'][i:i+W]==D['per'][i]).all() and (not got or i>=got[-1]+W): got.append(i)
    for i in got[::max(1,len(got)//N)][:N]:
        s=slice(i,i+W,2); b=D['b'][s]; h=D['h'][s]; Q=P[s]; d=np.linalg.norm(Q-b[:,None,None],axis=3); o=np.where(h>.5,0,1); dd=d[np.arange(len(b)),o]; on=np.where(dd.min(1)<1.6,dd.argmin(1),-1)
        out.append(dict(b=b.round(2).tolist(),h=h.round().tolist(),on=on.tolist(),live=(D['live'][s]==1).tolist(),P=Q.round(2).tolist()))
json.dump(out,open(sys.argv[1],'w')); print('stretches',len(out))
