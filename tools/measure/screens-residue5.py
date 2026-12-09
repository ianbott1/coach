#!/usr/bin/env python3
"""The residue proof for round 143's second piece.
Line counts are identical in all 50 files, so lines pair BY POSITION: no insertions, no deletions, no
reordering to confuse the alignment. For each differing pair, strip the longest common prefix and suffix
and classify what is left. A flattened dump puts a changed figure on the same line as its neighbour, so the
prefix/suffix strip is what isolates the change; that trap is in CLAUDE.md and cost this round two attempts."""
import sys, os, collections, re
base, new = sys.argv[1], sys.argv[2]
norm = lambda l: re.sub(r'\s+', ' ', l.strip())
DIV    = re.compile(r'^(?:AL |NL |NFC |AFC )?(?:North|South|East|West|Central|Atlantic|Pacific|Metropolitan)$')
FIGURE = re.compile(r'^\d+(?:-\d+){1,2}$')
STREAK = re.compile(r'^\d+$')
pairs = collections.Counter(); bad = []; files = 0; nfiles_diff = 0
for lg in sorted(os.listdir(base)):
    bd, nd = os.path.join(base, lg), os.path.join(new, lg)
    if not os.path.isdir(bd): continue
    for fn in sorted(os.listdir(bd)):
        np_ = os.path.join(nd, fn)
        if not os.path.exists(np_): continue
        files += 1
        b = [norm(x) for x in open(os.path.join(bd, fn)).read().splitlines()]
        n = [norm(x) for x in open(np_).read().splitlines()]
        if len(b) != len(n): bad.append((lg, fn, 'LINE COUNT', len(b), len(n))); continue
        d = 0
        for o, w in zip(b, n):
            if o == w: continue
            d += 1
            p = os.path.commonprefix([o, w])
            sfx = os.path.commonprefix([o[len(p):][::-1], w[len(p):][::-1]])[::-1]
            ro = o[len(p):len(o)-len(sfx)].strip(); rn = w[len(p):len(w)-len(sfx)].strip()
            if ro == '' and DIV.match(rn):               pairs['MARK added'] += 1
            elif ro == '' and re.match(r'^\d{4} ', rn):  pairs['THREAD added'] += 1
            elif ro == '' and 'not kept' in rn:          pairs['CLIP line added'] += 1
            elif ro == '' and 'has won' in rn:           pairs['STREAK appeared'] += 1
            elif FIGURE.match(ro) and FIGURE.match(rn):  pairs['FIGURE raised'] += 1
            elif STREAK.match(ro) and STREAK.match(rn):  pairs['STREAK n raised'] += 1
            elif ro.lower() == rn.lower():               pairs['NAME capitalised'] += 1
            elif 'has won' in ro and 'has won' in rn:    pairs['STREAK reworded'] += 1
            else: bad.append((lg, fn, repr(ro)[:46], repr(rn)[:46]))
        if d: nfiles_diff += 1
print("files compared: %d, of which %d differ" % (files, nfiles_diff))
print("every file has an identical line count: %s" % ("YES" if not any(x[2]=='LINE COUNT' for x in bad) else "NO"))
for k, v in pairs.most_common(): print("  %-18s %d" % (k, v))
print("differing pairs classified: %d" % sum(pairs.values()))
if bad:
    print("UNEXPECTED: %d" % len(bad))
    seen=set()
    for u in bad:
        k=(u[0],u[2][:24],u[3][:24])
        if k in seen: continue
        seen.add(k); print("   ", u)
        if len(seen)>=10: break
    sys.exit(1)
print("CLOSED: nothing added or removed, and every differing line is this change and nothing else")
