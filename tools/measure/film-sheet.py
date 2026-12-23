"""Contact sheets of a film: film-sheet.py <dir> <out prefix> [first] [last] [every 1] [cols 6] [rows 6] [width 300]"""
import sys,glob,os
from PIL import Image,ImageDraw
a=sys.argv; d,o=a[1],a[2]; g=lambda i,v:int(a[i]) if len(a)>i else v
F=sorted(glob.glob(os.path.join(d,'[0-9]*.jpg'))); F=[f for f in F if g(3,0)<=int(os.path.basename(f)[:5])<=g(4,99999)][::g(5,1)]; C,R,W=g(6,6),g(7,6),g(8,300)
for s in range(0,len(F),C*R):
    I=[Image.open(f).convert('RGB') for f in F[s:s+C*R]]; H=int(W*I[0].height/I[0].width); S=Image.new('RGB',(C*W,((len(I)+C-1)//C)*H))
    for k,i in enumerate(I):
        S.paste(i.resize((W,H)),((k%C)*W,k//C*H)); ImageDraw.Draw(S).text(((k%C)*W+4,k//C*H+H-14),os.path.basename(F[s+k])[:5],fill=(255,255,0))
    n='%s-%02d.jpg'%(o,s//(C*R)); S.save(n,quality=80); print(n,len(I))
