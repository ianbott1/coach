"""One row of pictures for each play of a film (22 December 2026): python3 tools/measure/film-plays.py <dir> <out.jpg> [cams field,near1,replay] [least pictures 7] [first play 0] [rows 7]"""
import json,sys,glob
from PIL import Image,ImageDraw
d,out=sys.argv[1:3]; cams=(sys.argv[3] if len(sys.argv)>3 else 'field,near1,replay').split(','); least,first,rows=[int(sys.argv[i]) if len(sys.argv)>i else v for i,v in ((4,7),(5,0),(6,7))]
R=[json.loads(l) for l in open(d+'/film.jsonl') if l.endswith('}\n')]; fs=sorted(glob.glob(d+'/*.jpg')); seg=[]; cur=[]
for r in R:
    if r['cam'] in cams: cur.append(r['i'])
    elif cur: seg.append(cur); cur=[]
pick=[s for s in seg if len(s)>=least][first:first+rows]; S=Image.new('RGB',(2520,len(pick)*224))
for a,s in enumerate(pick):
    for b in range(7):
        i=s[min(len(s)-1,round(b*(len(s)-1)/6))]; im=Image.open(fs[i]).resize((360,224)); ImageDraw.Draw(im).text((3,210),str(i),fill='yellow'); S.paste(im,(b*360,a*224))
S.save(out); print(len(seg),'plays',out)
