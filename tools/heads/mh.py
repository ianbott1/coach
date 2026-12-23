"""Reads the MakeHuman base mesh and its shape files (makehumancommunity.org, CC0). Data only: nothing in the files is run."""
import gzip, re, numpy as np
def base(src):
    V=[];T=[];F=[];FT=[];g='';G=[]
    for l in open(src+'/3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': T.append([float(x) for x in p[1:3]])
        elif p[0]=='g': g=p[1] if len(p)>1 else ''
        elif p[0]=='f':
            a=[x.split('/') for x in p[1:]]; F.append([int(x[0])-1 for x in a]); FT.append([int(x[1])-1 for x in a]); G.append(g)
    return np.array(V),np.array(T),F,FT,G
def target(src,name,n):
    D=np.zeros((n,3))
    with gzip.open(f'{src}/targets/{name}.target.gz','rt') as f:
        for l in f:
            p=l.split()
            if len(p)==4 and p[0].isdigit(): D[int(p[0])]=[float(x) for x in p[1:]]
    return D
