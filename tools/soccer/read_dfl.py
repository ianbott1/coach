"""The German league's open tracking (seven matches of 2022/23, every man and the ball 25 times a second) as the .npz files fit_shape.py and bake_real.py read, ten a second. No name and no id of a real man or club is kept.
   python -I tools/soccer/read_dfl.py <one DFL_04_03_positions...xml> <out.npz>
   Data: Bassek, Rein, Weber and Memmert 2025, "An integrated dataset of spatiotemporal and event data in elite soccer", with the DFL's leave, CC BY 4.0. huggingface.co/datasets/pysport/idsse-data"""
import sys,re,numpy as np
fn,out=sys.argv[1:3]; hd=re.compile(r'GameSection="(\w+)".*?TeamId="([^"]+)" PersonId="([^"]+)"')
S={}; cur=None; L,W=105.,68.
for l in open(fn,encoding='utf8'):
    if l.startswith('<Frame '):
        if cur is None: continue
        a=l.split('"'); r=(int(a[1]),float(a[5]),float(a[7]))
        cur.append(r+(float(a[9]),int(l.split('BallPossession="')[1][0]),int(l.split('BallStatus="')[1][0])) if ball else r)
    elif l.startswith('<FrameSet'):
        sec,t,p=hd.search(l).groups(); ball=t=='BALL'; cur=None if t=='referee' or p=='referee' else S.setdefault(sec,{}).setdefault(t,{}).setdefault(p,[])
    elif l.startswith('<PitchSize'): L,W=[float(v) for v in re.findall(r'[XY]="([\d.]+)"',l)]
o=dict(x=[],b=[],p=[],po=[],f=[],id=[],set=[]); side=[]; base=0; num={}; teams=None
for pe,sec in enumerate(('firstHalf','secondHalf'),1):
    D=S[sec]; B=np.array(next(iter(D['BALL'].values()))); n0,n1=int(B[0,0]),int(B[-1,0]); N=n1-n0+1; T=np.arange(0,N-1,2.5); i=T.astype(int); w=(T-i)[:,None]; near=np.round(T).astype(int).clip(0,N-1)
    def on(a,c):
        q=np.full((N,len(c)),np.nan); q[a[:,0].astype(int)-n0]=a[:,c]; return q,q[i]*(1-w)+q[np.minimum(i+1,N-1)]*w
    b=on(B,[1,2,3])[1]; st=on(B,[4,5])[0][near]
    if teams is None: teams=sorted(t for t in D if t!='BALL')
    X=np.full((len(T),22,2),np.nan); I=np.zeros((len(T),22),int); M={t:{p:np.array(v) for p,v in D[t].items() if len(v)} for t in teams}
    for s,t in enumerate(teams):
        for p,a in sorted(M[t].items(),key=lambda e:(e[1][0,0],-len(e[1]))):      # a man who comes on takes the column of the one who went off
            q=on(a,[1,2])[1]; ok=np.isfinite(q[:,0]); k=num.setdefault(p,len(num)+1)
            for c in range(s*11,s*11+11):
                if not np.isfinite(X[ok,c,0]).any(): X[ok,c]=q[ok]; I[ok,c]=k; break
            else: print('no column for a man of',ok.sum(),'samples')
    o['x'].append(X); o['b'].append(b); o['p'].append(np.full(len(T),pe)); o['po'].append(st[:,0]); o['f'].append(base+np.arange(len(T))); o['id'].append(I)
    lv=st[:,1]==1; z=np.ones(len(T),int); z[~lv]=0
    for k in np.where(np.diff(lv.astype(int))==1)[0]+1: z[k:k+30][lv[k:k+30]]=2      # three seconds after the ball comes back into play are still the set piece
    o['set'].append(z); base+=len(T)
o={k:np.concatenate(v) for k,v in o.items()}; x=o['x']; b=o['b'][:,:2]
# which of the two numbers of possession is which side: the man nearest a ball in play
d=np.linalg.norm(x-b[:,None],axis=2); d[np.isnan(d)]=99; near=d.min(1)<1.2; who=d.argmin(1)//11; m=near&(o['set']==1); a=(who[m]==(o['po'][m]==2)).mean(); flip=a<.5; h=((o['po']==2)!=flip).astype(int)
for pe in(1,2):
    q=o['p']==pe; mx=np.nanmean(x[q],0)[:,0]; side.append('left_to_right' if min(mx[:11])<-abs(max(mx[:11])) else 'right_to_left')
# a man who was off the pitch for a moment: the frames without twenty two are left out by the readers (NaN)
np.savez_compressed(out,L=L,W=W,x=x.astype(np.float32),b=o['b'].astype(np.float32),p=o['p'],po=h,f=o['f'],id=o['id'],d=np.isfinite(x[...,0]),side=side)
R=np.where(np.diff(np.r_[-1,o['set'],-1])!=0)[0]
with open(out[:-4]+'_p.csv','w') as g:
    g.write('frame_start,frame_end,team_in_possession_phase_type\n')
    for s,e in zip(R,R[1:]):
        if o['set'][s]: g.write(f"{s},{e-1},{'set_play' if o['set'][s]==2 else 'open'}\n")
print(out[-8:],'samples',len(h),'whole',np.isfinite(x).all((1,2)).mean().round(3),'nearest man agrees',round(max(a,1-a),3),'sides',side,'in play',(o['set']>0).mean().round(2))
