/* ============ engine 60.995 (31 December 2026): they change how they attack your defense ============
   The other half of core 58_turn.js, for football. In the other five sports with it (and in football, for their defense) the computer's bench changes how it stops you. Here the club across the field changes how it moves the ball
   against you: once a game, at their first possession after the half, when what they were doing wasn't getting them points. They say so, and from then on it is so: their runs, throws and long balls are drawn and counted that way.
   You answer it: set up for it, stay in what you were running, or trust your men to do something else. How you are set up is one half of what it is worth and whose men are better at it is the other, as in 58_turn.js.
   Only against a person who is watching: never in a simmed game, The Moment or with two people on one device. Its dice are its own (tnDice), so a game begun again asks the same and plays the same.
   With every play called on defense (59_every.js) nothing is asked: the card for each snap says they have changed, their calls lean that way, and what you call is the answer. */
const FBA_V=60.995;
const FBA={ held:0.9, hot:0.25,   /* how often they change when they have scored on fewer than two in five of their possessions, or trail; and when it has been going well */
  reach:24, v:{match:0.2,stay:0.15,off:-0.5}, fit:0.55, asst:0.5,
  k:{td:0.09,to:-0.03},   /* what one is worth on each of their drives from there on */
  /* cost: what the change does by itself, however you answer. Set so that a coach who leaves everything to the assistant wins what he won at 60.99 (tools/measure/fb-attack.js) */
  cost:{nfl:-0.07,cfb:-0.08},
  own:{nfl:0.1,cfb:0},   /* the same with every snap called on defense */
  /* each answer's usual fit and its spread, over the pairings in the league (tools/measure/fb-attack.js, z) */
  z:{nfl:{box:[-0.02,0.10],tight:[-0.01,0.16],over:[-0.04,0.16]},cfb:{box:[-0.02,0.34],tight:[-0.05,0.47],over:[0.07,0.44]}} };
/* how they attack. by: the answer set up for it. pp, inc, sk, f10, f18: the share of throws, how many fall incomplete, sacks, and how often a longer gain is a catch, on a drive that is drawn; w: the kinds of play they call when each snap is played (58_snaps.js) */
const FBA_T={
  ground:{l:"running the ball",by:"box",h:"They've gone to the ground",did:"Now they're running it at you, and they mean to keep doing it until you stop them.",now:"They've been running it since the half.",pp:-0.24,inc:0,sk:0,f10:-0.22,f18:-0.25,w:{ri:2.2,ro:2,dp:0.6,sm:0.7,mid:0.8,qo:0.7}},
  quick:{l:"throwing it quick and short",by:"tight",h:"They're getting it out quickly",did:"Now it's quick, short throws, gone before your rush can get there.",now:"It's been quick, short throws since the half.",pp:0.14,inc:-0.12,sk:-0.6,f10:0,f18:-0.1,w:{qo:2,qi:2,sc:1.8,ri:0.7,ro:0.7,dp:0.4,sm:0.6,mid:0.7}},
  deep:{l:"throwing it deep",by:"over",h:"They're going over the top",did:"Now they're throwing it down the field, looking for the big one.",now:"They've been throwing it down the field since the half.",pp:0.14,inc:0.1,sk:0.3,f10:0.05,f18:0.08,w:{dp:2.6,sm:2,mid:1.6,qo:0.6,qi:0.6,sc:0.6,ri:0.7,ro:0.7}} };
const FBA_A={
  box:{l:"Load the box",d:"Another man up near the line, against the run",beats:"ground",men:"Your strength against their blocking"},
  tight:{l:"Crowd the receivers",d:"Corners up close, nothing easy underneath",beats:"quick",men:"Your coverage against their hands"},
  over:{l:"Keep two deep",d:"Safeties back, nothing over the top",beats:"deep",men:"Your speed at the back against their deep ball"} };
