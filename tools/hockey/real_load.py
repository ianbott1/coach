"""One real game to ten steps a second: the puck, who has it, and every skater, in metres, home side attacking +x. Anonymous: no names, no ids kept."""
import json,sys,pickle,collections,numpy as np,pyarrow.parquet as pq
FT=.3048; D=sys.argv[1]+'/'
def load(g):
    ro=json.load(open(D+g+'-roster.json')); pos={p['player_id']:p['position'] for p in ro['players']}
    att={p['period']:(1 if p['home_attacks']=='+x' else -1) for p in ro['periods']}
    rd=lambda f,c:{k:np.array(v) for k,v in pq.read_table(D+g+'-'+f+'.parquet',columns=c).to_pydict().items()}
    T=pq.read_table(D+g+'-tracks.parquet').to_pydict(); tr={u:(r,s,bool(gl),pid) for u,r,s,gl,pid in zip(T['track_uid'],T['role'],T['team_side'],T['is_goalie'],T['player_id'])}
    P=rd('players',['segment','video_time_sec','period','track_uid','x_ft','y_ft']); K=rd('puck',['segment','video_time_sec','x_ft','y_ft','state']); O=rd('ownership',['segment','video_time_sec','control_entity_id','control_player_id','control_prob'])
    out=[]
    for s in np.unique(P['segment']):
        m=P['segment']==s; t=P['video_time_sec'][m]; pr=[q for q in P['period'][m] if q is not None]
        if not pr or t.max()-t.min()<8: continue
        sg=att.get(collections.Counter(pr).most_common(1)[0][0]); 
        if sg is None: continue
        t0=t.min(); G=np.arange(0,t.max()-t0,.1); N=len(G); uid=P['track_uid'][m]; X=P['x_ft'][m]*FT*sg; Y=P['y_ft'][m]*FT*sg
        men={}
        for u in np.unique(uid):
            r=tr.get(u)
            if not r or r[0]!='player' or r[1] is None: continue
            k=uid==u; tt=t[k]-t0
            if len(tt)<4: continue
            pid=r[3]; role='G' if r[2] or pos.get(pid)=='G' else {'D':'D','C':'C','L':'W','R':'W'}.get(pos.get(pid),'?')
            key=(r[1],pid if pid is not None and pid==pid else -u,role); men.setdefault(key,[]).append((tt,X[k],Y[k]))
        M=[]
        for (sd,_,role),L in men.items():
            tt=np.concatenate([a for a,_,_ in L]); o=np.argsort(tt); tt=tt[o]; x=np.concatenate([a for _,a,_ in L])[o]; y=np.concatenate([a for _,_,a in L])[o]; tt,i=np.unique(tt,return_index=True)
            q=np.full((N,2),np.nan); gx=np.interp(G,tt,x[i]); gy=np.interp(G,tt,y[i]); j=np.searchsorted(tt,G); ok=(j>0)&(j<len(tt)); gap=np.full(N,9.); gap[ok]=tt[j[ok]]-tt[j[ok]-1]; w=gap<1.6; q[w,0]=gx[w]; q[w,1]=gy[w]; M.append((0 if sd=='home' else 1,role,q.astype('f4'),(gap<.2)))
        k=(K['segment']==s)&np.array([v is not None for v in K['x_ft']]); pt=K['video_time_sec'][k]-t0; px=K['x_ft'][k].astype(float)*FT*sg; py=K['y_ft'][k].astype(float)*FT*sg; o=np.argsort(pt); pt,px,py=pt[o],px[o],py[o]; B=np.full((N,2),np.nan)
        if len(pt)>3:
            pt,i=np.unique(pt,return_index=True); j=np.clip(np.searchsorted(pt,G),1,len(pt)-1); gap=pt[j]-pt[j-1]; w=(gap<.8)&(G>=pt[0])&(G<=pt[-1]); B[w,0]=np.interp(G,pt,px[i])[w]; B[w,1]=np.interp(G,pt,py[i])[w]
        k=O['segment']==s; C=[None]*N; side={str(p['player_id']):(0 if p['team_side']=='home' else 1) for p in ro['players']}; rl={str(p['player_id']):p['position'] for p in ro['players']}
        for a,e in zip(O['video_time_sec'][k],O['control_entity_id'][k]):
            i=int(round((a-t0)*10))
            if 0<=i<N and e is not None: e=str(e); C[i]=e
        ids={}; c=np.full((N,3),-1,'i2')
        for i,e in enumerate(C):
            if e is None: continue
            sd=side.get(e); 
            if sd is None:
                continue
            c[i]=(sd,ids.setdefault(e,len(ids)),{'D':0,'C':1,'L':2,'R':2,'G':3}[rl[e]])
        out.append({'B':B.astype('f4'),'C':c,'M':M,'N':N})
    return out
if __name__=='__main__':
    g=sys.argv[3]; r=load(g); pickle.dump(r,open(sys.argv[2]+'/'+g+'.pkl','wb')); n=sum(q['N'] for q in r); print(g,len(r),'passages',n/600,'min, control known %.0f%%'%(100*np.mean(np.concatenate([q['C'][:,0]>=0 for q in r]))),'puck %.0f%%'%(100*np.mean(np.concatenate([~np.isnan(q['B'][:,0]) for q in r]))))
