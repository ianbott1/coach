/* ============ the staff's plan for the offseason ============ */
/* The offseason screen asks a lot at once. Every choice on it starts at what
   your staff would do (the plan the computer's teams follow), so the card at
   the top says so in plain words: who they'd re-sign and let go, and why,
   how they'd use free agency and the draft. Change any of it, or none: the
   button goes on either way. "Back to the staff's plan" undoes your changes.
   Leagues with contracts call staffPlanHTML(P) from their offseason screen
   (pro football, pro basketball, pro hockey, soccer). */
function staffResignPlan(){
  const my=S.myTeam, R=U.roster[my];
  return LEAGUE.budgetOf?nflResignPlan(R,LEAGUE.budgetOf(U,my)):nflResignPlan(R);
}
/* why the staff would keep him or not, in a few words */
/* (each league's nflResignPlan fills RESIGN_WHY from its own rule: rating
   bars, age, the ask and the cap; Instinct: the old reasons were fixed strings) */
let RESIGN_WHY={};
const money2=x=>(LEAGUE.draws?"\u00a3":"$")+(+x).toFixed(1)+"M";
function staffWhy(p,i,keep){
  staffResignPlan();
  return RESIGN_WHY[i]||(keep?"worth keeping":"not worth what he's asking");
}
function staffPlanDefaults(){ return {fa:"balanced", draft:"bpa"} }
function staffPlanChanged(P){
  const rec=staffResignPlan(), D=staffPlanDefaults();
  const resignDiff=Object.keys(P.asks||{}).some(i=>!!P.resign[i]!==!!rec[i]);
  return resignDiff||P.fa!==D.fa||(P.draft&&P.draft!==D.draft)||(P.targets||[]).length||(P.board||[]).length
    ||P.trade||(P.bids||[]).length||(P.sales||[]).length;
}
/* The plan as it stands: the staff's, with your changes marked. It showed
   only the staff's while the rows below changed ("Let go Quinn Pettigrew"
   after you'd re-signed him: Grokbot, in every pro game). */
function staffPlanHTML(P){
  const my=S.myTeam, R=U.roster[my], rec=staffResignPlan(), exp=Object.keys(P.asks||{}).map(Number);
  const keep=exp.filter(i=>P.resign[i]&&R[i]), go=exp.filter(i=>!P.resign[i]&&R[i]);
  const mine=i=>!!P.resign[i]!==!!rec[i]?` <span class="planyou">your change</span>`:"";
  const nm=i=>`${plSafe(my,R[i].n)} <span class="planpos">${esc(R[i].p)}</span>${mine(i)}`;
  const FA=LEAGUE.offseason.faStyles, DR=LEAGUE.offseason.draftStyles, D=staffPlanDefaults();
  const fa=FA[P.fa]?P.fa:D.fa, dr=DR[P.draft]?P.draft:D.draft, tg=(P.targets||[]).length, bd=(P.board||[]).length;
  const changed=staffPlanChanged(P);
  return `<div class="plancard"><div class="bkick">${changed?"Your plan":"Your staff's plan"}</div>
    <div class="planlead">${changed?"The staff's plan, with your changes marked.":"Everything below is already set to this. Change what you like, or nothing at all, and carry on."}</div>
    <div class="planrow"><b>Re-sign</b> ${keep.length?keep.map(nm).join(", "):"nobody"}</div>${(()=>{ try{ const br=go.filter(x=>typeof prFor==="function"&&prFor(my,x)); if(!br.length)return ""; return `<div class="planrow planbroke"><b>${br.length===1?"A promise":"Promises"} this plan breaks</b> `+br.map(x=>plSafe(my,R[x].n)).join(", ")+`. You told ${br.length===1?"him":"them"} the call would come.</div>` }catch(e){ return "" } })()}
    ${go.length?`<div class="planrow"><b>Let go</b> ${go.map(i=>nm(i)+(mine(i)?"":` <span class="planwhy">(${esc(staffWhy(R[i],i,false))})</span>`)).join(", ")}</div>`:""}
    <div class="planrow"><b>${LEAGUE.draws?"Free transfers":"Free agency"}</b> ${esc(FA[fa].l)}${fa!==D.fa?` <span class="planyou">your change</span>`:`: ${esc(FA[fa].d.replace(/^Free transfers: (.)/,(m,c)=>c.toUpperCase()))}`}${tg?` &middot; ${tg} target${tg===1?"":"s"} of yours first`:""}</div>
    ${LEAGUE.draws?`<div class="planrow"><b>Transfers</b> ${(P.bids||[]).length?(P.bids.length+" bid"+(P.bids.length===1?"":"s")+" of yours"):"none: the staff spend only on free transfers. Bid below if a player is worth the fee."}${(P.sales||[]).length?` &middot; ${P.sales.length} sale${P.sales.length===1?"":"s"}`:""}</div>`
      :`<div class="planrow"><b>Draft</b> ${esc(DR[dr].l)}${dr!==D.draft?` <span class="planyou">your change</span>`:`: ${esc(DR[dr].d)}`}${bd?` &middot; your board of ${bd} first`:""}</div>
    <div class="planrow"><b>Trades</b> ${P.trade?`${plSafe(my,P.trade.giveName)} for ${plSafe(P.trade.team,P.trade.n)} <span class="planyou">your change</span>`:"none. Put a player on the block below if you want offers."}</div>`}
    ${changed?`<button class="rewatch seedraw" data-staffplan="1">Back to the staff's plan</button>`:""}</div>`;
}
/* on a contract row: what the staff would do with him */
/* Round 149: the promise, said out loud on the row where the call is actually made.
   The receipt is written when the promise is given (93_morale.js, prMake) and lives on the career's saga, so it
   survives the reload that lost it before. Here it is read back by SLOT, the same identity this screen uses for
   every other row, and it sits beside the staff's recommendation rather than in a news card, because this is the
   screen where the player decides whether to keep his word. */
function prTag(i){
  try{ const r=typeof prFor==="function"?prFor(S.myTeam,i):null; if(!r)return "";
    const P=S.off&&S.off.picks, up=!!(P&&P.asks&&P.asks[i]!==undefined), keep=up&&!!(P.resign&&P.resign[i]);
    /* only judge the plan where his contract is actually up: a promise to a man with years left is still
       standing, and saying "your plan lets him go" about him would not be true. */
    const verdict=!up?`His deal still has time to run, so the call is not due yet.`
      :keep?`Your plan keeps your word.`:`Your plan lets him go.`;
    return `<div class="prtag ${!up?'':keep?'ok':'broke'}"><b>You promised him.</b> You told him the call would come`
      +(r.y!=null?` in ${esc(String(r.y))}`:``)+`. ${verdict}</div>`;
  }catch(e){ return "" } }
function staffTag(i){
  const R=U.roster[S.myTeam], p=R[i]; if(!p)return "";
  const k=!!staffResignPlan()[i];
  return prTag(i)+`<div class="stafftag ${k?'ok':''}">Staff: ${k?"keep":"let go"} &middot; ${esc(staffWhy(p,i,k))}</div>`;
}
function staffPlanReset(){
  const P=S.off.picks, D=staffPlanDefaults();
  P.resign=staffResignPlan(); P.fa=D.fa; P.draft=D.draft; P.targets=[]; P.board=[]; P.block=null; P.trade=null;
  if(P.bids)P.bids=[]; if(P.sales)P.sales=[];
}
/* college: the staff's plan is the even split and a balanced class */
function collegePlanHTML(P){
  if(typeof pxOn==="function"&&pxOn()){   // engine 26: the roster economy (core 92_market)
    const RF=LEAGUE.offseason.recruitFocus, rf=RF[P.recruit]?P.recruit:"balanced", bd=(P.rboard||[]).length, you=` <span class="planyou">your change</span>`;
    const t=pxTeam(), st=pxStaffKeep(pxU(),t,SEA.rec), changed=rf!=="balanced"||bd||(typeof pxOffersMine==="function"?pxOffersMine(P):(P.offers||[]).length)||Object.keys(P.keep||{}).some(k=>k in st&&!!P.keep[k]!==!!st[k]);
    return `<div class="plancard"><div class="bkick">${changed?"Your plan":"Your staff's plan"}</div>
    <div class="planlead">${changed?"The staff's plan, with your changes marked.":"Everything below is already set to this. Change what you like, or nothing at all, and carry on."}</div>
    ${pxPlanRow(P,you)}
    <div class="planrow"><b>Recruiting</b> ${esc(RF[rf]?RF[rf].l:"Balanced")}${rf!=="balanced"?you:RF[rf]?": "+esc(RF[rf].d):""}${bd?` &middot; your board of ${bd}`:""}</div></div>`;
  }
  const RF=LEAGUE.offseason.recruitFocus, bk=LEAGUE.offseason.budget.buckets, B=P.budget||{};
  // the staff's split is a quarter each, rounded (10 points: 3-2-2-3), so compare with that exactly, not
  // with "all equal" (it said "your change" before anything was touched: Instinct, Grokbot)
  const pool=S.off&&S.off.pool, dflt=pool?{recruit:Math.ceil(pool/4),develop:Math.floor(pool/4),facility:Math.floor(pool/4),retention:pool-Math.ceil(pool/4)-2*Math.floor(pool/4)}:null;
  const even=dflt?bk.every(b=>(B[b.k]||0)===(dflt[b.k]||0)):bk.every(b=>(B[b.k]||0)===(B[bk[0].k]||0)), rf=RF[P.recruit]?P.recruit:"balanced", pt=(P.portal||[]).length, bd=(P.rboard||[]).length;
  const changed=!even||rf!=="balanced"||pt||bd, you=` <span class="planyou">your change</span>`;
  return `<div class="plancard"><div class="bkick">${changed?"Your plan":"Your staff's plan"}</div>
    <div class="planlead">${changed?"The staff's plan, with your changes marked.":"Everything below is already set to this. Change what you like, or nothing at all, and carry on."}</div>
    <div class="planrow"><b>Budget</b> ${even?`a quarter each to ${bk.map(b=>esc(b.l)).join(", ")}`:bk.map(b=>`${esc(b.l)} ${B[b.k]||0}`).join(", ")+you}</div>
    <div class="planrow"><b>Recruiting</b> ${esc(RF[rf]?RF[rf].l:"Balanced")}${rf!=="balanced"?you:RF[rf]?": "+esc(RF[rf].d):""}${bd?` &middot; your board of ${bd}`:""}</div>
    ${P.portal!==undefined?`<div class="planrow"><b>Transfer portal</b> ${pt?pt+" player"+(pt===1?"":"s")+" of yours"+you:"nobody: add players below if you want them."}</div>`:""}</div>`;
}

