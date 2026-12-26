"""Real basketball for the two basketball games, step 1 of 3: one game's tracks, ten men and the ball at 25 pictures a second, as an .npz.
   The data: SkillCorner Open Data, github.com/SkillCorner/opendata-basketball, commit 4bbed2e35e8fdd2cf083e8c8b280b3e5381a2c66 (MIT, Copyright (c) 2026 SkillCorner), ten games. In <root>: a folder a game with
   game_data.json, dynamic_events.json and tracking_data.jsonl.gz, an empty folder npz, and a file SHA with the commit.
     python -I tools/basketball/load.py <root> <game>          then trips.py, then bake_real.py"""
import sys,gzip,json,numpy as np
root,g=sys.argv[1],sys.argv[2]
ids=[{},{}]; T=[];P=[];V=[];B=[]
with gzip.open(f'{root}/{g}/tracking_data.jsonl.gz','rt') as f:
    for line in f:
        d=json.loads(line)
        h,a=d['homePlayers'],d['awayPlayers']
        if len(h)!=5 or len(a)!=5 or not d.get('ball') or 'xyz' not in d['ball']: continue
        r=[]
        for p in h+a: r.append([p['xyz'][0],p['xyz'][1],p['isDetected'],p['playerId'],p['speed'] or 0])
        T.append([d['frameIdx'],d['period'],d['gameClock'] if d['gameClock'] is not None else -1,1 if d['gameClockStopped'] else 0,d['shotClock'] if d['shotClock'] is not None else -1])
        P.append(r); b=d['ball']; B.append(b['xyz'][:3]+[b['isDetected']])
np.savez_compressed(f'{root}/npz/{g}.npz',T=np.array(T,float),P=np.array(P,np.float64),B=np.array(B,float))
print(g,len(T),'frames',round(len(T)/25/60,1),'min','clock running',round(np.mean(np.array(T)[:,3]==0),2),'seen',round(np.array(P)[:,:,2].mean(),2))
