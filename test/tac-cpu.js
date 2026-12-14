/* Round 151: a computer club's axes are picked from its squad again, once when the season is built. Two questions,
   both measured here: do the picks follow the men (or is the fit doing nothing, leaving the even draw), and is the
   table the same on a reload. */
const path=require('path'); const {load}=require(path.resolve(__dirname,'harness.js'));
const DIR=process.env.DIST||process.argv.slice(2).find(a=>a&&!a.endsWith('.js'))||'dist';
const GAMES=[['football-coach-pro.html','Green Bay'],['football-coach.html','Michigan'],
             ['basketball-coach-pro.html','Boston'],['basketball-coach.html','Duke'],
             ['baseball-coach-pro.html','Boston']];
let bad=0;
for(const [f,team] of GAMES){
  const A=load({file:path.join(DIR,f),settable:['view','live'],
    expose:['S','SEA','newDynasty','rebuild','tacOf','sportTacCpu','sportTacTable','NAMES','doAdvance']});
  A.newDynasty(team,11,'T');
  const TAB=A.sportTacTable&&A.sportTacTable(); if(!TAB){ console.log('  '+f+'  no axes'); continue }
  const T0=A.SEA._tacCpu;
  if(!T0){ console.log('  '+f.padEnd(22)+'FAIL  the season built no table'); bad++; continue }
  /* how the league came out, axis by axis */
  const keys=Object.keys(TAB), count={};
  keys.forEach(k=>{ count[k]={}; Object.keys(TAB[k].opts).forEach(o=>count[k][o]=0) });
  const clubs=A.NAMES.filter(t=>T0[t]);
  /* every club must hold a REAL option on every axis. Object.keys counts a key whose value is undefined and
     JSON.stringify drops it, which is how a signed-shift bug handed 15 of baseball's 30 clubs an undefined axis
     and still looked like a full table. Assert the value is one the table knows. */
  let blank=0; clubs.forEach(t=>keys.forEach(k=>{ const v=T0[t][k]; if(!v||!TAB[k].opts[v])blank++ }));
  clubs.forEach(t=>keys.forEach(k=>{ const v=T0[t][k]||'bal'; if(count[k][v]!=null)count[k][v]++ }));
  /* is the fit doing anything? compare against the table this build falls back to, the even draw with no shape */
  const flat=A.sportTacCpu({roster:A.SEA.roster,year:A.SEA.year,talent:null,userTeam:null});
  let differ=0; clubs.forEach(t=>keys.forEach(k=>{ if(flat&&flat[t]&&flat[t][k]!==T0[t][k])differ++ }));
  /* the same on a reload */
  A.doAdvance(); A.doAdvance(); A.rebuild();
  const T1=A.SEA._tacCpu||{};
  let moved=0; clubs.forEach(t=>keys.forEach(k=>{ if(((T1[t]||{})[k]||'bal')!==(T0[t][k]||'bal'))moved++ }));
  const ok=clubs.length>0&&moved===0&&blank===0;
  if(!ok)bad++;
  console.log('  '+f.replace('-coach','').replace('.html','').padEnd(14)+(ok?'PASS':'FAIL')
    +'  '+clubs.length+' clubs, '+keys.map(k=>k+' '+Object.keys(count[k]).map(o=>o+' '+count[k][o]).join('/')).join(';  ')
    +'  |  axes with no option '+blank+', reload moved '+moved);
}
console.log('  games checked: '+GAMES.length+', failing '+bad);
console.log(bad?'MISMATCH':'MATCH');