/* ---- how much the staff give away on a read ----
   Full: Pearl names what she sees and the answer. Hints: she points at what
   to look at and leaves the answer to you. Hints are the default from the
   first season (Nov 2026: both testers found Full gave the answer away);
   Full is the opt-in. A save that chose "Automatic" (full in season one,
   hints after) now gets hints. */
function staffHints(){ return (S.advice||"hints")!=="full" }
function staffAdvice(dp,ctx){
  // the same ask re-rendered keeps its lines; a new one is checked against what each voice has said this game
  const L=typeof live!=="undefined"&&live?live:null;
  if(L&&L.staffFor&&L.staffFor.dp===dp)return L.staffFor.R;
  const R=staffFresh(staffAdvice0(dp,ctx),dp,L);
  if(L)L.staffFor={dp:dp,R:R};
  return R;
}
/* a voice doesn't say the same sentence twice in a game (Instinct: the Capybara's "simply too far" on
   three straight prompts; the Bears' "SEND EVERYONE" at 45' and 75'): the second time it points back */
/* each gag once a season: "Trap the mascot", "COOKIES AND CREAM!" and "Go fast. Go FAST." came back word for word
   nearly every game (Grokbot). A line a voice used in an earlier game this season loses its flourish (Pearl) or
   becomes a plain shout of the pick (the Bears); the advice itself is unchanged. */
function gagSeason(x,lab){
  const G=S.gags=(S.gags&&S.gags.y===SEA.year)?S.gags:{y:SEA.year,said:{}}, key=x.who+"|"+x.line, g=live&&live.step!==undefined?live.step+":"+(live.slot||0):"";
  const prev=G.said[key]; if(!prev){ G.said[key]=g; return x }
  if(prev===g)return x;                       // said earlier in this game: staffFresh handles that
  if(x.who==="pearl"&&typeof PEARL_AFTER!=="undefined"){ let l=x.line;
    (PEARL_BEFORE||[]).concat(PEARL_AFTER||[]).forEach(f=>{ if(f&&l.indexOf(f)>=0)l=l.replace(f,"") }); return Object.assign({},x,{line:l.trim()}) }
  // the shout is the pick's short name ("Attack the zone", not "Attack the zone: strike one, every hitter")
  if(x.who==="bears"&&lab){ const sh=["NO NOTES.","WE'VE DECIDED.","TRUST US.","FINAL ANSWER.","SAME AS ALWAYS.","WE VOTED. IT WAS UNANIMOUS.","DON'T OVERTHINK IT."], i=Object.keys(G.said).length%sh.length;
    return Object.assign({},x,{line:`${lab.split(":")[0].toUpperCase()}! ${sh[i]}`}) }
  return x;
}
function staffFresh(R,dp,L){
  if(!L)return R; const said=L.said=L.said||{}, gave=L.gave=L.gave||{};
  R=R.map(x=>{ const o=x.pick&&dp.opts.find(q=>q[0]===x.pick); return gagSeason(x,o?o[1].replace(/\s*\(.*\)$/,""):"") });
  return R.map(x=>{ const S0=said[x.who]=said[x.who]||[], G=gave[x.who]=gave[x.who]||[];
    const o=x.pick&&dp.opts.find(q=>q[0]===x.pick), lab=o?o[1].replace(/\s*\(.*\)$/,""):"";
    if(S0.indexOf(x.line)<0||!x.pick){ S0.push(x.line); if(lab)G.push(lab.toLowerCase()); return x }
    // "as I said before" only when this voice really gave this advice before: Pearl said "Same as I said before:
    // leave it to your assistant!" having said "see this out" and "go right" (Instinct)
    const again=lab&&G.indexOf(lab.toLowerCase())>=0, l=lab||"the same";
    const line=x.who==="bears"?(again?`${l.split(":")[0].toUpperCase()}! We said it before. We'll say it louder.`:`${l.split(":")[0].toUpperCase()}! LOUDER THIS TIME.`)
      :x.who==="pearl"?pearlSay(again?`Same as I said before: ${l.toLowerCase()}!`:`I'll keep it simple: ${l.toLowerCase()}!`,dp.opts.length+S0.length)
      :again?`As I said earlier, I'm afraid: ${l.toLowerCase()}.`:`Briefly, then: ${l.toLowerCase()}.`;
    S0.push(line); if(lab)G.push(lab.toLowerCase()); return Object.assign({},x,{line:line}) });
}
function staffAdvice0(dp,ctx){
  const R=staffAdvice00(dp,ctx);
  return typeof voiceVary==="function"?R.map(x=>x&&x.line?Object.assign({},x,{line:voiceVary(x.line)}):x):R;   // round 47: the fixed lines, varied across games
}
function staffAdvice00(dp,ctx){
  const R=staffTake(dp,ctx);
  if(!staffHints()||(dp.k!=="read"&&dp.k!=="prep"))return R;
  const H=SPORT.hints||{};
  // a second read says whether the place to look has moved since the first (hints are the default, so
  // the same line twice was what most players saw: Instinct)
  const again=dp.stage===2&&dp.pearl1!==undefined;
  const line=dp.k==="prep"?"Look at what they did most, and ask whether today is any different. Who's the stronger side?"
    :again&&dp.pearl1===dp.pearl?"Same place to look as before. Has anything in the numbers moved?"
    :again&&H[dp.pearl]?"Something's moved since the first read. "+H[dp.pearl]
    :(H[dp.pearl]||"I've got a feeling, but you've got the numbers. What do they say?");
  return R.map(x=>x.who==="pearl"?Object.assign({},x,{pick:null,line:pearlSay(line,(ctx.mine||0)*7+(ctx.q||0))}):x);
}

/* a scouting report with no clear leader, said before you commit (Muse: the
   verdict named a 3-3 split afterwards, the report never warned you) */
function splitNote(R){
  const a=Object.values(R||{}).sort((x,y)=>y-x); if(a.length<2||a[0]!==a[1])return "";
  return `<div class="evn"><b>A split report: ${a.filter(x=>x>0).join("-")}.</b> No clear usual way, so setting up for one is closer to a guess. Waiting to see how they start is a fair call too.</div>`;
}

/* round 140: the player's own record this season under each of the three things he can do with the scouting
   report: follow it, go another way, or leave it to his assistant, with how those nights went. His history in
   his own results, no engine numbers, and the game still never naming the plan that is best (CLAUDE.md).
   Round 139 measured this call as the night's biggest (6.5 to 15.6 win-probability points against 0 to 6.6 for
   every other kind), and a first version of this block said so on the card in a line of its own. Ian took it
   out the same morning: "I don't think that you should see what the biggest call is during the game, that's not
   realistic. You have to infer it." So the card states no importance and gives no advice; it hands over the
   record, and the coach draws his own conclusion from his own season. Under three such games there is not
   enough of a record to show and the block is empty. */
function prepExtraHTML(){
  let rec="";
  try{ const PT=S&&S.readTally&&S.readTally.prep, Y=PT&&PT[SEA.year];
    if(Y){ const tot=["fol","own","asst"].reduce((a,k)=>a+((Y[k]&&Y[k].n)||0),0);
      if(tot>=3){ const line=(k,w)=>{ const o=Y[k]; if(!o||!o.n)return null;
          const l=o.n-o.w-(o.d||0); return `${w} ${o.n} time${o.n===1?"":"s"} (${o.w}&ndash;${l}${o.d?"&ndash;"+o.d:""})` };
        const parts=[line("fol","followed the report"),line("own","gone another way"),line("asst","left it to your assistant")].filter(Boolean);
        if(parts.length)rec=`<div class="evn prec">This season you have ${parts.join(", ")}.</div>` } } }catch(e){}
  return rec;
}

