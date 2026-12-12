/* Round 150 build 3: does the scout carry ONE REAL FACT about how they beat you?

   Muse asked for "one real mismatch from the series" in the scout. Round 149 answered with
   an aggregate score, and that round's own triage says a score is not a mismatch: a
   goals-for total is the same KIND of fact as the W-L already on the card. This reads the
   box scores and names the man who did the damage.

   No new state was needed: every player carries pl.gl, a flat per-game log (step, the
   opponent's index in NAMES, flags, points for, points against, position index, then his
   stat line). Measured separately: gl is a SEASON log, emptied at the summer, so the
   sentence says "this season" and does not claim the career.

   Groups:
     man     a club you have played names a man, with words his own sport would print
     volume  the man named did the most damage ACROSS the meetings, not the best rate in
             one of them. This is a regression guard: ranking by statProd alone named a
             closer who pitched one good inning (33.2) over a designated hitter who went
             .308 with 3 home runs across all seven meetings (15.2), because statProd is a
             per-game rate.
     words   no man is ever named with an empty line (one candidate rendered blank, and a
             fact with no words is not a fact)
   On ENGINE_NOW=49 nothing may be named at all. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist');
const OLD=(+(process.env.ENGINE_NOW||50))<50;
const CASES=[["hockey-coach-pro.html","nhl","Boston",46],["basketball-coach-pro.html","nba","Boston",46],
  ["baseball-coach-pro.html","mlb","Seattle",60],["football-coach-pro.html","nfl","Kansas City",46]];
let groups={man:0,volume:0,words:0}, fails=[], discriminated=0;
const note=(g,ok,msg)=>{ groups[g]++; if(!ok)fails.push(g+": "+msg) };

for(const [file,lg,team,STEPS] of CASES){
  const A=load({file:path.join(D,file),expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive',
    'nemManOf','nemManLine','NAMES','glStride','POS','STAT_KEYS','statProd','statLine','ENGINE_V']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam;
  for(let i=0;i<STEPS;i++){ try{ A.doAdvance() }catch(e){ break }
    let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ } }

  /* every club you have actually met this season, and how often */
  const w=A.glStride(), oi=A.NAMES.indexOf(my), met={};
  Object.keys(A.SEA.roster).forEach(t=>{ if(t===my)return; let n=0;
    (A.SEA.roster[t]||[]).forEach(p=>{ if(!p||!p.gl)return; let c=0;
      for(let j=0;j+w<=p.gl.length;j+=w)if(p.gl[j+1]===oi)c++; if(c>n)n=c });
    if(n)met[t]=n });
  const opps=Object.keys(met).sort((a,b)=>met[b]-met[a]);
  if(!opps.length){ fails.push(`${lg}: no opponent met in ${STEPS} steps, so nothing was measured`); continue }

  /* EVERY club you have met, not only the most-met one: the case this guards (a man who
     outscores the series' real tormentor on one appearance) turns up against some clubs and
     not others, and testing one club made the group unable to fail. */
  let shown=0;
  opps.forEach(opp=>{
    const m=A.nemManOf(opp,my);
    note('man', OLD?!m:!!m, `${lg}: against ${opp} (met ${met[opp]}x) the reader returned ${m?m.n:"nothing"}`);
    note('words', !m||!!(m.words&&m.words.trim()), `${lg}: ${m?m.n:"?"} was named with an empty line`);

    const all=[];
    (A.SEA.roster[opp]||[]).forEach(p=>{ if(!p||!p.gl)return; let n=0, agg=null, pos=null;
      for(let k=0;k+w<=p.gl.length;k+=w){ if(p.gl[k+1]!==oi)continue; const P=A.POS[p.gl[k+5]]; if(!P)continue;
        const keys=A.STAT_KEYS[P.p]||[]; if(!agg){agg={};pos=P.p}
        keys.forEach((key,x)=>{ agg[key]=(agg[key]||0)+(p.gl[k+6+x]||0) }); n++ }
      if(!n||!agg)return; agg.g=n;
      let v=0; try{ v=A.statProd(pos,agg) }catch(e){}
      let words=""; try{ words=A.statLine(pos,agg)||"" }catch(e){}
      if(!words.trim()||!(v>0))return;
      all.push({n:p.n,v:v,g:n}) });

    if(m&&all.length){
      const most=all.reduce((x,y)=>y.g>x?y.g:x,0), need=Math.max(1,Math.ceil(most/2));
      const turned=all.filter(x=>x.g>=need), pool=turned.length?turned:all;
      const want=pool.reduce((b,x)=>!b||x.v>b.v?x:b,null);
      note('volume', m.n===want.n,
        `${lg} vs ${opp}: named ${m.n} (${m.g} of ${most}) but the best of those who turned up is ${want.n} (${want.g})`);
      const ghosts=all.filter(x=>x.g<need&&x.v>want.v);
      if(ghosts.length){ discriminated++;
        const g0=ghosts.sort((a,b)=>b.v-a.v)[0];
        if(discriminated<=3)console.log(`    ${lg} vs ${opp}: ranking on the bare total would have named ${g0.n} (${g0.g} of ${most} meetings, ${g0.v.toFixed(1)}) over ${want.n} (${want.g}, ${want.v.toFixed(1)})`); } }
    else if(OLD)note('volume', !m, `${lg}: a man was named on engine 49`);
    else fails.push(`${lg}: no candidate at all against ${opp}, met ${met[opp]} times`);

    if(m&&shown<1){ shown++;
      const line=(A.nemManLine(opp,my)||'').replace(/<[^>]*>/g,'');
      console.log(`  ${lg}: engine ${A.ENGINE_V}, ${opp} (${met[opp]}x) -> ${line||'(nothing)'}`); } });
  if(OLD)console.log(`  ${lg}: engine ${A.ENGINE_V}, ${opps.length} clubs met, nobody named`);
}
console.log('  groups: '+Object.keys(groups).map(k=>k+' '+groups[k]).join(', '));
const empty=Object.keys(groups).filter(k=>!groups[k]);
if(empty.length){ console.log('MISMATCH a group never ran: '+empty.join(', ')); process.exit(1) }
if(fails.length){ fails.forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH '+fails.length+' failed'); process.exit(1) }
if(!OLD&&!discriminated){ console.log('MISMATCH the volume group never met a case it could fail on: no higher-scoring man was excluded anywhere, so ranking on the bare total would pass this run too'); process.exit(1) }
console.log(OLD?'MATCH on engine 49 the scout names nobody, as it did'
  :'MATCH the scout names the man who did the most damage across your meetings, in his own sport’s words');
