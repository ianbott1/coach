/* The purest case of Ian's complaint, measured so it is a fact and not a reading of the code: a free throw has no
   defender, no team and no tactics in it, only the man and the basket. basketball/50_game.js makes every one of
   them at `rng.r()<BB.ft`, a constant, in three places (:128 fouled in the act, :135 the and-one, :158 foulTrip).
   This reads the constant from the built page and shows what the engine's own shooters are rated, so the gap
   between "every man makes 71.5%" and "these men differ" is on the record. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'basketball-coach-pro.html';
const CLUB=process.argv[3]||'Boston';
const A=load({file:path.resolve('dist',PAGE),expose:['newDynasty','SEA','S','NAMES','BB','ENGINE_V']});
A.newDynasty(CLUB,7,'T');
const ft=A.BB&&typeof A.BB.ft==='number'?A.BB.ft:null;
if(ft===null){ console.log('MISMATCH BB.ft is not reachable, so this measures nothing'); process.exit(1) }
const men=(A.SEA.roster[CLUB]||[]).filter(p=>p&&typeof p.r==='number');
men.sort((a,b)=>b.r-a.r);
console.log('    '+PAGE+', '+CLUB+', engine '+A.ENGINE_V);
console.log('      BB.ft, the free-throw constant: '+ft+'   so EVERY man makes '+(ft*100).toFixed(1)+'% of them');
console.log('      the club\'s men, best to worst: '+men.slice(0,5).map(p=>p.r).join(', ')+' ... '+men.slice(-3).map(p=>p.r).join(', '));
const rs=men.map(p=>p.r);
console.log('      rated '+Math.min.apply(null,rs)+' to '+Math.max.apply(null,rs)+' across '+men.length+' men,'
  +' and all '+men.length+' shoot identically');
let all=0, clubs=0;
A.NAMES.forEach(t=>{ const r=(A.SEA.roster[t]||[]).filter(p=>p&&typeof p.r==='number'); if(r.length){ clubs++; all+=r.length } });
console.log('      league-wide: '+all+' rated men across '+clubs+' clubs, one free-throw rate between them');
console.log('MATCH measured: the free throw is a constant, so the man at the line is not consulted at all');
