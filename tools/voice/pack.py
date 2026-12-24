"""The recordings, evened out and packed for the pages: python pack.py <work folder> <out folder: voice/ for soccer, voice/us/ for the rest> <sports, commas> (needs numpy, soundfile, lameenc)"""
import sys,os,json,hashlib,base64,numpy as np,soundfile as sf,lameenc
S,O=[a.rstrip('/')+'/' for a in sys.argv[1:3]]; hid=lambda s:hashlib.sha1(s.encode()).hexdigest()[:10]
def fn(s):   # the page's voxHash
    h,g=0x811c9dc5,0x1234567; u=s.encode('utf-16-le')
    for i in range(0,len(u),2):
        c=u[i]|u[i+1]<<8; h=((h^c)*16777619)&0xffffffff; g=((g^(c+i//2*7))*2246822519)&0xffffffff
    return f"{h:08x}{g>>24:02x}"
def mp3(f):
    w,sr=sf.read(f,dtype='float32'); e=np.sqrt(np.mean(w[np.abs(w)>np.abs(w).max()*.05]**2)+1e-9); w=np.tanh(w*(.16/e))*.95; n=int(sr*.006); w[:n]*=np.linspace(0,1,n); w[-n:]*=np.linspace(1,0,n)
    c=lameenc.Encoder(); c.set_bit_rate(32); c.set_in_sample_rate(sr); c.set_channels(1); c.set_quality(2); return base64.b64encode(bytes(c.encode((w*32767).astype('<i2').tobytes())+c.flush())).decode(),len(w)/sr
P=json.load(open(S+'phrases.json')); os.makedirs(O+'n',exist_ok=True); D={}; tot={}
for sp in sys.argv[3].split(','):
    o={}
    for p in P:
        f=S+'l/'+hid(p['t'])+'.wav'
        if (sp in p['sp'] or 'all' in p['sp'] and sp!='ref') and os.path.exists(f): o[p['t']],D[p['t']]=mp3(f)
    s='voxLines('+json.dumps(o,ensure_ascii=False)+')'; open(O+f'lines-{sp}.js','w').write(s); tot[sp]=(len(o),len(s)//1024)
n=b=0
for x in json.load(open(S+'names.json'))+['t|'+t for t in json.load(open(S+'teams.json'))]:
    f=S+'n/'+hid(x)+'.wav'
    if os.path.exists(f): a,D['~'+x]=mp3(f); s=f'voxName("{fn(x)}","{a}")'; open(O+'n/'+fn(x)+'.js','w').write(s); n+=1; b+=len(s)
json.dump(D,open(S+'dur.json','w')); print(tot,'names',n,b//1024,'KB')
