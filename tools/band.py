#!/usr/bin/env python3
"""The college bands' music. Writes band/*.mp3 (played by src/core/97_band.js).

    python3 -I tools/band.py <folder of recordings> <out folder> [only these, comma separated]

The tunes, the harmony and the drum parts are written here, for these games: none of them is any school's song.
The players are recordings of single notes from "VS Chamber Orchestra: Community Edition" (Sam Gossner and Simon Dalzell,
github.com/sgossner/VSCO-2-CE), Creative Commons 0 (public domain; its LICENSE file read 28 December 2026): trumpet, tenor
trombone, horn, tuba, clarinet, piccolo, glockenspiel, marching snare, tenor and bass drums, clash cymbals.
A section is one player laid over himself, a touch early or late and a touch sharp or flat each time.
"""
import sys, os, re, glob, random
import numpy as np, lameenc, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
R = 44100; G = random.Random(5); N = np.random.default_rng(5); PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def midi(s):
    m = re.fullmatch(r'([A-G])([s#b]?)(-?\d)', s); return 12*(int(m[3])+1)+PC[m[1]]+{'s': 1, '#': 1, 'b': -1, '': 0}[m[2]]
def load(f):
    x, r = sf.read(f, always_2d=True); x = x.mean(1); x = resample_poly(x, R, r) if r != R else x
    e = np.abs(x); t = np.max(e)*0.06; i = int(np.argmax(e > t)); x = x[max(0, i-int(.004*R)):]; return x/np.max(np.abs(x))
def pitch(x, near):
    """the octave the recording really is in (libraries count octaves differently): the strongest comb among the octaves of the name on the file"""
    y = x[int(.08*R):int(.08*R)+16384]; y = y*np.hanning(len(y)); S = np.abs(np.fft.rfft(y, 1 << 17)); best = None
    for o in (-12, 0, 12, 24):
        f = 440*2**((near+o-69)/12)
        if f < 27: continue
        s = sum(S[int(f*h*(1 << 17)/R)-6:int(f*h*(1 << 17)/R)+7].max()/h**.35 for h in range(1, 9) if f*h < 9000); odd = sum(S[int(f*h*(1 << 17)/R)-6:int(f*h*(1 << 17)/R)+7].max() for h in (1, 3, 5) if f*h < 20000); s += odd*.6
        if best is None or s > best[0]: best = (s, near+o)
    return best[1]
class Inst:
    def __init__(s, pat, rng):
        s.k = {}; off = []; L = []
        for f in sorted(glob.glob(os.path.join(SRC, pat))):
            m = re.search(r'_([A-G]s?\d)[_.]', os.path.basename(f)[os.path.basename(f).index('__'):]); 
            if m: x = load(f); n = midi(m[1]); L.append((n, x)); off.append(pitch(x, n)-n)
        o = max(set(off), key=off.count); s.off = o
        for n, x in L: s.k.setdefault(n+o, []).append(x)
        s.rng = rng
    def note(s, m, cents=0):
        k = min(s.k, key=lambda q: abs(q-m)); x = G.choice(s.k[k]); r = 2**((m-k+cents/100)/12)
        return x if abs(r-1) < 1e-4 else np.interp(np.arange(0, len(x)-1, r), np.arange(len(x)), x)
