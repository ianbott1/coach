/* The "What happened" digest never steps backwards (round 137; Muse: "Soccer's bye weeks are out of order.
   Matchday 7 Bye listed before Matchday 6, Matchday 13 Bye before 11").
   A played row is numbered by the club's own league games (LEAGUE.myGameLabel) while a bye row used to borrow the
   week's own label, which counts the league's weeks. Soccer is the only league with both: college and pro football
   have bye rows but no myGameLabel, and the daily leagues skip idle days. The two numbers counted different things,
   so after one bye every later bye row read ahead of the games around it.
   Groups: order (no row steps back), byes (soccer really did draw bye rows, or this test proves nothing),
   rows (every league drew a digest at all).
     node test/digest-order.js        last line: MATCH or MISMATCH
     DIST=. node test/digest-order.js   the published build: order fails in soccer */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
const GAMES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['ncaab','basketball-coach.html','Duke'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
const ran={order:0,byes:0,rows:0}, hurt={order:0,byes:0,rows:0};
let bad=0; const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; hurt[k]++; if(bad<=12)console.log('  FAIL '+m)}};
for(const [id,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','newDynasty','doAdvance','digestBlock','flash','LEAGUE'],
    settable:['flash']});
  A.newDynasty(team,5,'T');
  let seen=[], byes=0;
  for(let step=0;step<40;step++){
    try{ A.doAdvance() }catch(e){ break }
    if(!A.SEA||!A.SEA.weeks||!A.SEA.weeks.length)continue;
    try{ A.flash={from:0,to:A.SEA.weeks.length-1,step:A.SEA.weeks.length-1} }catch(e){}
    let h=''; try{ h=A.digestBlock() }catch(e){ continue }
    if(!h)continue;
    const rows=[...String(h).matchAll(/<div class="drow">([\s\S]*?)<\/div>\s*$/gm)];
    const labels=[...String(h).matchAll(/<span class="dwk">([^<]*)<\/span>/g)].map(m=>strip(m[1]));
    const isBye=[...String(h).matchAll(/<span class="dres bye">/g)].length;
    if(labels.length>=seen.length){ seen=labels; byes=isBye }
  }
  ok('rows',seen.length>0,`${id}: the digest printed no rows at all, so nothing here was checked`);
  if(!seen.length)continue;
  const num=s=>{ const m=/(\d+)/.exec(s); return m?+m[1]:null };
  const back=[]; let prev=null;
  seen.forEach((L,i)=>{ const n=num(L); if(n==null)return;        // a bye carries no number, and "Cup" has none
    if(prev!=null&&n<prev)back.push(`"${L}" after "${seen[i-1]}"`);
    prev=n });
  ok('order',!back.length,`${id}: ${back.length} of ${seen.length} digest rows step backwards: ${back.slice(0,4).join('; ')}`);
  /* soccer is the sport the report came from and the only one that can hit this, so if it stops drawing bye rows
     this test has quietly stopped testing anything */
  if(id==='epl')ok('byes',byes>0,`epl: the digest drew no bye rows in a whole season, so the case this test exists for was never reached`);
  console.log(`  ${back.length?'FAIL':'ok  '} ${id}: ${seen.length} rows, ${byes} of them byes, ${back.length} stepping backwards`);
}
console.log(Object.keys(ran).map(k=>`${k} ${hurt[k]?hurt[k]+' of ':''}${ran[k]}`).join(', '));
console.log(bad?'MISMATCH '+bad+' failed':'MATCH');
process.exit(0);
