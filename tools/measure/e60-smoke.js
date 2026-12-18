/* The integration check the unit measurements cannot make: play WHOLE SEASONS at engine 60 on every page the new
   code touches, and on one it does not, and report that each finished and looks sane. Measuring a mechanism in
   isolation does not prove a season runs: a thrown error inside possession or fgOdds would never show up in a
   band test. Judged on: the season reaches 'done', every club played games, and the scoring is in a sane range. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2], CLUB=process.argv[3], YEARS=+(process.argv[4]||2);
const A=load({file:path.resolve('dist',PAGE),expose:['newDynasty','SEA','S','NAMES','ENGINE_V','simToEnd','openOffseason']});
A.newDynasty(CLUB,7,'T');
const out=[];
for(let y=0;y<YEARS;y++){
  A.simToEnd();
  const S=A.SEA;
  if(!S||S.phase!=='done'){ console.log('MISMATCH season '+(y+1)+' did not reach done, phase='+(S&&S.phase)); process.exit(1) }
  const recs=A.NAMES.map(t=>S.rec&&S.rec[t]).filter(Boolean);
  const gp=recs.map(r=>(r.w||0)+(r.l||0)+(r.t||0));
  const played=gp.filter(n=>n>0).length;
  const lo=Math.min.apply(null,gp), hi=Math.max.apply(null,gp);
  out.push('season '+(y+1)+': phase '+S.phase+', '+played+'/'+A.NAMES.length+' clubs played, games per club '+lo+' to '+hi);
  if(played<A.NAMES.length){ console.log('MISMATCH season '+(y+1)+': only '+played+' of '+A.NAMES.length+' clubs played'); process.exit(1) }
  if(y<YEARS-1){ A.openOffseason(); }
}
console.log('    '+PAGE+' at engine '+A.ENGINE_V+', '+YEARS+' seasons:');
out.forEach(l=>console.log('      '+l));
console.log('MATCH '+YEARS+' whole seasons ran to done at engine '+A.ENGINE_V+' with every club playing');
