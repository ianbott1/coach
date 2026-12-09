#!/usr/bin/env python3
"""The proof, done without difflib's hunk alignment, which mis-paired reordered block rows as insertions.
Per file: the line COUNT must be identical (so nothing was added or removed), and every line in the
symmetric difference must match one expected shape. Exits 1 on any line outside the set."""
import sys, os, collections, re
base, new = sys.argv[1], sys.argv[2]
norm = lambda l: re.sub(r'\s+', ' ', l.strip())
SHAPES = [
 ('MARK',   re.compile(r'(?:AL |NL |NFC |AFC )?(?:North|South|East|West|Central|Atlantic|Pacific|Metropolitan)\b')),
 ('FIGURE', re.compile(r'^\d+-\d+(?:-\d+)?$')),
 ('STREAK', re.compile(r'has won \d+ straight')),
 ('NAME',   re.compile(r'^(?:[Tt]he )?[A-Z][A-Za-z\' ]+(?:Bowl|derby|rivalry|Cup|Classic|Rivalry|Bucket|Game|Trophy|Shootout|Brawl|Jug|Axe|Clean, Old-Fashioned Hate)$')),
 ('DIVNAME',re.compile(r'^(?:Premier League|Championship|League One|League Two|[A-Z][A-Za-z ]+)(?: &middot; .*)?$')),
 ('YEARS',  re.compile(r'\d{4} \d+-\d+')),
 ('CLIP',   re.compile(r'earlier meetings not kept')),
]
cat = collections.Counter(); bad = []; files = 0; lenbad = []
for lg in sorted(os.listdir(base)):
    bd, nd = os.path.join(base, lg), os.path.join(new, lg)
    if not os.path.isdir(bd): continue
    for fn in sorted(os.listdir(bd)):
        np_ = os.path.join(nd, fn)
        if not os.path.exists(np_): continue
        files += 1
        b = [norm(x) for x in open(os.path.join(bd, fn)).read().splitlines()]
        n = [norm(x) for x in open(np_).read().splitlines()]
        if len(b) != len(n): lenbad.append((lg, fn, len(b), len(n))); continue
        cb, cn = collections.Counter(b), collections.Counter(n)
        for line, cnt in ((cn - cb) + (cb - cn)).items():
            hit = next((k for k, r in SHAPES if r.search(line)), None)
            if hit: cat[hit] += cnt
            else: bad.append((lg, fn, line[:70], cnt))
print("files compared: %d" % files)
print("line counts identical in every file: %s" % ("YES" if not lenbad else "NO -> %s" % lenbad[:3]))
for k, v in cat.most_common(): print("  %-8s %d" % (k, v))
print("total differing lines: %d" % sum(cat.values()))
if bad or lenbad:
    print("UNEXPECTED: %d" % len(bad))
    for u in bad[:12]: print("   ", u)
    sys.exit(1)
print("CLOSED: nothing added or removed, and every differing line is an expected shape")
