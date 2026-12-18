/* Measure the college kicker's effect WHERE IT ACTS, at the kick, not over a 13-game season. fgOdds
   (football/50_drives.js:317) shifts the make probability by FB_KS, which fbSpecSet reads from the game's kp. A
   season gives about 20 kicks and cannot separate a 40 from an 85; this gives thousands.
   A first probe tried SEA.pf and got null at every band, because the season keeps `rec` and no points aggregate.
   It reported MISMATCH on engine 59 too, where a flat line is the CORRECT answer, so the verdict now depends on the
   engine the career is actually running on. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('dist','football-coach.html'),
  expose:['newDynasty','SEA','S','U','NAMES','fbKickCtx','fbSpecSet','fgOdds','ENGINE_V']});
A.newDynasty('Alabama',7,'T');
const sp=A.U&&A.U.spec, other=A.NAMES.find(t=>t!=='Alabama');
if(typeof A.fgOdds!=='function'){ console.log('MISMATCH fgOdds is not reachable, so this measures nothing'); process.exit(1) }
const DISTS=[25,32,38,45,52];
const BANDS=[40,50,62,74,85];
const rows=[];
BANDS.forEach(band=>{
  if(sp&&sp['Alabama']&&sp['Alabama'].K)sp['Alabama'].K.r=band;
  const kp=(typeof A.fbKickCtx==='function')?A.fbKickCtx('Alabama',other):undefined;
  if(typeof A.fbSpecSet==='function')A.fbSpecSet({kp:kp},true);
  rows.push({band,shift:kp?kp.home[0]:null,odds:DISTS.map(d=>+A.fgOdds(117-d).toFixed(4))});
});
console.log('    engine '+A.ENGINE_V+'   kick make-odds by the kicker\'s rating, at 25/32/38/45/52 yards');
rows.forEach(r=>console.log('      '+String(r.band).padStart(3)+': shift '+String(r.shift)+'   '+r.odds.join('  ')));
const flat=rows.every(r=>JSON.stringify(r.odds)===JSON.stringify(rows[0].odds));
const mono=(()=>{ for(const i in DISTS){ for(let k=1;k<rows.length;k++) if(rows[k].odds[i]<rows[k-1].odds[i]-1e-9)return false } return true })();
if(A.ENGINE_V>=60)
  console.log(!flat&&mono?'MATCH the college kicker\'s rating moves the kick, and better is always better'
    :('MISMATCH '+(flat?'every band gives identical odds':'the odds are not monotonic in the rating')));
else
  console.log(flat?'MATCH on engine '+A.ENGINE_V+': the gate holds, every band identical, which is correct below 60'
    :'MISMATCH the gate leaks: the bands differ on engine '+A.ENGINE_V);
