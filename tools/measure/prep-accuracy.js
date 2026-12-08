/* Round 139: how accurate is the pre-game scouting report?
   The engine's own log records, for every prep and read call, the report's favourite (`fav`) and
   what the opponent actually did (`truth`). Leaving the call to the assistant takes the `waited`
   branch, which logs both, so P(the report's favourite is tonight's style) is measurable over
   hundreds of games with no replays at all.
   This factors call-options.js's "the evidence names the EV-best option X% of the time" into
     P(report is right about the style)  x  P(beating the style is the best option)
   Usage: node tools/measure/prep-accuracy.js [games] [sports]                                   */
const path=require('path');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'..','..','dist');
const G=+process.argv[2]||150, ONLY=(process.argv[3]||'').split(',').filter(Boolean);
const ALL=[['nfl','football-coach-pro.html','Pittsburgh'],['nhl','hockey-coach-pro.html','Detroit'],
  ['cfb','football-coach.html','North Carolina'],['ncaab','basketball-coach.html','Hofstra'],
  ['nba','basketball-coach-pro.html','Memphis'],['epl','soccer-coach.html','Southampton'],
  ['mlb','baseball-coach-pro.html','Kansas City']];
const GAMES=ONLY.length?ALL.filter(g=>ONLY.includes(g[0])):ALL;
const wil=(k,n)=>{ if(!n)return "-"; const p=k/n,z=1.96,d=1+z*z/n,c=(p+z*z/(2*n))/d,
  h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d; return `${(100*(c-h)).toFixed(0)}-${(100*(c+h)).toFixed(0)}%` };
console.log("P(the report's favourite IS tonight's style), from the engine's own log\n");
console.log(`${'sport'.padEnd(6)} ${'kind'.padEnd(5)} ${'n'.padStart(5)} ${'hit'.padStart(5)} ${'%'.padStart(4)}  95% CI      ties  styles`);
for(const [lg,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','doAdvance','live','liveTick',
    'answerLive','impactDefault','makeLiveGame','RNG','liveSeed']});
  A.newDynasty(team,8,'T'); A.S.watchMode='all';
  const acc={};  // kind -> {n, hit, tie, styles:Set}
  let played=0, guard=0;
  while(played<G&&guard++<4000){
    if(A.SEA.phase!=='week'){ A.doAdvance(); continue }
    A.doAdvance();
    const L=A.live;
    if(L&&L.args){
      const e=A.makeLiveGame(new A.RNG(A.liveSeed(L.step)),...L.args); let g=0,r;
      while(g++<4000){ r=e.next(); if(r.done)break; if(r.ask)e.reply(A.impactDefault(r.ask)) }
      for(const x of (e.log||[])){
        if(x.fav===undefined||x.truth===undefined)continue;
        const B=acc[x.k]||(acc[x.k]={n:0,hit:0,tie:0,styles:new Set()});
        B.n++; if(x.fav===x.truth)B.hit++; if(x.unclear)B.tie++; B.styles.add(x.truth) }
      played++;
    }
    let g2=0; while(A.live&&!A.live.done&&g2++<6000){ if(A.live.ask)A.answerLive(A.impactDefault(A.live.ask.dp)); else A.liveTick() }
  }
  for(const k of Object.keys(acc)){ const B=acc[k];
    console.log(`${lg.padEnd(6)} ${k.padEnd(5)} ${String(B.n).padStart(5)} ${String(B.hit).padStart(5)} ${(100*B.hit/B.n).toFixed(0).padStart(4)}  ${wil(B.hit,B.n).padEnd(10)} ${String(B.tie).padStart(4)}  ${B.styles.size}`); }
  if(!Object.keys(acc).length)console.log(`${lg.padEnd(6)} (no fav/truth entries in ${played} games)`);
}
