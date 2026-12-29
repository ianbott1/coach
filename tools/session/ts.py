from PIL import Image,ImageDraw; import os,glob,sys
O=os.environ['S']+'/ov/'+sys.argv[1]+'/'; L=[]
for a in sys.argv[2:]:
    q,n=a.split(':'); n=int(n); f=sorted(glob.glob(O+q+'/*.jpg')); L+=[(q,f[int(k*(len(f)-1)/max(1,n-1))]) for k in range(n)]
W=Image.new('RGB',(4*480,-(-len(L)//4)*270)); d=ImageDraw.Draw(W)
for i,(q,f) in enumerate(L):
    W.paste(Image.open(f).resize((478,268)),((i%4)*480,(i//4)*270)); d.text(((i%4)*480+4,(i//4)*270+4),q+' '+os.path.basename(f)[:4],fill='red')
W.save(O+'s.jpg',quality=85)
