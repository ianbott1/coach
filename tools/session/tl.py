import sys,os
from PIL import Image
out,W,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]; T=[]
for f in fs:
    im=Image.open(f); w,h=im.size; im=im.crop((int(w*0.12),0,int(w*0.88),int(h*0.98))); T.append(im.resize((W,int(W*im.size[1]/im.size[0]))))
h=T[0].size[1]; o=Image.new('RGB',(W*n,h*((len(T)+n-1)//n)))
for i,t in enumerate(T): o.paste(t,((i%n)*W,(i//n)*h))
o.save(out,quality=88); print(o.size)