/* ---- what your calls did ----
   Each call you made, against what the assistant would have done (the
   option you'd get by leaving it to him). Two replays from the moment of the
   call: once with the same dice, the same game with his choice, for a result
   you can see ("a 20-24 loss instead"); and many times with fresh luck after
   it, for whether the call was worth it on average. The averages add up to a
   season's ledger: what your calls were worth in wins (Muse and Instinct:
   "nothing shows a good call mattering"). */
/* what a result is worth to you: a win 1, a loss 0; a draw half, except where the table says otherwise (soccer: a point
   against three for a win, LEAGUE.drawVal). A cup tie settled on penalties went to the side that won the shootout.
   Round 44: soccer's calls were graded with a draw as half a win, so "take the point" was worth more than the table
   gives for it, and level late the two answers rarely differed. */
function resultVal(r,meHome){
  const mine=meHome?r.h:r.a, th=meHome?r.a:r.h; if(mine!==th)return mine>th?1:0;
  if(r.pens)return (r.pens==="home")===!!meHome?1:0;
  const ev=typeof process!=="undefined"&&process.env&&process.env.DRAW_VAL;   // tests: grade a draw another way
  return ev?+ev:(LEAGUE.drawVal!=null?LEAGUE.drawVal:0.5);
}
const IMPACT_RUNS=400;
const IMPACT_ALL=true;   // round 48: grade against the third option too, where there is one
function impactDefault(dp){ return typeof verdictDefault==="function"?verdictDefault(dp):dp.opts[dp.opts.length-1][0] }
/* Situation calls (push, sit, protect, chase, half-time, late) are asked only when the game is in reach: a
   chance, with your assistant's choice from here, between GATE_LO and GATE_HI over GATE_RUNS replays of the rest.
   Outside it your assistant makes the call, as for a skipped game, so nothing about the result changes; "close
   either way" came mostly from calls in decided games (round 33: up 10 late in football, 100% either way;
   down 16 at half-time in basketball, 0-2%). Reads, scouting, flanks and the goalie are always asked: their
   answer is in the evidence, not the score. Football's fourth downs keep their own gate (inReach). */
const GATE_KINDS={protect:1,half:1,chase:1,push:1,lock:1,pull:1,late:1,close:1,third:1,onside:1,defend:1,final:1,tied:1}, GATE_LO=0.1, GATE_HI=0.9, GATE_RUNS=40;
function callInReach(args,seed,answers,meHome,j){
  let s=0;
  for(let m=0;m<GATE_RUNS;m++)s+=gradeOnce("wr"+j+"|"+m,()=>{ const rng=new RNG(seed), e=makeLiveGame(rng,...args); let i=0,g=0,r;
    while(g++<3000){ r=e.next(); if(r.done)break;
      if(r.ask){ let a; if(i<j)a=answers[i]; else { if(i===j){ rng.f=mulberry32((seed^Math.imul(m+101,0x9E3779B1))>>>0); rng.sp=null } a=impactDefault(r.ask) }
        e.reply(a); i++ } }
    return resultVal(r,meHome) });
  return s/GATE_RUNS;
}
/* ...and in reach, a call where no option beats your assistant's by SPREAD_MIN over SPREAD_RUNS replays each (the
   same dice for every option) goes to your assistant too: nothing to gain by taking it. asked, then stamped "close either way", it taught that
   your calls don't matter (Muse, round 43). Reads and scouting are never skipped: their answer is in the evidence. */
const SPREAD_ON=true;
// mid-game situation calls only: the final stretch (final, tied, overtime, the goalie pull) keeps its promise of a
// decision when the game is in reach (round 40), and crunch-time and third-period calls are reads
// round 46 (Ian: "gate them"): every situation call, the late ones too, is asked only when it gains 3 points on your
// assistant. Round 40 kept the final stretch, ties, overtime, the pull, the press and the third period out of it, so a
// close game always had a late decision; both testers found those calls graded "close either way" (soccer's 80th
// minute, the college press, hockey's overtime), which is the round-40 rule for cutting a call.
const SPREAD_KINDS=Object.assign({two:1,gstart:1,fouls:1},GATE_KINDS);   // round 44: who starts in goal, foul trouble
/* round 49, measured (1,172 gated calls, six seasons a game, each option's worth checked on 1,600 fresh replays):
   at 60 replays and 3 points the gate let through 432 calls, and only one in five of them truly gained 3 points on the
   assistant (picking the best of three noisy numbers flatters the best). 120 replays and 4 points: 269 through, one in
   three real, and a little over half the real ones still asked. Some kinds almost never matter whatever the gate:
   hockey's push and lock (0 of 68 truly worth 3 points) and its final stretch (1 of 40), college basketball's half-time
   and chase calls (3 of 95), college football's protect and onside (0 of 22), the pro onside kick (0 of 7). Those go
   to your assistant every time: asking them taught that the calls don't matter. */
const NEVER_ASK={nhl:{push:1,lock:1,final:1}, ncaab:{half:1,chase:1}, cfb:{protect:1,onside:1}, nfl:{onside:1}};
function neverAsk(k){ return !!(typeof LEAGUE!=="undefined"&&NEVER_ASK[LEAGUE.id]&&NEVER_ASK[LEAGUE.id][k]) }
const SPREAD_MIN=0.04, SPREAD_RUNS=+((typeof process!=="undefined"&&process.env&&process.env.SPREAD_RUNS)||120);
function callSpread(args,seed,answers,meHome,j,opts,dp){
  const rate=(v,from=0,runs=SPREAD_RUNS)=>{ let s=0;
    for(let m=from;m<from+runs;m++)s+=gradeOnce("ws"+j+"|"+v+"|"+m,()=>{ const rng=new RNG(seed), e=makeLiveGame(rng,...args); let i=0,g=0,r;
      while(g++<3000){ r=e.next(); if(r.done)break;
        if(r.ask){ let a; if(i<j)a=answers[i]; else if(i===j){ a=v; rng.f=mulberry32((seed^Math.imul(m+211,0x9E3779B1))>>>0); rng.sp=null } else a=impactDefault(r.ask);
          e.reply(a); i++ } }
      return resultVal(r,meHome) });
    return s/runs };
  const def=dp?impactDefault(dp):opts[opts.length-1][0], R=opts.map(o=>rate(o[0])), di=opts.findIndex(o=>o[0]===def);
  /* next engine (25 December 2026, Instinct: a stop where all three options won 76%): the best of three noisy numbers flatters itself, so before it stops the game the winner and your assistant's call are played again on fresh
     replays, and it is that gap that counts */
  if(ENGINE_V>=59.5&&di>=0){ const gap=Math.max(...R)-R[di]; if(gap<SPREAD_MIN)return gap; const bi=R.indexOf(Math.max(...R)); return rate(opts[bi][0],1000,SPREAD_RUNS*3)-rate(def,1000,SPREAD_RUNS*3) }
  return di<0?Math.max(...R)-Math.min(...R):Math.max(...R)-R[di];   // the most you could gain on your assistant's call
}
/* the answers as yours: a call your assistant made because the game wasn't in reach is a blank (not graded, not weighed) */
function yourAnswers(answers,auto){ if(!auto||!auto.length)return answers; return answers.map((a,i)=>auto.indexOf(i)>=0?undefined:a) }
/* 25 December 2026: at the final whistle the page stood still while your calls were played again to grade them (1.6 s in both colleges, 6.9 s in soccer, on a fast Mac). The same replays, kept as they are made, are done
   a hundredth of a second at a time (gradeSoon, core 99); the sums are the ones finishLive always did, and find them done */
