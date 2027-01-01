"""every made voice: likeness between people, pitch, accent -> pool.json"""
import sys,glob,json,os,numpy as np,torch,librosa; from measure import one,EC,snap; from vowels import one as vow
L=EC.from_hparams(source=snap('models--speechbrain--lang-id-voxlingua107-ecapa'),savedir='mdl/lang'); D=json.load(open('pool.json')) if os.path.exists('pool.json') else {}
for f in sorted(glob.glob('ref/*.wav')):
    r=f[4:-4]
    if r in D or not os.path.exists(f+'.json'): continue
    o=one(f); p=L.classify_batch(torch.tensor(librosa.load(f,sr=16000)[0])[None])[0].squeeze().exp(); ix=L.hparams.label_encoder; es=float(p[[i for i,l in ix.ind2lab.items() if l.startswith('es')][0]])
    o['e']=o['e'].tolist(); o['acc']=dict(o['acc']); o['es']=round(es,3); o['glide']=vow(f)[0]; D[r]=o
json.dump(D,open('pool.json','w'))
for r,o in sorted(D.items()): print(r.ljust(12),o['sec'],'f0',o['f0'],'sd',o['sd'],o['acc'],'es',o['es'],'glide',o['glide'])
