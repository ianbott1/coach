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
  let games=0, checked=0, outEntries=0, hits=[], mine=0, seasonLong=0;
  for(let k=0;k<400&&A.SEA.phase!=='done';k++){
    const INJ=(A.SEA.talent&&A.SEA.talent.inj)||{}, out={};
    for(const team of Object.keys(INJ)){ const L=(INJ[team]||[]).filter(e=>e&&e.w>0&&!e.susp);
      if(L.length){ out[team]={names:new Map(L.map(e=>[e.who,e])), }; outEntries+=L.length } }
    A.doAdvance(); let m=0;
    while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
    const step=A.SEA.step-1, W=A.SEA.weeks[step]; if(!W||!W.games)continue;
    for(const g of W.games){ games++;
      for(const side of ['home','away']){ const team=g[side], O=out[team]; if(!O)continue;
        let L=null; try{ L=A.boxLines(g,step,true) }catch(e){ continue } if(!L)continue;
        checked++;
        for(const r of (L[side]||[])){ if(!r||!r.n||!O.names.has(r.n))continue;
          const s=r.s||{}; if(!Object.keys(s).some(x=>+s[x]>0))continue;
          const e=O.names.get(r.n);
          if(team===A.S.myTeam)mine++;
          if(e.w>40)seasonLong++;
          if(hits.length<6)hits.push(`step ${step} ${team}: ${r.n} (${r.pos}) with ${e.w} to go, line ${JSON.stringify(s).slice(0,64)}`) ;
          else hits.push(1) } } }
  }
  console.log(f.replace('.html','').padEnd(21)+`${games} games, ${checked} box scores against an out-list, ${outEntries} out-entries seen`);
  console.log('   '.padEnd(21)+`a man listed out appears in ${hits.length} of them (${mine} for the user's own club, ${seasonLong} with more than 40 game days still to serve)`);
  hits.filter(x=>typeof x==='string').forEach(h=>console.log('     '+h));
}
