"""The analyst's and the host's recordings, packed into files of their own: python pack2.py <folder holding Aus Wus Auk Wuk> <out folder: a NEW one, copied by hand to voice/ after a look>
   Writes <out>/us/show.js, <out>/us/show-<sport>.js, <out>/show.js and <out>/show-soccer.js: voxLines({key: mp3}) and voxDur({key: seconds}). Never touches the commentator's files. Fails if a line has no recording."""
import sys,os,json
W,O=[a.rstrip('/')+'/' for a in sys.argv[1:3]]
if os.path.exists(O): sys.exit('the out folder has to be a new one')
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pack.py')).read(); ns={}; exec(src[:src.index('S,O=')],ns); exec(src[src.index('def mp3'):src.index('P=json.load')],ns)
hid=lambda s:ns['hashlib'].sha1(s.encode()).hexdigest()[:10]; F={}; miss=[]
for d in ('Aus','Wus','Auk','Wuk'):
    uk=d.endswith('uk')
    for p in json.load(open(W+d+'/phrases.json')):
        f=W+d+'/l/'+hid(p['t'])+'.wav'; sp=p['sp'][0]; name=('' if uk else 'us/')+('show' if sp in ('all','us','uk') else 'show-'+sp)
        if not os.path.exists(f): miss.append((d,p['t'])); continue
        F.setdefault(name,{})[p['t']]=ns['mp3'](f)
if miss: print(len(miss),'lines have no recording'); [print(' ',*m) for m in miss[:10]]; sys.exit(1)
os.makedirs(O+'us')
for n,L in sorted(F.items()):
    s='voxLines('+json.dumps({k:v[0] for k,v in L.items()},ensure_ascii=False)+');voxDur('+json.dumps({k:round(v[1],2) for k,v in L.items()},ensure_ascii=False)+')'; open(O+n+'.js','w').write(s); print(n,len(L),'lines',len(s)//1024,'KB',round(sum(v[1] for v in L.values())),'s')
