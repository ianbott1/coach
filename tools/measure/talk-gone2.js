/* round 146: the narrow probe tried ONE kind (contract) with the DEFAULT answer, and the risky reads in
   applyTalk (p.n, t.te) are in the "promise" and "refuse" branches. So walk a season, and for every pending
   talk about one of your men, take him off the roster and press EACH of the screen's own answer buttons,
   catching what throws. One career per answer, since answering changes the career.
     node tools/measure/talk-gone2.js    last line: REACHABLE or SAFE over <n> cases */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const EX=['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','attentionHTML','answerTalk','talkOpts'];
const settle=A=>{ let n=0; while(A.live&&!A.live.done&&n++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } };
/* find the Nth pending talk about a man, in a fresh career each time */
const nth=(k)=>{ const A=load({file:F,expose:EX}); A.newDynasty('Arsenal',5,'T'); let seen=0,pr=0;
  while(pr++<80){ A.doAdvance(); settle(A); const T=A.SEA.ppl&&A.SEA.ppl.pend;
    if(T&&!T.done&&T.n&&T.k!=="press"){ if(seen++===k)return {A:A,T:T,presses:pr} } }
  return null };
let cases=0,bad=0,kinds={};
for(let k=0;k<6;k++){
  const f=nth(k); if(!f){ console.log('  only '+k+' distinct pending talks in 80 presses'); break }
  const opts=(f.A.talkOpts(f.T)||[]).map(o=>o[0]); kinds[f.T.k]=(kinds[f.T.k]||0)+1;
  console.log('  case '+k+': '+f.T.k+' about '+f.T.n+' at press '+f.presses+', answers: '+opts.join('/'));
  for(const a of opts){
    const g=nth(k); if(!g)break;
    const R=g.A.SEA.roster[g.A.S.myTeam], ix=R.findIndex(p=>p&&p.n===g.T.n); if(ix<0)continue; R[ix]=null;
    cases++; let err=null;
    try{ g.A.answerTalk(a); g.A.attentionHTML(g.A.S.myTeam); g.A.doAdvance(); settle(g.A) }catch(e){ err=e.message }
    if(err){ bad++; console.log('    FAIL '+g.T.k+' + "'+a+'" after he leaves: '+err) }
  }
}
console.log('  kinds reached: '+JSON.stringify(kinds));
console.log((bad?'REACHABLE, '+bad+' of ':'SAFE over ')+cases+' cases');
