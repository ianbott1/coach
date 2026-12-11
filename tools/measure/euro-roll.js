/* round 146 Build 2: the ROLLOVER. Season one's competition comes from written-down entrants; season two's
   must come from the real euroBank and the real final table. Until now the qualification rule was only ever
   called with a table I constructed by hand, so the path the GAME uses has never run.
     node tools/measure/euro-roll.js      last line: ROLL <pass> of <n> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const club=process.env.CLUB||'Chelsea';
const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','NAMES',
  'commitOffseason','LEAGUE','CONF','DIVS','euro2Qualified']});
let pass=0,n=0; const ck=(w,c,g)=>{ n++; if(c)pass++; else console.log('  FAIL '+w+'  got: '+g) };
A.newDynasty(club,5,'T');
/* read AFTER the first advance, not at creation: the competition is drawn before the user's club is known and
   euroRecomp corrects it on week one, so reading it here printed "ucl" for a career that spent the season in
   the Europa League. */
let comp1=null;
/* season one, whole */
for(let g=0;g<200&&A.SEA.phase==='week';g++){
  A.doAdvance(); let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
  if(comp1===null&&A.SEA.euro)comp1=A.SEA.euro.comp;
}
for(let g=0;g<40&&A.SEA.phase!=='week';g++){ A.doAdvance(); let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } if(A.S.off)break }
const champ1=A.SEA.euro&&A.SEA.euro.champion;
const pl=A.NAMES.filter(t=>A.DIVS[A.CONF[t]]&&A.DIVS[A.CONF[t]].tier===1);
const myPos=(typeof A.LEAGUE.position==='function')?A.LEAGUE.position(A.S.myTeam):null;
/* the summer */
let threw=null; try{ if(A.S.off)A.commitOffseason() }catch(e){ threw=e.message }
const u=A.U||{};
ck('the order was banked',Array.isArray(u.euroOrder)&&u.euroOrder.length>=6,(u.euroOrder||[]).length+' clubs');
ck('the cup winner was banked',u.euroCupWinner!==undefined,String(u.euroCupWinner));
ck('the summer did not throw',!threw,threw||'ok');
/* season two */
let comp2=null,err2=null;
try{
  for(let g=0;g<10&&A.SEA.phase!=='week';g++)A.doAdvance();
  for(let g=0;g<3;g++){ A.doAdvance(); let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  comp2=A.SEA.euro&&A.SEA.euro.comp;
}catch(e){ err2=e.message }
/* what the rule SAYS it should be, from the banked order */
let want=null;
if(Array.isArray(u.euroOrder)){ const q=A.euro2Qualified(u.euroOrder.filter(t=>pl.indexOf(t)>=0),u.euroCupWinner||null);
  want=q[A.S.myTeam]||'ucl' }
ck('season two reached a competition',!!comp2,comp2||('threw: '+err2));
ck('season two matches the banked rule',comp2===want,'"'+comp2+'" wanted "'+want+'"');
console.log('  '+club+': season one '+comp1+' (champion '+(champ1||'none')+'), finished '+myPos
  +'  ->  season two '+comp2+' (rule says '+want+'), year '+(A.SEA&&A.SEA.year));
console.log('  banked order: '+((u.euroOrder||[]).slice(0,8).join(', ')||'none')+'   cup winner: '+u.euroCupWinner);
console.log('ROLL '+pass+' of '+n+(pass===n?'  MATCH':'  MISMATCH'));
process.exit(pass===n?0:1);
