"""chk/bin/python press/table.py: every candidate: naturalness, pitch, accent, likeness -> press/table.json"""
import sys,glob,json,os; sys.path.insert(0,os.path.expanduser('~/.cache/coach-voice/audit')); sys.path.insert(0,'.')
import librosa; from measure import one; from score import score
T=json.load(open('press/table.json')) if os.path.exists('press/table.json') else {}
for f in sorted(glob.glob('press/ref/*.wav')):
    k=f[10:-4]
    if k in T: continue
    o=one(f); o.update(score(librosa.load(f,sr=16000)[0])); o['e']=o['e'].tolist(); o['acc']=dict(o['acc']); T[k]=o
json.dump(T,open('press/table.json','w'))
for k,o in sorted(T.items()): print(k.ljust(8),'mos',o['utmos'],'sig',o['sig'],'f0',o['f0'],'range',o['range'],o['sec'],'s',o['acc'])
