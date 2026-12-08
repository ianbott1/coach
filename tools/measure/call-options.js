/* Round 139: WHY is the assistant 3 to 5 points off the best option?
   Per call state, the expected win probability of EVERY option on fresh streams, so three
   questions are answered rather than one:
     b. do the options differ at all        -> max EV minus min EV, with its SE
     c. is the assistant's default the best  -> how often, against chance (1/k)
     dominance: is the best option the SAME option every time (a balance fault, fixable in the
        engine) or does it move with the situation (an information fault, Ian's design call)
     a. best over default, split sample: the best is picked on the first half of the replays and
        valued on the second, so the max is not flattered
   Streams: every valuation uses offsets above 5000; the gate uses 101-140 and 211-330,
   callImpact 1-400, the truth run's select half 1009-1308.
   Writes JSONL to $OUT. Usage: node tools/measure/call-options.js [games] [sports] [kValue]   */
const path=require('path'), fs=require('fs');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'..','..','dist');
const OUT=process.env.OUT||'/private/tmp/claude-501/s/085514742691/scratchpad/opts.jsonl';
const G=+process.argv[2]||12, ONLY=(process.argv[3]||'').split(',').filter(Boolean);
const KVAL=+process.argv[4]||1200, VAL_OFF=5009;
const SEEDS=(process.env.SEEDS||'8').split(',').map(Number);   // several universes per club, for n
const ONLYK=(process.env.ONLYK||'').split(',').filter(Boolean); // e.g. ONLYK=prep
const ALL=[['nfl','football-coach-pro.html','Pittsburgh'],['nhl','hockey-coach-pro.html','Detroit'],
  ['cfb','football-coach.html','North Carolina'],['ncaab','basketball-coach.html','Hofstra'],
  ['nba','basketball-coach-pro.html','Memphis'],['epl','soccer-coach.html','Southampton'],
  ['mlb','baseball-coach-pro.html','Kansas City']];
const GAMES=ONLY.length?ALL.filter(g=>ONLY.includes(g[0])):ALL;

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
function callStates(A,args,seed,answers){
  const out=[]; const e=A.makeLiveGame(new A.RNG(seed),...args); let i=0,g=0;
  while(g++<3000){ const r=e.next(); if(r.done)break;
    if(r.ask){ const v=answers[i]!==undefined?answers[i]:A.impactDefault(r.ask);
      out.push({j:i,k:r.ask.k,h:r.ask.h||"",def:A.impactDefault(r.ask),
        pearl:r.ask.pearl,best:r.ask.best,stage:r.ask.stage,
        opts:(r.ask.opts||[]).map(o=>[o[0],String(o[1]||"").replace(/<[^>]*>/g,"")])});
      e.reply(v); i++ } }
  /* the engine's own log carries, per prep and read, the report's favourite (`fav`) and what the
     opponent actually did (`truth`). Matched to the states in order, within a kind. */
  const L=(e.log||[]).filter(x=>x.truth!==undefined), seen={};
  for(const st of out){ const q=(seen[st.k]=(seen[st.k]||0)); const m=L.filter(x=>x.k===st.k)[q];
    if(m){ st.truth=m.truth; st.fav=m.fav } seen[st.k]=q+1 }
  return out;
}

