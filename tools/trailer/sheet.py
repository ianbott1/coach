import sys,os,glob; from PIL import Image,ImageDraw
N=os.environ['OV']+'/'+os.environ.get('T','t2')+'/'; out=sys.argv[1]; L=sys.argv[2:]; tw=int(os.environ.get('TW','200')); mx=int(os.environ.get('MX','12')); th=tw*9//16
rows=[]
for d in L:
    F=sorted(glob.glob(N+d+'/*.jpg')); 
    for k in range(0,len(F),mx): rows.append((d if k==0 else '',k,F[k:k+mx]))
W=Image.new('RGB',(mx*tw,len(rows)*th)); D=ImageDraw.Draw(W)
for r,(d,k,F) in enumerate(rows):
    for c,f in enumerate(F): W.paste(Image.open(f).resize((tw-1,th-1)),(c*tw,r*th)); D.text((c*tw+3,r*th+th-13),str(k+c),fill='yellow')
    D.text((3,r*th+2),d,fill='red')
W.save(N+out,quality=88)