const GRADE={memo:null,until:0};
function gradeOnce(key,fn){ const M=GRADE.memo; if(!M)return fn(); const k=M.get(key); if(k!==undefined)return k; if(GRADE.until&&GRADE.did&&performance.now()>GRADE.until)throw GRADE; const v=fn(); GRADE.did=1; M.set(key,v); return v }   /* every slice does at least one new thing, so it always ends */
function callImpact(args,seed,answers,meHome,runs){
  runs=runs||IMPACT_RUNS;
  const play=(j,v,reseed)=>gradeOnce("i"+seed+"|"+j+"|"+v+"|"+reseed,()=>{                 // replay with answers before j, v at j; later asks: yours where they match, else his
    const rng=new RNG(seed), e=makeLiveGame(rng,...args); let i=0,g=0,r,dd=null,want=false;
    while(g++<3000){ r=e.next(); if(want){ dd=e.autoDid||null; want=false } if(r.done)break;
      if(r.ask){ let a; if(i===j)want=true;
        if(i<j)a=answers[i];
        else if(i===j){ a=v; if(reseed!==undefined){ rng.f=mulberry32((seed^Math.imul(reseed+1,0x9E3779B1))>>>0); rng.sp=null } }
        else a=(asks[i]&&asks[i].dp.k===r.ask.k&&answers[i]!==undefined)?answers[i]:impactDefault(r.ask);
        e.reply(a); i++ } }
    return {mine:meHome?r.h:r.a, theirs:meHome?r.a:r.h, v:resultVal(r,meHome), dd:dd};   // dd: what your assistant did with the call, on that night (round 50)
  });
  const asks=gradeOnce("ia"+seed,()=>{ const asks=[], e=makeLiveGame(new RNG(seed),...args); let i=0,g=0;
    while(g++<3000){ const r=e.next(); if(r.done)break;
      if(r.ask){ asks.push({dp:r.ask}); e.reply(answers[i]!==undefined?answers[i]:impactDefault(r.ask)); i++ } } return asks });
  const out=[], score=x=>x.v;
  asks.forEach((A,j)=>{
    if(A.dp.k==="turn"||A.dp.k==="hurt"||A.dp.k==="rule"||A.dp.k==="snap"||A.dp.k==="snapd"||A.dp.k==="cha"||A.dp.k==="chd"||A.dp.k==="pitch"||A.dp.k==="swing"||A.dp.k==="abs"||A.dp.k==="visit"||A.dp.k==="bset"||A.dp.k==="bsetd"||A.dp.k==="last2"||A.dp.k==="guard"||A.dp.k==="corner"||A.dp.k==="cornerd"||A.dp.k==="draw"||A.dp.k==="drawd"||A.dp.k==="atbat"||A.dp.k==="pitchto")return;   /* the last drive's plays are read against the defense, one by one, not replayed (56_lastdrive.js) */
    const pick=answers[j], def=impactDefault(A.dp);
    if(pick===undefined||pick===def||!A.dp.opts.some(o=>o[0]===def))return;      // left to him: nothing to compare
    const cf=play(j,def);                    // the same dice, his call
    const [rp,rd]=gradeOnce("ir"+seed+"|"+j,()=>{ let rp=0,rd=0; for(let m=0;m<runs;m++){ rp+=score(play(j,pick,m)); rd+=score(play(j,def,m)) } return [rp,rd] });
    const lab=o=>(A.dp.opts.find(x=>x[0]===o)||[o,o])[1].split(" · ")[0].split(":")[0];
    // the other options too, on the same dice (round 48: seven in ten asked situation calls came back "close either
    // way" because the pick was level with the assistant's while a third option was the one that mattered; Muse:
    // "grade the dramatic calls"). Not for football, which grades every option in its own list.
    let best=null; if(IMPACT_ALL&&A.dp.k!=="read"&&A.dp.k!=="prep"&&typeof verdictDefault==="undefined"){
      // round 112: baseball's engine-26 calls name two or three men beside keeping him, so two or more options besides
      // yours and his; they share the replays of one (each on the first of the same dice), or a pinch-hit call took
      // three times the replays of a call in any other game, past four seconds at the final out
      const alts=A.dp.opts.filter(o=>!(o[0]===pick||o[0]===def||/assistant/i.test(o[1]))), ar=A.dp.v26&&alts.length>1?Math.ceil(runs/alts.length):runs;
      alts.forEach(o=>{ const v=o[0], r=gradeOnce("io"+seed+"|"+j+"|"+v,()=>{ let r=0; for(let m=0;m<ar;m++)r+=score(play(j,v,m)); return r*(runs/ar) });
        if(!best||r>best.r)best={k:v,r:r} }); }
    const bo=best&&best.r>Math.max(rp,rd)?{alt:lab(best.k),altv:Math.round((best.r-rp)/runs*1000)/1000,wa:Math.round(best.r/runs*100)}:{};
    out.push(Object.assign({k:A.dp.k, h:A.dp.h, pick:lab(pick), def:lab(def), pk:pick, dk:def, cf:{mine:cf.mine,theirs:cf.theirs}, dd:cf.dd||undefined, worth:Math.round((rp-rd)/runs*1000)/1000, wp:Math.round(rp/runs*100), wd:Math.round(rd/runs*100)},bo));
  });
  return out;
}
/* the post-game line: the call that mattered most, in words */
/* How clear a call's verdict is, in points: graded calls (football) against the best option, the rest
   against the assistant's call. Only a clear one (beyond 7) earns the headline: a 68-67 edge read "A GOOD
   CALL, AND IT WON YOU THIS GAME" and 4-point gaps were headlined beside "close either way" (Muse, Grokbot) */
function callClarity(c){ const w=Math.round(c.worth*1000)/10;   // in tenths of a point: 0.07*100 is 7.000000000000001, which headlined a 7-point call
  if(c.q!==undefined){ if(c.sp<=3)return 0; if(c.q<-3)return c.q; return Math.max(0,w) } return w }
function impactHTML(P){
  // one verdict per call: a read is judged in the reads below, right or wrong; judged here too, against the assistant,
  // the two could disagree on one call ("a little worse" above a tick: round 39), so here it's situation calls only
  const RK={}; P.forEach(q=>(q.reads||[]).forEach(r=>{ RK[r.k]=1 }));
  // football grades each call in its own list below, option by option against the best; summarised here too, the same
  // fourth down came twice on one card, from two sets of replays with two sets of numbers (Muse, rounds 14 and 20)
  const C=[].concat(...P.map(p=>(p.impact||[]).map(c=>Object.assign({res:p},c)))).filter(c=>!(c.k&&RK[c.k])&&c.q===undefined);
  if(!C.length)return "";
  // the clearest call leads, the wrong ones first when as clear (a field goal praised above two crossed punts: Grokbot)
  const c=C.reduce((a,x)=>Math.abs(callClarity(x))>Math.abs(callClarity(a))||(Math.abs(callClarity(x))===Math.abs(callClarity(a))&&callClarity(x)<callClarity(a))?x:a,C[0]), p=c.res;
  const out=(m,t)=>m>t?"win":m<t?(LEAGUE.draws?"defeat":"loss"):"draw";
  const res=out(p.mine,p.theirs), alt=out(c.cf.mine,c.cf.theirs);
  const altLine=`${aN(c.cf.mine)} ${c.cf.mine}-${c.cf.theirs} ${alt}`;
  // the same scale as the graded call: within 3 points the same, 4 to 7 a little, beyond 7 clearly
  const avgOf=w=>w>0.07?"wins clearly more often than his":w>0.03?"wins a little more often than his"
    :w>=-0.03?"made little difference either way":w>=-0.07?"wins a little less often than his":"loses clearly more often than his";
  const word=x=>{ const k=callClarity(x); return k>7?"clearly better than his":k>3?"a little better than his":k<-7?"clearly worse":k<-3?"a little worse":"close either way" };
  const pickWord=x=>/assistant/i.test(x.pick)?"you left it to your assistant":`you chose "${esc(x.pick)}"`;
  const k=callClarity(c), rank={win:2,draw:1,loss:0,defeat:0}, better=rank[res]>rank[alt], worse=rank[res]<rank[alt];
  // a read is listed once, in the reads below with its right-or-wrong; listed here too under its own headline, the
  // same call read as a second call and its answer as one never offered (Grokbot, round 38: "graded on a call I never saw")
  const rest=C.filter(x=>x!==c).map(x=>`${esc(x.h)} (${pickWord(x)}): ${Math.abs(callClarity(x))<=3&&x.altv>=0.03?`level with his, but "${esc(x.alt)}" was better by about ${Math.round(x.altv*100)} in 100`:word(x)}`);
  const restHTML=rest.length?`<div class="impbody imprest">Your other ${rest.length===1?"call":rest.length+" calls"} tonight: ${rest.join("; ")}.</div>`:"";
  // a read graded wrong is never headlined as a good call: "A STRONG CALL" sat above a cross for the same game plan
  // (Grokbot, pro basketball); the two judge different things (against the assistant; against the truth), so then
  // the card says the plain line instead
  const crossed=P.some(q=>(q.reads||[]).some(r=>r.pick===c.pk&&r.right===false&&!r.unclear&&!r.fe));
  if(Math.abs(k)<=7||(k>0&&crossed)){   // no headline: one plain line, sized to the gap
    const lead=Math.abs(k)<=3&&c.altv>=0.03?altSay(c)
      :Math.abs(k)<=3?`${esc(c.h)}: ${pickWord(c)}, and over many replays it was close either way &mdash; not graded, right or wrong.`   // the same footing as "a little better" (Muse)
      :`${esc(c.h)}: ${pickWord(c)}. Over many replays it was ${k>0?"a little better than":"a little worse than"} ${c.q!==undefined&&k<0?"the best option":"the assistant's"} &mdash; worth knowing, not worth a headline.${repRates(c)}`;
    return `<div class="impact quiet"><div class="impbody">${lead}</div>${restHTML}</div>`; }
  const good=k>0;
  const verdict=good?"A strong call":"The wrong call";
  // nothing more when one replay gave the same result: "though tonight's dice gave the same result either way" read as
  // "your win didn't count", and on a one-point loss as if no call mattered (Instinct, Grokbot)
  const tonight=good?(better?(res==="draw"?"and it saved you a point.":"and it won you this game."):worse?"and unlucky tonight: keep making it.":"")
                    :(better?"though it worked tonight: the other way wins more often.":worse?"and it cost you this one.":res==="win"?"though it didn't cost you this one.":"");
  // round 72: a wrong call in a game won either way says so, kindly (Instinct: "graded wrong and the team still won
  // 124-109; the card should say the choice did not cost the game"); the same-luck replay is what knows it
  return `<div class="impact"><div class="imphead">${verdict}${tonight?", "+tonight:"."}</div>
    <div class="impbody">${esc(c.h)}: ${pickWord(c)}. Over many replays from that moment, your call ${avgOf(c.worth).replace(/ than his$/," than the assistant's (\""+esc(c.def)+"\")")}${c.q!==undefined&&c.q<-7&&c.worth>-0.07?` (and well behind the best option)`:""}.${repRates(c)}</div>${restHTML}</div>`;
    // the one same-luck replay's score is gone from the card: a 117-85 win "became a 103-116 loss" beside "a little less
    // often", and players stopped trusting the replays (Grokbot). Whether tonight turned on it stays in the headline.
}
/* your call and the assistant's came out level and a third was better: one sentence, the best first (Instinct, 25 December 2026: the card
   said "level with your assistant's", then that another was "about 8 more wins in 100", then three percentages in two more sentences) */
