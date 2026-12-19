/* round 172 (engine 61): unit check of fbPlayP, the play engine's per-man probability.
   Two things must hold at once, and the second is what hockey's round-172 note warns about: the pair's weighted
   mean must come back as the base EXACTLY at any weight, while individual men still differ sharply.
   The first version of this check was a FALSE PASS: fbPlayP gated on fbPlayOn(), which reads module-level pools
   this harness never set, so it returned `base` for every man and twelve drift figures read 0.0000% with nothing
   exercised. The tell was a 92 and a 40 both returning exactly 0.2500. The engine was changed to gate on its own
   arguments; this file keeps the per-man spread line so the same false pass cannot recur unnoticed.
     node tools/measure/fb-playp.js
   unit check of fbPlayP: does the pair's weighted mean come back as the base, flat AND spread? */
const fs=require('fs');
let src=fs.readFileSync('/Users/ianbott/football-coach-new/src/football/51_plays.js','utf8');
global.ENGINE_V=61; global.SEA=undefined;
eval(src.replace(/^const /gm,'global.').replace(/^let /gm,'global.').replace(/^function /gm,'global.__f_=function '));
/* the eval above mangles declarations; simpler: re-eval in a function scope and export what we need */
const sandbox={ENGINE_V:61};
const wrapped=new Function('ENGINE_V','SEA', src + '\nreturn {fbPlayP:fbPlayP,fbPlayMan:fbPlayMan,FB61_DEPTH:FB61_DEPTH,FB61_W:FB61_W};');
const M=wrapped(61,undefined);
const mk=rs=>{ let s=0; rs.forEach(r=>s+=r); return {by:{QB:rs.map((r,i)=>({n:'m'+i,p:'QB',r:r,i:i})),CB:rs.map((r,i)=>({n:'d'+i,p:'CB',r:r,i:i}))}, mean:s/rs.length, n:rs.length} };
function meanOver(base,O,D){ let Tw=0,acc=0;
  const OL=O.by.QB, DL=D.by.CB, W=M.FB61_DEPTH;
  for(let i=0;i<OL.length;i++)for(let j=0;j<DL.length;j++){ const w=(W[i]||0.02)*(W[j]||0.02); Tw+=w;
    acc+=w*M.fbPlayP(base,OL[i],DL[j],O,D,'QB','CB') }
  return acc/Tw }
const cases=[
  ['flat 60 v flat 60',[60,60,60,60],[60,60,60,60]],
  ['spread 80/60/50/40 v flat 60',[80,60,50,40],[60,60,60,60]],
  ['spread both',[85,70,55,40],[80,65,50,35]],
  ['lopsided 92 v 40',[92,92,40,40],[40,40,92,92]] ];
[0.08,0.25,0.45].forEach(base=>{
  console.log(`    base ${base}:`);
  cases.forEach(([lbl,o,d])=>{
    const O=mk(o), D=mk(d), m=meanOver(base,O,D);
    const drift=(m-base)/base*100;
    console.log(`      ${lbl.padEnd(26)} weighted mean ${m.toFixed(6)}  drift ${drift>=0?'+':''}${drift.toFixed(4)}%`) }) });
/* and the per-man spread must still be real, not flattened away */
const O=mk([92,70,55,40]), D=mk([60,60,60,60]);
console.log('    per-man spread at base 0.25, best v worst offensive man against an average defender:');
console.log(`      92 -> ${M.fbPlayP(0.25,O.by.QB[0],D.by.CB[0],O,D,'QB','CB').toFixed(4)}   40 -> ${M.fbPlayP(0.25,O.by.QB[3],D.by.CB[0],O,D,'QB','CB').toFixed(4)}`);
