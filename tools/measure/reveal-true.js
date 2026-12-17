/* Does the result card's half-reveal show a score the game ever stood at?
   Core derives it by HASH from the FINAL score (80_season.js:260):
       hf=(x,o)=>Math.max(0,Math.min(x,Math.round(x*(0.38+((x*7+o*3+fh+fa)%11)/34))))
   each side scaled INDEPENDENTLY, so the pair it shows need not lie on the game's own progression. The card reads
   g.hh / g.ah at 99_app.js:2193 under reveal==="half".
   This walks a season and, for every game that carries a per-period ledger, asks whether (hh,ah) is a score the
   game really passed through. Prints reached / never, and the first few that were never reached.
     SPORT=mlb node tools/measure/reveal-true.js        (also: nhl, nba, epl, nfl, cfb, ncaab) */
const path=require('path');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const PAGES={mlb:'baseball-coach-pro',nhl:'hockey-coach-pro',nba:'basketball-coach-pro',ncaab:'basketball-coach',epl:'soccer-coach',nfl:'football-coach-pro',cfb:'football-coach'};
const SP=process.env.SPORT||'mlb', CLUB=process.env.CLUB||'', SEED=+(process.env.SEED||5);
const FILE=path.join(__dirname,'..','..',process.env.DIST||'dist/site',PAGES[SP]+'.html');
const A=load({file:FILE,expose:['newDynasty','SEA','S','doAdvance','live','liveTick','answerLive','NAMES','halfReveal58']});
/* each sport has its own clubs, so take one from the page's own NAMES rather than naming Boston everywhere */
const TEAM=CLUB||(A.NAMES&&A.NAMES.length?A.NAMES[7]||A.NAMES[0]:'Boston');
A.newDynasty(TEAM,SEED,'T');
let guard=0;
while(A.SEA.phase!=='done'&&guard++<700){ A.doAdvance();
  let n=0; while(A.live&&!A.live.done&&n++<900){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
/* every scoreline a game really passed through, from whatever per-period ledger it carries */
/* The per-period ledger is `drives` in EVERY sport (the core name is shared; in baseball its segs are innings),
   carrying seg,h,a,sh,sa,ev,hits. It sits ONLY on the user's own games, which are exactly the games whose result
   card the player sees: a simmed league game carries a final score and nothing else, so its half score has nothing
   to be checked against. */
function pathOf(g){
  const D=g.drives||null;
  if(!D||!D.length)return null;
  const seen=[[0,0]]; let h=0,a=0;
  for(const d of D){
    if(d.sh!=null&&d.sa!=null){ h=d.sh; a=d.sa; seen.push([h,a]); continue }
    if(d.h!=null&&d.a!=null){ h+=d.h; a+=d.a; seen.push([h,a]); continue }
    return null;
  }
  return seen;
}
let withLedger=0,noLedger=0,reached=0,never=0; const misses=[];
const MY=A.S.myTeam;
A.SEA.weeks.forEach(W=>(W.games||[]).forEach(g=>{
  if(!g||g.hp==null||g.hh===undefined)return;
  if(g.home!==MY&&g.away!==MY)return;   /* only the games the player is shown a card for */
  const P=pathOf(g);
  if(!P){ noLedger++; return }
  withLedger++;
  /* read what the CARD now shows, not what is stored: at 58 the card takes a real scoreline from the ledger */
  const hv=(typeof A.halfReveal58==='function')?A.halfReveal58(g):null;
  const sh=hv?hv[0]:g.hh, sa=hv?hv[1]:g.ah;
  const hit=P.some(([h,a])=>h===sh&&a===sa);
  if(hit)reached++; else { never++; if(misses.length<4)misses.push(`${g.home} ${sh}-${sa} shown; the game went ${P.map(x=>x.join('-')).join(', ')} to ${g.hp}-${g.ap}`) }
}));
console.log(`  ${SP}: ${withLedger} games carry a ledger, ${noLedger} do not. Of those with one, the shown half score was REACHED ${reached}, NEVER reached ${never}.`);
misses.forEach(m=>console.log('    never: '+m.slice(0,160)));