function altSay(c){
  const me=/assistant/i.test(c.pick), h=esc(c.h), b=`"${esc(c.alt)}"`, d=typeof filmDef==="function"&&filmDef(c.def)?filmDef(c.def):c.def;
  if(LEAGUE.draws||c.wa===undefined||c.wd===undefined||(!me&&c.wp===undefined))return `${h}: over many replays ${b} came out best, about ${Math.round(c.altv*100)} in 100 better than ${me?"your assistant's call":"yours"}.`;
  return me?`${h}: ${b} won ${c.wa}% of the replays and your assistant's call ${c.wd}%.`
    :`${h}: ${b} won ${c.wa}% of the replays, your "${esc(c.pick)}" ${c.wp}%${d===c.alt||d===c.pick?"":` and your assistant's call ${c.wd}%`}.` }
/* the replays behind a verdict, option by option, as football's fourth downs show them (Instinct, round 15: basketball's
   grades had no comparison to inspect). Win shares where a game has a winner; soccer grades in points, so it doesn't. */
function repRates(c){
  if(LEAGUE.draws||c.wp===undefined||c.wd===undefined||/assistant/i.test(c.pick))return "";
  const d=typeof filmDef==="function"&&filmDef(c.def)?filmDef(c.def):"his call";
  return ` <span class="reprate">${esc(c.pick)} won ${c.wp}% of the replays; ${esc(d)}, ${c.wd}%.</span>`;
}
/* the season's ledger: what your calls were worth, in wins, against leaving them to the assistant */
function ledgerLine(){
  const L=S.callLedger&&S.callLedger[SEA.year]; if(!L||!L.n)return "";
  const w=L.worth, a=Math.abs(w), say=a<0.25?"about even":`about ${w>0?"+":"−"}${a<1?(Math.round(a*10)/10):(Math.round(a*2)/2)} win${a>=0.75&&a<1.25?"":"s"}`;
  // says what it counts: every call that differed from the assistant's, graded or not (the big number
  // beside it counts only graded ones, and the two read as a contradiction: Grokbot)
  return `Every call you made differently from the assistant this season (${L.n}): ${say} against leaving ${L.n===1?"it":"them"} to him, over many replays.`;
}
/* the season's calls, in the offseason review: the tally, and the call that helped most and the
   one that cost most, in words (Instinct: a season-end summary of your decisions) */
// the match's verdict on the read behind a call, when it wasn't counted wrong (the post-game lines' "Fair read")
function callFairWhy(x){ if(!x.c||!x.c.h)return ""; const r=((x.p&&x.p.reads)||[]).find(y=>y.h===x.c.h&&(y.k==="read"||y.k==="prep"||y.k==="goalie")); if(!r||r.right||r.waited)return "";
  if(r.k==="prep"&&r.followed)return "The match called it a fair read: you followed the report, the better bet over a season, and that night it was wrong. A defensible choice that lost.";
  if(r.fe)return "The match called it a fair read: the numbers shown pointed there, and they surprised you. A defensible choice that lost.";
  if(r.unclear)return "The match didn't count it wrong: what they were doing hadn't shown itself when you chose. A defensible choice that lost.";
  return "" }
function seasonCallsHTML(){
  const yr=SEA.year, me=S.myTeam, P=[];
  Object.keys(S.played||{}).forEach(k=>{ if(k.split(":")[0]!==String(yr))return;
    (S.played[k]||[]).forEach(p=>{ if(p.team!==me)return; (p.impact||[]).forEach(c=>{ if(typeof c.worth==="number")P.push({c:c,p:p}) }) }) });
  const t=tallyHTML();
  // only calls the card graded: a "close either way" call named "your costliest" contradicted its own card (Grokbot)
  for(let i=P.length-1;i>=0;i--){ const c=P[i].c; if(c.q!==undefined&&!(c.sp>3))P.splice(i,1) }
  P.sort((a,b)=>b.c.worth-a.c.worth);
  const one=(x,lab)=>`<div class="cand"><div class="candtop"><div><div class="fname">${lab}</div>
    <div class="fnote">${esc(x.c.h)}, against ${esc(x.p.other)} (${x.p.mine}&ndash;${x.p.theirs})</div></div></div>
    <div class="cdesc">${/assistant/i.test(x.c.pick)?"You left it to your assistant.":`You: ${esc(x.c.pick)}.`}${typeof assistantSaid==="function"?assistantSaid(x.c):""}
    ${(w=>w>=1?` Why: from that moment, your choice won about ${w} more games in 100 than ${x.c.dd?"leaving it to him (replayed, he doesn't always make the same call)":"his"}${x.p.mine>x.p.theirs?"":", though the game went the other way"}.`:w<=-1?` Why: from that moment, your choice won about ${-w} fewer games in 100 than ${x.c.dd?"leaving it to him (replayed, he doesn't always make the same call)":"his"}${x.p.mine>x.p.theirs?", though you won anyway":""}.`:"")(Math.round(x.c.worth*100))}</div></div>`;
  const best=P.length&&P[0].c.worth>=0.03?P[0]:null, worst=P.length&&P[P.length-1].c.worth<=-0.03?P[P.length-1]:null;
  if(!t&&!best&&!worst)return "";
  // round 120 (Grokbot, basketball and baseball: the match called a read fair, or didn't count it, and the winter called
  // the same choice "your costliest" without that): the match's own verdict comes with it, and a defensible choice is
  // named for what it is, a loss in hindsight, not bad judgment
  const fw=worst&&callFairWhy(worst), oneW=x=>one(x,fw?"Cost the most in hindsight":"Your costliest call").replace(/<\/div>\s*$/,fw?`<div class="fnote" style="margin-top:6px"><b>${fw}</b></div></div>`:"</div>");
  return t+(best||worst?`<div class="grouphead">The season's big calls</div>`+(best?one(best,"Your best call"):"")+(worst&&worst!==best?oneW(worst):""):"");
}

/* ============ live win probability (round 46, a trial: Ian wanted to try it) ============ */
/* Between plays only, never on a call (it can't become a calculator for the options). From the score, the time left
   and the pre-game chance: the rest of the game's margin is taken as normal, mean mu*tau and spread sigma*sqrt(tau),
   where tau is the share of the game still to play and mu the full-game edge the pre-game chance implies. Sigma is
   each league's, fitted to its own engine (LIVE_SIG, measured: test/live-wp.js), and the line is checked for honesty
   there: when it says 70%, that side wins about 70% of the time. A level score after regulation goes to overtime
   (a shoot-out, extra time) at the pre-game edge, halved. */
const LIVE_WP_ON=true, LIVE_MU={}, LIVE_TAUP={mlb:0.7}, LIVE_MUP={mlb:1.5};   // LIVE_TAUP: how the spread shrinks with the game left (0.5, a random walk; baseball 1: round 56, a one-run lead after seven showed 69% and won 82%); LIVE_MUP: how the pre-game edge fades (1, linear; baseball 1.5: a tie after seven against a far stronger club showed 29% and won 38%)   // a league whose pre-game edge plays out smaller live (fitted, test/live-wp.js)
/* round 97: baseball's spread shrinks as tau^0.7, not linearly (scratch r97 bscal.js, 1,500 engine games, each inning's
   margin against who won): linear read two runs down after eight as 0% where 4% came back, and after seven 3% for 10%.
   Even games alone fit a spread of 3.6; live-wp's games with their real edges fit 4.3, so the spread stays 4.2. */
const LIVE_SIG={cfb:18,nfl:14,ncaab:16,nba:18,nhl:2.75,epl:1.9,mlb:4.2}, LIVE_POSS=1.5;   // fitted, 400 live games a league (test/live-wp.js); football: the ball next is worth about a point and a half
function liveTau(d){
  if(!d)return 1;
  if(d.q!==undefined&&d.left!=null&&d.q<5&&typeof fbFinV==="function"&&fbFinV())return Math.max(0,d.left/3600);   /* football on a real clock */
  if(d.q!==undefined){ const T=typeof DRIVES_PER_TEAM!=="undefined"?DRIVES_PER_TEAM*2:24; return d.q>=5?0.02:Math.max(0,1-(d.n||0)/T) }
  if(d.ot||d.so)return 0.03;
  const N=typeof SEGS!=="undefined"?SEGS:8; return Math.max(0,1-((d.seg||0)+1)/N);
}
function liveScore(d){ return d.q!==undefined?[d.h,d.a]:[d.sh,d.sa] }
function normCdf(z){ const t=1/(1+0.2316419*Math.abs(z)), y=0.3989423*Math.exp(-z*z/2)*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return z>0?1-y:y }
function normInv(p){ p=Math.min(0.9999,Math.max(0.0001,p)); let lo=-6,hi=6; for(let i=0;i<50;i++){ const m=(lo+hi)/2; if(normCdf(m)<p)lo=m; else hi=m } return (lo+hi)/2 }
/* [win, draw, loss] for the side with margin m (theirs subtracted), tau of the game to play, pre-game [w,d,l] */
function liveChance(m,tau,pre,sig,poss){
  const [w0,d0]=pre, s=sig, mu=s*normInv(Math.min(0.995,Math.max(0.005,w0+d0/2)));
  const E=m+mu*(LIVE_MU[LEAGUE.id]||1)*Math.pow(Math.max(tau,0),LIVE_MUP[LEAGUE.id]||1)+(poss&&tau>0?poss*LIVE_POSS:0), S=Math.max(0.05,s*Math.pow(Math.max(tau,0.0001),LIVE_TAUP[LEAGUE.id]||0.5));
  const pw=1-normCdf((0.5-E)/S), pl=normCdf((-0.5-E)/S), pt=Math.max(0,1-pw-pl);
  if(LEAGUE.draws&&!(typeof live!=="undefined"&&live&&live.g&&(live.g.cup||live.g.title||SEA.phase!=="week")))return [pw,pt,pl];   // a cup tie or a play-off goes on to a winner
  const q=0.5+((w0+d0/2)-0.5)*0.5; return [pw+pt*q,0,pl+pt*(1-q)];
}
// the bar's own toggle, wherever it's drawn (the ? panel binds its buttons when it opens; this catches the live screen's)
try{ if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("click",e=>{ const b=e.target&&e.target.closest&&e.target.closest(".lwtog[data-livewp]");
  if(!b||!S)return; S.liveWP=b.dataset.livewp==="true"; save(); render() }) }catch(e){}
const LWHIDE=`<button class="lwtog" data-livewp="false" aria-label="Hide the win chance">Hide</button>`;
/* round 72 (Ian: yes to Muse's ask): on a call screen too, the chance as it stands, one number, the same one shown
   between plays, never one per option, so it still can't be a calculator for the choice. Early in a game, the chance
   before it beside it: Muse read 94% at 9-7 in the second quarter as too high, and measured it is honest (a side shown
   90%+ before half-time on a lead of ten or fewer won 94% in college football, 92% in the pros, 94% in college
   basketball); the gap between the teams is what makes it high, so the line says so. */
/* round 107: the bar follows the score as the page patches it in place during a stretch (Grokbot: OT 2:16, down 107-114,
   "Orlando: 53% to win": the bar was drawn at the start of the stretch, level, and the score moved under it) */
let lwLast=0, lwKey="";
// round 135: at once when the score shown moves (held to four a second otherwise, it read 47% down four in overtime for a
// quarter of a second at Very fast: test/ot-wp.js)
function lwRefresh(){ try{ if(typeof document==="undefined")return; const d=live&&live.drives&&live.drives[live.drives.length-1], k=live?JSON.stringify([live.hold&&[live.hold.h,live.hold.a,live.hold.n],d?liveScore(d):null,live.drives.length]):"";
  if(Date.now()-lwLast<250&&k===lwKey)return; lwLast=Date.now(); lwKey=k; const e=document.querySelector(".livewp"); if(!e)return;
  const h=liveWPHTML(false); if(!h)return; const t=document.createElement("div"); t.innerHTML=h; const n=t.firstElementChild; if(n&&n.outerHTML!==e.outerHTML)e.replaceWith(n) }catch(x){} }
/* 31 December 2026 (played as a newcomer: football read "6% to win" from its own 22 all the way to first and goal at the 5, down six; baseball read 49% with nobody on and with two on): the chance when a call is asked, from where the ball is and not
   only from the score. The coached side's chance, or null where nothing is known but the score. Fitted on 77,000 calls in played games and read back on the half that was not used (test/call-chance.js). Only drawn: nothing in a game reads it. */
const LS_BS={p:{"000":[.27,.16,.07],"100":[.42,.27,.13],"010":[.61,.40,.22],"001":[.84,.66,.27],"110":[.61,.41,.23],"101":[.86,.65,.28],"011":[.85,.67,.27],"111":[.86,.67,.32]},   /* a run or more in the rest of the half inning, by the men on and the outs */
  e:{"000":[.48,.25,.10],"100":[.86,.51,.22],"010":[1.10,.66,.32],"001":[1.35,.95,.35],"110":[1.44,.88,.43],"101":[1.78,1.13,.48],"011":[1.96,1.38,.58],"111":[2.29,1.54,.75]}};   /* and how many on average */
function lsRuns(b,o){ const p=LS_BS.p[b][o], q=Math.max(0,1-p/LS_BS.e[b][o]), R=[1-p]; for(let k=0;k<11;k++)R.push(p*(1-q)*Math.pow(q,k)); R[11]+=Math.max(0,1-R.reduce((a,x)=>a+x,0)); return R }
let lsMemo=null;
/* the home side's chance: d its lead, i the inning, bot the home side batting */
function lsHalf(d,i,bot){ if(i>9)return d>0?1:d<0?0:0.5; if(bot&&i===9&&d>0)return 1; const k=d+"|"+i+"|"+bot; lsMemo=lsMemo||{}; if(lsMemo[k]==null)lsMemo[k]=lsRuns("000",0).reduce((s,p,r)=>s+p*(bot?lsHalf(d+r,i+1,0):lsHalf(d-r,i,1)),0); return lsMemo[k] }
function lsBase(d,i,bot,o,b){ const R=lsRuns(b,Math.min(2,o)), w=x=>x>0?1:x<0?0:0.5; if(i<=9)return R.reduce((s,p,r)=>s+p*(bot?lsHalf(d+r,i+1,0):lsHalf(d-r,i,1)),0);
  return bot?R.reduce((s,p,r)=>s+p*w(d+r),0):R.reduce((s,p,r)=>s+p*lsRuns("010",0).reduce((t,q,j)=>t+q*w(d-r+j),0),0) }
/* 1 January 2027 (Ian's list: "50% one down with 1:35 left on your own 19"): refitted on 29,000 games' calls in the pros and 10,000 in college, half of them kept back. A side one to three down in its own half inside the last two minutes read 34% and won 26%:
   the model let it get the ball back after a drive that came to nothing, as if the other side would not run the clock out. Now the time a drive takes depends on who leads, and the swings left shrink faster than the clock at the very end. At Ian's spot sides win about 30% here. */
const LS_FB={nfl:[2.619,-4.441,-0.74,1.893,1.379,-4.506,-0.079,2.73,0.338,-1.048,4.194,-3.748],cfb:[2.515,-4.337,-0.999,1.72,0.281,-3.977,0.572,3.141,-0.063,0.73,4.714,-2.614]};
/* a drive under way, for the side with the ball: a touchdown, a field goal or neither, by the yards to go, the down and the clock, and what the game is worth after each */
function lsDrive(m,D,pre){ const x=LS_FB[LEAGUE.id], dg=100-D.yd, y=dg/100, s=Math.max(0,D.sec+(D.half===1?1800:0)), dn=(D.down-1)*Math.min(20,D.togo)/10, sig=LIVE_SIG[LEAGUE.id];
  let T=Math.exp(x[0]+x[1]*Math.sqrt(y)+x[2]*dn+x[3]*Math.min(0,Math.log((s+3)/(dg+12)))), G=Math.exp(x[4]+x[5]*y+x[6]*dn+x[7]*Math.min(0,Math.log((s+3)/(Math.max(0,dg-33)+4)))); if(m+3<0&&s<240)G=0;
  const all=1+T+G, s2=Math.max(0,s-Math.exp(m>0?x[11]:x[8])*Math.min(s,(5-D.down)*20)), se=s2*s2/(s2+Math.exp(x[9])), po=s2?-s2/(s2+Math.exp(x[10])):0, F=v=>{ const c=liveChance(v,se/3600,[pre,0],sig,po); return c[0]+c[1]/2 }; return (T*F(m+7)+G*F(m+3)+F(m))/all }
/* soccer: the stretches left played out a goal at a time. A side behind comes forward and pulls goals back (one up at the hour read 81% and won 72%), eleven against ten, the corner or the attack being asked about, and the last corner of all.
   Fitted on 7,000 games' calls outside the league and read back on others, and on league games, which can be drawn. [win, draw, loss] at the end of ninety minutes. */
const LS_SC={r:-2.42,edge:0.64,one:0.52,two:0.4,red:0.35,cha:0.78,chd:0.2,add:0.55,pens:0.54,corner:0.13,up:0.15,brk:0.035};
function lsSoccer(m,pr,seg,red,k,up){ const X=LS_SC, K=4, q=normInv(pr), last=k==="corner"||k==="cornerd", g=d=>d===-1?X.one:d<-1?X.two:0, me=Math.exp(X.r+X.edge*q-X.red*red), th=Math.exp(X.r-X.edge*q+X.red*red); let P=Array(2*K+1).fill(0); P[Math.max(-K,Math.min(K,m))+K]=1;
  const step=(fa,fb)=>{ const Q=Array(2*K+1).fill(0); P.forEach((p,i)=>{ const d=i-K, a=Math.min(0.45,fa(d)), b=Math.min(0.45,fb(d)); Q[i]+=p*(1-a-b); Q[Math.min(2*K,i+1)]+=p*a; Q[Math.max(0,i-1)]+=p*b }); P=Q };
  if(last){ const c=up?X.up:X.corner; step(()=>k==="corner"?c:X.brk,()=>k==="corner"?X.brk:c) }
  else for(let s=seg;s<=18;s++){ const l=s===18?X.add:1, a=s===seg&&k==="cha"?Math.exp(X.cha):1, b=s===seg&&k==="chd"?Math.exp(X.chd):1; step(d=>me*l*a*Math.exp(g(d)),d=>th*l*b*Math.exp(g(-d))) }   /* the nineteenth is added time */
  const w=P.slice(K+1).reduce((a,x)=>a+x,0), l=P.slice(0,K).reduce((a,x)=>a+x,0); return [w,Math.max(0,1-w-l),l] }
function liveSit(meH,pre){ try{ const a=live.ask, e=live.eng; if(!a||a.mine==null||a.theirs==null||!LEAGUE)return null; const m=a.team&&a.team!==S.myTeam?a.theirs-a.mine:a.mine-a.theirs, pr=Math.max(0.005,Math.min(0.995,pre[0]+(pre[1]||0)/2));
  if(SPORT.id==="football"){ const P=e&&e.pend, z=e&&e.stage==="strategy"&&P&&P.q===4&&P.start>0&&a.dp&&a.dp.sec!=null /* before the first play of a late drive of yours */, D=z?{yd:P.start,down:1,togo:10,sec:a.dp.sec,half:2}:P&&P.D; if(!D||!LS_FB[LEAGUE.id]||!z&&!/^(snap|snapd|fourth)$/.test(e.stage||"")||D.ot||P.q>=5||!(D.yd>0&&D.yd<100)||!D.down||D.sec==null)return null; const my=z?true:!!P.home===meH, w=lsDrive(my?m:-m,D,my?pr:1-pr); return my?w:1-w }
  if(SPORT.id==="hockey"&&a.dp&&(a.dp.k==="draw"||a.dp.k==="drawd")&&Math.abs(m)===1){ const t=0.5+(pr-0.5)/2; return m<0?HKL.for_*t:1-HKL.for_*(1-t) }   /* the last minute, a goalie out: the six tie it about one time in seven, and then it is overtime (it read 1%, and 7% came back) */
  if(SPORT.id==="soccer"&&a.dp&&e&&e.S&&e.seg!=null&&!e.ot){ const mine=!a.team||a.team===S.myTeam, k0=a.dp.k, F={cha:"chd",chd:"cha",corner:"cornerd",cornerd:"corner"}, k=mine?k0:F[k0]||k0; if(e.seg>18&&!/^corner/.test(k))return null;
    const r=x=>e.S[x]&&e.S[x].red?1:0, z=lsSoccer(m,pr,e.seg,meH?r("home")-r("away"):r("away")-r("home"),k,a.dp.up); if(LEAGUE.draws&&!MOM&&!(live.g&&(live.g.cup||live.g.title||SEA.phase!=="week")))return z;
    const t=1/(1+Math.pow((1-pr)/pr,LS_SC.pens)); return z[0]+z[1]*t }   /* a cup tie goes on to a winner */
  if(SPORT.id==="baseball"){ const Z=e&&e.sit, i=e&&e.seg!=null?e.seg+1:0; if(!Z||!i||!LS_BS.p[Z.b.join("")])return null; const bot=Z.bat==="home"?1:0, h=Math.max(0.004,Math.min(0.996,lsBase(meH?m:-m,i,bot,Z.outs,Z.b.join("")))), w=meH?h:1-h, l=Math.log(w/(1-w))+Math.log(pr/(1-pr))*Math.max(0.5,9-i+(bot?0.5:1))/9; return 1/(1+Math.exp(-l)) }
  if(SPORT.id==="basketball"&&a.dp&&a.dp.sec!=null&&/^bsetd?$/.test(a.dp.k)){ const s=a.dp.sec, T=BB.quarters?2880:2400, sg=LIVE_SIG[LEAGUE.id], E=m+(a.dp.k==="bset"?0.5:-0.5)+sg*normInv(pr)*s/T, d=Math.sqrt(sg*sg*s/T+1), w=1-normCdf((0.5-E)/d), l=normCdf((-0.5-E)/d); return w+Math.max(0,1-w-l)*(0.5+(pr-0.5)/2) } }catch(x){} return null }
function liveWPHTML(onCall){
  if(!LIVE_WP_ON||!live||(live.ask&&!onCall)||live.done||live.h2h||!live.drives||!live.drives.length)return "";
  // round 56: hide or show it from the game itself (both testers wanted a toggle; it was only in the ? panel)
  if(S&&S.liveWP===false)return `<div class="livewp off"><button class="lwtog" data-livewp="true">Show win chance</button></div>`;   // S.liveWP: off in the ? panel (round 50: Instinct)
  const d=live.drives[live.drives.length-1], sc=liveScore(d); if(sc[0]===undefined)return "";
  if(liveTau(d)<=0&&sc[0]!==sc[1]&&!(onCall&&live.ask)&&!(live.hold&&!live.ask))return "";   // (not while the last moment is held: the bar going was the result)   // round 56: the game is over ("1% to win" after the last out: Muse)
  const meH=live.g.home===S.myTeam; let m=meH?sc[0]-sc[1]:sc[1]-sc[0], tau=liveTau(d);
  // round 100: while the score is held for a moment still to play, so is the chance (it read 29%, after the run, over a
  // held 2-2): the held score, at the stretch before; a call inside the stretch, half an inning on (baseball)
  if(live.hold&&!live.ask&&live.hold.h!=null){ const d0=live.drives[live.hold.n-1], hm=meH?live.hold.h-live.hold.a:live.hold.a-live.hold.h;
    m=hm; tau=d0?liveTau(d0):1; { const dn=live.drives[live.hold.n]; if(dn&&(dn.ot||typeof SEGS!=="undefined"&&dn.seg>=SEGS))tau=0.03 }   /* round 107: an overtime stretch being played */ const q=live.askScore; if(SPORT.id==="baseball"&&q&&q.n===live.hold.n&&q.h===live.hold.h&&q.a===live.hold.a){ const N=typeof SEGS!=="undefined"?SEGS:9; tau=Math.max(0.5/N,tau-0.5/N) } }
  /* round 97: baseball asks inside an inning (a stretch here is an inning), so on its call screens the last inning's
     reading was stale: "8th inning, down 1" over the 44% of the 2-2 inning before it (Grokbot: 5% at 10-10 in the
     9th, 26% while leading 3-2). There, read the call's own score, half an inning into the one under way. */
  if(onCall&&live.ask&&SPORT.id==="baseball"&&live.ask.mine!=null&&live.ask.theirs!=null){ m=live.ask.mine-live.ask.theirs; const N=typeof SEGS!=="undefined"?SEGS:9; tau=Math.max(0.5/N,tau-0.5/N) }   // round 99: never under half an inning: in extras liveTau is 0 and a one-run lead read 99% (Muse)
  if(!live.pre){ const opp=meH?live.g.away:live.g.home;
    // round 110: from the plan you kicked off on (the card before the game reads before your plan, so it can't give the
    // answer away; once it's played, the plan is in the game: engine 24's bigger counters read 10 points low on Balanced)
    const pk=PLANS[plan]?plan:"balanced";
    try{ live.pre=LEAGUE.wdl?withPlan(pk,()=>LEAGUE.wdl(S.myTeam,opp,meH,!!live.g.neutral)):[withPlan(pk,()=>winProb(S.myTeam,opp,meH,!!live.g.neutral)),0] }catch(e){ return "" }
    // round 113 (Ian: the chance before the game "should not be shown to change when you pick a plan, that makes it
    // obvious"; Muse and Grokbot read the plan's worth off the bar's "before the game", 65% on the card and 77% here): the
    // figure labelled "before the game" is the card's, before any plan; the bar itself plays from your plan
    try{ live.pre0=typeof planFree==="function"?(LEAGUE.wdl?planFree(()=>LEAGUE.wdl(S.myTeam,opp,meH,!!live.g.neutral)):[planFree(()=>winProb(S.myTeam,opp,meH,!!live.g.neutral)),0]):live.pre }catch(e){ live.pre0=live.pre } }
  const poss=d.q!==undefined?(d.home===meH?-1:1):0;   // football: who has the ball next
  // round 113: the prior moves from the card's figure (before any plan) at kickoff to your plan's as the game is played,
  // so the bar's first reading doesn't give the plan's worth away either; late on, where the prior counts, it's the plan's
  const A0=live.pre0||live.pre, wq=Math.max(0,Math.min(1,tau)), prior=live.pre.map((x,i)=>wq*(A0[i]!=null?A0[i]:x)+(1-wq)*x);
  /* asked in the middle of it: the chance from where the ball is; and the plays shown on the way to the next call keep it, until the score or the stretch moves on */
  const at=live.hold&&!live.ask&&live.hold.n!=null?live.hold.n:live.drives.length, sk=[at,m].join(); if(onCall&&live.ask){ const v=liveSit(meH,prior); live.sitP=v==null?null:{k:sk,v} } const sit=live.sitP&&live.sitP.k===sk?live.sitP.v:null;
  const sig=LIVE_SIG[LEAGUE.id]||10, [w,dr,l]=sit!=null?(Array.isArray(sit)?sit:[sit,0,1-sit]):(q=>MOM?[q[0]+q[1]/2,0,q[2]+q[1]/2]:q)(liveChance(m,tau,prior,sig,poss)), P=x=>Math.max(1,Math.min(99,Math.round(x*100)));
  const early=tau>0.5, PR0=live.pre0||live.pre, pw0=P(PR0[0]+(LEAGUE.draws?0:PR0[1]/2)), pre=early?`<span class="lwpre">${LEAGUE.draws?"W "+pw0+"%":pw0+"%"} before the game</span>`:"";
  // the three add to 100 (round 50: soccer's line read 101 twice: Muse): each rounded down, the leftover points to the largest remainders
  if(LEAGUE.draws&&dr>0.005){ const v=[w,dr,l].map(x=>x*100), f=v.map(Math.floor); let r=100-f.reduce((a,b)=>a+b,0);
    v.map((x,i)=>[x-f[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([_,i])=>{ if(r>0){ f[i]++; r-- } });
    const Q=f.map(x=>Math.max(1,Math.min(98,x)));
    { let ex=Q.reduce((a,b)=>a+b,0)-100; while(ex>0){ const j=Q.indexOf(Math.max(...Q)); Q[j]--; ex-- } while(ex<0){ const j=Q.indexOf(Math.max(...Q)); Q[j]++; ex++ } }   // round 92: a 0% held at 1 took the sum to 101 (W 85 D 15 L 1): the largest gives it back
    return `<div class="livewp"><span class="lwlab">Right now</span><span class="lwbar"><i style="width:${Q[0]}%"></i><b style="width:${Q[1]}%"></b></span><span class="lwpct">${esc(S.myTeam)}: W ${Q[0]}% &middot; D ${Q[1]}% &middot; L ${Q[2]}%</span>${pre}${LWHIDE}</div>` }
  return LEAGUE.draws&&dr>0.005?`<div class="livewp"><span class="lwlab">Right now</span><span class="lwbar"><i style="width:${P(w)}%"></i><b style="width:${P(dr)}%"></b></span><span class="lwpct">${esc(S.myTeam)}: W ${P(w)}% &middot; D ${P(dr)}% &middot; L ${P(l)}%</span>${LWHIDE}</div>`
    :`<div class="livewp"><span class="lwlab">Right now</span><span class="lwbar"><i style="width:${P(w)}%"></i></span><span class="lwpct">${esc(S.myTeam)}: ${P(w)}% to win</span>${pre}${LWHIDE}</div>`;
}

/* ---- the game plan, changed during a game (round 68: Ian, "pause to switch strategy at any point") ----
   A change takes effect from the next stretch. It travels with the game's own arguments (pm: [[stretch, side, plan]]),
   so every rebuild of the game (a reload mid-game, the replays that weigh your calls) applies it at the same stretch:
   this wrapper counts the stretches each engine hands back and sets the side's plan before the one it names. */
function setLivePlan(e,side,plan){
  if(!e||!plan)return;
  // round 108: a change on the bench, "sub:<unit>" (soccer: 0 the back, 1 midfield, 2 up front); it leaves the plan alone
  if(typeof plan==="string"&&plan.indexOf("sub:")===0){ if(typeof e.subNow==="function")e.subNow(side,+plan.slice(4)); return }
  // round 111: a sport's own live button, "act:<id>" (basketball: a timeout); it leaves the plan alone
  if(typeof plan==="string"&&plan.indexOf("act:")===0){ if(typeof e.act==="function")e.act(side,plan.slice(4)); return }
  if(e.mode&&typeof e.mode==="object")e.mode[side]=plan;
  // engine 22: the latest word wins. A change after the late call (soccer, hockey) was kept in the mode the late
  // answer had already overruled, so from 65' on it did nothing (measured: Park the bus when level, 0.37 against 0.39)
  // (only where the late call is a mode: the sports with live instructions; basketball's late holds a press and the
  // assistant's close-out, which a plan change mustn't cancel)
  if((typeof ENGINE_V==="undefined"||ENGINE_V>=22)&&typeof LIVE_EXTRA!=="undefined"&&e.late&&typeof e.late==="object"&&side in e.late)e.late[side]=null;
  if("aggrH" in e){ e[side==="home"?"aggrH":"aggrA"]=plan; e[side==="home"?"baseH":"baseA"]=plan }
}
if(typeof makeLiveGame==="function"){ const _mlg=makeLiveGame;
  makeLiveGame=function(rng,eH,eA,pH,pA,humans,knock,ctx,pm){
    const e=_mlg(rng,eH,eA,pH,pA,humans,knock,ctx); if(!pm)return e;
    let n=0; const nx=e.next;
    // round 108: each entry once in each game played (a stretch that opens with a call comes back here before it plays:
    // a change on the bench there was made twice); e.pmOn holds the ones this game has made (the replays of a game
    // share its pm, so the mark is the game's own)
    const on=e.pmOn=new WeakSet();
    e.next=function(){ for(let i=0;i<pm.length;i++)if(pm[i][0]===n&&!on.has(pm[i])){ on.add(pm[i]); setLivePlan(e,pm[i][1],pm[i][2]) }
      const r=nx.apply(e,arguments); if(r&&!r.done&&!r.ask&&r.drive)n++; return r };
    return e } }

/* round 120 (testers: a man re-signed in the summer retired before he played a game, with no warning): the re-sign
   row says how likely he is to retire this summer, kept or not. The same odds as the summer's step 3 (each pro game's
   26_offseason), at next season's age; his rating after the summer isn't known yet, so it reads "about" */
/* 60.96 (Instinct: soccer and pro football men go at 29 to 31 as a matter of course; measured, 24-31% of a National League club's thirty-year-olds every summer against 3% in the Premier League). The extra odds for a man
   who is no longer good enough asked one rating of every division, so half of a lower-division squad met it at 29. Now the bar is the division's own bottom quarter or so and the odds grow with age. The same one draw as ever.
   A lineman lasts a year longer than his position's decline says (real guards and centres start at 32) */
const RET_BAR=[55,55,47,41,36,29,26,26];
function retireOdds(p,a,t){ if(vetV())return vetRet(p,a,RS_BAR); const V=typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.96&&(LEAGUE.id==="epl"||LEAGUE.id==="nfl"), b=V&&LEAGUE.id==="nfl"&&/^(OT|OG|C)$/.test(p.p)?a-1:a;
  const odds=b>=36?0.9:b>=35?0.6:b>=34?0.35:b>=33?0.18:b>=32?0.08:0;
  if(!V)return odds+(p.r<55&&a>=29?0.3:0);
  const bar=typeof lcupTier==="function"&&t?RET_BAR[lcupTier(t)]||55:55; return odds+(p.r<bar?b>=33?0.3:b>=32?0.2:b>=31?0.1:b>=30?0.04:0:0) }
function retireRiskP(p){
  if(!p||typeof age26==="undefined"||typeof AGE_SHIFT==="undefined")return 0;
  const q=Object.assign({},p,{age:p.age+1}), E26=typeof eng26==="function"&&eng26(), a=q.age-(E26?age26(q):(AGE_SHIFT[q.p]||0));
  return Math.min(1,retireOdds(p,a,typeof S!=="undefined"&&S?S.myTeam:null)) }
function retireRiskNote(p){ const r=retireRiskP(p); return r>=0.05?` &middot; <b>about ${Math.round(r*100)}% likely to retire this summer</b>, re-signed or not`:"" }
