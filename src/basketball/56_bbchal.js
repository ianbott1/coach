/* ============ engine 60.9999 (1 January 2027): the coach's challenge in basketball ============
   Ian said yes to it on 1 January. The rules are the real ones: you need a timeout to ask; get it right and you keep the timeout and may ask once more; get it wrong and it is gone. In the NBA a foul on your own side, a ball
   out of bounds and a goaltend can be looked at; the college game has had one since 2025-26, for the last two of those and the restricted area. NBA coaches are right a little over half the time.
   Dealt from the game's own seed: up to three close whistles a match, a side each as often, in any stretch but the first and the last. What is called and what really happened are both known, and the call stands unless somebody
   asks. In the long run a side scores what it did: a shooting foul that is wiped out is a trip lost, a turnover that is wiped out a trip won back. Both sides go by the same rule (ruWorth), yours when you leave it to your assistant. */
const BCL={ p:[0.8,0.55,0.35], reach:16, near:9 };
const BCL_T={
 foul:{h:"They've called a foul on you",q:o=>`A shooting foul on one of yours: two free throws for ${o}.`,wrong:"all ball, a clean block",win:"The foul is taken off, and it's your ball",stand:"The foul stands, and they go to the line",ev:["a shooting foul","the foul is wiped out","the foul stands"]},
 goal:{h:"Goaltending, they say",q:o=>`Your big man swats it away and they call goaltending: the basket counts for ${o}.`,wrong:"a clean block, on the way up",win:"The basket is wiped out, and it's your ball",stand:"The basket counts",ev:["the goaltend","the basket is wiped out","the basket counts"]},
 out:{h:"Out of bounds off you",q:o=>`The ball is knocked out of bounds, and they say it went off one of yours. Ball to ${o}.`,wrong:"off one of theirs",win:"It went off one of theirs: you keep the ball",stand:"It went off one of yours: their ball",ev:["the ball out of bounds","they keep the ball","it is still the other side's ball"]},
 charge:{h:"They've called a charge on you",q:o=>`Your man goes to the basket, somebody goes down, and it's an offensive foul. Ball to ${o}.`,wrong:"a block: the defender was still moving",win:"It's a block, not a charge: two free throws for you",stand:"The charge stands: their ball",ev:["the charge","it is a block, and two free throws","the charge stands"]} };
function bclPlan(ctx,humans){ if(!ruOn(ctx,humans))return []; const r=ruDice(ctx.seed,"chal"), L=[], pro=BB.quarters; for(let i=0;i<3;i++){ const on=r()<BCL.p[i], s=1+Math.floor(r()*(SEGS-2)), at=r(), sd=r()<0.5?"home":"away", k=r(), C=ruCall(r), a=r(), b=r(), u=Math.floor(r()*1000); if(on&&!L.some(z=>z.s===s))L.push({s,at,sd,k,look:C.look,wrong:C.wrong,ft:[a<BB.ft?1:0,b<BB.ft?1:0],u,pro}) } return L }
/* which call it is: on the trip that comes first, a whistle on the side without the ball or the one with it */
const bclKind=(C,own)=>own?(C.k<0.5?"out":"charge"):C.pro&&C.k<0.7?"foul":"goal";
/* what the trip comes to. L: the line of the side with the ball. Returns its points, or null when it is played as any other */
function bclTrip(C,L){ const two=()=>{ const m=C.ft[0]+C.ft[1]; L.fta+=2; L.ftm+=m; return m };
  if(C.kind==="foul"){ if(C.won){ L.fga2++; return 0 } return two() }
  if(C.kind==="goal"){ L.fga2++; if(C.won)return 0; L.fgm2++; return 2 }
  if(C.kind==="charge"&&C.won)return two(); if(C.won)return null; L.to++; return 0 }
function bclCard(C,o){ const T=BCL_T[C.kind], last=o.left<2; return ruCard({rk:"chal",stage:"chal"+C.s,h:T.h,q:`The next trip: ${T.q(o.opp).replace(/^A /,"a ").replace(/^The /,"the ").replace(/^Your /,"your ")} Your bench is up. Do you challenge it?`,top:"The replay",rows:[["What they see",RU_LOOK[C.look]],["If you're right",`${T.win}. You keep your timeout${C.n?"":", and you can challenge once more"}`],["If you're wrong",o.left===1?"You lose your last timeout":`You lose a timeout, and have ${o.left-1} left`]],
  opts:[["chal","Challenge it",""],["let","Let it go",""]],say:ruChSay(C,last,"timeout")}) }
const bclRead=C=>{ const T=BCL_T[C.kind]; return C.v==="chal"?(C.wrong?`You challenged it, and you were right: it was ${T.wrong}.`:"You challenged it, and the call stood. It cost you a timeout."):C.wrong?`You let it go. The replay showed they got it wrong: it was ${T.wrong}.`:"You let it go, and they had it right." };
function bclSay(e){ const T=BCL_T[e.c]; return e.ok?`Challenge: ${T.ev[0]}. They've looked at it, and ${T.ev[1]}`:`Challenge: ${T.ev[0]}. They've looked at it, and ${T.ev[2]}. That costs a timeout${e.left!=null?` (${e.left} left)`:""}` }
