/* Does d.pn exist on simmed drives, or only on watched ones? The scope doc claims "every drive, watched or simmed",
   and 10_players.js:238-241 says the unseen ones "keep their share of the draw", which contradicts it. This counts.
   Plays a season the ordinary way and reports how many drives carry pn. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('dist','football-coach-pro.html'),
  expose:['newDynasty','SEA','NAMES','ENGINE_V','playGame','gameCtx','RNG','strHash','doAdvance']});
A.newDynasty(A.NAMES[0],7,'T');
let withPn=0, total=0, games=0;
for(let i=0;i<120;i++){
  const hm=A.NAMES[(i*7)%A.NAMES.length], aw=A.NAMES[(i*13+3)%A.NAMES.length];
  if(hm===aw)continue;
  let C=null; try{ C=A.gameCtx(hm,aw,A.SEA.year,0,A.SEA) }catch(e){ C=null }
  const rng=new A.RNG(A.strHash('fbpn|'+i));
  const res=A.playGame(rng, A.SEA.elo[hm]||1500, A.SEA.elo[aw]||1500, 'balanced','balanced', C?{ctx:C}:undefined);
  if(!res)continue; games++;
  (res.drives||[]).forEach(d=>{ total++; if(Array.isArray(d.pn)&&d.pn.length)withPn++ });
}
console.log('    engine '+A.ENGINE_V+': '+games+' games played the ordinary way (not watched)');
console.log('    drives: '+total+'   carrying d.pn: '+withPn+'   ('+(total?(100*withPn/total).toFixed(1):0)+'%)');
if(!total){ console.log('MISMATCH no drives at all, so this measures nothing'); process.exit(1) }
console.log(withPn===0
  ? 'MATCH d.pn is NOT on simmed drives: the clip path covers WATCHED games only, so the scope doc was wrong'
  : (withPn===total ? 'MATCH every drive carries pn, so the scope doc was right'
    : 'PARTIAL '+withPn+' of '+total+' carry pn, which needs explaining'));
