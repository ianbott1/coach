/* A daily league's slate says why a date is missing (round 137; Muse, baseball: "the schedule silently skips dates
   (Apr 11, Jul 6-11, Sep 5-6) with no off-day or All-Star break label").
   scheduleHTML lists only the club's own games, so in a league where a step is a calendar day the dates jump and
   nothing accounts for the gap. A run of skipped days now draws one row, dated, and the four days packSeries keeps
   clear across the league in the middle of baseball's season are named as the All-Star break. Hockey plays every
   second or third day, where a gap is the rhythm rather than a skipped date, so there it draws a row only for a gap
   that holds a day nobody in the league plays: 2 rows, not the 63 a row-per-gap rule would have added to 84
   fixtures. Pro basketball was falling through to the week-numbered bye row and printing "No game today" against
   "Wk 44", five of its eight rows for days after its last game.
   Groups: explained (no date disappears from a slate that shows rest rows), named (baseball names the All-Star
   break), dated (no row in a daily slate carries a week number), trailing (no row for a day after the club's last
   game), lean (hockey draws a row only where the league itself is idle), reach (the gaps were there to find).
     node test/slate-gaps.js        last line: MATCH or MISMATCH
     DIST=. node test/slate-gaps.js   the published build: explained, named, dated and trailing all fail */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const GAMES=[['mlb','baseball-coach-pro.html','Seattle'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas']];
const ran={explained:0,named:0,dated:0,trailing:0,leading:0,break:0,lean:0,reach:0};
const hurt={explained:0,named:0,dated:0,trailing:0,leading:0,break:0,lean:0,reach:0};
let bad=0; const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; hurt[k]++; if(bad<=14)console.log('  FAIL '+m)}};
for(const [id,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','scheduleHTML']});
  A.newDynasty(team,5,'T');
  const D=A.LEAGUE.dates, DAYS=A.LEAGUE.weeks, my=A.S.myTeam, hurtWas=bad;
  const dead=new Set(); for(let w=0;w<DAYS;w++)if(!A.SEA.sched.some(x=>x.week===w))dead.add(w);
  const days=[...new Set(A.SEA.sched.filter(x=>x.home===my||x.away===my).map(x=>x.week))].sort((a,b)=>a-b);
  const last=days[days.length-1];
  const gaps=[]; for(let i=1;i<days.length;i++){ const n=days[i]-days[i-1]-1;
    if(n>0){ let d=0; for(let w=days[i-1]+1;w<days[i];w++)if(dead.has(w))d++; gaps.push({from:days[i-1]+1,to:days[i]-1,n,d}) } }
  ok('reach',gaps.length>0,`${id}: the club's slate has no gap in it at all, so this test reached nothing`);
  /* the rows in order: a fixture carries its date in .sall, a gap row its date or range in .byelbl */
  const h=A.scheduleHTML(my);
  /* \s* between the spans: the row the fix pushes has a newline there, and without it this extraction found no
     rows at all in hockey and reported 0 drawn, which every group then passed */
  const seq=[...String(h).matchAll(/<span class="sall">([^<]*)<\/span>|<span class="steam">([^<]*)<\/span>\s*<span class="sconf byelbl">([^<]*)<\/span>/g)]
    .map(m=>m[1]!==undefined?{kind:'game',date:m[1].trim()}:{kind:'gap',lab:m[2].trim(),when:m[3].trim()});
  const rows=seq.filter(x=>x.kind!=='game'||x.date);
  /* a week number has no place in a league whose step is a date, and no row belongs to a day after the last game */
  rows.filter(x=>x.kind==='gap').forEach(g=>{
    ok('dated',!/^Wk\s/.test(g.when),`${id}: a gap row is labelled "${g.when}", a week number in a league whose step is a date`);
    /* trailing is about dates and only dates: a row carrying a week number fails `dated` already, and counting it
       here too reported mid-season rows as sitting after the last game, which they do not */
    const first=g.when.split(' to ')[0], fi=D.indexOf(first);
    if(fi>=0)ok('trailing',fi<=last,`${id}: a gap row is dated ${g.when}, after the club's last game on ${D[last]}`);
    // the break has a name only where the league declares one: three idle days in a row do not make one
    if(/All-Star break/.test(g.lab))ok('break',!!A.LEAGUE.midBreak,`${id}: a gap row is named "${g.lab}" in a league that declares no mid-season break`);
  });
  /* every jump between two printed fixtures is accounted for by a row, where the league shows rest days */
  let unexplained=0, covered=0;
  for(let i=1;i<rows.length;i++){
    if(rows[i].kind!=='game'||rows[i-1].kind!=='game')continue;
    const a=D.indexOf(rows[i-1].date), b=D.indexOf(rows[i].date);
    if(a<0||b<=a+1)continue;
    unexplained++;
  }
  rows.forEach(x=>{ if(x.kind==='gap')covered++ });
  /* which leagues owe a row is a decision about the league and not about the build, so the criterion is the sport
     and never LEAGUE.showRest: keyed on the flag, this group would not run at all on a build that lacks it */
  if(id!=='nhl')ok('explained',unexplained===0,`${id}: ${unexplained} jumps between fixtures have no row between them, so a date still disappears with nothing said`);
  /* hockey: a row only where the league itself was idle, or the list doubles in length */
  if(id==='nhl')ok('lean',covered<=gaps.filter(g=>g.d>0).length,`${id}: ${covered} gap rows for ${gaps.filter(g=>g.d>0).length} gaps holding a league-wide idle day, so rows are being drawn for the ordinary rhythm`);
  /* baseball's four cleared days in the middle of the season are the All-Star break and say so */
  if(id==='mlb'){
    const big=gaps.filter(g=>g.d>=3)[0];
    ok('reach',!!big,`mlb: no gap in the slate held three or more days nobody played, so the All-Star break was never reached`);
    if(big)ok('named',rows.some(x=>x.kind==='gap'&&/All-Star break/.test(x.lab)&&x.when.indexOf(D[big.from])>=0),
      `mlb: the ${big.n} cleared days from ${D[big.from]} are not named as the All-Star break`);
  }
  /* every club in the league, not just the one the career was started with: a gap row above a club's opener would
     only show up on a club idle on opening day, and the loop sets its run before the first game is drawn */
  const clubs=[...new Set(A.SEA.sched.flatMap(x=>[x.home,x.away]))].sort();
  let swept=0, leadBad=0, breakBad=0;
  clubs.forEach(t=>{
    let hh=''; try{ hh=A.scheduleHTML(t) }catch(e){ return }
    swept++;
    const first=A.SEA.sched.filter(x=>x.home===t||x.away===t).map(x=>x.week).sort((a,b)=>a-b)[0];
    const rs=[...String(hh).matchAll(/<span class="steam">([^<]*)<\/span>\s*<span class="sconf byelbl">([^<]*)<\/span>/g)];
    rs.forEach(m=>{ const lab=m[1].trim(), when=m[2].trim(), fi=D.indexOf(when.split(' to ')[0]);
      if(fi>=0&&fi<first)leadBad++;
      if(/All-Star break/.test(lab)&&!A.LEAGUE.midBreak)breakBad++ });
  });
  ok('leading',leadBad===0,`${id}: ${leadBad} gap rows across ${swept} clubs sit above the club's own opening fixture`);
  ok('break',breakBad===0,`${id}: ${breakBad} rows name an All-Star break in a league that declares none`);
  ok('reach',swept>=20,`${id}: only ${swept} clubs' slates were drawn, so the sweep covered almost nothing`);
  console.log(`  ${bad>hurtWas?'FAIL':'ok  '} ${id}: ${days.length} fixtures, ${gaps.length} gaps (${gaps.filter(g=>g.d>0).length} holding a league-wide idle day), ${covered} rows drawn, ${unexplained} jumps unaccounted for, ${swept} clubs swept`);
}
console.log(Object.keys(ran).map(k=>`${k} ${hurt[k]?hurt[k]+' of ':''}${ran[k]}`).join(', '));
console.log(bad?'MISMATCH '+bad+' failed':'MATCH');
process.exit(0);
