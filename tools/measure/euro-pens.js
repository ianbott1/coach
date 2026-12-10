/* Does a LEAGUE-PHASE European night go to penalties? It must not: the league phase is a table, and a draw is
   a legitimate result worth a point. The fixture is pushed cup:true because it needs a cup's plumbing, and
   _resolve settles a level cup tie with extra time and penalties, so the plumbing may be deciding games the
   competition does not decide. Also checks the legs: a FIRST leg must never be settled either. */
const path=require('path'); const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const CLUB=process.env.CLUB||'Arsenal';
const G=load({file:path.resolve(process.env.FILE||'/Users/ianbott/football-coach-new/dist/soccer-coach.html'),
  settable:['live'],expose:['SEA','S','NAMES','newDynasty','doAdvance','LEAGUE','live','endLive']});
const tot={lgTies:0,lgDraw:0,lgPens:0,lgOt:0,leg1:0,leg1Pens:0,leg1Ot:0,leg2:0,leg2Pens:0,fin:0,finPens:0};
const bad=[];
(process.env.SEEDS||'3,5,7,11,23,41,57,99').split(',').forEach(sd=>{
  G.newDynasty(CLUB,+sd,'T');
  let n=0; while(n++<(G.LEAGUE.weeks+40)){ if(G.SEA.phase==='done')break; G.doAdvance();
    let g=0; while(G.live&&g++<8)G.endLive(); }
  (G.SEA.weeks||[]).forEach(wk=>((wk&&wk.games)||[]).forEach(g=>{
    if(!g||g.euro===undefined)return;
    const lvl=g.hp===g.ap;
    if(typeof g.euro==='number'){ tot.lgTies++; if(lvl)tot.lgDraw++;
      if(g.pens){ tot.lgPens++; if(bad.length<5)bad.push('seed '+sd+' week '+g.week+' LEAGUE PHASE went to penalties: '+g.home+' '+g.hp+'-'+g.ap+' '+g.away) }
      if(g.ot){ tot.lgOt++; if(bad.length<5)bad.push('seed '+sd+' week '+g.week+' LEAGUE PHASE went to extra time: '+g.home+' '+g.hp+'-'+g.ap+' '+g.away) } }
    else { const bit=String(g.euro).split(':'), R=bit[1], leg=+bit[3];
      if(R==='f'){ tot.fin++; if(g.pens)tot.finPens++ }
      else if(leg===0){ tot.leg1++; if(g.pens){ tot.leg1Pens++; if(bad.length<5)bad.push('seed '+sd+' week '+g.week+' FIRST LEG went to penalties: '+g.home+' '+g.hp+'-'+g.ap+' '+g.away) } if(g.ot)tot.leg1Ot++ }
      else { tot.leg2++; if(g.pens)tot.leg2Pens++ } }
  }));
});
console.log(JSON.stringify(tot));
bad.forEach(l=>console.log('  '+l));
const wrong=tot.lgPens+tot.lgOt+tot.leg1Pens+tot.leg1Ot;
console.log('  league-phase draws: '+tot.lgDraw+' of '+tot.lgTies+' ('+Math.round(100*tot.lgDraw/Math.max(1,tot.lgTies))+'%)');
console.log(wrong?'MISMATCH '+wrong+' European games were settled by a competition that does not settle them'
  :'MATCH only the rounds that should be settled are settled');
