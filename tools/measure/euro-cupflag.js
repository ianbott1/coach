/* The rivalries session's merge check, answered by measurement rather than by my memory of writing the code.
   Their rivDivPlays (95_rivalry.js) asks whether a club ever meets anyone outside its division, indexing
   CONF by a club taken from a game object, and it returns early on g.cup fixtures. It answers false for every
   soccer club today, which is the ONLY reason soccer marks its two named derbies instead of all nineteen
   league opponents. A European fixture reaching sea.sched WITHOUT g.cup would flip it true and put a
   Premier League label on every soccer schedule row: no crash, just a visible change in the one sport
   neither round re-recorded for that reason.
   So: every euro fixture must carry cup===true, and no NON-cup fixture may pair a club with one outside its
   division. The second half is their predicate, run directly, so the answer does not depend on reading
   their file correctly. */
const path=require('path'); const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const G=load({file:path.resolve(process.env.FILE||'/Users/ianbott/football-coach-new/dist/soccer-coach.html'),
  settable:['live'],expose:['SEA','S','NAMES','CONF','newDynasty','doAdvance','LEAGUE','live','endLive']});
const CLUBS=(process.env.CLUBS||'Arsenal,Manchester City,Liverpool').split(',');
const SEEDS=(process.env.SEEDS||'5,11,23,41').split(',');
let euroFix=0, euroNoCup=0, crossDiv=0, checked=0; const bad=[];
CLUBS.forEach(club=>SEEDS.forEach(sd=>{
  G.newDynasty(club,+sd,'T');
  let n=0; while(n++<(G.LEAGUE.weeks+40)){ if(G.SEA.phase==='done')break; G.doAdvance();
    let g=0; while(G.live&&g++<8)G.endLive() }
  checked++;
  /* 1: every euro fixture carries cup */
  (G.SEA.sched||[]).forEach(f=>{ if(f&&f.euro!==undefined){ euroFix++;
    if(!f.cup){ euroNoCup++; if(bad.length<5)bad.push(club+' seed '+sd+': euro fixture WITHOUT cup: '+f.home+' v '+f.away) } } });
  /* 2: their predicate, run as they run it, over every club and every fixture */
  const C=G.CONF;
  G.NAMES.forEach(team=>{
    (G.SEA.sched||[]).forEach(g=>{
      if(!g)return;
      if(g.cup)return;                                  // their loop returns early on a cup fixture
      if(g.home!==team&&g.away!==team)return;
      const o=g.home===team?g.away:g.home;
      if(C[o]!==C[team]){ crossDiv++;
        if(bad.length<5)bad.push(club+' seed '+sd+': NON-cup fixture across divisions: '+team+' v '+o+
          ' (CONF '+JSON.stringify(C[team])+' vs '+JSON.stringify(C[o])+')') }
    });
  });
}));
console.log(JSON.stringify({careers:checked,euroFixtures:euroFix,euroWithoutCup:euroNoCup,
  nonCupFixturesAcrossDivisions:crossDiv}));
bad.forEach(l=>console.log('  '+l));
console.log((euroNoCup===0&&crossDiv===0)
  ?'MATCH every European fixture carries cup, and rivDivPlays stays false for every soccer club'
  :'MISMATCH soccer would start labelling all nineteen league fixtures');
