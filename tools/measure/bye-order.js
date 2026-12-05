/* Muse: "Soccer's bye weeks are out of order. Matchday 7 Bye listed before Matchday 6, Matchday 13 Bye before 11."
   digestBlock labels a played row with LEAGUE.myGameLabel, which counts the team's OWN league games, and a bye row
   with the week's own label, which counts the league's weeks. Soccer is the only league that has both: cfb and nfl
   have a bye row but no myGameLabel, and the daily leagues skip idle days entirely. So the two numbers mean
   different things and the list reads as though it jumps back.
     node tools/measure/bye-order.js            soccer on dist
     DIST=. node tools/measure/bye-order.js     the published build */
const path=require('path'); const {load}=require('./../../test/harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
const GAMES=[['epl','soccer-coach.html','Arsenal'],['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver']];
let bad=0, rows=0;
for(const [id,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','newDynasty','doAdvance','digestBlock','flash','LEAGUE'],
    settable:['flash']});
  A.newDynasty(team,5,'T');
  const seen=[];
  for(let step=0;step<40;step++){
    try{ A.doAdvance() }catch(e){ break }
    if(!A.SEA||!A.SEA.weeks||!A.SEA.weeks.length)continue;
    // the digest covers every week played so far
    try{ A.flash={from:0,to:A.SEA.weeks.length-1,step:A.SEA.weeks.length-1} }catch(e){}
    let h=''; try{ h=A.digestBlock() }catch(e){ continue }
    if(!h)continue;
    const labels=[...String(h).matchAll(/<span class="dwk">([^<]*)<\/span>/g)].map(m=>strip(m[1]));
    if(labels.length>seen.length)seen.length=0, seen.push(...labels);
  }
  if(!seen.length){ console.log(`${id}: the digest printed no rows`); continue }
  const num=s=>{ const m=/(\d+)/.exec(s); return m?+m[1]:null };
  const back=[]; let prev=null;
  seen.forEach((L,i)=>{ const n=num(L); if(n==null)return;        // "Cup" has no number
    if(prev!=null&&n<prev)back.push(`row ${i+1} "${L}" after "${seen[i-1]}"`);
    prev=n });
  rows+=seen.length; if(back.length)bad+=back.length;
  console.log(`${id}: ${seen.length} rows, ${back.length} that step backwards${back.length?': '+back.slice(0,6).join('; '):''}`);
  console.log(`   ${seen.join(' | ')}`);
}
console.log(`\n${bad} rows of ${rows} step backwards`);
