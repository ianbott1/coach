/* round 146: the route a PLAYER can actually take. With the render guarded the card is no longer drawn, so
   nobody can press an answer; but pplResolve still auto-resolves the pending talk at the next advance with
   TALK_DEF[T.k], and TALK_DEF.captain is "wait", which crashed when the man was gone. So: walk to a captain
   talk, take the man off the roster the way a trade does, play on, and see whether the ADVANCE throws.
     node tools/measure/talk-auto.js    last line: ADVANCE CRASHES or ADVANCE SAFE */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const A=load({file:F,expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','attentionHTML']});
const settle=()=>{ let n=0; while(A.live&&!A.live.done&&n++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } };
A.newDynasty('Arsenal',5,'T');
let f=null,pr=0;
while(!f&&pr++<80){ A.doAdvance(); settle(); const T=A.SEA.ppl&&A.SEA.ppl.pend;
  if(T&&!T.done&&T.n&&T.k==="captain")f={n:T.n,k:T.k} }
if(!f){ console.log('no captain talk in '+pr+' presses'); console.log('INCONCLUSIVE'); process.exit(1) }
console.log('  pending "'+f.k+'" talk about '+f.n+' at press '+pr+'; its default answer is "wait"');
const R=A.SEA.roster[A.S.myTeam], ix=R.findIndex(p=>p&&p.n===f.n);
R[ix]=null; console.log('  took him out of slot '+ix+', the way a trade does; nobody has pressed anything');
let err=null; try{ A.doAdvance(); settle() }catch(e){ err=e.message }
console.log('  playing on: '+(err?'THREW "'+err+'"':'completed'));
console.log(err?'ADVANCE CRASHES':'ADVANCE SAFE');