const FBA_STAY="Stay in what you've been running";
function fbaOn(ctx,humans){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=FBA_V&&typeof tnOn==="function"&&tnOn(ctx,humans) }
/* your men against theirs for each answer, in spreads */
function fbaZ(d,o){ const Z=FBA.z[LEAGUE.id]||FBA.z.cfb, raw={box:d.str+d.tkl-o.blk-o.str,tight:d.cov-o.acc-o.hnd,over:d.spd-o.arm-o.spd}, r={raw}; for(const k in FBA_A)r[k]=Math.max(-2,Math.min(2,(raw[k]-Z[k][0])/Z[k][1])); return r }
/* do they change, and to what. S: their possessions so far {n, sc: how many they scored on}, L: their lead */
function fbaDeal(o){ if(Math.abs(o.L)>FBA.reach||o.S.n<3)return null; const r=tnDice(o.seed,"k"+o.side), x=r(), y=r(), a=r(), held=o.S.sc/o.S.n<0.4||o.L<0; if(x>=(held?FBA.held:FBA.hot))return null;
  const z=o.sh?fbaZ(o.sh.d,o.sh.o):{box:0,tight:0,over:0}, ks=Object.keys(FBA_T), w=ks.map(k=>Math.exp(-0.45*z[FBA_T[k].by])*(k==="ground"&&o.L<=-14?0.25:1));   /* they go where your men are weaker, though not every time; nobody two scores and more behind runs it */
  let u=y*w.reduce((p,q)=>p+q,0), i=0; while(i<2&&u>=w[i]){ u-=w[i]; i++ } const to=ks[i], v={stay:FBA.v.stay}; for(const k in FBA_A)v[k]=FBA.v[FBA_T[to].by===k?"match":"off"]+FBA.fit*z[k];
  return {to,side:o.side,held,z:{box:z.box,tight:z.tight,over:z.over},v,a,S:o.S,ans:"stay"} }
function fbaSaid(C){ const n=C.S.n, s=C.S.sc; return s===0?`They've had it ${n} times and haven't scored.`:C.held?`They've scored on ${s} of their ${n} possessions.`:`They've scored on ${s} of their ${n} possessions, and they're still changing it.` }
function fbaCard(C){ const T=FBA_T[C.to]; return {k:"atk",to:C.to,h:T.h,b:`${fbaSaid(C)} ${T.did} What do you do about it?`,z:Object.assign({},C.z),opts:[["stay",FBA_STAY]].concat(Object.keys(FBA_A).map(k=>[k,FBA_A[k].l])).concat([FB_ASSIST])} }
/* the answer: what you play from here, and how it is remembered */
function fbaTake(C,dp,v){ const best=Object.keys(C.v).reduce((p,k)=>C.v[k]>C.v[p]?k:p,"stay"); if(!(v==="stay"||FBA_A[v])){ C.ans=C.a<FBA.asst?FBA_T[C.to].by:"stay"; return null }
  C.ans=v; return Object.assign({h:dp.h,k:"atk",pick:v,to:C.to,truth:best,right:v===best},v!==best&&C.v[best]-C.v[v]<0.2?{unclear:true}:null) }
