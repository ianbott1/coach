"""python words.py <us|uk>: the lines whose words came out wrong, or that are unclear, flat to another voice, or too quiet a score -> <v>/again.json"""
import sys,os,json; sys.path.insert(0,os.path.expanduser('~/.cache/coach-voice/cast')); from norm import norm
import re
def same(t,h):   # the same words but for how a listener spells them
    def k(x):
        x=re.sub(r'(\d),(\d)',r'\1\2',x.lower()); x=re.sub(r'\b1\.0(\d)\b',r'one oh \1',x); x=re.sub(r'\b(\d+)(st|nd|rd|th)\b',lambda m:{'1':'first','2':'second','3':'third','4':'fourth'}.get(m[1]) if m[1] in '1234' else m[1],x); x=re.sub(r'(\d)-(\d)',r'\1 \2',x); x=re.sub(r'\bsixth\b','six',x); w=norm(x); return ''.join({'in':'and','for':'4','four':'4','to':'2','too':'2','two':'2','won':'1','one':'1','brake':'break','hi':'high','oh':'o'}.get(q,q) for q in w)
    return k(t)==k(h)
v=sys.argv[1]; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/'+v); D={}
for l in open('takes.jsonl'):
    r=json.loads(l)
    if 'z' in r: i=r['f'][2:12]; D[i]=max(D.get(i,(-99,{})),(r['z'],r),key=lambda x:x[0])
X=json.load(open('extra.json')) if os.path.exists('extra.json') else {}; H=json.load(open('heard.json')); J=json.load(open('jobs.json')); again={}; n={}
for j in J:
    if j['id'] not in D: continue
    r=D[j['id']][1]; t=j['ctx'] if '-c' in r['f'] else X[j['id']]['ctx'] if '-x' in r['f'] else j['iso']; w=[]
    if r['f'] in H and not same(t,H[r['f']]): w.append('words')
    if r['q']<.6: w.append('unclear')
    if r['like']<.45 and '-i' not in r['f']: w.append('voice')
    if r['u']<(2.4 if r['sec']<.45 else 3): w.append('score')
    if w: again[j['id']]=w; [n.__setitem__(x,n.get(x,0)+1) for x in w]; '-v' in sys.argv and print(w,j['key'],'|',t,'|',H.get(r['f'],''),r)
json.dump(again,open('again.json','w')); print(len(D),'picked; say again',len(again),n)
