#!/usr/bin/env python3
"""The crowds in the games: cuts the stretches used out of the recordings and writes src/<sport>/97_crowddata.js.

    python3 -I tools/crowd-cut.py <folder of wav files, 32 kHz mono> <folder holding the lameenc package>

Every recording is from freesound.org under Creative Commons 0 (public domain; each licence read on its own page, 23 December 2026):
    soccer2  829454  CRWDReac-SOCCER, Millerntor stadium crowd reaction
    hockey1  398258  Madison Square Garden, New York Rangers atmosphere, 2010
    hockey2  706497  Rogers Arena, NHL game atmosphere
    bball1   412160  Fans at basketball game (crowd)
    base2    691975  Crowd and field noise before and during a home run at an MLB game
"""
import sys, os, base64
sys.path.insert(0, sys.argv[2])
import numpy as np, lameenc
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUT = {   # sport: (the house between plays: file, from, seconds), (the roar, from just before it breaks)
    "soccer":     (("soccer2", 4.5, 12.5), ("soccer2", 158.3, 7.5)),
    "football":   (("soccer2", 23.0, 12.5), ("soccer2", 91.3, 7.5)),
    "hockey":     (("hockey2", 31.0, 12.5), ("hockey1", 26.6, 7.5)),
    "basketball": (("bball1", 7.0, 12.5), ("bball1", 102.8, 7.5)),
    "baseball":   (("base2", 1.5, 11.8), ("base2", 13.8, 8.5)),
}
R = 24000
def cut(f, a, n):
    r, x = wavfile.read(os.path.join(sys.argv[1], f + ".wav")); x = x[int(a*r):int((a+n)*r)].astype(float)/32768
    x = sosfilt(butter(4, 160, "hp", fs=r, output="sos"), x)          # the rumble of air handling and wind on the microphone
    x = resample_poly(x, 3, 4); assert r == 32000
    x *= 0.12/np.sqrt((x**2).mean()); return np.tanh(x*1.0)            # one loudness for all of them, the peaks eased
def mp3(x, kb):
    e = lameenc.Encoder(); e.set_bit_rate(kb); e.set_in_sample_rate(R); e.set_out_sample_rate(R); e.set_channels(1); e.set_quality(2); e.silence()
    return bytes(e.encode((np.clip(x, -1, 1)*32767).astype("<i2").tobytes()) + e.flush())
for sp, (t, g) in CUT.items():
    a, b = mp3(cut(*t), 40), mp3(cut(*g), 48); p = os.path.join(HERE, "src", sp, "97_crowddata.js")
    open(p, "w").write("/* the crowd: real recordings, public domain (CC0); what they are and how they were cut: tools/crowd-cut.py */\nconst CROWD_SND={talk:\"%s\",roar:\"%s\"};\n" % (base64.b64encode(a).decode(), base64.b64encode(b).decode()))
    print(sp, len(a), len(b), "file", os.path.getsize(p))
