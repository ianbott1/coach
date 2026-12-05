/* Does a man the game lists as out take the field? (round 137, Grokbot: baseball's Coady read "out for the season"
   and then started Wild Card G1, listed as Starter 1 throughout.)
   An injury is modelled as a rating penalty: core 20_engine keeps talent.inj[team] as entries {m, w, who, ...} and
   subtracts m from the team's strength while w>0. Engine 44 then made every box score come from the club's own named
   roster. Nothing joins the two, so the named lineup can field a man the injury report says is out.
   This walks one season per sport and checks every box score of every club against that club's own out-list as it
   stood before the step was played. Suspensions are left out: they are counted by test/plan-chosen's sibling work
   and a red card is served correctly (measured: sent off, then two matches missed).
     DIST=dist node tools/measure/injured-played.js [page prefix] */
const path=require('path'); const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','Denver'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Orlando'],['hockey-coach-pro.html','Vegas'],['soccer-coach.html','Arsenal'],
  ['baseball-coach-pro.html','Seattle']];
const only=process.argv[2];
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
for(const [f,t] of G){ if(only&&!f.startsWith(only))continue;
  const A=load({file:path.join(DIST,f),settable:['plan','flash','live'],
    expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','flash','boxLines','injuryHTML']});
  A.newDynasty(t,5,'T');
  const gather=()=>{ const out=[], add=a=>{ if(Array.isArray(a))for(const g of a)if(g&&g.home&&g.hp!==undefined)out.push(g) };
    const bag=v=>{ if(!v||typeof v!=='object')return; if(Array.isArray(v))add(v); else for(const k of Object.keys(v))add(v[k]) };
    bag(A.SEA.rounds); bag(A.SEA.bowls); bag(A.SEA.ctGames); return out };
  let games=0, checked=0, outEntries=0, hits=[], mine=0, seasonLong=0, seenP=gather().length, seenW=A.SEA.weeks.length;
  let byPos={}, byClub={}, postHits=0, myExposure=0, myOutSteps=0, ambig=0;
  for(let k=0;k<400&&A.SEA.phase!=='done';k++){
    const INJ=(A.SEA.talent&&A.SEA.talent.inj)||{}, out={};
    for(const team of Object.keys(INJ)){ const L=(INJ[team]||[]).filter(e=>e&&e.w>0&&!e.susp);
      if(!L.length)continue;
      /* by name is not enough: a club can carry two men of the same name, and then a fit namesake in the box reads
         as the injured man. Only entries whose name belongs to exactly one roster slot are counted, and that slot
         must be the injured one; the rest are counted separately as ambiguous. */
      const R=A.SEA.roster[team]||[]; const n2=new Map();
      R.forEach((p,i)=>{ if(p&&p.n)n2.set(p.n,(n2.get(p.n)||[]).concat(i)) });
      const names=new Map(); let amb=0;
      for(const e of L){ const slots=n2.get(e.who)||[];
        if(slots.length===1&&slots[0]===e.idx)names.set(e.who,e); else amb++ }
      ambig+=amb;
      if(names.size)out[team]={names:names};
      outEntries+=L.length }
    /* the user's own exposure: how many steps his club had anyone listed out at all. "0 for the user's club" means
       nothing without it, which is how this first read as a pass. */
    if(out[A.S.myTeam]){ myOutSteps++; myExposure+=out[A.S.myTeam].names.size }
    A.doAdvance(); let m=0;
    while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
    /* the step the games were played at, and the postseason's own containers: the item's title is a playoff game, and
       a walk over weeks alone never reaches one. SEA.step-1 is wrong where the advance skipped an off day, so the
       games are taken from what the containers gained plus the weeks entry that appeared. */
    const nowP=gather(), fresh=nowP.slice(seenP); seenP=nowP.length;
    /* only the weeks entry this step added: weeks.length stops growing when the postseason starts, so taking
       weeks[length-1] every step re-checks the last week of the regular season once per postseason step. That is
       what first made pro football read 28 (every hit at step 17, four per club: the same games four times). */
    const newW=A.SEA.weeks.length>seenW, step=A.SEA.weeks.length-1, W=newW?A.SEA.weeks[step]:null;
    seenW=A.SEA.weeks.length;
    const todays=(W&&W.games?W.games.slice():[]).concat(fresh);
    for(const g of todays){ games++;
      for(const side of ['home','away']){ const team=g[side], O=out[team]; if(!O)continue;
        let L=null; try{ L=A.boxLines(g,step,true) }catch(e){ continue } if(!L)continue;
        checked++;
        for(const r of (L[side]||[])){ if(!r||!r.n||!O.names.has(r.n))continue;
          const s=r.s||{}; if(!Object.keys(s).some(x=>+s[x]>0))continue;
          const e=O.names.get(r.n);
          if(team===A.S.myTeam)mine++;
          if(e.w>40)seasonLong++;
          const pos=String(r.pos||'?').replace(/\d+$/,'');
          byPos[pos]=(byPos[pos]||0)+1; byClub[team]=(byClub[team]||0)+1;
          if(!(W&&W.games&&W.games.indexOf(g)>=0))postHits++;
          if(hits.length<6)hits.push(`step ${step} ${team}: ${r.n} (${r.pos}) with ${e.w} to go, line ${JSON.stringify(s).slice(0,64)}`) ;
          else hits.push(1) } } }
  }
  console.log(f.replace('.html','').padEnd(21)+`${games} games, ${checked} box scores against an out-list, ${outEntries} out-entries seen (${ambig} skipped: the name is not unique on the roster)`);
  const R=A.SEA.roster[A.S.myTeam]||[];
  console.log('   '.padEnd(21)+`a man listed out appears in ${hits.length} of them: ${postHits} in the postseason, ${mine} for the user's own club (which had someone listed out on ${myOutSteps} steps, ${myExposure} entries), ${seasonLong} with more than 40 game days still to serve`);
  if(hits.length)console.log('   '.padEnd(21)+'by position: '+Object.keys(byPos).sort((a,b)=>byPos[b]-byPos[a]).map(k=>k+' '+byPos[k]).join(', '));
  if(hits.length)console.log('   '.padEnd(21)+'clubs: '+Object.keys(byClub).sort((a,b)=>byClub[b]-byClub[a]).slice(0,8).map(k=>k+' '+byClub[k]+' (roster '+((A.SEA.roster[k]||[]).length)+')').join(', '));
  hits.filter(x=>typeof x==='string').forEach(h=>console.log('     '+h));
}
