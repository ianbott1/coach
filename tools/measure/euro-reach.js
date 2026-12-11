/* round 146: can a tester actually reach a European night? Season one's entrants are written down, so most
   clubs see nothing. Start a career at each of several clubs and count the European games the USER plays in
   season one, by walking the calendar and looking for an opponent outside the league.
     node tools/measure/euro-reach.js    last line: REACH <n> of <m> clubs played a European night */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const CLUBS=(process.env.CLUBS||'Arsenal,Liverpool,Aston Villa,Brighton,Wrexham,Everton').split(',');
let reached=0; const rows=[];
for(const c of CLUBS){
  const A=load({file:F,expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','NAMES']});
  let euro=0,games=0;
  try{
    A.newDynasty(c,5,'T');
    for(let g=0;g<45&&A.SEA.phase==='week';g++){
      A.doAdvance();
      let n=0; while(A.live&&!A.live.done&&n++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
      (A.SEA.weeks||[]).forEach(w=>{});
    }
    /* count from the season's own record: a game of mine against a club that is not in the league */
    const my=A.S.myTeam, seen=new Set();
    (A.SEA.weeks||[]).forEach((w,wi)=>{ (w&&w.games||[]).forEach(gm=>{
      if(gm.home!==my&&gm.away!==my)return; games++;
      const opp=gm.home===my?gm.away:gm.home;
      if(A.NAMES.indexOf(opp)<0){ euro++; seen.add(opp) } }) });
    rows.push('  '+c+': '+games+' games of mine, '+euro+' against a club outside the league'+(euro?' ('+[...seen].slice(0,3).join(', ')+')':''));
  }catch(e){ rows.push('  '+c+': FAILED '+e.message) }
  if(euro>0)reached++;
}
rows.forEach(r=>console.log(r));
console.log('REACH '+reached+' of '+CLUBS.length+' clubs played a European night in season one');
