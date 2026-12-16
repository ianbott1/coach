/* Baseball's one ledger (round 165). The other four sports have had one since round 136 (bb, hk, sc) or 156 (fb),
   each proving that the live panel, the box score and the season line are the same ledger rather than three
   allocations of the same total. Baseball had no such test, which is the gap this closes: Muse's #1 ask was "one
   event ledger every screen reads from; delete allocated stats", and nobody had ever checked baseball's.
     The invariants, the same shape as hockey's "saves + goals against = shots":
       the batting lines' runs sum to the scoreboard's runs (g.hp/g.ap, NOT hs/as, which baseball does not use)
       a batting line's hits never exceed its at-bats
       a batting line's hits are the innings' own (d.hits)
     node test/bs-ledger.js [file.html] [seasons=1]      last line: MATCH or MISMATCH
   boxLines(g,step,true) needs the WEEK INDEX as step: passed undefined it returns null for every game, which read
   as "baseball keeps no box score" for half an hour. */
const path=require('path');const {load}=require('./harness.js');
const F=process.argv.slice(2).find(a=>a.endsWith('.html'))||path.join(path.resolve(process.env.DIST||path.join(__dirname,'..','dist')),'baseball-coach-pro.html');
const NS=+(process.argv.slice(2).find(a=>/^\d+$/.test(a))||1);
const A=load({file:F,expose:['S','SEA','newDynasty','doAdvance','sportBox','boxLines','NAMES','POS','STAT_KEYS','ENGINE_V','glStride']});
A.newDynasty(process.env.TEAM||'Boston',+(process.env.SEED||5),'T');
let bad=0, games=0; const ex={}, tally={};
const chk=(k,c,m)=>{ tally[k]=(tally[k]||0)+1; if(!c){ bad++; ex[k]=ex[k]||{n:0,m:[]}; ex[k].n++; if(ex[k].m.length<3)ex[k].m.push(m) } };
for(let s=0;s<NS;s++){
  let guard=0; while(A.SEA.phase!=='done'&&guard++<900)A.doAdvance();
  const my=A.S.myTeam;
  A.SEA.weeks.forEach((W,step)=>(W.games||[]).forEach(g=>{
    if(!g||(g.home!==my&&g.away!==my))return;
    if(g.hp==null||g.ap==null)return;
    const BL=A.boxLines(g,step,true); if(!BL)return;
    const rows=sd=>(BL[sd]||[]);
    if(!rows('home').length&&!rows('away').length)return;
    games++;
    const tag=`${A.SEA.year} ${g.away} ${g.ap} at ${g.home} ${g.hp}`;
    [['home',g.hp],['away',g.ap]].forEach(([sd,runs])=>{
      const bat=rows(sd).filter(x=>x.s&&x.pos!=='P');
      if(!bat.length)return;
      const sr=bat.reduce((t,x)=>t+(+x.s.r||0),0), sh=bat.reduce((t,x)=>t+(+x.s.h||0),0);
      if(runs!=null)chk('box: the batting lines\' runs are the scoreboard\'s',sr===runs,`${tag} ${g[sd]}: box ${sr}, scoreboard ${runs}`);
      /* NOT g.hh/g.ah: those are the result card's partial reveal score, derived from the FINAL score by hf()
         in core, not hits. Asserting hits against them failed 324 of 324 on a correct box. */
      chk('box: a batting line never shows more hits than at-bats',bat.every(x=>(+x.s.h||0)<=(+x.s.ab||0)),`${tag} ${g[sd]}`);
      /* the innings carry the real hits in d.hits=[home,away], as a RUNNING TOTAL like sh/sa, not a per-inning
         count: summing them gave "box 9, innings 51" on a box that was right. Take the last inning's. */
      const last=(g.drives||[]).filter(d=>d&&d.hits).pop();
      const ih=last?(+last.hits[sd==='home'?0:1]||0):0;
      if(ih)chk('box: the batting lines\' hits are the innings\' own',sh===ih,`${tag} ${g[sd]}: box ${sh}, innings ${ih}`);
    });
  }));
  if(s<NS-1){ let g2=0; while(A.SEA.phase==='done'&&g2++<40)A.doAdvance() }
}
Object.keys(tally).sort().forEach(k=>{ const e=ex[k];
  console.log(`  ${e?'FAIL':'ok  '} ${k}: ${e?e.n+' of '+tally[k]+' off':tally[k]+' checked'}`);
  if(e)e.m.forEach(m=>console.log('     '+m)) });
console.log(`  games judged ${games}`);
if(!games){ console.log('MISMATCH judged no game, so this measured nothing'); process.exit(1) }
if(!Object.keys(tally).length){ console.log('MISMATCH no check ran'); process.exit(1) }
console.log(bad?'MISMATCH baseball does not keep one ledger':'MATCH one ledger: the box is the scoreboard');
