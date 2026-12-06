/* Muse, round 137: "Injuries are counted in game days. Out 105 more game days should be games."
   Every earlier pass measured the gap by recomputing the same window the code uses, which cannot catch an error in
   the window itself. This one OBSERVES. For each absence it reads the number off the ROSTER SCREEN'S OWN MARKUP,
   then plays on one advance at a time and counts the games the club actually played before the man came back. The
   played games come from the gains in SEA.weeks, never from SEA.sched, so the schedule's arithmetic is not an input.
   One advance at a time and not doAdvance: in a daily league one press skips the days you don't play, so a press is
   several advances and a man can come back in the middle of one.
   Two display sites, because they do not show the same set:
     roster screen (rosterOf)    a number for EVERY absence, season-long ones included
     injury panel (injuryHTML)   "out for the season" instead, where injSeason says so
   The man is matched by his roster slot and not his name: a club can carry two men of one name.
     node tools/measure/injury-observed.js           dist
     DIST=. node tools/measure/injury-observed.js    the published build */
const path=require('path'); const {load}=require('./../../test/harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const ADV=+(process.env.ADV||150);
const GAMES=[['mlb','baseball-coach-pro.html','Seattle'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas'],['epl','soccer-coach.html','Arsenal'],['nfl','football-coach-pro.html','Denver']];
const ONE=process.env.ONLY;
for(const [id,f,team] of GAMES){
  if(ONE&&ONE!==id)continue;
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','stepWord','injSeason','rosterOf'],
    settable:['S']});
  A.newDynasty(team,5,'T');
  let word=''; try{ word=A.stepWord(5) }catch(e){ word='(threw)' }
  /* what the roster screen prints for each hurt man, keyed by his slot. rosterOf draws one row per non-empty slot,
     starters then depth, in slot order, so the nth row is the nth non-empty slot. */
  const shownBySlot=t=>{ let h=''; try{ h=A.rosterOf(t)||'' }catch(e){ return {} }
    const R=A.SEA.roster[t]||[]; const slots=[]; R.forEach((p,i)=>{ if(p)slots.push(i) });
    const rows=h.split('class="prow2').slice(1); const o={};
    rows.forEach((r,j)=>{ const m=/class="outtag">out ([^<]+)</.exec(r); if(m&&slots[j]!=null)o[slots[j]]=m[1].trim() });
    return o };
  const track={}, done=[];
  let wkSeen=A.SEA.weeks.length;
  for(let k=0;k<ADV&&A.SEA&&A.SEA.phase==='week';k++){
    const clubs=Object.keys(A.SEA.roster||{});
    clubs.forEach(t=>{
      let act=[]; try{ act=A.SEA.talent.active(t)||[] }catch(e){ return }
      if(!act.length)return;
      let sh=null;
      act.forEach(e=>{ if(!e||!e.w)return; const key=t+'#'+e.idx; if(track[key])return;
        if(sh===null)sh=shownBySlot(t);
        let season=false; try{ season=!!A.injSeason(e.w) }catch(err){}
        track[key]={t:t,idx:e.idx,who:e.who,w:e.w,screen:sh[e.idx]||'(no row)',season:season,games:0,advs:0} }) });
    A.SEA.userTeam=A.S.myTeam;
    try{ A.SEA.advance() }catch(err){ break }
    const gained={};
    for(let i=wkSeen;i<A.SEA.weeks.length;i++)(A.SEA.weeks[i]&&A.SEA.weeks[i].games||[]).forEach(g=>{
      gained[g.home]=(gained[g.home]||0)+1; gained[g.away]=(gained[g.away]||0)+1 });
    wkSeen=A.SEA.weeks.length;
    Object.keys(track).forEach(key=>{ const r=track[key]; r.games+=(gained[r.t]||0); r.advs++;
      let still=false; try{ still=(A.SEA.talent.active(r.t)||[]).some(e=>e.idx===r.idx) }catch(e){}
      if(!still){ done.push(r); delete track[key] } });
  }
  const num=s=>{ const m=/^(\d+)/.exec(s||''); return m?+m[1]:null };
  const rep=(lab,set)=>{
    if(!set.length){ console.log(`  ${lab}: nothing ran its course`); return }
    const d=set.map(r=>{ const n=num(r.screen); return n==null?null:n-r.games }).filter(x=>x!=null);
    const sum=d.reduce((a,b)=>a+b,0), worst=set.slice().filter(r=>num(r.screen)!=null)
      .sort((a,b)=>(num(b.screen)-b.games)-(num(a.screen)-a.games))[0];
    const right=set.filter(r=>num(r.screen)===r.games).length;
    console.log(`  ${lab}: ${set.length} absences | the screen's number is right for ${right}, off by ${(sum/Math.max(1,d.length)).toFixed(1)} on average, worst ${worst?num(worst.screen)-worst.games:0}`);
    if(worst)console.log(`      worst: ${worst.t} ${worst.who} read "out ${worst.screen}" and missed ${worst.games} games over ${worst.advs} advances`);
  };
  console.log(`--- ${id} (unit word "${word}", daily ${!!A.LEAGUE.daily}, splitCup ${!!A.LEAGUE.splitCup}, outInGames ${!!A.LEAGUE.outInGames}) ---`);
  console.log(`  ran ${A.SEA.step} steps, phase now ${A.SEA.phase}; last fixture at week ${Math.max.apply(null,A.SEA.sched.map(g=>g.week))}`);
  /* the absences still running when the regular season ended: these are the spells the schedule cannot answer for,
     and the comment above outGamesIn claims they keep the step count. This says what the screen really prints. */
  const left=Object.keys(track).map(k=>track[k]);
  console.log(`  still out when the regular season ended: ${left.length}`);
  left.slice(0,6).forEach(r=>console.log(`      ${r.t} ${r.who}: screen "out ${r.screen}", missed ${r.games} games in the ${r.advs} advances since`));
  rep('roster screen, every absence', done);
  rep('the ones a panel shows a number for', done.filter(r=>!r.season));
  done.filter(r=>num(r.screen)!==r.games).slice(0,3)
    .forEach(r=>console.log(`      eg ${r.t} ${r.who}: screen "out ${r.screen}", missed ${r.games} games over ${r.advs} advances`));
}
