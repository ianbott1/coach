/* An axis is a coach's CHOICE, kept with the step it was made at and replayed (round 151, engine 51). Three things
   have to hold, and nothing measured them until this test:
     - a game already played does not move when you change an axis afterwards;
     - a reload replays every game to the same result, because the change is in S.chLog with its step;
     - the choice itself survives the reload.
   Measured by playing five steps on one setting, changing it through the recorded path, playing five more, then
   rebuilding the career from the save and comparing every game.
     node test/tac-replay.js [dist-dir]        last line: MATCH or MISMATCH */
const path=require('path');
const DIR=process.env.DIST||process.argv.slice(2).find(a=>a&&!a.endsWith('.js'))||'dist';   /* slice(2): argv[0] is the node binary */
const {load}=require(path.resolve(__dirname,'harness.js'));
const RUNS=[['football-coach-pro.html','Green Bay','lean','pass'],['football-coach.html','Alabama','lean','pass'],
            ['football-coach-pro.html','Dallas','book','air'],['football-coach.html','Alabama','dbook','bear'],
            ['basketball-coach-pro.html','Boston','pace','run'],['basketball-coach.html','Duke','pace','run'],
            ['hockey-coach-pro.html','Boston','sys','trap'],['baseball-coach-pro.html','Boston','run','green']];
let bad=0, groups=0;
for(const [f,team,axis,to] of RUNS){
  const A=load({file:path.resolve(DIR,f),settable:['view','playerSel','tacticsOpen','gameSel','live'],
    expose:['S','SEA','U','newDynasty','doAdvance','rebuild','save','noteChoice','sportTacTable','sportTacNow','live']});
  A.newDynasty(team,5,'T');
  if(!A.sportTacTable||!A.sportTacTable()){ console.log('  '+f.padEnd(26)+'no axes in this game'); continue }
  const my=A.S.myTeam;
  const res=()=>{ const o=[]; (A.SEA.weeks||[]).forEach(w=>(w&&w.games||[]).forEach(g=>o.push(g.home+'@'+g.away+' '+g.hp+'-'+g.ap))); return o };
  /* five steps on the setting the career starts with */
  for(let i=0;i<5;i++){ A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<4000){ if(A.live.ask)break; try{ A.liveTick&&A.liveTick() }catch(e){ break } } }
  const before=res(), nBefore=before.length;
  /* change it the way the page does: through noteChoice, so it is kept with this step */
  const was=A.S.tac?JSON.parse(JSON.stringify(A.S.tac)):null;
  A.S.tac=Object.assign({},A.S.tac||{}); A.S.tac[axis]=to; A.SEA.tac=A.S.tac;
  try{ A.noteChoice('t',was,A.S.tac) }catch(e){}
  A.save();
  for(let i=0;i<5;i++){ A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<4000){ if(A.live.ask)break; try{ A.liveTick&&A.liveTick() }catch(e){ break } } }
  const after=res();
  /* 1: the games played before the change did not move */
  const moved=before.filter((x,i)=>after[i]!==x);
  groups++;
  const g1=moved.length===0&&nBefore>0;
  /* 2: a reload replays every game the same way */
  A.save();
  let g2=false, afterReload=[];
  try{ A.rebuild(); afterReload=res(); g2=afterReload.length===after.length&&after.every((x,i)=>afterReload[i]===x) }catch(e){ g2=false }
  /* 3: the choice survived */
  const now=A.sportTacNow?A.sportTacNow():{};
  const g3=now&&now[axis]===to;
  if(!g1||!g2||!g3)bad++;
  console.log('  '+f.replace('-coach','').replace('.html','').padEnd(16)
    +(g1&&g2&&g3?'PASS':'FAIL')
    +'  games before the change '+nBefore+', after '+after.length
    +'  |  played games unmoved: '+(nBefore>0?(g1?'yes':'NO, '+moved.length+' moved'):'NO CASE')
    +'  |  reload replays the same: '+(g2?'yes ('+afterReload.length+' games)':'NO')
    +'  |  the choice survived: '+(g3?'yes':'NO, it reads '+JSON.stringify(now[axis])));
}
console.log('  games checked: '+groups+', failing '+bad);
if(!groups){ console.log('  NO GROUP RAN'); bad++ }
console.log(bad?'MISMATCH':'MATCH');