I = {}
def inst():
    for k, (a, b) in dict(tpt=('Brass_Trumpet_sus__*', 'Brass_Trumpet_stac__*'), tbn=('Brass_TenorTrombone_sus__*', 'Brass_TenorTrombone_stac__*'), hn=('Brass_FHorn_sus__*', 'Brass_FHorn_stac__*'), tba=('Brass_Tuba_sus__*', 'Brass_Tuba_stac__*'), cl=('Woodwinds_Clarinet_susLong__*', 'Woodwinds_Clarinet_stac__*'), pic=('Woodwinds_Piccolo_Sus__*', 'Woodwinds_Piccolo_Stac__*')).items():
        I[k] = (Inst(a, 0), Inst(b, 0)); print(k, 'long', sorted(I[k][0].k), 'short', sorted(I[k][1].k), 'octave', I[k][0].off, I[k][1].off)
    I['glk'] = (Inst('Percussion_Glock__*', 0),)*2
    d = lambda p: [load(f) for f in sorted(glob.glob(os.path.join(SRC, p)))]
    I['sn'] = d('*drum3_marching__snare3_f_*')+d('*drum3_marching__snare3_fff*'); I['sg'] = d('*drum3_marching__snare3_mp*')+d('*drum3_marching__snare3_p_*'); I['rs'] = d('*drum3_marching__snare3_rimshot*'); I['ck'] = d('*snare3_click*')
    I['bd'] = d('*bass__bdrum_f_*')+d('*bass__bdrum_ff_*'); I['bm'] = d('*bdrum_muted_ff*'); I['th'] = d('*tenorH_f_*')+d('*tenorH_ff_*'); I['tl'] = d('*tenor_lower__tenor_f_*')+d('*tenor_lower__tenor_ff_*'); I['cy'] = d('*clash__crash_hit_ff_loose*')+d('*clash__crash_hit_fff*'); I['ct'] = d('*clash__crash_hit_ff_*tight*')
class Mix:
    def __init__(s, secs): s.x = np.zeros((int(secs*R), 2))
    def add(s, y, t, g, pan):
        i = int(t*R); n = min(len(y), len(s.x)-i)
        if i < 0 or n <= 0: return
        s.x[i:i+n, 0] += y[:n]*g*np.cos((pan+1)*np.pi/4); s.x[i:i+n, 1] += y[:n]*g*np.sin((pan+1)*np.pi/4)
def section(M, k, m, t, d, g, pan, men, wide=.35):
    """men players on one note, d seconds long"""
    for i in range(men):
        lo, sh = I[k]; short = d < .24; y = (sh if short else lo).note(m, G.gauss(0, 7)); n = int((d*(1.0 if short else .94)+.05)*R); y = y[:n].copy(); a = int(.006*R); e = int(min(.07, d*.35)*R)
        if len(y) < 200: continue
        y[:a] *= np.linspace(0, 1, a); e = min(e, len(y)); y[-e:] *= np.linspace(1, 0, e)**1.4
        if not short: q = np.linspace(0, len(y)/R, len(y)); y *= .82+.28*np.exp(-q/.13)
        M.add(y, max(0, t+G.gauss(0, .009)), g/men**.62*G.uniform(.85, 1.1), pan+wide*(i/(max(1, men-1))-.5))
def hit(M, k, t, g, pan=0, men=1, wide=.5, late=.004, cut=None):
    for i in range(men):
        y = G.choice(I[k]); r = G.uniform(.97, 1.03); y = np.interp(np.arange(0, len(y)-1, r), np.arange(len(y)), y)
        if cut: n = min(len(y), int(cut*R)); y = y[:n]*np.linspace(1, 0, n)**.7
        M.add(y, max(0, t+G.gauss(0, late)), g/men**.6, pan+wide*(i/(max(1, men-1))-.5))
CH = {'C': (0, 4, 7), 'Cm': (0, 3, 7), 'D7': (2, 6, 9, 0), 'Dm': (2, 5, 9), 'Eb': (3, 7, 10), 'E7': (4, 8, 11, 2), 'Em': (4, 7, 11), 'F': (5, 9, 0), 'Fm': (5, 8, 0), 'G': (7, 11, 2), 'G7': (7, 11, 2, 5), 'Ab': (8, 0, 3), 'A7': (9, 1, 4, 7), 'Am': (9, 0, 4), 'Bb': (10, 2, 5), 'C7': (0, 4, 7, 10)}
def tune(s):
    """bars split by |, a chord then notes: C: G4/1.5 C5/.5"""
    B = []
    for b in s.strip().split('|'):
        c, n = b.split(':'); L = []; t = 0
        for q in n.split(): p, d = q.split('/'); d = float(d); L.append((t, None if p == 'r' else midi(p), d)); t += d
        assert abs(t-4) < 1e-6, (b, t); c = c.strip()
        for a, m, d in L:
            if m is not None and a in (0, 2) and d >= 1 and m % 12 not in CH[c]: print('   not in the chord:', b, m % 12)
        B.append((c, L))
    return B
