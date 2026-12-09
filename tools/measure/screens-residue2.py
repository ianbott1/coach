#!/usr/bin/env python3
"""Round 143, second piece. Every changed line of a SCREENS dump must differ from its pair by nothing but
the rivalry mark the schedule row gained. Pairs the hunks, strips the longest common prefix AND suffix
(a flattened dump moves text onto neighbouring lines), and prints the DISTINCT residues: if the whole set
is division labels, the claim 'only the mark moved' is proved rather than asserted."""
import sys, os, difflib, collections
base, new = sys.argv[1], sys.argv[2]
res = collections.Counter(); pairs = 0; unpaired = []
for lg in sorted(os.listdir(base)):
    bd, nd = os.path.join(base, lg), os.path.join(new, lg)
    if not os.path.isdir(bd): continue
    for fn in sorted(os.listdir(bd)):
        bp, np_ = os.path.join(bd, fn), os.path.join(nd, fn)
        if not os.path.exists(np_): continue
        b = open(bp).read().splitlines(); n = open(np_).read().splitlines()
        sm = difflib.SequenceMatcher(None, b, n, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == 'equal': continue
            old, newl = b[i1:i2], n[j1:j2]
            if len(old) == len(newl):
                for o, w in zip(old, newl):
                    p = os.path.commonprefix([o, w])
                    s = os.path.commonprefix([o[len(p):][::-1], w[len(p):][::-1]])[::-1]
                    ro, rn = o[len(p):len(o)-len(s)], w[len(p):len(w)-len(s)]
                    pairs += 1
                    if ro.strip() == '': res[rn.strip()] += 1
                    else: unpaired.append((lg, ro[:60], rn[:60]))
            else:
                for w in newl: unpaired.append((lg, '(insert)', w[:60]))
                for o in old:   unpaired.append((lg, o[:60], '(delete)'))
print("paired changed lines: %d" % pairs)
print("distinct residues: %d" % len(res))
for r, c in res.most_common(40):
    print("  %5d  %r" % (c, r))
if unpaired:
    print("UNPAIRED RESIDUE: %d" % len(unpaired))
    for u in unpaired[:10]: print("   ", u)
    sys.exit(1)
print("CLEAN: every changed line differs only by the inserted mark")
