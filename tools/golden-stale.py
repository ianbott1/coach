import json,io,os,sys
os.chdir("/Users/ianbott/football-coach-new")
P={"cfb":("test/golden-fast.json","test/golden.json")}
for lg in ["nfl","nba","ncaab","nhl","epl","mlb"]:
    P[lg]=(f"test/golden-fast-{lg}.json",f"test/golden-{lg}.json")
bad=0
for lg,(f,F) in P.items():
    if not os.path.exists(f) or not os.path.exists(F):
        print(f"  {lg}: MISSING {f if not os.path.exists(f) else F}"); bad+=1; continue
    a=json.load(io.open(f)); b=json.load(io.open(F))
    ca=list(a["result"].keys()); cb=list(b["result"].keys())
    if ca[0]!=cb[0]:
        print(f"  {lg}: first case differs, fast {ca[0]} full {cb[0]}"); bad+=1; continue
    sa=a["result"][ca[0]][0]; sb=b["result"][cb[0]][0]
    diff=[k for k in sorted(set(sa)|set(sb)) if sa.get(k)!=sb.get(k)]
    n=len(set(sa)|set(sb))
    if n==0: print(f"  {lg}: 0 FIELDS COMPARED, this check measured nothing"); bad+=1
    print(f"  {lg}: case {ca[0]}, fast 1 season, full {len(b['result'][cb[0]])} seasons, {n} fields compared, "
          + ("every field agrees" if not diff else "DIFFER: "+", ".join(f"{k} {sa.get(k)} vs {sb.get(k)}" for k in diff)))
    if diff: bad+=1
print("stale records:",bad)
sys.exit(1 if bad else 0)