def chordin(c, lo, hi): return sorted(m for m in range(lo, hi+1) if m % 12 in CH[c])
SONG = {
 'fight1': (0, 150, "C: G4/1.5 C5/.5 E5/1 G5/1 | C: G5/3 E5/1 | G7: F5/1 D5/1 B4/1 D5/1 | C: E5/3 r/1 | F: A5/1.5 F5/.5 A5/1 C6/1 | C: G5/3 E5/1 | D7: F#5/1 E5/1 D5/1 F#5/1 | G7: G5/3 G4/1 | C: C5/1 C5/1 E5/1 G5/1 | C: C6/3 G5/1 | E7: B5/1 G#5/1 E5/1 G#5/1 | Am: A5/3 A5/1 | F: A5/1 G5/1 F5/1 A5/1 | C: G5/2 E5/2 | G7: D5/1 E5/1 F5/1 B5/1 | C: C6/3 r/1"),
 'fight2': (-2, 158, "C: E5/1 E5/.5 F5/.5 G5/2 | G7: F5/1 F5/.5 E5/.5 D5/2 | C: C5/.5 D5/.5 E5/1 G4/1 C5/1 | G: D5/3 r/1 | C: E5/1 E5/.5 F5/.5 G5/2 | F: A5/1 A5/.5 B5/.5 C6/2 | G7: B5/.5 A5/.5 G5/1 F5/1 D5/1 | C: C5/3 r/1 | F: A5/2 A5/1 C6/1 | C: G5/2 E5/2 | G7: F5/1 E5/1 D5/1 F5/1 | C: E5/3 C5/1 | F: A5/2 C6/2 | D7: C6/1 A5/1 F#5/2 | G7: G5/1 A5/1 B5/1 D5/1 | C: C6/3 r/1"),
 'fight3': (0, 144, "Cm: C5/2 G4/1 C5/1 | Cm: Eb5/2 D5/1 C5/1 | Fm: F5/2 Eb5/1 F5/1 | G: D5/3 G4/1 | Cm: C5/1 D5/1 Eb5/1 F5/1 | Ab: Ab5/2 Eb5/2 | G7: F5/1 D5/1 B4/1 D5/1 | Cm: C5/3 r/1 | Eb: G5/2 Eb5/1 G5/1 | Bb: F5/3 D5/1 | Ab: Eb5/1 C5/1 Eb5/1 Ab5/1 | G: G5/3 G5/1 | Cm: C6/2 G5/1 Eb5/1 | Fm: F5/1 Ab5/1 C6/1 Ab5/1 | G7: G5/2 B4/1 D5/1 | C: C5/1 E5/1 G5/1 C6/1"),
 'fight4': (1, 146, "C: G5/3 E5/1 | Am: C5/3 E5/1 | F: A5/2 F5/1 A5/1 | G: D5/3 r/1 | C: E5/2 G5/2 | E7: G#5/2 B5/2 | Am: C6/2 A5/1 E5/1 | D7: F#5/2 A5/2 | G7: G5/1 G5/1 F5/1 D5/1 | C: E5/3 C5/1 | F: F5/1 A5/1 C6/2 | C: G5/3 E5/1 | F: A5/2 F5/2 | C: G5/2 C5/2 | G7: D5/1 F5/1 B4/1 D5/1 | C: C5/3 r/1"),
 'fight5': (-1, 162, "C: C5/.5 C5/.5 C5/1 E5/1 C5/1 | C: G5/1 E5/1 G5/2 | F: A5/.5 A5/.5 A5/1 F5/1 A5/1 | C: G5/3 r/1 | G7: F5/.5 F5/.5 F5/1 D5/1 B4/1 | C: E5/1 C5/1 G4/2 | D7: A4/1 D5/1 F#5/1 A5/1 | G: G5/3 r/1 | Am: A5/1 E5/1 C5/1 E5/1 | Em: G5/2 B4/2 | F: F5/1 G5/1 A5/1 C6/1 | C: G5/3 C5/1 | F: A5/1 C6/1 A5/1 F5/1 | C: E5/1 G5/1 C6/2 | G7: B5/1 D5/1 G5/1 F5/1 | C: E5/1 r/1 C6/2"),
 'fight6': (2, 152, "C: C5/1 G4/1 C5/1 D5/1 | C: E5/2 C5/2 | F: F5/1 C5/1 F5/1 G5/1 | F: A5/3 r/1 | G7: B5/1 B5/.5 A5/.5 G5/1 F5/1 | C: E5/1 G5/1 E5/1 C5/1 | Dm: D5/2 F5/1 A5/1 | G: G5/3 r/1 | C7: G5/1.5 A5/.5 Bb5/1 G5/1 | F: A5/3 F5/1 | Fm: Ab5/1.5 Bb5/.5 C6/1 Ab5/1 | C: G5/3 E5/1 | A7: E5/1 E5/1 C#5/1 E5/1 | D7: F#5/2 A5/2 | G7: G5/1 F5/1 D5/1 B4/1 | C: C5/1 r/1 C6/2")}