/* what it does to one of their drives: added to whatever else is on it. A defense that calls every snap makes its own answer: only the level is held there */
function fbaMod(st,side,dm){ const C=st.atk; if(!C||C.side!==side)return dm; const D=(typeof dm==="string"?DEF_MODE[dm]:dm)||{td:0,fg:0,to:0}, w=C.own?FBA.own[LEAGUE.id]||0:C.v[C.ans]+(FBA.cost[LEAGUE.id]||0); return {td:(D.td||0)-w*FBA.k.td,fg:D.fg||0,to:(D.to||0)-w*FBA.k.to} }
/* a drive that is played a snap at a time leans to it too. With every snap of your defense called, the first card of each such drive says so (fbaTold), and the very first says they have changed */
function fbaHand(st,D){ if(D.atk)return; D.atk=st.atk.to; if(!st.atk.told){ st.atk.told=1; D.atNew=1 } }
function fbaTold(D){ const T=FBA_T[D.atk]; if(!T||D.ot||D.atSaid)return ""; D.atSaid=1; return D.atNew?` They've changed how they attack you. ${T.did}`:" "+T.now }
function fbaOffW(D,w){ const T=FBA_T[D.atk]; if(T)for(const k in T.w)if(w[k])w[k]*=T.w[k]; return w }
/* the drawn drive: this league's numbers with theirs on top */
function fbaDraw(d,F,X){ const T=FBA_T[d.atk]; if(!T||!F)return null; return {F:Object.assign({},F,{inc:F.inc+T.inc*(ENGINE_V>=60.99998?1.8:1),f10:Math.max(0.3,Math.min(0.96,F.f10+T.f10)),f18:Math.max(0.4,Math.min(0.98,F.f18+T.f18))}),X:{pp:(X?X.pp:0)+T.pp,tw:X?X.tw:1,prs:(1+(X?X.prs:0))*(1+T.sk*(ENGINE_V>=60.99998?1.5:1))-1}} }
/* ---- on the screen ---- */
function fbaTop(g,my,dp){ if(!dp||dp.k!=="atk")return ""; const opp=g.home===my?g.away:g.home, by=FBA_T[dp.to].by, boss=typeof rivBoss==="function"&&rivBoss(opp);
  const row=(l,a)=>`<div class="evr"><span class="evk">${esc(l)}</span><span class="evv">${a}</span></div>`;
  return `<div class="evid tnev"><div class="evh">${boss?esc(boss)+", ":""}${esc(opp)}: the new plan</div>${row(FBA_STAY,"As before")}${Object.keys(FBA_A).map(k=>row(FBA_A[k].l,`${k===by?"Set up for it":"Not for this"}; ${tnMen(dp.z[k])}`)).join("")}<div class="evn">How you line up is one half of it, and whose men are better at it is the other. You keep this for the rest of the game.</div></div>` }
const fbaDesc=o=>FBA_A[o]?FBA_A[o].d:o==="stay"?"It got you this far":"";
const fbaLabel=v=>FBA_A[v]?FBA_A[v].l:v==="stay"?FBA_STAY:"";
function fbaRead(e){ const t=`They'd gone to ${FBA_T[e.to].l}`, l=fbaLabel(e.pick), m=FBA_T[e.to].by; return e.right?(e.pick===m||e.pick==="stay"?`${t}, and "${l}" was the best answer you had.`:`${t}, and your men were good enough for "${l}" to be the best answer anyway.`):e.unclear?`${t}. "${l}" was about as good as anything: not graded.`:`${t}, and "${fbaLabel(e.truth)}" was the better answer.` }
/* the staff: the bears want a crowd at the line, Pearl what is set up for it, Capy looks at the men */
function fbaStaff(dp,seed){ const i=Math.abs(seed||0), by=FBA_T[dp.to].by, m=Object.keys(FBA_A).reduce((a,k)=>dp.z[k]>dp.z[a]?k:a,by), c=dp.z[m]>0?m:"stay", say=typeof pearlSay==="function"?t=>pearlSay(t,seed):t=>t;
  return [{who:"bears",pick:"box",line:["EVERYBODY TO THE LINE. ALL OF THEM.","PUT EIGHT UP THERE AND HIT SOMEBODY."][i%2]},
    {who:"pearl",pick:by,line:say(`They've told us what they're doing! ${FBA_A[by].l}!`)},
    {who:"capy",pick:c,line:c==="stay"?`Theirs are the better men at all of it, I'm afraid. I wouldn't start moving people about.`:[`I'd look at who we have out there. ${FBA_A[c].l}, perhaps.`,`Our men are best at one thing just now, and it's this: ${FBA_A[c].l.toLowerCase()}.`][i%2]}] }
