"""v/bin/python heard.py <wavs> -> <wav>.json : text and word times by whisper"""
import sys,json,os,librosa,mlx_whisper
for f in sys.argv[1:]:
    if os.path.exists(f+'.json'): continue
    r=mlx_whisper.transcribe(librosa.load(f,sr=16000)[0],path_or_hf_repo='mlx-community/whisper-small.en-mlx',condition_on_previous_text=False,word_timestamps=True)
    json.dump({'text':r['text'].strip(),'words':[[w['word'].strip(' .,!?').lower(),float(w['start']),float(w['end'])] for s in r['segments'] for w in s['words']]},open(f+'.json','w'))
