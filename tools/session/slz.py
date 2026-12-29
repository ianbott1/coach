# slz.py <out> <folder>..: each at the second foot's landing, middle and lift, cropped at the feet
from PIL import Image,ImageDraw
import json,sys
S='/private/tmp/claude-501/s/085514742691/scratchpad'; F=sys.argv[2:]; LINE=48.8/2-(109.7/0.96/700)/2
W=Image.new('RGB',(4*480,len(F)*360)); d=ImageDraw.Draw(W)
for v,n in enumerate(F):
    R=[json.loads(l) for l in open(f'{S}/{n}/frames.jsonl')]; te=next(((r['i'],e[1]) for r in R for e in r['ev'] if e[0]=='toe'),None)
    if not te: print(n,'no toe'); continue
    best=[]
    for r in R[te[0]:te[0]+40]:
        m=r['men'].get(te[1]); sg=1 if m['z']>0 else -1
        for i,(a,b) in enumerate(m.get('sole',[])):
            g=LINE-sg*b[2]
            if b[1]<0.05 and -0.15<g<0.3: best.append((r['i'],i,round(g,2),r['own']==te[1]))
    if not best: print(n,'never down'); continue
    i0=best[0][1]; best=[b for b in best if b[1]==i0]; run=[best[0]]
    for b in best[1:]:
        if b[0]==run[-1][0]+1: run.append(b)
        else: break
    own=next((r['i'] for r in R if r['i']>te[0] and r['own']==te[1]),0)
    print(n,'caught',own-te[0],'down',run[0][0]-te[0],'to',run[-1][0]-te[0],'gap',run[0][2],run[-1][2])
    for j,i in enumerate([run[0][0]-4,run[0][0]+1,run[len(run)//2][0],run[-1][0]]):
        im=Image.open(f'{S}/{n}/{i:05d}.jpg'); w,h=im.size; W.paste(im.crop((w//4,h//6,w*3//4+w//8,h)).resize((478,int(478*(h*5/6)/(w*5/8)))),(j*480,v*360)); d.text((j*480+4,v*360+4),f'{n} {i-te[0]}',fill='yellow')
W.save(sys.argv[1],quality=88)
