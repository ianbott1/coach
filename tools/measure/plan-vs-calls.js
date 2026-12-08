/* Round 139: what is the pre-game plan worth, and what are the in-game calls worth, on IDENTICAL LUCK?
   Muse measured the plan at +21 win-probability points (nfl), +13 (nhl), +12 (cfb); Instinct measured the calls
   at +0.2, +0.1 and about -0.0 wins a season, "about even against leaving them to your assistant" over 37 calls.
   Those are two different measures on two different scales, so they cannot actually be compared. This puts both
   on one scale: the same game, the same seed, the same luck, replayed.
     plan spread  = best plan's final margin  - worst plan's, assistant answering every call
     call spread  = a greedy ORACLE caller's margin - a greedy ANTI-oracle's, plan held where it was
                    (the oracle is the ceiling on what calling can ever be worth, not what a player gets)
     call real    = oracle - assistant, which is what a very good player gains over not playing at all
   node tools/measure/plan-vs-calls.js [games-per-sport] [sports]   DIST=<dir>
   Last line: PLAN x.xx vs CALLS y.yy (ceiling) over N games */
const path=require('path');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'..','..','dist');
const G=+process.argv[2]||6, ONLY=(process.argv[3]||'').split(',').filter(Boolean);
const ALL=[['nfl','football-coach-pro.html','Denver'],['nhl','hockey-coach-pro.html','Vegas'],
  ['cfb','football-coach.html','Alabama'],['ncaab','basketball-coach.html','Duke'],
  ['nba','basketball-coach-pro.html','Orlando'],['epl','soccer-coach.html','Arsenal'],
  ['mlb','baseball-coach-pro.html','Seattle']];
const GAMES=ALL.filter(g=>!ONLY.length||ONLY.includes(g[0]));
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const sd=a=>{ if(a.length<2)return 0; const m=mean(a); return Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/(a.length-1)) };

/* one replay of the same game on the same seed, answers[] by ask index, assistant default where absent */
function playOut(A,args,seed,answers){
  const e=A.makeLiveGame(new A.RNG(seed),...args); let r,j=0,guard=0;
  while(guard++<8000){ r=e.next(); if(!r||r.done)break;
    if(r.ask){ const v=answers&&answers[j]!==undefined?answers[j]:A.impactDefault(r.ask); e.reply(v); j++ } }
  return {h:r&&r.h,a:r&&r.a,asks:j};
}
/* the option list at ask i, given the answers already committed */
function optsAt(A,args,seed,committed,i){
  const e=A.makeLiveGame(new A.RNG(seed),...args); let r,j=0,guard=0;
  while(guard++<8000){ r=e.next(); if(!r||r.done)return null;
    if(r.ask){ if(j===i)return (r.ask.opts||[]).map(o=>o[0]);
      e.reply(committed[j]!==undefined?committed[j]:A.impactDefault(r.ask)); j++ } }
  return null;
}
/* greedy best (or worst) caller: at each call try every option, finish with the assistant, keep the best */
function greedy(A,args,seed,mine,best,cap){
  const committed=[];
  for(let i=0;i<cap;i++){
    const opts=optsAt(A,args,seed,committed,i); if(!opts||!opts.length)break;
    let bv=null,bo=null;
    for(const o of opts){ const t=committed.slice(); t[i]=o;
      const r=playOut(A,args,seed,t); const m=mine(r);
      if(bv===null||(best?m>bv:m<bv)){ bv=m; bo=o } }
    committed[i]=bo;
  }
  const r=playOut(A,args,seed,committed); return {m:mine(r),calls:committed.length};
}

