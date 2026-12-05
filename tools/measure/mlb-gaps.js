/* Muse: "Baseball's schedule silently skips dates (Apr 11, Jul 6-11, Sep 5-6) with no off-day or All-Star break
   label." scheduleHTML drops any day the club does not play when LEAGUE.skipIdle, so a club's slate lists its games
   by date and the dates jump. This counts the jumps: how many, how long, which are the league's own dead days (the
   All-Star break and the two league-wide days off that packSeries lays in) and which are the club's own rest days.
     node tools/measure/mlb-gaps.js            dist
     DIST=<dir> node tools/measure/mlb-gaps.js  another build */
const path=require('path'); const {load}=require('./../../test/harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const GAMES=[['mlb','baseball-coach-pro.html','Seattle'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas']];
for(const [id,f,team] of GAMES){
const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','scheduleHTML']});
A.newDynasty(team,5,'T');
console.log('\n== '+id);
const DAYS=A.LEAGUE.weeks, D=A.LEAGUE.dates, my=A.S.myTeam;
// days on which no club at all is scheduled: the league's dead days
const leagueDead=[]; for(let w=0;w<DAYS;w++)if(!A.SEA.sched.some(x=>x.week===w))leagueDead.push(w);
// the club's own game days
const mine=new Set(A.SEA.sched.filter(x=>x.home===my||x.away===my).map(x=>x.week));
console.log(`${DAYS} days, ${D[0]} to ${D[DAYS-1]}; ${mine.size} games for ${my}`);
console.log(`league-wide dead days: ${leagueDead.length} (${leagueDead.map(w=>`${w} ${D[w]}`).join(', ')})`);
// gaps in the club's slate: runs of days between two games of theirs with no game of theirs
const days=[...mine].sort((a,b)=>a-b); const gaps=[];
for(let i=1;i<days.length;i++){ const n=days[i]-days[i-1]-1;
  if(n>0)gaps.push({from:days[i-1]+1,to:days[i]-1,n,dead:[]}) }
gaps.forEach(g=>{ for(let w=g.from;w<=g.to;w++)if(leagueDead.indexOf(w)>=0)g.dead.push(w) });
const by={}; gaps.forEach(g=>by[g.n]=(by[g.n]||0)+1);
console.log(`${gaps.length} gaps in the slate, ${gaps.reduce((s,g)=>s+g.n,0)} days in all`);
console.log('  by length: '+Object.keys(by).sort((a,b)=>a-b).map(k=>`${k} day${k>1?'s':''} x${by[k]}`).join(', '));
console.log(`  gaps of 2 days or more: ${gaps.filter(g=>g.n>=2).length}`);
console.log(`  gaps holding a league dead day: ${gaps.filter(g=>g.dead.length).length}`);
gaps.filter(g=>g.n>=2).slice(0,10).forEach(g=>console.log(`   ${D[g.from]}${g.n>1?' to '+D[g.to]:''} (${g.n} days${g.dead.length?', '+g.dead.length+' league-wide':''})`));
// what the slate actually prints: the dates in order, and the jumps a reader sees
const h=A.scheduleHTML(my);
const dates=[...String(h).matchAll(/<span class="sall">([^<]+)<\/span>/g)].map(m=>m[1].trim()).filter(Boolean);
console.log(`the slate prints ${dates.length} dated fixtures; first five: ${dates.slice(0,5).join(' | ')}`);
const idx=d=>D.indexOf(d); let jumps=0;
for(let i=1;i<dates.length;i++){ const a=idx(dates[i-1]), b=idx(dates[i]); if(a>=0&&b>a+1)jumps++ }
console.log(`${jumps} of ${dates.length-1} steps between printed fixtures skip at least one date with no row`);
// what each candidate rule would add to the slate
const runs=[]; let r=null; leagueDead.forEach(w=>{ if(r&&w===r.to+1)r.to=w; else {r={from:w,to:w}; runs.push(r)} });
console.log(`  a row for every gap: +${gaps.length} rows on ${dates.length}`);
console.log(`  a row for gaps of 2 days or more: +${gaps.filter(g=>g.n>=2).length}`);
console.log(`  a row for the league's own dead days only: +${runs.length} (${runs.map(x=>x.from===x.to?D[x.from]:D[x.from]+' to '+D[x.to]).join(', ')})`);
// what the slate draws now
const drawn=[...String(h).matchAll(/<div class="srow byerow">[\s\S]*?<span class="steam">([^<]*)<\/span>\s*<span class="sconf byelbl">([^<]*)<\/span>/g)]
  .map(m=>[m[1].trim(),m[2].trim()]);
console.log(`  the slate now draws ${drawn.length} gap rows`);
drawn.slice(0,8).forEach(([a,b])=>console.log(`     ${a}  (${b})`));
}