const T0=Date.now(), W=fs.createWriteStream(OUT); let rows=0;
for(const [lg,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','doAdvance','live','liveTick',
    'answerLive','impactDefault','makeLiveGame','RNG','mulberry32','liveSeed','resultVal','callKey','SPREAD_KINDS',
    'FB_ANSWERS','DEFENSES','ANSWERS','COUNTERS','GATE_KINDS']});
  /* key -> what that answer beats: football FB_ANSWERS, basketball DEFENSES, hockey and baseball ANSWERS, soccer COUNTERS */
  const TBL=[A.FB_ANSWERS,A.DEFENSES,A.ANSWERS,A.COUNTERS].find(t=>t&&Object.values(t).some(v=>v&&v.beats));
  const BEATS={}; if(TBL)Object.keys(TBL).forEach(k=>{ if(TBL[k]&&TBL[k].beats)BEATS[k]=TBL[k].beats });
  for(const SD of SEEDS){
  A.newDynasty(team,SD,'T'); A.S.watchMode='all';
  let n=0,games=0;
  for(let w=0;w<80&&n<G&&A.SEA.phase==='week';w++){
    A.doAdvance();
    if(!A.live||!A.live.args) continue;
    const L=A.live, args=L.args.slice(), seed=A.liveSeed(L.step), meHome=L.g.home===A.S.myTeam;
    const ckey=L.ckey||A.callKey(L.step);
    let g2=0; while(A.live&&!A.live.done&&g2++<6000){ if(A.live.ask)A.answerLive(A.impactDefault(A.live.ask.dp)); else A.liveTick() }
    const answers=((A.S.calls||{})[ckey]||[]).slice(), auto=new Set(((A.S.callAuto||{})[ckey])||[]);
    if(!answers.length) continue;
    const states=callStates(A,args,seed,answers);
    if(states.length!==answers.length) continue;
    n++; games++;
    for(const s of states){
      if(ONLYK.length&&!ONLYK.includes(s.k))continue;
      const H=Math.floor(KVAL/2), ev=[],ev1=[],ev2=[];
      for(const [k0] of s.opts){ let s1=0,s2=0;
        for(let m=0;m<KVAL;m++){ const v=playFrom(A,args,seed,answers,meHome,s.j,k0,VAL_OFF+m);
          if(m<H)s1+=v; else s2+=v }
        ev1.push(s1/H); ev2.push(s2/(KVAL-H)); ev.push((s1+s2)/KVAL) }
      const di=s.opts.findIndex(o=>o[0]===s.def);
      const bi=ev.indexOf(Math.max(...ev));
      const b1=ev1.indexOf(Math.max(...ev1));                 // picked on the first half
      /* EVIDENCE: the option the visible report points at. prep shows a scouting count whose top
         style is dp.pearl; a read shows tonight's tell, whose fit is dp.best. The option to take is
         the one that beats it. */
      /* the report's favourite as the ENGINE logged it (`fav`), not dp.pearl: every sport records it,
         including baseball, whose decision point carries no pearl for a policy to read */
      const tell=s.fav!==undefined?s.fav:(s.k==="prep"?s.pearl:(s.best!==undefined?s.best:s.pearl));
      const eiKey=tell!==undefined?Object.keys(BEATS).find(k=>BEATS[k]===tell):undefined;
      const ei=eiKey!==undefined?s.opts.findIndex(o=>o[0]===eiKey):-1;
      /* BLIND: what a guess among the real options is worth (the assistant option excluded) */
      const real=s.opts.map((o,i)=>i).filter(i=>i!==di&&!/assistant/i.test(s.opts[i][1]));
      const blind=real.length?real.reduce((t,i)=>t+ev[i],0)/real.length:null;
      /* the option that beats what the opponent ACTUALLY did: is it the EV-best option?
         This is the factor the evidence can never beat, however good the scouting report gets. */
      const trKey=s.truth!==undefined?Object.keys(BEATS).find(k=>BEATS[k]===s.truth):undefined;
      const ti=trKey!==undefined?s.opts.findIndex(o=>o[0]===trKey):-1;
      W.write(JSON.stringify({lg,seed:SD,game:games,j:s.j,k:s.k,h:s.h,asked:!auto.has(s.j),
        truth:s.truth,fav:s.fav,ti,trKey,truthIsBest:ti>=0&&ti===bi,favRight:s.fav!==undefined&&s.fav===s.truth,
        looked:!!A.SPREAD_KINDS[s.k],gated:!!A.GATE_KINDS[s.k],
        opts:s.opts.map(o=>o[1]),keys:s.opts.map(o=>o[0]),
        ev,di,bi,ei,eiKey,tell,evAsst:di>=0?ev[di]:null,blind,
        defIsBest:bi===di,evidIsBest:ei>=0&&ei===bi,spread:Math.max(...ev)-Math.min(...ev),
        aHonest:di>=0?ev2[b1]-ev2[di]:null,bestKey:s.opts[bi][0],bestLab:s.opts[bi][1]})+"\n");
      rows++;
      if(rows%10===0)console.error(`  ${rows} states (${lg} g${games}) ${((Date.now()-T0)/1000).toFixed(0)}s`);
    }
  }
  console.error(`${lg}: seed ${SD}, ${games} games, ${rows} rows, ${((Date.now()-T0)/1000).toFixed(0)}s`);
  }
}
W.end(); console.log(`OPTSDONE ${rows} rows -> ${OUT} in ${((Date.now()-T0)/1000).toFixed(0)}s`);
