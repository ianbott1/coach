"""Records the commentator (Chatterbox Turbo, MIT). Run from a folder holding rx.wav (keen) and rc.wav (calm), the voice it copies:
   python record.py <work folder with phrases.json, names.json, teams.json>. Stops and starts where it left off."""
import json,os,time,hashlib,resource,gc,torch,numpy as np,soundfile as sf,sys,copy
from chatterbox.tts_turbo import ChatterboxTurboTTS
S=sys.argv[1].rstrip('/')+'/'; hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]
for d in 'nl': os.makedirs(S+d,exist_ok=True)
m=ChatterboxTurboTTS.from_pretrained(device="mps"); C={}
for k in ("rx","rc"): m.prepare_conditionals(k+".wav"); C[k]=m.conds
sr=m.sr; h=int(sr*.01)
def say(t,k,seed):
    m.conds=C[k]; torch.manual_seed(seed); w=m.generate(t).squeeze(0).cpu().numpy(); gc.collect(); torch.mps.empty_cache(); say.n+=1
    if say.n>=LIMIT: say.full=True   # the memory it takes only grows (41 GB after five hours): it stops here and the shell starts it again where it left off
    return w
LIMIT=int(os.environ.get("BATCH","60")); say.n=0; say.full=False
def rest():
    if say.full: print("BATCH", round(torch.mps.driver_allocated_memory()/1e9,1), "GB", flush=True); os._exit(3)
def segs(w,gap,th):
    e=np.array([np.sqrt(np.mean(w[i:i+h]**2)+1e-12) for i in range(0,len(w)-h,h)]); on=e>np.percentile(e,97)*th; o=[]; i=0
    while i<len(on):
        if on[i]:
            j=i; g=0
            while j<len(on) and g<gap: g=0 if on[j] else g+1; j+=1
            o.append([i,j-g]); i=j
        else: i+=1
    return o
def pieces(w,k):
    for th in (.035,.06,.1):
        s=[x for x in segs(w,15,th) if x[1]-x[0]>=16]
        if len(s)==k and all(18<=x[1]-x[0]<=170 for x in s): return [w[max(0,(x[0]-3)*h):(x[1]+6)*h] for x in s]
def trim(w):
    s=segs(w,60,.03); return w[max(0,(s[0][0]-3)*h):(s[-1][1]+8)*h] if s else w
def spoken(x):
    x=x[2:] if x.startswith('R:') else x
    for a,b in (("NY ","New York "),("LA ","Los Angeles "),("St. ","Saint "),("A&M","A and M"),("Ga State","Georgia State"),("(OH)","of Ohio")): x=x.replace(a,b)
    for a,b in ((" Mich"," Michigan"),(" Tenn"," Tennessee"),(" Ky"," Kentucky"),(" Ill"," Illinois"),(" Car"," Carolina"),(" St"," State"),("Georgia South","Georgia Southern")):   # the short forms on the page, said in full
        if x.endswith(a): x=x[:-len(a)]+b
    return x
def many(L,d,tag,k="rc"):
    todo=[x for x in L if not os.path.exists(S+d+'/'+hid(x)+'.wav')]; q=[(todo[i:i+6],0) for i in range(0,len(todo),6)]; bad=[]; t0=time.time(); n=0
    while q:
        g,tr=q.pop(0); w=say(". ".join(spoken(x.split('|')[-1]) for x in g)+".",k,5+tr*17); P=pieces(w,len(g))
        if P:
            for x,a in zip(g,P): sf.write(S+d+'/'+hid(x)+'.wav',a,sr)
            rest()
            n+=len(g); print(tag,n,'of',len(todo),round(time.time()-t0),'s',flush=True)
        elif len(g)>1: z=(len(g)+1)//2; q.insert(0,(g[z:],tr+1)); q.insert(0,(g[:z],tr+1))
        elif tr<7: q.append((g,tr+1))
        else: bad.append(g[0])
    print('DONE',tag,n,'bad',bad,flush=True)
def lines(P):
    t0=time.time()
    for i,p in enumerate(P):
        f=S+'l/'+hid(p['t'])+'.wav'
        if os.path.exists(f): continue
        t=p['t'].rstrip(',')
        if t[1:2]==':': t=t[2:]   # whose line it is (R referee, A analyst, W host) is not said
        if t[-1] not in '.!?': t+='!' if p['e']>1 else '.'
        t=t[0].upper()+t[1:]; w=None; lim=0.5+0.11*len(t)
        for tr in range(5):
            a=trim(say(t,"rx" if p['e'] else "rc",11+tr*7+p.get('seed',0)))
            if w is None or len(a)<len(w): w=a
            if len(a)/sr<=lim: break
        sf.write(f,w,sr); rest()
        if i%10==0: print('line',i,'of',len(P),round(time.time()-t0),'s',flush=True)
    print('DONE lines',flush=True)
N=json.load(open(S+'names.json')); T=json.load(open(S+'teams.json')); P=json.load(open(S+'phrases.json'))
lines([p for p in P if not p['l']]); many([p['t'] for p in P if p['l']],'l','lists'); many(N[:900],'n','names'); many(['t|'+t for t in T],'n','teams'); many(N[900:],'n','names2')
