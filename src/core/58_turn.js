/* ============ engine 60.98 (31 December 2026): opponents who change their plan because of what you did ============
   Ian: "Yes let's do it", to opponents who change plan mid-game because of what the player did, say so, and let the player counter. Before this the computer's bench answered your attack unseen, about 45 times in
   100 when it looked, and nobody told you. Two things now, at most one of the first a game, and only against a person who is watching (a simmed game, The Moment and two people on one device are as they were):
   1. They change how they stop you (basketball, hockey, soccer, baseball). You are told what you have been doing, what they have done about it, what that leaves open, and whose men are better placed for each way
      of playing. Stay with it, go somewhere else, or leave it to your assistant. Which is best depends on the men (test/turn.js counts it).
   2. They stop doing the thing your defense (or, in football, your offense) had an answer for. The second read of the game says so, and what they have been showing since: so about seven times in ten.
   Its dice come from the game's own seed, so a game begun again asks the same and plays the same. */
const TN={ show:0.7,
  /* reach: how far apart a game can be. p: they change when what you do is working (level or ahead), and when it is not. quit: they stop what you have an answer for.
     v: staying against it, the way they cover as before, the way it leaves open. fit: per spread of your men against theirs. off: what being worked out costs, however you answer: set so that a coach who leaves everything to the assistant wins what he won before (tools/measure/turn.js). k: what one is worth. opp: soccer, what it is worth to their own attack. asst: how often your assistant goes to what is open.
     z: each way's usual fit and its spread, over every pairing in the league (tools/measure/turn.js) */
  basketball:{reach:18,p:[0.75,0.45],quit:0.55,v:[-0.55,-0.15,0.2],fit:0.65,off:-0.55,k:0.033,asst:0.5},
  hockey:{reach:3,p:[0.75,0.45],quit:0.5,v:[-0.55,-0.15,0.2],fit:0.65,off:-0.6,k:0.2,asst:0.5},
  soccer:{reach:2,p:[0.75,0.45],quit:0.5,v:[-0.35,-0.2,0.2],fit:0.65,off:-0.9,opp:1.1,k:0.2,asst:0.5},
  baseball:{reach:5,p:[0.75,0.45],quit:0,v:[-0.55,-0.15,0.2],fit:0.65,off:-0.6,k:0.09,asst:0.5},
  football:{reach:24,quit:0.6} };
/* each way of playing. go: the button for going to it, and what it means. stay: the button for staying with it. nm: its name in a sentence. did: what they have done about it.
   open: where that leaves room, and the other way. quit: they have stopped it. now: what they are seen doing instead */
