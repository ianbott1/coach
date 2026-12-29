import sys,glob
from PIL import Image
out,root,a,step,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); K=sys.argv[6:]
W=Image.new('RGB',(n*300,len(K)*230))
for j,k in enumerate(K):
    F=sorted(glob.glob('%s/%s/*.jpg'%(root,k)))
    for i in range(n):
        im=Image.open(F[min(len(F)-1,a+i*step)]); w,h=im.size; im=im.crop((int(w*.2),int(h*.05),int(w*.8),int(h*.97)))
        W.paste(im.resize((298,228)),(i*300,j*230))
W.save(out,quality=92)
