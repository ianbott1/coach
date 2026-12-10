/* Does a reload replay the user's European season identically?
   The season in progress is NOT saved: rebuild() does SEA=new Season(U,S.seasonSeed) and replays every step
   from the career, feeding the user's recorded in-match answers back in (99_app.js:757 and the loop after it).
   So a reload is a deterministic replay, and round 146 swaps this.rng for this.euro.lrng inside _week around a
   European tie and restores it afterwards. If that swap is not reproduced exactly on replay, the European results
   move when the player reloads, which is the one thing careers may never do.
   Measures: the league-phase table, the user's own European scores, and the knockout winners, before and after. */
const path=require('path'); const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const FILE=path.resolve(process.env.FILE||'/Users/ianbott/football-coach-new/dist/soccer-coach.html');
const SEED=+(process.env.SEED||11), STEPS=+(process.env.STEPS||0);
const G=load({file:FILE,settable:['live','gameSel','view'],
  expose:['NAMES','SEA','S','U','newDynasty','doAdvance','rebuild','LEAGUE','live','gameSel','view']});

/* everything about this season's Europe that the player can see */
function fp(){ const sea=G.SEA, E=sea&&sea.euro; if(!E)return null;
  /* weeks[i] is {label,date,games,poll,standings}: the games are in .games, not the entry itself */
  const mine=[]; (sea.weeks||[]).forEach(wk=>((wk&&wk.games)||[]).forEach(g=>{
    if(g&&g.euro!==undefined)mine.push(g.home+' '+g.hp+'-'+g.ap+' '+g.away) }));
  return { tab:JSON.stringify([E.res||null,E.nights||null,E.done||null,E.champion||null,E.seed||null]),
    mine:mine.join(' | '), ko:JSON.stringify(E.ko||null),
    eff:(sea.talent&&typeof sea.talent.eff==='function')?(G.LEAGUE.euro.names||[]).filter(t=>G.NAMES.indexOf(t)<0)
      .slice(0,3).map(t=>t+':'+Math.round(sea.talent.eff(t,0))).join(','):'' } }

G.newDynasty('Arsenal',SEED,'T');
const weeks=G.LEAGUE.weeks;
let n=0; const cap=STEPS||(weeks+30);
while(n++<cap){ if(G.SEA.phase==='done')break; G.doAdvance() }
const before=fp(), steps=G.S.steps, sched=(G.SEA.sched||[]).filter(g=>g.euro!==undefined).length;
if(!before){ console.log('NO EURO STATE'); process.exit(1) }

/* the reload: replay the career from its saved steps, exactly as opening the save does */
G.rebuild();
const after=fp(), sched2=(G.SEA.sched||[]).filter(g=>g.euro!==undefined).length;

const keys=['tab','mine','ko','eff'];
const diff=keys.filter(k=>before[k]!==after[k]);
console.log('seed '+SEED+'  steps replayed '+steps+'  euro fixtures in sched: '+sched+' before, '+sched2+' after');
console.log('  the user\'s own European scores: '+(before.mine||'(none)'));
console.log('  continental strength still finite after reload: '+(after.eff||'(none)'));
keys.forEach(k=>{ if(before[k]!==after[k]){
  console.log('  MOVED on reload: '+k); console.log('    before: '+String(before[k]).slice(0,190));
  console.log('    after:  '+String(after[k]).slice(0,190)) } });
console.log(JSON.stringify({steps,sched,sched2,moved:diff,ties:before.mine?before.mine.split(' | ').length:0}));
console.log(diff.length?'MISMATCH a reload does not replay Europe identically':'MATCH a reload replays Europe identically');
