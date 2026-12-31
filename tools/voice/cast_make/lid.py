import sys,torch,librosa; from measure import EC,snap,one
L=EC.from_hparams(source=snap('models--speechbrain--lang-id-voxlingua107-ecapa'),savedir='mdl/lang'); I={v.split(':')[0]:k for k,v in L.hparams.label_encoder.ind2lab.items()}
for f in sys.argv[1:]:
    p=L.classify_batch(torch.tensor(librosa.load(f,sr=16000)[0])[None])[0].squeeze(); p=p-p.exp().sum().log(); o=one(f)
    print(f.split('/')[-1].ljust(16),'es',round(float(p[I['es']]),1),'en',round(float(p[I['en']]),1),'cy/other max',round(float(max(p[I[x]] for x in('de','fr','nl','cy'))),1),'f0',o['f0'],o['acc'])
