/* The PAIRED test, which matches what this change actually does. Banding every back compares men across different
   drives, games and clubs, and at 60-75 carries a band the noise swamps the effect: engine 59's own bands run
   2.76, 1.72, 2.97, which is not even ordered. This change splits a drive's fixed yards BETWEEN TEAM-MATES, so the
   test is within a drive: when both backs carry in the same drive, does the better-rated one gain more a carry?
   Same drives, same seeds, both engines. Asserted control: it refuses to report without enough paired drives. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const N=+(process.argv[2]||60);
const A=load({file:path.join((process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'..','dist')),'football-coach-pro.html'),
  expose:['newDynasty','SEA','NAMES','ENGINE_V','doAdvance','live','answerLive','liveTick','HL_SPORT']});
A.newDynasty(A.NAMES[0],7,'T');
let pairs=0, betterY=0, betterC=0, worseY=0, worseC=0, same=0, drives=0;
let g=0;
while(g++<4000&&drives<N*20){
  A.doAdvance();
  if(!A.live||A.live.done)continue;
  let t=0; while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
  const L=A.live; if(!L)continue;
  (L.drives||[]).forEach(d=>{
    let pn=null; try{ pn=A.HL_SPORT&&A.HL_SPORT.recAll?A.HL_SPORT.recAll(L,d):null }catch(e){ pn=null }
    if(!Array.isArray(pn)||!pn.length)return; drives++;
    const tm=d.home?(L.g&&L.g.home):(L.g&&L.g.away), R=(A.SEA.roster&&A.SEA.roster[tm])||[];
    /* gather this drive's runs by the man who made them, backs only */
    const by={};
    pn.forEach(q=>{ if(q[0]!==0)return; const ri=q[1]; const p=(ri!=null&&ri>=0)?R[ri]:null;
      if(!p||p.p!=='RB'||typeof p.r!=='number')return;
      const e=by[ri]=by[ri]||{r:p.r,c:0,y:0}; e.c++; e.y+=(q[2]||0) });
    const men=Object.values(by); if(men.length<2)return;
    men.sort((a,b)=>b.r-a.r);
    const hi=men[0], lo=men[men.length-1];
    if(hi.r===lo.r){ same++; return }
    pairs++; betterY+=hi.y; betterC+=hi.c; worseY+=lo.y; worseC+=lo.c;
  });
}
console.log('    pro football, engine '+A.ENGINE_V+': '+drives+' watched drives, '+pairs+' with two backs of different rating ('+same+' tied)');
if(pairs<40){ console.log('MISMATCH only '+pairs+' paired drives, too few to compare'); process.exit(1) }
if(!betterC||!worseC){ console.log('MISMATCH a side of the pair had no carries'); process.exit(1) }
const bh=betterY/betterC, bl=worseY/worseC;
console.log('    the better-rated back: '+betterC+' carries, '+bh.toFixed(2)+' a carry');
console.log('    the worse-rated back:  '+worseC+' carries, '+bl.toFixed(2)+' a carry');
console.log('    gap: '+(bh-bl).toFixed(2)+' yards a carry in the better man\'s favour');
console.log((bh-bl)>0.10
  ? 'MATCH within a drive, the better back gains more a carry'
  : ((bh-bl)<-0.10 ? 'MISMATCH the WORSE back gains more, which is backwards'
    : 'FLAT no split between team-mates worth the name: gap '+(bh-bl).toFixed(2)));
