# fs.py <shotdir> <t0> <t1> <n> <out> [fps=30] [w=384] [cols=5]
from PIL import Image,ImageDraw
import sys,os,glob
d0,a,b,n,o=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; fps=float(sys.argv[6]) if len(sys.argv)>6 else 30; w=int(sys.argv[7]) if len(sys.argv)>7 else 384; c=int(sys.argv[8]) if len(sys.argv)>8 else 5
F={int(os.path.basename(f)[:4]):f for f in glob.glob(d0+'/*.jpg')}; K=sorted(F); h=w*9//16
W=Image.new('RGB',(c*w,-(-n//c)*h)); d=ImageDraw.Draw(W)
for i in range(n):
    t=a+(b-a)*i/max(1,n-1); k=min(K,key=lambda q:abs(q-t*fps)); im=Image.open(F[k]).resize((w-2,h-2)); W.paste(im,(i%c*w,i//c*h)); d.text((i%c*w+4,i//c*h+4),f'{k/fps:.2f}',fill='red')
W.save(o,quality=86)
