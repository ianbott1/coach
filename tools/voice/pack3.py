"""The desk's recordings, one file for each game with its own two voices: python pack3.py <folder holding nfl-W nfl-A ... each with phrases.json and l/> <out folder: a NEW one, copied by hand to voice/ after a look>
   Writes <out>/us/desk-<league>.js and <out>/desk-epl.js: voxLines({key: mp3}) and voxDur({key: seconds}). Fails if a line has no recording."""
import sys,os,json
W,O=[a.rstrip('/')+'/' for a in sys.argv[1:3]]
if os.path.exists(O): sys.exit('the out folder has to be a new one')
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pack.py')).read(); ns={}; exec(src[:src.index('S,O=')],ns); exec(src[src.index('def mp3'):src.index('P=json.load')],ns)
hid=lambda s:ns['hashlib'].sha1(s.encode()).hexdigest()[:10]; F={}; miss=[]
for lg in ('nfl','cfb','nba','ncaab','nhl','mlb','epl'):
    for v in 'WA':
        for p in json.load(open(f'{W}{lg}-{v}/phrases.json')):
            f=f'{W}{lg}-{v}/l/'+hid(p['t'])+'.wav'
            if os.path.exists(f): F.setdefault(lg,{})[p['t']]=ns['mp3'](f)
            else: miss.append((lg,p['t']))
if miss: print(len(miss),'lines have no recording'); [print(' ',*m) for m in miss[:10]]; sys.exit(1)
os.makedirs(O+'us')
for lg,L in F.items():
    s='voxLines('+json.dumps({k:v[0] for k,v in L.items()},ensure_ascii=False)+');voxDur('+json.dumps({k:round(v[1],2) for k,v in L.items()},ensure_ascii=False)+')'
    open(O+('' if lg=='epl' else 'us/')+f'desk-{lg}.js','w').write(s); print(lg,len(L),'lines',len(s)//1024,'KB',round(sum(v[1] for v in L.values())),'s')
