from PIL import Image,ImageDraw; import os,glob,sys
O=os.environ['S']+'/ov/'+sys.argv[1]+'/'; out=sys.argv[2]; L=[]
for q in sys.argv[3:]: L+=[(q,f) for f in sorted(glob.glob(O+q+'/*.jpg'))]
C=6; W=Image.new('RGB',(C*320,-(-len(L)//C)*180)); d=ImageDraw.Draw(W)
for i,(q,f) in enumerate(L):
    W.paste(Image.open(f).resize((318,178)),((i%C)*320,(i//C)*180)); d.text(((i%C)*320+4,(i//C)*180+4),q+' %.2f'%(int(os.path.basename(f)[:4])/60),fill='red')
W.save(O+out,quality=85); print(W.size)
