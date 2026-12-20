/* The instrument for the shot: playGame directly, the engine's own contract, with a fixed seed list. Season
   bookkeeping is the wrong tool here, because SEA.sched holds fixtures with no scores and no games array is kept.
   Driving playGame gives the same games at engine 59 and 60, so scoring drift is measured and not inferred.
     node tools/measure/bb-shot-base.js <page> <club> [games] */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'basketball-coach-pro.html', CLUB=process.argv[3]||'Boston', N=+(process.argv[4]||400);
const ENGV=+(process.env.ENGV||0);   /* 0 leaves the page's engine alone; 60 forces the gated per-man path */
const A=load({file:path.resolve('dist',PAGE),
  expose:['newDynasty','SEA','NAMES','BB','ENGINE_V','playGame','gameCtx','RNG','strHash','atEngine']});
A.newDynasty(CLUB,7,'T');
const NAMES=A.NAMES;
let pts=0, n=0, lo=1e9, hi=0, three=0, two=0, ft=0, fta=0, tpa=0, fga2=0;
/* The fourth criterion, which the other three cannot see: a per-man shot can leave the league mean, the bands and
   engine 59 all correct while favourites quietly win more, because the better side's men are better. Measured as
   the stronger-Elo side's win rate and mean margin. */
let favW=0, favG=0, favMargin=0;
for(let k=0;k<N;k++){
  const h=NAMES[(k*7)%NAMES.length], a=NAMES[(k*13+3)%NAMES.length];
  if(h===a)continue;
  const rng=new A.RNG(A.strHash((process.env.SEEDLAB||'shotbase')+'|'+k));
  let ctx=null, g=null;
  const at=(fn)=>(ENGV&&A.atEngine)?A.atEngine(ENGV,fn):fn();
  at(()=>{ ctx=A.gameCtx(h,a,A.SEA.year,0,A.SEA);
    g=A.playGame(rng, A.SEA.elo[h]||1500, A.SEA.elo[a]||1500, 'balanced','balanced', {ctx:ctx}); });
  if(!g||g.h==null||g.a==null){ console.log('MISMATCH playGame returned no score at game '+k+': '+JSON.stringify(g).slice(0,160)); process.exit(1) }
  pts+=g.h+g.a; n+=2; lo=Math.min(lo,g.h,g.a); hi=Math.max(hi,g.h,g.a);
  const eH=A.SEA.elo[h]||1500, eA=A.SEA.elo[a]||1500;
  if(eH!==eA){ favG++; const favHome=eH>eA, fs=favHome?g.h:g.a, os=favHome?g.a:g.h;
    if(fs>os)favW++; favMargin+=fs-os }
  const L=g.lines||g.line||null;
  if(L&&L.h){ three+=(L.h.tpm||0)+(L.a.tpm||0); two+=(L.h.fgm2||0)+(L.a.fgm2||0); ft+=(L.h.ftm||0)+(L.a.ftm||0);
    fta+=(L.h.fta||0)+(L.a.fta||0); tpa+=(L.h.tpa||0)+(L.a.tpa||0); fga2+=(L.h.fga2||0)+(L.a.fga2||0) }
}
console.log('    '+PAGE+'  engine '+A.ENGINE_V+'   '+(n/2)+' games through playGame');
console.log('      BB.two '+A.BB.two+'   BB.three '+A.BB.three+'   BB.ft '+A.BB.ft);
console.log('      POINTS PER TEAM PER GAME: '+(pts/n).toFixed(3)+'   (low '+lo+', high '+hi+')');
if(two||three||ft)console.log('      per team per game: '+(two/n).toFixed(2)+' twos, '+(three/n).toFixed(2)+' threes, '+(ft/n).toFixed(2)+' free throws');
/* the percentages are the point: if the free throw really asks the man inside a game, FT% must move off BB.ft */
if(fta)console.log('      FT%: '+(ft/fta).toFixed(4)+' over '+fta+' attempts   (BB.ft is '+A.BB.ft+')');
if(fga2)console.log('      2P%: '+(two/fga2).toFixed(4)+'   3P%: '+(tpa?(three/tpa).toFixed(4):'n/a'));
if(favG)console.log('      FAVOURITE (higher Elo) win rate: '+(favW/favG).toFixed(4)+' over '+favG+' games, mean margin '+(favMargin/favG).toFixed(3));
console.log('MATCH baseline recorded');