const TN_T={
 basketball:{
  threes:{nm:"the three",go:"Shoot threes",d:"Spread them out and let it fly",stay:"Keep shooting threes",did:"They're running your shooters off the three-point line, and living with drives.",open:"paint",mid:"pnr",quit:"They've stopped shooting so many threes.",now:"looking for the three"},
  paint:{nm:"going inside",go:"Go inside",d:"Drive it and feed the post",stay:"Keep going inside",did:"They've gone to a zone and packed the paint. They want you to shoot over it.",open:"threes",mid:"pnr",quit:"They've stopped trying to get to the rim.",now:"trying to get to the rim"},
  pnr:{nm:"the pick-and-roll",go:"Run the pick-and-roll",d:"Put two of them in every action",stay:"Keep running the pick-and-roll",did:"They're sending two men at your ball handler on every screen.",open:"threes",mid:"paint",quit:"They've gone away from the pick-and-roll.",now:"running the pick-and-roll"}},
 hockey:{
  forecheck:{nm:"the forecheck",go:"Forecheck hard",d:"Two men in deep, take it off them in their end",stay:"Keep forechecking",did:"They've stopped trying to skate it past your forecheck. It's one long pass, over the top of you.",open:"trap",mid:"cycle",quit:"They've called off the forecheck.",now:"coming in deep after the puck"},
  trap:{nm:"the trap",go:"Fall back and trap",d:"Clog up the middle and wait for the mistake",stay:"Keep trapping",did:"They've stopped carrying it into your trap. They dump it in and go and get it.",open:"cycle",mid:"forecheck",quit:"They've come out of the trap.",now:"sitting back in the middle of the ice"},
  cycle:{nm:"the cycle",go:"Cycle it down low",d:"Work it behind their net and wear them down",stay:"Keep cycling it",did:"All five of them have dropped in around their own net to stop your work down low.",open:"forecheck",mid:"trap",quit:"They've stopped cycling it.",now:"working it down low"}},
 soccer:{
  press:{nm:"the press",go:"Press high",d:"Win it back near their goal",stay:"Keep pressing",did:"They've stopped passing it out against your press. Everything goes long, over the top of it.",open:"block",mid:"direct",quit:"They've stopped pressing.",now:"pressing you high"},
  block:{nm:"sitting deep",go:"Sit deep and break",d:"Let them come, then go",stay:"Keep sitting deep",did:"They've stopped trying to go through you. They're stretching you wide, one side to the other.",open:"press",mid:"direct",quit:"They've come out of their shell.",now:"sitting deep and waiting to break"},
  wing:{nm:"the wings",go:"Go down the wings",d:"Get it wide and cross it",stay:"Keep going wide",did:"They've put two men on each of your wingers.",open:"direct",mid:"press",quit:"They've stopped going down the wings.",now:"getting it out wide"},
  direct:{nm:"the long ball",go:"Go direct",d:"Get it forward early",stay:"Keep going long",did:"They've dropped a man off to win everything you send long.",open:"wing",mid:"press",quit:"They've stopped going long.",now:"sending it long"}},
 baseball:{
  pull:{nm:"pulling the ball",go:"Sit on the fastball and pull it",d:"Look for one to drive",stay:"Keep trying to pull it",did:"They've gone to the outer edge, soft and away. There's nothing left to pull.",open:"contact",mid:"patient"},
  patient:{nm:"waiting them out",go:"Make him work",d:"Take pitches, take the walk",stay:"Stay patient",did:"They're throwing strike one to everybody. Nobody is getting a free look any more.",open:"pull",mid:"contact"},
  contact:{nm:"putting it in play",go:"Put it in play",d:"Short swings, nobody strikes out",stay:"Keep putting it in play",did:"It's all spin and changeups now, to get you out in front.",open:"patient",mid:"pull"}},
 football:{blitz:{quit:"They've stopped blitzing.",now:"sending extra rushers"},shell:{quit:"They've come out of the two-deep look.",now:"sitting two men deep"},box:{quit:"They've taken men back out of the box.",now:"loading the box"}} };
const TN_Z={nba:{threes:[0.04,0.11],paint:[0.07,0.14],pnr:[0.04,0.11]},ncaab:{threes:[-0.02,0.26],paint:[0.05,0.28],pnr:[0.02,0.29]},nhl:{forecheck:[-0.05,0.10],trap:[0,0.11],cycle:[0.05,0.09]},
  epl:{press:[0.01,0.39],block:[0.02,0.45],wing:[0,0.29],direct:[0.04,0.41]},mlb:{pull:[0.23,0.76],patient:[-0.34,1.05],contact:[0.06,1.09]}};
