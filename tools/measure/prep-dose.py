#!/usr/bin/env python3
"""Round 139: what the pre-game prep call is worth, at the scouting report's accuracy today and at
   two higher settings. No engine change is needed to read this table.

   The engine draws tonight's style from weights [favW, 1, ..., 1] over k styles, and builds the
   scouting report by sampling `scouted` games from the SAME weights, taking the modal style as the
   report's favourite (ties broken by key order, as Object.keys(report).sort() does). So the
   report's accuracy p = P(report's favourite == tonight's style) is a function of favW, k and
   scouted alone, and is computed here by Monte Carlo over the engine's own procedure.

   Worth of following the report = p * (what a right plan gains) + (1-p) * (what a wrong plan costs),
   both measured on fresh streams at n=48 a sport by tools/measure/call-options.js (ONLYK=prep).
   Source of the payoffs: docs/round139-calls/prep-n48.txt"""
import random
# measured at n=48 a sport, win-probability points against leaving the prep call to the assistant
PAY={ # sport: (right, wrong, favW, styles, scouted, measured p)
 'nfl'  :(10.94,-7.25,5,3,6,0.73),
 'cfb'  :(10.03,-6.38,5,3,6,0.69),
 'nhl'  :( 9.52,-4.68,5,3,6,0.58),
 'nba'  :( 9.03,-3.67,4,3,6,0.62),
 'ncaab':( 5.37,-3.11,4,3,6,0.58),
 'epl'  :( 7.72,-4.43,7,4,6,0.58),
 'mlb'  :(15.54,-6.59,5,3,6,0.77),
}
def acc(favW,k,scouted,trials=400000,seed=1):
    """P(the report's modal style == tonight's style), by the engine's own procedure."""
    rnd=random.Random(seed)
    w=[favW]+[1]*(k-1); tot=sum(w)
    cum=[]; s=0
    for x in w: s+=x; cum.append(s)
    def draw():
        x=rnd.random()*tot
        for i,c in enumerate(cum):
            if x<=c: return i
        return k-1
    hit=0
    for _ in range(trials):
        n=[0]*k
        for _ in range(scouted): n[draw()]+=1
        best=max(range(k), key=lambda i:(n[i],-i))   # ties to the earlier key, as sort() does
        if best==draw(): hit+=1
    return hit/trials
def favW_for(target,k,scouted):
    """the smallest integer favW whose accuracy reaches the target"""
    for f in range(2,40):
        if acc(f,k,scouted,80000,7)>=target: return f
    return None
print("The prep call: what following the scouting report is worth, a game, in win-probability points")
print("TODAY's columns are measured (n=48 a sport). The p=0.70 and p=0.80 columns are a MODEL of the")
print("engine's sampling and are approximate: it assumes tonight's style is drawn from [favW,1,..,1],")
print("which holds in football and basketball (model 0.69/0.63 against measured 0.73/0.69/0.62) but")
print("not in hockey, whose weights vary with the Elo gap (50_game.js:351), nor in soccer (both")
print("measured 0.58 against a model 0.69/0.68). Measuring p at a candidate setting is a 60-second")
print("run of prep-accuracy.js once a favW env hook exists; no such hook is in the build.\n")
print(f"{'sport':6} {'right':>7} {'wrong':>7} | {'favW':>4} {'p(run)':>8} {'p(mdl)':>7} {'worth':>7}"
      f" | {'favW':>4} {'p':>5} {'worth':>7} | {'favW':>4} {'p':>5} {'worth':>7}")
print(f"{'':6} {'':7} {'':7} | {'--- today, MEASURED ---':^28} | {'- model p=0.70 -':^19} | {'- model p=0.80 -':^19}")
for lg,(right,wrong,favW,k,sc,pm) in PAY.items():
    p0=acc(favW,k,sc)
    w0=pm*right+(1-pm)*wrong        # TODAY's worth uses the MEASURED accuracy, not the model
    out=f"{lg:6} {right:7.2f} {wrong:7.2f} | {favW:4} {pm:8.2f} {p0:7.3f} {w0:7.2f}"
    for tgt in (0.70,0.80):
        f2=favW_for(tgt,k,sc)
        if f2 is None: out+=f" | {'-':>4} {'-':>5} {'-':>7}"
        else:
            p2=acc(f2,k,sc); out+=f" | {f2:4} {p2:5.2f} {p2*right+(1-p2)*wrong:7.2f}"
    print(out)
print("\nfavW is the weight a club's usual style carries against each other style:")
print("  src/football/50_drives.js FB_FAVW3=5 (round 72, engine 3)   src/hockey/50_game.js HK.favW=5")
print("  src/basketball/50_game.js BB.favW=4                         src/soccer/50_game.js SC.favW=7")
print("Raising it makes clubs more characterful and scouting more reliable; lowering it makes the")
print("report a lottery. Ian's number, not mine.")