def drums(M, t0, b, bars, last, big):
    """the line under a march: bass drum on the beat, cymbals after it, the snares all the way through"""
    for i in range(bars):
        dy = .55 if 8 <= i < 12 else 1.1 if i >= 12 else .95
        for q in range(4):
            t = t0+(i*4+q)*b; hit(M, 'bd' if q % 2 == 0 else 'bm', t, (.62 if q % 2 == 0 else .4)*dy, 0, 2, .2, cut=.42)
            if q % 2: hit(M, 'ct', t, .13, .1, 2, .4, cut=.35)
            P = [(0, 1), (.25, 0), (.5, 0), (.75, 0)] if (i+q) % 4 != 3 else [(0, 0), (.25, 0), (.5, 1), (.75, 0)]
            for f, a in P: hit(M, 'sn' if a else 'sg', t+f*b, (.62 if a else .26)*dy, 0, 5, .9, .005, .25)
            if q in (1, 3): hit(M, 'th', t+.5*b, .16, .3, 2, .2, cut=.3)
        if i % 4 == 0: hit(M, 'cy', t0+i*4*b, .34, -.1, 2, .5, cut=2.0)
        if i % 4 == 3 and i < bars-1:
            for f in np.arange(2, 4, .25): hit(M, 'th' if f < 3 else 'tl', t0+(i*4+f)*b, .3+.08*(f-2), .3-.3*(f-2), 2, .3, cut=.35)
def roll(M, t, d, g):
    n = int(d*26)
    for i in range(n): hit(M, 'sg', t+i*d/n, g*(.35+.65*i/n), 0, 4, .9, .004, .16)
