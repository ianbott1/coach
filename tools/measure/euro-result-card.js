/* What does the RESULT card say after the player's own European tie?
   Core's cup branch (99_app.js, the hmove line) reads LEAGUE.cup.rounds[g.round+1] and LEAGUE.cup.name, which
   are the FA Cup's. A European tie is pushed cup-shaped, so the card could announce an FA Cup round or say the
   player is out of the FA Cup on a night they were playing in Europe. LEAGUE.cup.result is consulted first, so
   this measures the card rather than assuming either way. */
const path=require('path'); const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const SEED=+(process.env.SEED||11);
const G=load({file:path.resolve(process.env.FILE||'/Users/ianbott/football-coach-new/dist/soccer-coach.html'),
  keepNodes:true, settable:['live','gameSel','playerSel','tacticsOpen','view','reveal','flash'],
  expose:['SEA','S','NAMES','newDynasty','doAdvance','render','LEAGUE','view','gameSel','playerSel',
    'tacticsOpen','reveal','flash','live','endLive']});
const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&middot;/g,'.').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
G.newDynasty('Arsenal',SEED,'T');
const out=[]; let bad=0, n=0;
while(n++<(G.LEAGUE.weeks+40)){
  if(G.SEA.phase==='done')break;
  const before=(G.SEA.weeks||[]).reduce((a,w)=>a+(((w&&w.games)||[]).filter(g=>g&&g.euro!==undefined).length),0);
  G.doAdvance();
  let guard=0; while(G.live&&guard++<8)G.endLive();
  const after=(G.SEA.weeks||[]).reduce((a,w)=>a+(((w&&w.games)||[]).filter(g=>g&&g.euro!==undefined).length),0);
  if(after>before){
    /* a European tie was just played: read the result card the player is shown */
    G.gameSel=null; G.playerSel=null; G.tacticsOpen=null; G.view='team'; G.reveal=null;
    try{ G.render() }catch(e){ out.push('RENDER THREW '+e.message); continue }
    const s=strip((global.__nodes.app||{}).innerHTML);
    const i=s.search(/Into the|Out of the|WINNERS|winners|European|Europe/);
    const seg=i>=0?s.slice(Math.max(0,i-70),i+130):'(no round wording on the card)';
    const wrong=/fourth round|third round|fifth round|quarter-final of the FA|Out of the FA Cup|FA Cup winners/i.test(s);
    if(wrong)bad++;
    if(out.length<6)out.push((wrong?'WRONG COMPETITION: ':'ok: ')+seg);
  }
}
out.forEach(l=>console.log('  '+l));
console.log(JSON.stringify({cardsRead:out.length,namingTheFaCup:bad}));
console.log(bad?'MISMATCH the result card after a European tie talks about the FA Cup'
  :'MATCH the result card does not misname the competition');
