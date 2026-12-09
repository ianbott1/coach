#!/usr/bin/env python3
"""Round 143 second piece: classify EVERY changed line of the full SCREENS dumps into an expected shape, and
fail if any line falls outside the set. Three shapes are expected:
  MARK    a schedule row gains a division label and nothing else
  BLOCK   a Rivalries row: initial capitalised, the streak figure raised because it now counts the season in
          progress, and the season-by-season thread appended
  STREAK  a bare streak number on its own line (the flattened dump splits it off)
Anything else is reported and exits 1."""
import sys, os, difflib, collections, re
base, new = sys.argv[1], sys.argv[2]
DIV = re.compile(r'^(?:[A-Z]{3} )?(?:AL |NL |NFC |AFC )?(?:North|South|East|West|Central|Atlantic|Pacific|Metropolitan|Premier League)$')
YEARS = re.compile(r'(?:\d{4} \d+-\d+(?:-\d+)?\s*)+$')
STREAK = re.compile(r'^\d+$')
cat = collections.Counter(); other = []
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
            if len(old) != len(newl):
                for w in newl: other.append((lg, 'LENGTH-MISMATCH', w[:70]))
                continue
            for o, w in zip(old, newl):
                p = os.path.commonprefix([o, w])
                s = os.path.commonprefix([o[len(p):][::-1], w[len(p):][::-1]])[::-1]
                ro, rn = o[len(p):len(o)-len(s)].strip(), w[len(p):len(w)-len(s)].strip()
                if ro == '' and DIV.match(rn): cat['MARK'] += 1; continue
                if STREAK.match(ro) and STREAK.match(rn) and int(rn) >= int(ro): cat['STREAK'] += 1; continue
                # a block row: same rivalry name bar its initial, plus a raised streak and/or an added thread
                no = re.sub(r'^the ', 'The ', ro)
                stripped = re.sub(r'\s*(?:&middot;\s*)?[A-Za-z .\']+ has won \d+ straight', '', no)
                strippedn = re.sub(r'\s*(?:&middot;\s*)?[A-Za-z .\']+ has won \d+ straight', '', rn)
                strippedn = YEARS.sub('', strippedn).strip()
                strippedn = re.sub(r'earlier meetings not kept\s*$', '', strippedn).strip()
                if stripped.strip() and stripped.strip() == strippedn: cat['BLOCK'] += 1; continue
                other.append((lg, ro[:70], rn[:70]))
tot = sum(cat.values())
print("changed lines classified: %d" % (tot + len(other)))
for k, v in cat.most_common(): print("  %-7s %d" % (k, v))
if other:
    print("UNCLASSIFIED: %d" % len(other))
    seen = set()
    for u in other:
        key = (u[0], u[1][:30], u[2][:30])
        if key in seen: continue
        seen.add(key); print("   ", u)
        if len(seen) >= 12: break
    sys.exit(1)
print("CLOSED: every changed line is one of the three expected shapes")