def march(name):
    key, bpm, s = SONG[name]; B = tune(s); b = 60/bpm; bars = len(B); t0 = b*4+.05; end = t0+bars*4*b; M = Mix(end+2.4)
    c0 = B[0][0]; roll(M, .05, b*2, .4); L = chordin('G7', 67+key-key, 79)   # two beats of drums, then the brass come in on the dominant
    for q, (o, n) in enumerate([(2, 55), (2.5, 59), (3, 62), (3.5, 65)]):
        for k, u, g, p in (('tpt', 12, .5, -.3), ('tbn', 0, .5, .35), ('hn', 0, .3, .1)): section(M, k, n+u+key, .05+o*b, b*.45, g, p, 3)
    for i, (c, L) in enumerate(B):
        t = t0+i*4*b; H = chordin(c, 48, 88); root = CH[c][0]; two = i >= bars//2; dy = .62 if 8 <= i < 12 else 1.12 if i >= 12 else .95   # the third phrase drops away, the last one is everybody
        for a, m, d in L:
            if m is None: continue
            T = t+a*b; D = d*b*(.86 if d <= 1 else .93); m2 = max((h for h in H if h <= m-3), default=m-3); mk = (1.12 if a in (0, 2) else 1)*dy
            section(M, 'tpt', m+key, T, D, .95*mk, -.28, 6); section(M, 'tpt', m2+key, T, D, .24*dy, -.15, 2)
            section(M, 'cl', m+12+key if m < 82 else m+key, T, D, .26, -.6, 5); section(M, 'tbn', m-12+key, T, D, (.72 if two else .5)*mk, .35, 4); section(M, 'hn', m2-12+key, T, D, .2*mk, .2, 3)
            if two: section(M, 'pic', m+12+key, T, D, .13, -.7, 2); section(M, 'glk', m+12+key, T, D, .1, .6, 1)
        third = min((h for h in H if h >= 59), key=lambda h: abs(h-62)); oth = [h for h in H if 55 <= h <= 72 and h != third][:2]
        lo = 36+root if root < 8 else 24+root; fi = lo+7 if CH[c][2] == (root+7) % 12 and lo+7 < 46 else lo-5
        for q in range(4):
            if q % 2 == 0: section(M, 'tba', (lo if q == 0 else fi)+key, t+q*b, b*.8, .74*dy, .05, 4); section(M, 'tbn', (lo if q == 0 else fi)+12+key, t+q*b, b*.7, .2, .4, 2)
            else:
                for h in [third]+oth: section(M, 'hn', h+key, t+q*b, b*.42, .34*dy, .15, 3); section(M, 'tbn', h-12+key if h > 62 else h+key, t+q*b, b*.4, .22*dy, .4, 3)
    drums(M, t0, b, bars, 0, 1); T = end   # the stinger: a beat of nothing, then everybody
    T = end+.0*b; c = [0, 4, 7]
    for k, n, g, p in (('tba', 36, .8, 0), ('tba', 24+12, .3, .1), ('tbn', 52, .5, .4), ('tbn', 55, .5, .3), ('hn', 60, .4, .1), ('tpt', 67, .5, -.2), ('tpt', 72, .55, -.3), ('tpt', 76, .5, -.4), ('cl', 84, .2, -.6)): section(M, k, n+key, T, .3, g, p, 3)
    hit(M, 'bd', T, .8, 0, 2, .2, cut=.7); hit(M, 'cy', T, .5, 0, 2, .5, cut=1.9); hit(M, 'rs', T, .5, 0, 3, .8, cut=.3); return M
CAD = {'cad1': (118, ["R.rrR.rrRrrrR.r.", "R.rrR.rrRrRrR...", "R.rrR.rrRrrrR.r.", "R.R.RrrrRrrrR..."], ["b...b...b...b...", "b..bb...b.b.b...", "b...b...b...b...", "b.b.b...b...b..."], ["....t.....t.t...", "..t...t.......tt", "....t.....t.t...", "tttt..tttt..t..."]),
       'cad2': (126, ["RrrRrrRrRrrRrrRr", "RrrRrrRrR.R.RRRR", "RrrRrrRrRrrRrrRr", "R.R.RrRrR...R..."], ["b..b..b.b..b..b.", "b..b..b.b.b.....", "b..b..b.b..b..b.", "b.b.....b...b..."], ["......tt......tt", "......tt....t.t.", "......tt......tt", "....tttt..tt...."]),
       'cad3': (108, ["C.C.R...C.C.R.r.", "C.C.RrrrR.R.R...", "C.C.R...C.C.R.r.", "RrrrRrrrRRRRR..."], ["b...b...b.b.b...", "b...b...b.b.b...", "b...b...b.b.b...", "b.b.b.b.b...b..."], ["..t...tt..t...tt", "..t.......t.t...", "..t...tt..t...tt", "........tttt...."])}
def cadence(name):
    bpm, S, B, T = CAD[name]; b = 60/bpm; M = Mix(16*b+1.6)
    for i in range(4):
        for j in range(16):
            t = .04+(i*4+j/4)*b; c = S[i][j]
            if c == 'R': hit(M, 'rs' if j % 8 == 0 else 'sn', t, 1.0, -.1, 7, 1.1, .005, .3)
            elif c == 'r': hit(M, 'sg', t, .42, -.1, 7, 1.1, .005, .2)
            elif c == 'C': hit(M, 'ck', t, .5, -.1, 6, 1.1, .005, .2)
            if B[i][j] == 'b': hit(M, 'bm' if j % 4 else 'bd', t, .42, .1, 3, .5, .005, .32)
            if T[i][j] == 't': hit(M, 'th' if j % 4 < 2 else 'tl', t, .45, .4, 3, .4, .005, .4)
        hit(M, 'ct' if i else 'cy', .04+i*4*b, .3, 0, 2, .4, cut=1.4)
    hit(M, 'cy', .04+15*b+b*.0, .4, 0, 2, .4, cut=1.4) if name != 'cad2' else None; return M