/* a caller who cannot see the future: picks uniformly at random, seeded so the run repeats */
function randCaller(A,args,seed,mine,cap,rs){
  const committed=[];
  for(let i=0;i<cap;i++){ const opts=optsAt(A,args,seed,committed,i); if(!opts||!opts.length)break;
    rs=(rs*1103515245+12345)&0x7fffffff; committed[i]=opts[rs%opts.length] }
  return mine(playOut(A,args,seed,committed));
}
let allPlan=[],allCall=[],tot=0;
for(const [lg,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','doAdvance','live','liveTick',
    'answerLive','impactDefault','makeLiveGame','RNG','liveSeed','PLANS']});
  A.newDynasty(team,8,'T'); A.S.watchMode='all';
  const plans=Object.keys(A.PLANS||{}); const planSp=[],callSp=[],callRe=[],nCalls=[];
  const wOracle=[],wAsst=[],wRand=[],wAnti=[],mOracle=[],mAsst=[],mRand=[],mAnti=[],wPlanB=[],wPlanW=[];
  let flips=0, planFlips=0, n=0;
  for(let k=0;k<40&&n<G&&A.SEA.phase==='week';k++){
    A.doAdvance(); let g=0,L=null;
    while(A.live&&!A.live.done&&g++<6000){ L=A.live; if(A.live.ask)A.answerLive(A.impactDefault(A.live.ask.dp)); else A.liveTick() }
    if(!L||!L.args)continue;
    const meHome=L.g.home===A.S.myTeam, seed=A.liveSeed(L.step);
    const mine=r=>meHome?(r.h-r.a):(r.a-r.h);
    const args=L.args.slice(), pi=meHome?2:3;
    // PLAN: every plan, assistant answering, same seed
    const pm=plans.map(p=>{ const a2=args.slice(); a2[pi]=p; return mine(playOut(A,a2,seed,null)) });
    const pBest=Math.max(...pm), pWorst=Math.min(...pm);
    // CALLS: oracle and anti-oracle, the plan left where the game had it
    const base=playOut(A,args,seed,null), bm=mine(base);
    const hi=greedy(A,args,seed,mine,true,12), lo=greedy(A,args,seed,mine,false,12);
    const rm=mean([0,1,2].map(q=>randCaller(A,args,seed,mine,12,seed*7+q*97+1)));
    planSp.push(pBest-pWorst); callSp.push(hi.m-lo.m); callRe.push(hi.m-bm); nCalls.push(hi.calls);
    wOracle.push(hi.m>0?1:0); wAsst.push(bm>0?1:0); wRand.push(rm>0?1:0); wAnti.push(lo.m>0?1:0);
    mOracle.push(hi.m); mAsst.push(bm); mRand.push(rm); mAnti.push(lo.m);
    wPlanB.push(pBest>0?1:0); wPlanW.push(pWorst>0?1:0);
    if((hi.m>0)!==(bm>0))flips++;
    if((pBest>0)!==(pWorst>0))planFlips++;
    n++;
  }
  if(!n){ console.log(`${lg}: no games reached`); continue }
  tot+=n; allPlan=allPlan.concat(planSp); allCall=allCall.concat(callSp);
  console.log(`${lg}: ${n} games, ${plans.length} plans, ${mean(nCalls).toFixed(1)} calls a game`);
  console.log(`   plan spread  ${mean(planSp).toFixed(2)} (sd ${sd(planSp).toFixed(2)}, se ${(sd(planSp)/Math.sqrt(n)).toFixed(2)})  flips the result in ${planFlips}/${n}`);
  console.log(`   call spread  ${mean(callSp).toFixed(2)} (sd ${sd(callSp).toFixed(2)}, se ${(sd(callSp)/Math.sqrt(n)).toFixed(2)})  flips the result in ${flips}/${n}  [ORACLE ceiling]`);
  console.log(`   oracle over the assistant ${mean(callRe).toFixed(2)}`);
  const pc=a=>(100*mean(a)).toFixed(0)+'%';
  console.log(`   margin  oracle ${mean(mOracle).toFixed(1)} | assistant ${mean(mAsst).toFixed(1)} | RANDOM ${mean(mRand).toFixed(1)} | anti ${mean(mAnti).toFixed(1)}`);
  console.log(`   win %   oracle ${pc(wOracle)} | assistant ${pc(wAsst)} | RANDOM ${pc(wRand)} | anti ${pc(wAnti)}   plan best ${pc(wPlanB)} / worst ${pc(wPlanW)}`);
  console.log(`   >> what a blind player gains by calling at all: ${(mean(mRand)-mean(mAsst)).toFixed(2)} margin, ${(100*(mean(wRand)-mean(wAsst))).toFixed(0)} win points`);
}
console.log(`\nPLAN ${mean(allPlan).toFixed(2)} vs CALLS ${mean(allCall).toFixed(2)} (ceiling) over ${tot} games`);