const TN_GAP={stay:"Ready for it",mid:"As before",open:"Left open"};
/* on for this game? One person, watching or calling, against the computer; never in The Moment (its situations were measured without it) */
function tnOn(ctx,humans){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.98&&!!ctx&&!ctx.mom&&!!humans&&!!humans.home!==!!humans.away }
function tnDice(seed,tag){ return mulberry32(strHash("turn|"+(seed||0)+"|"+tag)>>>0) }
/* how your men fit each way of playing, against theirs, in spreads. raw: each way's own number, for the ways this sport has */
function tnZ(raw){ const Z=TN_Z[LEAGUE.id]||{}, o={}; for(const k in raw){ const z=Z[k]||[0,1]; o[k]=Math.max(-2,Math.min(2,(raw[k]-z[0])/(z[1]||1))) } return o }
/* o: {seed, side, cur: what you are doing, known: they had it answered already, L: your lead, raw} */
function tnDeal(o){ const T=TN[SPORT.id], W=TN_T[SPORT.id]; if(Math.abs(o.L)>T.reach||!W[o.cur])return null;
  const r=tnDice(o.seed,"a"+o.side), x=r(), a=r(), b=r(); if(!o.known&&x>=T.p[o.L>=0?0:1])return null;
  const z=tnZ(o.raw), C={cur:o.cur,known:!!o.known,v:{},z,a,b}; for(const k in W){ const g=k===o.cur?0:k===W[o.cur].open?2:1; C.v[k]=T.off+T.v[g]+T.fit*z[k] } return C }
function tnKeys(cur){ return Object.keys(TN_T[SPORT.id]).filter(k=>k!==cur) }
function tnGap(cur,k){ return k===cur?"stay":TN_T[SPORT.id][cur].open===k?"open":"mid" }
/* the card. said: what you have been doing, in the game's own numbers */
function tnCard(C,h,said){ const W=TN_T[SPORT.id], q=`${said} ${C.known?"They've been waiting for it. ":""}${W[C.cur].did}`;
  return {k:"turn",cur:C.cur,known:C.known,said,h:C.known?"They've got you worked out":h,q,b:q,z:Object.assign({},C.z),opts:[["stay",W[C.cur].stay]].concat(tnKeys(C.cur).map(k=>[k,W[k].go])).concat([typeof ASSIST!=="undefined"?ASSIST:["normal","Leave it to your assistant"]])} }
/* the answer: {to: how you play from here, log, did: what your assistant did} */
function tnTake(C,dp,v){ const T=TN[SPORT.id], W=TN_T[SPORT.id], best=Object.keys(C.v).reduce((a,k)=>C.v[k]>C.v[a]?k:a,C.cur), named=v==="stay"||(W[v]&&v!==C.cur);
  if(!named){ const to=C.a<T.asst?W[C.cur].open:C.cur; return {to,did:to===C.cur?"stayed with what you were doing":"went to where they'd left room: "+W[to].go.charAt(0).toLowerCase()+W[to].go.slice(1)} }
  const to=v==="stay"?C.cur:v; return {to,log:Object.assign({h:dp.h,k:"turn",pick:v,lab:v==="stay"?W[C.cur].stay:W[v].go,was:C.cur,truth:best,right:to===best},to!==best&&C.v[best]-C.v[to]<0.2?{unclear:true}:null)} }
/* what it is worth from here for a side playing its way: 0 for anyone it does not concern */
function tnWorth(st,sd,k){ const C=st.tn&&st.tn[sd]; return C&&C.v[k]!=null?C.v[k]*TN[SPORT.id].k:0 }
/* the other one: they go away from what you had an answer for. o: {seed, side: theirs, cur, right: you had it, L: your lead, z: how likely (left out, the sport's own)} */
function tnQuit(o){ const T=TN[SPORT.id], W=TN_T[SPORT.id]; if(!o.right||Math.abs(o.L)>T.reach)return null; const r=tnDice(o.seed,"d"+o.side); if(r()>=T.quit)return null;
  const ks=Object.keys(W).filter(k=>k!==o.cur), to=ks[Math.floor(r()*ks.length)%ks.length], ot=ks.filter(k=>k!==to); return {was:o.cur,to,look:r()<TN.show?to:ot[Math.floor(r()*ot.length)%ot.length]} }
