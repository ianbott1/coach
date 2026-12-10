/* The reload test, but ANSWERING the in-match prompts instead of skipping them.
   euro-reload.js drains matches with endLive(), which takes the neutral option, so it only proved that a
   replay of SKIPPED matches is identical. The replay's whole job is to feed the user's recorded answers back
   in (S.calls, read by the rebuild loop), so a career where the user actually answered is the case that
   matters. Answers are taken by position in the options list, with a fixed rotation, so the same career is
   reproducible; what is measured is whether the replay lands on the same European season, not which option
   is best. */
const path=require('path'); const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const SEED=+(process.env.SEED||11), CLUB=process.env.CLUB||'Arsenal';
const G=load({file:path.resolve(process.env.FILE||'/Users/ianbott/football-coach-new/dist/soccer-coach.html'),
  settable:['live'],expose:['SEA','S','U','NAMES','newDynasty','doAdvance','rebuild','LEAGUE','live',
    'answerLive','endLive','liveTick']});
function fp(){ const sea=G.SEA, E=sea&&sea.euro; if(!E)return null;
  const mine=[]; (sea.weeks||[]).forEach(wk=>((wk&&wk.games)||[]).forEach(g=>{
    if(g&&g.euro!==undefined)mine.push(g.home+' '+g.hp+'-'+g.ap+' '+g.away+(g.pens?' (pens)':'')) }));
  return { res:JSON.stringify([E.res||null,E.done||null,E.champion||null,E.seed||null]),
    mine:mine.join(' | '), ko:JSON.stringify(E.ko||null) } }
G.newDynasty(CLUB,SEED,'T');
let answered=0, rot=0, n=0;
while(n++<(G.LEAGUE.weeks+40)){
  if(G.SEA.phase==='done')break;
  G.doAdvance();
  /* drive the match the way skipLive() does: liveTick alone only schedules a timer and returns, so no prompt
     ever arrives and the loop spins. kicked+ff is the engine's own fast-forward, which runs to the next ask. */
  let guard=0;
  while(G.live&&!G.live.done&&guard++<3000){
    if(G.live.ask){
      const o=(G.live.ask.dp&&G.live.ask.dp.opts)||[];
      if(!o.length){ break }
      const pick=o[rot++%o.length];
      try{ G.answerLive(pick[0]); answered++ }catch(e){ break }
      continue;
    }
    if(G.live.timer){ try{ clearTimeout(G.live.timer) }catch(e){} G.live.timer=null }
    G.live.kicked=true; G.live.ff=true;
    try{ G.liveTick() }catch(e){ break }
  }
  let g2=0; while(G.live&&g2++<8)G.endLive();
}
const before=fp(), calls=Object.keys(G.S.calls||{}).length, steps=G.S.steps;
if(!before){ console.log('NO EURO STATE'); process.exit(1) }
G.rebuild();
const after=fp();
const keys=['res','mine','ko'];
const moved=keys.filter(k=>before[k]!==after[k]);
console.log('seed '+SEED+'  prompts answered '+answered+'  recorded call keys '+calls+'  steps '+steps);
console.log('  ties: '+(before.mine||'(none)').slice(0,150));
moved.forEach(k=>{ console.log('  MOVED on reload: '+k);
  console.log('    before: '+String(before[k]).slice(0,170));
  console.log('    after:  '+String(after[k]).slice(0,170)) });
console.log(JSON.stringify({answered,calls,steps,moved}));
console.log(moved.length?'MISMATCH a reload does not replay an ANSWERED European season identically'
  :'MATCH a reload replays an ANSWERED European season identically');