def sting(name):
    """a few bars for a first down, a stop, a big play: the brass by themselves over the drums"""
    key, bpm, L, tail = {'sting1': (0, 138, "C5/.5 C5/.5 G5/.5 r/.5 F5/.5 G5/1.5", 'C'), 'sting2': (-2, 144, "E5/.25 G5/.25 A5/.5 G5/.5 A5/.5 C6/2", 'C'), 'sting3': (0, 132, "C5/.75 Eb5/.25 F5/.5 F#5/.5 G5/.5 r/.5 C6/1.5", 'C7')}[name]
    b = 60/bpm; t = .05; M = Mix(4.6*b+2.2); roll(M, t, b*.9, .35); t += b
    for q in L.split():
        p, d = q.split('/'); d = float(d)
        if p != 'r':
            m = midi(p)
            for k, u, g, pan, n in (('tpt', 0, .62, -.3, 5), ('tpt', -5, .3, -.1, 3), ('tbn', -12, .55, .35, 4), ('hn', -12, .3, .1, 3), ('cl', 12, .14, -.6, 3), ('tba', -24, .6, 0, 3)): section(M, k, m+u+key, t, d*b*.9, g, pan, n)
            hit(M, 'sn', t, .5, 0, 4, .9, .005, .25); hit(M, 'bd', t, .55, 0, 2, .3, cut=.4)
        t += d*b
    hit(M, 'cy', t-1.5*b, .4, 0, 2, .5, cut=1.8); return M
def groove(name):
    """the pep band in the gym: a riff over a kit"""
    key, bpm, bass, riff, top = {
      'pep1': (0, 128, "C2/.75 C2/.25 r/.5 Eb2/.5 F2/.5 r/.5 G2/.5 Bb1/.5", ["r/1 C5/.5 Eb5/.5 r/.5 F5/.5 Eb5/.5 C5/.5", "r/1 C5/.5 Eb5/.5 G5/1 F5/1"], ["G5/1.5 F5/.5 Eb5/1 C5/1", "Eb5/.5 F5/1 G5/.5 Bb5/1 G5/1"]),
      'pep2': (2, 116, "C2/.5 r/.5 C2/.5 D2/.5 E2/.5 G2/.5 A2/.5 G2/.5", ["G4/.5 r/.5 C5/.5 D5/.5 E5/1 D5/.5 C5/.5", "A4/.5 r/.5 C5/.5 D5/.5 C5/1 r/1"], ["E5/.5 G5/.5 r/.5 G5/.5 A5/1 G5/1", "E5/.5 D5/.5 r/.5 C5/.5 D5/1 C5/1"]),
      'pep3': (-1, 140, "C2/.5 C2/.5 G2/.5 C2/.5 Bb1/.5 Bb1/.5 F2/.5 G2/.5", ["C5/.5 C5/.5 r/.5 Bb4/.5 C5/1 r/1", "Eb5/.5 Eb5/.5 r/.5 C5/.5 F5/.5 Eb5/.5 C5/1"], ["C6/1 Bb5/.5 G5/.5 Bb5/1 G5/1", "F5/.5 G5/.5 F5/.5 Eb5/.5 C5/2"])}[name]
    b = 60/bpm; bars = 12; M = Mix(bars*4*b+2.2); P = lambda s: [(midi(q.split('/')[0]) if q[0] != 'r' else None, float(q.split('/')[1])) for q in s.split()]
    for i in range(bars):
        t = .05+i*4*b; a = t
        for m, d in P(bass): (section(M, 'tba', m+key, a, d*b*.8, .85, .05, 3), section(M, 'tbn', m+12+key, a, d*b*.7, .2, .4, 2)) if m else None; a += d*b
        if i >= 2 or i % 2:
            a = t
            for m, d in P((riff if i < 4 or i >= 8 else top)[i % 2]):
                if m:
                    for k, u, g, pan, n in (('tpt', 0, .6, -.3, 4), ('tpt', -5, .26, -.1, 2), ('tbn', -12, .5, .35, 3), ('cl', 12, .12, -.6, 3)): section(M, k, m+u+key, a, d*b*.85, g, pan, n)
                a += d*b
        for q in range(8):
            u = t+q*b/2; hit(M, 'ck', u, .13, .3, 1, 0, cut=.08)
            if q in (0, 3, 4): hit(M, 'bm', u, .75, 0, 2, .1, cut=.3)
            if q in (2, 6): hit(M, 'rs' if q == 6 else 'sn', u, .6, .05, 2, .1, cut=.28)
        if i % 4 == 3:
            for j in range(8): hit(M, 'th' if j < 5 else 'tl', t+(2+j/4)*b, .4, .3-j*.08, 2, .2, cut=.3)
        if i % 4 == 0: hit(M, 'cy', t, .3, .2, 1, 0, cut=1.6)
    T = .05+bars*4*b; [section(M, k, m+key, T, .28, g, p, 3) for k, m, g, p in (('tba', 36, .8, 0), ('tbn', 55, .5, .3), ('tpt', 67, .5, -.2), ('tpt', 72, .6, -.3))]; hit(M, 'cy', T, .4, 0, 2, .3, cut=1.8); hit(M, 'bd', T, .7, cut=.5); return M
