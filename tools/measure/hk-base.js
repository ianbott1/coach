/* Hockey's baseline and drift, through the engine's own playGame with fixed seeds. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE='hockey-coach-pro.html', N=+(process.argv[2]||400);
const A=load({file:path.resolve('dist',PAGE),
  expose:['newDynasty','SEA','NAMES','HK','ENGINE_V','playGame','gameCtx','RNG','strHash']});
A.newDynasty(A.NAMES[0],7,'T');
let gf=0, n=0, sh=0, sv=0, favW=0, favG=0, favM=0;
for(let k=0;k<N;k++){
  const h=A.NAMES[(k*7)%A.NAMES.length], a=A.NAMES[(k*13+3)%A.NAMES.length];
  if(h===a)continue;
  const rng=new A.RNG(A.strHash((process.env.SEEDLAB||'hkbase')+'|'+k));
  const ctx=A.gameCtx(h,a,A.SEA.year,0);
  const g=A.playGame(rng, A.SEA.elo[h]||1500, A.SEA.elo[a]||1500, 'balanced','balanced', {ctx:ctx});
  if(!g||g.h==null)continue;
  gf+=g.h+g.a; n+=2;
  const eH=A.SEA.elo[h]||1500, eA=A.SEA.elo[a]||1500;
  if(eH!==eA){ favG++; const fh=eH>eA, fs=fh?g.h:g.a, os=fh?g.a:g.h; if(fs>os)favW++; favM+=fs-os }
}
console.log('    engine '+A.ENGINE_V+'   '+(n/2)+' games   HK.sh '+A.HK.sh);
console.log('      GOALS PER TEAM PER GAME: '+(gf/n).toFixed(4));
if(favG)console.log('      favourite win rate: '+(favW/favG).toFixed(4)+'  mean margin '+(favM/favG).toFixed(3));
