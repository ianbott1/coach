/* Round 139: are the in-game calls worth anything, and is the gate the knob?
   For every call state in a walked season, asked or not:
     1. the kind, and whether the spread gate is the thing that looks at it
     2. the app's OWN verdict: S.callAuto[key] lists the j indices the gate took away (floors and all
        included, measured rather than replicated); everything else was put to the player
     3. the TRUE gain over the assistant's call on fresh streams, split-sample so the max is not flattered:
        the best option is picked on the select half and valued against the default on the value half
   Reseed offsets sit above 1000: the gate uses 101-140 and 211-330, callImpact 1-400.
   Usage: node tools/measure/call-gate-truth.js [games] [sports] [kSelect] [kValue]        */
const path=require('path');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'..','..','dist');
const G=+process.argv[2]||4, ONLY=(process.argv[3]||'').split(',').filter(Boolean);
const KSEL=+process.argv[4]||300, KVAL=+process.argv[5]||1600;
const SEL_OFF=1009, VAL_OFF=5009, WORTH=0.04;
/* median-strength clubs, so the fixtures sit near 50% and the in-reach gate is not doing all the work:
   each is at or next to its league's median Elo (tools: LEAGUE.teams sorted) */
const ALL=[['nfl','football-coach-pro.html','Pittsburgh'],['nhl','hockey-coach-pro.html','Detroit'],
  ['cfb','football-coach.html','North Carolina'],['ncaab','basketball-coach.html','Hofstra'],
  ['nba','basketball-coach-pro.html','Memphis'],['epl','soccer-coach.html','Southampton'],
  ['mlb','baseball-coach-pro.html','Kansas City']];
const GAMES=ONLY.length?ALL.filter(g=>ONLY.includes(g[0])):ALL;
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const sem=a=>{ if(a.length<2)return 0; const m=mean(a);
  return Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/(a.length-1)/a.length) };
const f2=x=>(x*100).toFixed(2), f1=x=>(x*100).toFixed(1);

/* one playout: the committed answers before j, v at j, the assistant after, the stream reseeded at j */
function playFrom(A,args,seed,answers,meHome,j,v,off){
  const rng=new A.RNG(seed), e=A.makeLiveGame(rng,...args); let i=0,g=0,r;
  while(g++<3000){ r=e.next(); if(r.done)break;
    if(r.ask){ let a;
      if(i<j) a=(answers[i]!==undefined?answers[i]:A.impactDefault(r.ask));
      else if(i===j){ a=v; rng.f=A.mulberry32((seed^Math.imul(off,0x9E3779B1))>>>0); rng.sp=null }
      else a=A.impactDefault(r.ask);
      e.reply(a); i++ } }
  return A.resultVal(r,meHome);
}
const rate=(A,a2,sd,ans,mh,j,v,base,k)=>{ let s=0;
  for(let m=0;m<k;m++) s+=playFrom(A,a2,sd,ans,mh,j,v,base+m); return s/k };

/* every call state of one game, replayed on the answers the app actually gave */
function callStates(A,args,seed,answers){
  const out=[]; const e=A.makeLiveGame(new A.RNG(seed),...args); let i=0,g=0;
  while(g++<3000){ const r=e.next(); if(r.done)break;
    if(r.ask){ const v=answers[i]!==undefined?answers[i]:A.impactDefault(r.ask);
      out.push({j:i,k:r.ask.k,dp:r.ask,def:A.impactDefault(r.ask),opts:(r.ask.opts||[]).map(o=>o[0])});
      e.reply(v); i++ } }
  return out;
}

