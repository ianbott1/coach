"""Shared by bake_real.py: the real rink put on ours, the games read, and who had the puck from when to when."""
import pickle,glob,sys,numpy as np,collections
# the real rink onto ours: centre, blue line, goal line, end boards; half width
BL,GL,EB=7.0,24.6,30.0
def rx(x): return np.sign(x)*np.interp(np.abs(x),[0,7.62,27.13,30.48],[0,BL,GL,EB])
def ry(y): return y*13/12.95
def games(w):
    for f in sorted(glob.glob(w+'/*.pkl')): yield f,pickle.load(open(f,'rb'))
def spans(q):
    """who has it, from when to when: [side, id, i0, i1, role]"""
    C=q['C']; S=[]
    for i in range(q['N']):
        if C[i,0]<0: continue
        if S and S[-1][0]==C[i,0] and S[-1][1]==C[i,1] and i-S[-1][3]<=6: S[-1][3]=i
        else: S.append([int(C[i,0]),int(C[i,1]),i,i,int(C[i,2])])
    return [s for s in S if s[3]-s[2]>=1]
