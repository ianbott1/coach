import sys,glob
from PIL import Image
fs=sorted(sum([glob.glob(a) for a in sys.argv[2:]],[])); ims=[Image.open(f).convert('RGB') for f in fs]; W=900; ims=[i.resize((W,int(i.size[1]*W/i.size[0]))) for i in ims]; H=max(i.size[1] for i in ims); n=(len(ims)+1)//2
o=Image.new('RGB',(W*2,H*n)); [o.paste(im,((i%2)*W,(i//2)*H)) for i,im in enumerate(ims)]; o.save(sys.argv[1],quality=88); print(o.size,len(fs))