const T0=Date.now();
for(const [lg,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','doAdvance','live','liveTick',
    'answerLive','impactDefault','makeLiveGame','RNG','mulberry32','liveSeed','resultVal','callKey','SPREAD_KINDS']});
  A.newDynasty(team,8,'T'); A.S.watchMode='all';
  const st={calls:0,asked:0,looked:0,games:0,all:[],askedG:[],autoG:[],
    worthAll:0,worthAsked:0,byKind:{},mismatch:0};
  let n=0;
  for(let w=0;w<60&&n<G&&A.SEA.phase==='week';w++){
    A.doAdvance();
    if(!A.live||!A.live.args){ continue }
    const L=A.live, args=L.args.slice(), seed=A.liveSeed(L.step), meHome=L.g.home===A.S.myTeam;
    const ckey=L.ckey||A.callKey(L.step);
    let g2=0; while(A.live&&!A.live.done&&g2++<6000){ if(A.live.ask)A.answerLive(A.impactDefault(A.live.ask.dp)); else A.liveTick() }
    const answers=((A.S.calls||{})[ckey]||[]).slice();
    const auto=new Set(((A.S.callAuto||{})[ckey])||[]);
    if(!answers.length) continue;
    const states=callStates(A,args,seed,answers);
    if(states.length!==answers.length){ st.mismatch++;
      console.error(`  [${lg}] MISMATCH ${states.length} states vs ${answers.length} answers (skipped)`); continue }
    n++; st.games++;
    let askedThis=0, autoThis=0;
    for(const s of states){
      st.calls++;
      const looked=!!A.SPREAD_KINDS[s.k]||!!s.dp.spread; if(looked) st.looked++;
      const asked=!auto.has(s.j); if(asked){ st.asked++; askedThis++ } else autoThis++;
      let bestV=null,bestR=-1;
      for(const v of s.opts){ const r=rate(A,args,seed,answers,meHome,s.j,v,SEL_OFF,KSEL);
        if(r>bestR){ bestR=r; bestV=v } }
      const eB=rate(A,args,seed,answers,meHome,s.j,bestV,VAL_OFF,KVAL);
      const eD=rate(A,args,seed,answers,meHome,s.j,s.def,VAL_OFF,KVAL);
      const gain=eB-eD;
      st.all.push({gain,asked,looked,k:s.k});
      st.worthAll+=Math.max(0,gain); if(asked) st.worthAsked+=Math.max(0,gain);
      const B=st.byKind[s.k]||(st.byKind[s.k]={n:0,asked:0,looked:looked,gain:0,worth:0});
      B.n++; if(asked)B.asked++; B.gain+=gain; if(gain>=WORTH)B.worth++;
      console.error(`  [${lg} g${st.games} j${s.j} ${s.k}${looked?'*':''}] ${asked?'ASKED':'auto '} ${s.opts.length}opt true=${f1(gain)}pts (${((Date.now()-T0)/1000).toFixed(0)}s)`);
    }
    st.askedG.push(askedThis); st.autoG.push(autoThis);
  }
  const gA=st.all.map(x=>x.gain), gAsk=st.all.filter(x=>x.asked).map(x=>x.gain);
  const worth=st.all.filter(x=>x.gain>=WORTH), worthAsk=worth.filter(x=>x.asked);
  console.log(`\n${lg}: ${st.games} games, ${st.calls} call states (${st.looked} the spread gate looks at), ${st.asked} asked${st.mismatch?`, ${st.mismatch} games skipped on a state/answer mismatch`:''}`);
  console.log(`   a game: ${(st.calls/st.games).toFixed(1)} states, ${mean(st.askedG).toFixed(1)} asked, ${mean(st.autoG).toFixed(1)} to the assistant`);
  console.log(`   TRUE gain of the best option over the assistant's, win probability points`);
  console.log(`     all states  ${f2(mean(gA))} (se ${f2(sem(gA))}, n ${gA.length})`);
  console.log(`     asked only  ${f2(mean(gAsk))} (se ${f2(sem(gAsk))}, n ${gAsk.length})`);
  console.log(`   truly worth ${WORTH*100} pts: ${worth.length} of ${st.calls} states; ${worthAsk.length} of those ${st.asked} asked`);
  console.log(`     precision ${st.asked?(100*worthAsk.length/st.asked).toFixed(0):'-'}% of asked calls really matter | recall ${worth.length?(100*worthAsk.length/worth.length).toFixed(0):'-'}% of the ones that matter get asked`);
  console.log(`   wins available a game: all calls ${(st.worthAll/st.games).toFixed(3)} | asked only ${(st.worthAsked/st.games).toFixed(3)}`);
  const rec=(A.SEA&&A.SEA.rec&&A.SEA.rec[A.S.myTeam])||null;
  console.log(`   my record over the walk: ${rec?rec.join('-'):'n/a'} (${team})`);
  console.log(`   by kind: `+Object.keys(st.byKind).map(k=>{const B=st.byKind[k];
    return `${k}${B.looked?'*':''} n${B.n} ask${B.asked} worth${B.worth} ${f1(B.gain/B.n)}pts`}).join(' | '));
}
console.log(`\n[${((Date.now()-T0)/1000).toFixed(0)}s] KSEL=${KSEL} KVAL=${KVAL} games=${G}  (* = the spread gate looks at this kind)`);