def finish(x, hall, dry=0):
    """out of doors: a slap off the far stand and the air taking the top off. In a hall: a second of room"""
    x = sosfilt(butter(2, 45, 'hp', fs=R, output='sos'), x, axis=0); y = x*0
    if dry: x = x+.9*sosfilt(butter(2, 1400, 'hp', fs=R, output='sos'), x, axis=0)   # the snap of the snares
    if hall:
        n = int(1.1*R); h = N.standard_normal((n, 2))*np.exp(-6.9*np.arange(n)/n)[:, None]; h = sosfilt(butter(2, 5200, 'lp', fs=R, output='sos'), h, axis=0); h /= np.sqrt((h**2).sum(0)); y = np.stack([fftconvolve(x[:, i], h[:, i])[:len(x)] for i in (0, 1)], 1)*.42
    else:
        for d, g in ((.021, .3), (.047, .24), (.083, .2), (.138, .15), (.29, .11), (.41, .06)): k = int(d*R); y[k:] += x[:-k, ::-1]*g
        y = sosfilt(butter(1, 3200, 'lp', fs=R, output='sos'), y, axis=0)
    x = x+y; x = sosfilt(butter(1, 9500, 'lp', fs=R, output='sos'), x, axis=0); x /= np.sqrt((x**2).mean()); x = np.tanh(x*.2)/1.0; n = int(.4*R); x[-n:] *= np.linspace(1, 0, n)[:, None]; return x/np.abs(x).max()*.93
def save(name, x):
    os.makedirs(OUT, exist_ok=True); sf.write(os.path.join(OUT, name+'.wav'), x, R) if os.environ.get('WAV') else None
    e = lameenc.Encoder(); e.set_bit_rate(96); e.set_in_sample_rate(R); e.set_out_sample_rate(R); e.set_channels(2); e.set_quality(2); e.silence(); q = bytes(e.encode((x*32767).astype('<i2').tobytes())+e.flush()); open(os.path.join(OUT, name+'.mp3'), 'wb').write(q); print(name, round(len(x)/R, 1), 's', len(q)//1000, 'KB')
inst(); W = {**{k: (march, 0) for k in SONG}, **{k: (cadence, 0) for k in CAD}, 'sting1': (sting, 0), 'sting2': (sting, 0), 'sting3': (sting, 0), 'pep1': (groove, 1), 'pep2': (groove, 1), 'pep3': (groove, 1)}
for k, (f, hall) in W.items():
    if ONLY and k not in ONLY: continue
    save(k, finish(f(k).x, hall, f is cadence))
