/* round 146: what competitions does a soccer career actually contain? One Arsenal season, every game the
   user plays, labelled by what the game itself says it is.
     node tools/measure/comps.js    last line: COMPS <list> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const A=load({file:F,expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','NAMES','LEAGUE']});
A.newDynasty('Arsenal',5,'T');
for(let g=0;g<60&&A.SEA.phase==='week';g++){ A.doAdvance();
  let n=0; while(A.live&&!A.live.done&&n++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
const my=A.S.myTeam, tally={};
(A.SEA.weeks||[]).forEach(w=>(w&&w.games||[]).forEach(gm=>{
  if(gm.home!==my&&gm.away!==my)return;
  const opp=gm.home===my?gm.away:gm.home, outside=A.NAMES.indexOf(opp)<0;
  const label=outside?'EUROPE (opponent outside the league)':(gm.cup?'a domestic cup tie':'a league match');
  tally[label]=(tally[label]||0)+1 }));
Object.keys(tally).sort().forEach(k=>console.log('  '+tally[k]+'  '+k));
console.log('  the cup this game calls its domestic one: '+((A.LEAGUE&&A.LEAGUE.cup&&(A.LEAGUE.cup.name||A.LEAGUE.cup.title))||'(unnamed)'));
console.log('COMPS '+Object.keys(tally).length+' kinds of game in one Arsenal season');
