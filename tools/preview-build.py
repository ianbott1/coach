#!/usr/bin/env python3
"""Build a SEALED preview of the seven pages at a newer engine, so Ian can open work that is
engine-gated above ENGINE_NOW.

Why this exists (round 172): ENGINE_NOW is 59 in every built page and a browser has no
process.env, so no career Ian starts from dist/ or the live site can ever reach engine 63.
A whole day of gated work was invisible to him until this script existed.

Sealed means it cannot touch his real careers: the preview gets its own IndexedDB name AND a
prefix on every save key, because src/core/15_store.js notes that all the games share one
origin and fall back to localStorage under the same keys.

Never copy dist/preview to the repo root: step 6 of the release procedure is what publishes,
and version.json banners any page whose BUILD_ID differs from its entry.

Usage: python3 tools/preview-build.py [engine]     (default 63)
"""
import os, sys, glob

ENG = sys.argv[1] if len(sys.argv) > 1 else "63"
SRC, OUT = "dist", "dist/preview"
KEYS = ["fbcoach-v2","fbcoach-pro-v2","bbcoach-v1","bbcoach-pro-v1",
        "hkcoach-pro-v1","sccoach-v1","bscoach-pro-v1"]
TAG = "pre" + ENG

pages = sorted(glob.glob(os.path.join(SRC, "*-coach*.html")))
assert len(pages) == 7, f"expected 7 pages in {SRC}, found {len(pages)}: build them first"
os.makedirs(OUT, exist_ok=True)

# Anchor on the full ENGINE_NOW expression. A bare "||59)" also matches FB_RB in pro football
# and HK_RS in hockey, and replacing those silently changes how those two sports play, in the
# very build Ian would judge the work from.
OLD = "process.env.ENGINE_NOW)||59)"
NEW = f"process.env.ENGINE_NOW)||{ENG})"

for p in pages:
    s = open(p).read()
    n = s.count(OLD)
    assert n == 1, f"{p}: ENGINE_NOW anchor found {n} times, expected 1"
    s = s.replace(OLD, NEW)
    n = s.count('IDB_NAME="coach-games"')
    assert n == 1, f"{p}: IDB_NAME found {n} times, expected 1"
    s = s.replace('IDB_NAME="coach-games"', f'IDB_NAME="coach-{TAG}"')
    keys = 0
    for k in KEYS:
        keys += s.count(f'"{k}"')
        s = s.replace(f'"{k}"', f'"{TAG}-{k}"')
    assert keys > 0, f"{p}: no save keys found, the preview would share Ian's careers"
    open(os.path.join(OUT, os.path.basename(p)), "w").write(s)
    print(f"{os.path.basename(p):28} engine {ENG}  db coach-{TAG}  keys {keys}")

print(f"\nSealed preview in {OUT}. Verify it RUNS at {ENG} (reading the text is not enough):")
print("  NODE_PATH=$PWD/node_modules node /private/tmp/.../pre63.js")
