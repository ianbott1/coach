/* round 146: is the SECOND fault reachable? talkText's crash on a departed man is guarded now, but applyTalk
   reads p.n and t.te inside its answer branches, and pplResolve auto-resolves the pending talk at the next
   advance with the default answer. So: get a pending talk about one of your men, take him off the roster the
   way a trade does, advance, and see whether the advance throws.
     node tools/measure/talk-gone.js     last line: REACHABLE or SAFE */
const path=require('path');const {load}=require('./../../test/harness.js');
const A=load({file:path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html'),
  expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','teamPanel','attentionHTML']});
A.newDynasty('Arsenal',5,'T');
const settle=()=>{ let n=0; while(A.live&&!A.live.done&&n++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } };
let found=null,presses=0;
while(!found&&presses++<60){ A.doAdvance(); settle();
  const T=A.SEA.ppl&&A.SEA.ppl.pend;
  if(T&&!T.done&&T.n&&T.k!=="press")found={k:T.k,n:T.n,id:T.id} }
if(!found){ console.log('no pending talk about a man in '+presses+' presses, so this probe proves nothing'); console.log('INCONCLUSIVE'); process.exit(1) }
console.log('  pending talk: '+found.k+' about '+found.n+' after '+presses+' presses');
const R=A.SEA.roster[A.S.myTeam], ix=R.findIndex(p=>p&&p.n===found.n);
console.log('  he is in slot '+ix+'; taking him off the roster the way a trade does');
R[ix]=null;
let drew=null,threw=null;
try{ drew=A.attentionHTML(A.S.myTeam) }catch(e){ threw='render: '+e.message }
console.log('  the screen '+(threw?'THREW ('+threw+')':'drew, '+(drew||'').length+' chars, and the stale card is '+(/attn talk/.test(drew||'')?'STILL DRAWN':'gone')));
let adv=null;
try{ A.doAdvance(); settle() }catch(e){ adv=e.message }
console.log('  the advance '+(adv?'THREW: '+adv:'completed'));
console.log(adv||threw?'REACHABLE':'SAFE');
