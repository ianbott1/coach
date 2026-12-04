/* Hockey's goal log reads in order on the clock it prints. Round 137: the list was sorted by the raw minute played
   while the clock shown added a per-event offset of up to 59 seconds, so two goals less than a minute apart were
   listed in one order and showed times in the other ("Vegas 17:39 listed after Chicago 17:10": Instinct, round 136).
   Measured at 69 of 3072 goal rows over 496 box scores on the round 136 build, none of them crossing a period.
     node test/hk-goal-order.js            MATCH or MISMATCH */
const path=require('path');const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const A=load({file:path.join(DIST,'hockey-coach-pro.html'),
  expose:['S','SEA','newDynasty','NAMES','sportBox','hkGoalNames']});
const PER=['1st','2nd','3rd','OT'];
let boxes=0, rows=0, bad=0, ex=[];
for(let s=0;s<3;s++){
  A.newDynasty(A.NAMES[s%A.NAMES.length],s+1,'T');
  let g=0; while(A.SEA.phase==='week'&&g++<700)A.SEA.advance();
  for(const wk of A.SEA.weeks||[]) for(const gm of wk.games||[]){
    if(!(gm.drives||[]).length)continue;
    let h=''; try{ h=A.sportBox(gm)||'' }catch(e){ continue }
    const i=h.indexOf('Goals</div>'); if(i<0)continue;
    const cells=[...h.slice(i).matchAll(/>((?:1st|2nd|3rd|OT) \d+:\d{2})</g)].map(m=>m[1]);
    if(cells.length<2)continue; boxes++;
    /* the rows are the engine's own order: fixing the clock must never reorder a goal, or the log names the wrong
       scorer first (round 137: sorting by the drawn seconds moved 11 of 81 games off the engine's order) */
    const eng=[]; (gm.drives||[]).forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k==='goal')eng.push(e) }));
    const want=eng.slice().sort((a,b)=>a.m-b.m)
      .map(e=>A.hkGoalNames(e.side==='home'?gm.home:gm.away,e).n);
    /* the cells come out clock, team, scorer per row, so the scorers are every third one. Compared position by
       position, not by indexOf: a scorer who scores twice in a game would match his own first row. */
    const cellsAll=[...h.slice(i).matchAll(/<td[^>]*>([^<]*?)(?:<span|<\/td)/g)].map(m=>m[1].trim());
    const names=cellsAll.filter((c,ix)=>ix%3===2).map(n=>n.replace(/ (?:PP|EN)$/,''));
    if(names.length===want.length){
      for(let k=0;k<want.length;k++) if(names[k]!==want[k]){ bad++;
        if(ex.length<4)ex.push('the log is not the engine order: engine '+want.join(' > ')+'  printed '+names.join(' > ')); break }
    }
    let pp=-1, pt=1e9, flagged=false;
    for(const c of cells){ rows++;
      const p=PER.indexOf(c.split(' ')[0]), tt=c.split(' ')[1].split(':'), sec=(+tt[0])*60+(+tt[1]);
      /* within a period the clock counts down, so time left never grows; a period never goes back */
      if(p<pp||(p===pp&&sec>pt)){ bad++; if(!flagged){ if(ex.length<4)ex.push(cells.join('  ')); flagged=true } }
      pp=p; pt=sec }
  }
}
if(ex.length)ex.forEach(e=>console.log('  FAIL '+e));
console.log((bad||boxes<50?'MISMATCH ':'MATCH ')+`${rows} goal rows in ${boxes} box scores, ${bad} out of order`);
process.exit(bad||boxes<50?1:0);
