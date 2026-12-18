/* Instinct: "assists 0-0 beside a scoring summary full of assists" in hockey. Unmeasured until now.
   Method: play whole hockey games the way the game plays them, then for each game compare
     (a) the assists the GOAL EVENTS credit (the scoring summary's own source), against
     (b) the assists every skater row of the BOX SCORE holds.
   If the summary credits assists and the box totals zero, that is the report. A disagreement either way is a
   finding; agreement in both at zero proves nothing, so the probe says so. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','hockey-coach-pro.html'), keepNodes:true,
  expose:['newDynasty','SEA','S','U','doAdvance','render','NAMES','live','answerLive','liveTick','ENGINE_V',
          'gameSel','playerSel','tacticsOpen','flash','hkGoalNames','boxFor','HL_SPORT']});
A.newDynasty(process.argv[2]||'Boston',+(process.argv[3]||5),'T');
A.S.watchMode='always'; A.S.highlights='all';
console.log('    hockey-coach-pro  '+A.S.myTeam+'  seed '+(process.argv[3]||5)+'  engine '+A.ENGINE_V);
let games=0, rows=[];
for(let n=0;n<160 && games<6;n++){
  A.doAdvance();
  if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<20000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  const g=(A.flash&&A.flash.g)?A.flash.g:null;
  if(!g||!g.ev)continue;
  games++;
  /* (a) the goal events: every assist they name */
  const goals=(g.ev||[]).filter(e=>e&&(e.k==='goal'||e.type==='goal'||e.goal));
  let evAssists=0, withAssist=0;
  goals.forEach(e=>{ const a=[e.a1,e.a2,e.an1,e.an2].filter(v=>v!=null&&v!==''&&v!==false);
    evAssists+=a.length; if(a.length)withAssist++ });
  /* (b) the box score: every skater's ast */
  let boxAssists=null;
  try{ const B=(typeof A.boxFor==='function')?A.boxFor(g):null;
    if(B)boxAssists=JSON.stringify(B).match(/"ast":\s*(\d+)/g);
  }catch(e){}
  let boxSum=null;
  if(boxAssists)boxSum=boxAssists.reduce((s,x)=>s+(+x.replace(/\D/g,'')),0);
  /* (c) whatever the stat panel shows, read off the season record for both clubs */
  let seasonAst=null;
  try{ const st=A.SEA.stats||A.SEA.sk||null; if(st)seasonAst=0; }catch(e){}
  rows.push({w:A.SEA.step, score:(g.hs!=null?g.hs+'-'+g.as:'?'), goals:goals.length, evAssists, withAssist, boxSum});
}
console.log('    watched '+games+' whole games');
rows.forEach(r=>console.log('      step '+String(r.w).padEnd(3)+' score '+String(r.score).padEnd(6)
  +' goals '+String(r.goals).padEnd(3)+' assists named by the events '+String(r.evAssists).padEnd(3)
  +' (on '+r.withAssist+' goals)   box score assists '+(r.boxSum==null?'not read':r.boxSum)));
const anyEv=rows.reduce((s,r)=>s+r.evAssists,0), anyBox=rows.reduce((s,r)=>s+(r.boxSum||0),0);
console.log('    totals: events named '+anyEv+' assists, the box holds '+anyBox);
if(!games)console.log('    >>> MEASURED NOTHING: no whole game was watched');
else if(!anyEv&&!anyBox)console.log('    >>> MEASURED NOTHING USEFUL: both are zero, so this cannot tell a bug from a quiet set of games');
else if(anyEv&&!anyBox)console.log('    >>> REPRODUCED: the events credit '+anyEv+' assists and the box score holds none');
else if(anyEv!==anyBox)console.log('    >>> THEY DISAGREE: events '+anyEv+' against the box\'s '+anyBox);
else console.log('    >>> they agree at '+anyEv+', so the assists the summary shows are the assists the box holds');
