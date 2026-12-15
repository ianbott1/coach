/* Both hockey calibration tools died on startup for an unknown number of rounds (measured: identical crashes on
   the published build), because each builds a sandbox out of hockey's engine file ALONE and that file came to
   need R_SLOPE from hockey/10_players.js and planAmpV from core/93_attrs.js. Nothing noticed, because neither
   tool is in any tier: a tool nobody runs rots in silence. This is the cheap guard, about 15 seconds: run both at
   a small sample and require that each prints its own headline figures. It does NOT check the figures, which is
   the calibration question and belongs to a hand-run; it checks that the tools still START. */
const {execFileSync}=require('child_process'), path=require('path');
const WANT=[
  ['hk-engine.js',['300'],[/goals\/team \d/,/shots\/team \d/,/save% /,/OT \d/]],
  ['hk-decisions.js',[],[/gameplans/,/skate with them/,/the calls/,/pull as usual/]]
];
let bad=0, groups={};
for(const [f,args,res] of WANT){
  let out='';
  try{ out=execFileSync(process.execPath,[path.join(__dirname,f),...args],{encoding:'utf8',timeout:600000}) }
  catch(e){ console.log('MISMATCH '+f+' did not run: '+String(e.message).split('\n')[0].slice(0,120)); bad++; continue }
  let hit=0;
  res.forEach(re=>{ if(re.test(out))hit++; else console.log('MISMATCH '+f+' printed nothing matching '+re) });
  groups[f]=hit;
  if(hit<res.length)bad++;
}
const ran=Object.keys(groups).length;
if(ran<WANT.length){ console.log('MISMATCH only '+ran+' of '+WANT.length+' tools ran at all'); process.exit(1) }
console.log((bad?'MISMATCH ':'MATCH ')+JSON.stringify(groups));
process.exit(bad?1:0);