/* the second read, told: dp is the sport's own read card. What they have been seen doing goes above the numbers, which still carry what they did before */
function tnTell(dp,Q){ const w=TN_T[SPORT.id][Q.was]; dp.tn={was:Q.was,look:Q.look}; dp.best=dp.pearl=Q.look; dp.h="They've changed it"; const t=`${w.quit} You had an answer for it. ${SPORT.id==="football"?"How do you go at them now?":"How do you play them now?"}`; if(dp.q!=null)dp.q=t; if(dp.b!=null)dp.b=t; return dp }
/* ---- on the screen ---- */
function tnMen(z){ return z>0.45?"your men are better":z<-0.45?"theirs are better":"even" }
function tnTop(g,my,dp){ if(!dp)return ""; if(dp.k==="hurt")return phTop(dp); if(dp.k==="rule")return ruTop(dp); const W=TN_T[SPORT.id], opp=g.home===my?g.away:g.home, boss=typeof rivBoss==="function"&&rivBoss(opp);
  if(dp.k!=="turn")return dp.tn?`<div class="evid tnlk"><div class="evh">${esc(opp)}, since they changed</div><div class="evr hi"><span class="evk">Mostly</span><span class="evv">${esc(W[dp.tn.look].now)}</span></div><div class="evn">A few minutes is not much to go on. They may be showing you one thing and meaning another.</div></div>`:"";
  const row=k=>`<div class="evr"><span class="evk">${esc(k===dp.cur?W[k].stay:W[k].go)}</span><span class="evv">${TN_GAP[tnGap(dp.cur,k)]}; ${tnMen(dp.z[k])}</span></div>`;
  return `<div class="evid tnev"><div class="evh">${boss?esc(boss)+", ":""}${esc(opp)}: ${dp.known?"the plan against you":"the new plan"}</div>${[dp.cur].concat(tnKeys(dp.cur)).map(row).join("")}<div class="evn">How they set up is one half of it, and whose men are better at it is the other. You keep this until you change it yourself.</div></div>` }
function tnDesc(dp,o){ if(dp.k==="hurt")return phDesc(dp,o); if(dp.k==="rule")return dp.ds[o]||""; if(dp.k!=="turn")return ""; const W=TN_T[SPORT.id]; return W[o]?W[o].d:o==="stay"?"Back your men to do it anyway":"" }
function tnRead(e){ if(e.k==="hurt")return phRead(e); if(e.k==="rule")return e.read||""; const W=TN_T[SPORT.id], t=`They'd moved to stop ${W[e.was].nm}`; return e.right?`${t}. "${e.lab}" was the best way to play it.`:e.unclear?`${t}. "${e.lab}" was about as good as anything: not graded.`:e.truth===e.was?`${t}, but your men were good enough to stay with it.`:`${t}, and "${W[e.truth].go}" had more in it.` }
/* the staff: the bears never change, Pearl looks at where the room is, Capy at the men */
function tnStaff(dp,seed){ if(dp.k==="hurt")return phStaff(dp,seed); if(dp.k==="rule")return ruStaff(dp,seed); const W=TN_T[SPORT.id], o=W[dp.cur].open, i=Math.abs(seed||0), m=Object.keys(W).reduce((a,k)=>dp.z[k]>dp.z[a]?k:a,dp.cur), say=typeof pearlSay==="function"?t=>pearlSay(t,seed):t=>t;
  return [{who:"bears",pick:"stay",line:["THEY CHANGED BECAUSE THEY ARE SCARED. DO IT AGAIN.","SAME THING. HARDER."][i%2]},
    {who:"pearl",pick:o,line:say(`They've moved, so there's room! ${W[o].go}!`)},
    {who:"capy",pick:m===dp.cur?"stay":m,line:[`I'd look at who we have out there. ${m===dp.cur?W[m].stay:W[m].go}, perhaps.`,`Plans come and go. Our men are best at one thing: ${m===dp.cur?W[m].stay.toLowerCase():W[m].go.toLowerCase()}.`][i%2]}] }
