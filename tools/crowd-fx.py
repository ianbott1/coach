#!/usr/bin/env python3
"""What a crowd does at a moment: an "ooh", a groan, a boo, applause. Writes src/core/97_crowdfx.js.

    python3 -I tools/crowd-fx.py <folder of wav files, 24 kHz mono> <folder holding the lameenc package>

Every recording is from freesound.org under Creative Commons 0 (public domain; each licence read on its own page, 28 December 2026):
    264499  Crowd Ooohs and Ahhhs in Excitement   (three "oohs", three "ahhs", a few people each)
    264378  crowd booing                          (at a sports event)
    221568  cheering and clapping crowd 1         (a school gymnasium)
A few people make a ground full by being laid over themselves, each time a touch higher or lower, sooner or later, and further off; then the room they are in.
"""
import sys, os, base64
sys.path.insert(0, sys.argv[2])
import numpy as np, lameenc
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = 24000; G = np.random.default_rng(7)
def rd(f, a, b):
    r, x = wavfile.read(os.path.join(sys.argv[1], f + ".wav")); assert r == R; x = x[int(a*r):int(b*r)].astype(float)/32768
    x = sosfilt(butter(3, 110, "hp", fs=r, output="sos"), x); n = int(0.03*r); x[:n] *= np.linspace(0, 1, n); n = int(0.12*r); x[-n:] *= np.linspace(1, 0, n); return x/np.sqrt((x**2).mean())
def many(L, secs, num, lo, hi, late):
    o = np.zeros(int(secs*R))
    for c in range(num):
        v, k = L[c % len(L)], G.uniform(lo, hi); q = np.interp(np.arange(0, len(v)-1, k), np.arange(len(v)), v); at = int(late*G.random()**1.4*R); far = G.uniform(0.25, 1); q = sosfilt(butter(1, 1500+5000*far, "lp", fs=R, output="sos"), q)*far
        m = min(len(q), len(o)-at); o[at:at+m] += q[:m]
    return o
def room(x, secs, wet):
    n = int(secs*R); h = G.standard_normal(n)*np.exp(-6.9*np.arange(n)/n); h = sosfilt(butter(2, 3800, "lp", fs=R, output="sos"), h); h /= np.sqrt((h**2).sum()); y = fftconvolve(x, h)[:len(x)]; return x/np.sqrt((x**2).mean())+wet*y/np.sqrt((y**2).mean())
def out(x, fade):
    n = int(fade*R); x[-n:] *= np.linspace(1, 0, n)**1.5; x *= 0.14/np.sqrt((x**2).mean()); return np.tanh(x)
def mp3(x, kb):
    e = lameenc.Encoder(); e.set_bit_rate(kb); e.set_in_sample_rate(R); e.set_out_sample_rate(R); e.set_channels(1); e.set_quality(2); e.silence()
    return bytes(e.encode((np.clip(x, -1, 1)*32767).astype("<i2").tobytes()) + e.flush())
A = "264499"; oo = [rd(A, 0.02, 1.6), rd(A, 6.02, 7.6), rd(A, 11.25, 13.0)]; ah = [rd(A, 2.25, 4.25), rd(A, 8.35, 9.9), rd(A, 14.05, 15.9)]
bo = [rd("264378", a, a+5.2) for a in (1.2, 2.6, 4.1)]; cl = [rd("221568", 4.2, 9.8), rd("221568", 5.4, 10.8)]
FX = {"ooh": (out(room(many(oo, 2.1, 42, 0.8, 1.16, 0.16), 0.9, 0.55), 0.5), 40), "aww": (out(room(many(ah, 2.6, 42, 0.72, 0.98, 0.22), 0.9, 0.55), 0.7), 40),
      "boo": (out(room(many(bo, 5.6, 9, 0.88, 1.1, 0.45), 0.9, 0.5), 1.2), 40), "app": (out(room(many(cl, 5.2, 7, 0.94, 1.07, 0.2), 0.7, 0.35), 1.4), 48)}
D = {k: mp3(x, kb) for k, (x, kb) in FX.items()}
if len(sys.argv) > 3: [wavfile.write(os.path.join(sys.argv[3], k+".wav"), R, (x*32767).astype("<i2")) for k, (x, _) in FX.items()]
p = os.path.join(HERE, "src", "core", "97_crowdfx.js")
open(p, "w").write("/* what a crowd does at a moment: real recordings, public domain (CC0); what they are and how they were made: tools/crowd-fx.py */\nconst CROWD_FX={%s};\n" % ",".join('%s:"%s"' % (k, base64.b64encode(v).decode()) for k, v in D.items()))
print({k: len(v) for k, v in D.items()}, "file", os.path.getsize(p))
