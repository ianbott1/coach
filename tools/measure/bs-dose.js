/* Settles whether baseball is per-man, by dosing what playGame ACTUALLY reads.
   The earlier tool doped SEA.roster and moved nothing, because baseball takes its men from the game CONTEXT:
   ctx.at carries every man's contact, power, eye, speed, fielding and arm keyed by name, ctx.lineup the batting
   order and ctx.rate the overall ratings. Same seeds every cell, so any move is the dose and not the dice.
     node tools/measure/bs-dose.js [games] */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const N=+(process.argv[2]||200);
const A=load({file:path.resolve('dist','baseball-coach-pro.html'),
  expose:['newDynasty','SEA','NAMES','ENGINE_V','playGame','gameCtx','RNG','strHash']});
A.newDynasty(A.NAMES[0],7,'T');
const KEYS=['con','pow','eye'];
const cell=(dose)=>{
  let h=0,hr=0,bb=0,k=0,g=0,runs=0;
  for(let i=0;i<N;i++){
    const hm=A.NAMES[(i*7)%A.NAMES.length], aw=A.NAMES[(i*13+3)%A.NAMES.length];
    if(hm===aw)continue;
    const C=A.gameCtx(hm,aw,A.SEA.year,0,A.SEA);
    if(C&&C.at&&C.at.home&&dose!==0)Object.keys(C.at.home).forEach(nme=>{ const m=C.at.home[nme];
      KEYS.forEach(kk=>{ if(typeof m[kk]==='number')m[kk]=Math.max(20,Math.min(99,m[kk]+dose)) }) });
    const rng=new A.RNG(A.strHash('bsdose|'+i));
    const res=A.playGame(rng, A.SEA.elo[hm]||1500, A.SEA.elo[aw]||1500, 'balanced','balanced', {ctx:C});
    if(!res)continue; g++;
    const L=res.lines||res.line;
    if(L&&L.h){ h+=(L.h.h||0); hr+=(L.h.hr||0); bb+=(L.h.bb||0); k+=(L.h.k||0) }
    if(res.h!=null)runs+=res.h;
  }
  return {g,h,hr,bb,k,runs};
};
console.log('    baseball, engine '+A.ENGINE_V+': the HOME side\'s contact, power and eye doped, same seeds throughout');
console.log('    dose     games   hits    HR    walks   Ks    runs');
const out=[];
[-20,-10,0,10,20].forEach(d=>{ const o=cell(d); out.push([d,o.h,o.runs]);
  console.log('    '+String((d>0?'+':'')+d).padEnd(9)+String(o.g).padEnd(8)+String(o.h).padEnd(8)+String(o.hr).padEnd(6)+String(o.bb).padEnd(8)+String(o.k).padEnd(6)+o.runs) });
const flat=out.every(r=>r[1]===out[0][1]&&r[2]===out[0][2]);
if(flat){ console.log('MISMATCH every dose gave identical hits and runs, so this instrument still does not reach play'); process.exit(1) }
const lo=out[0], hi=out[out.length-1];
const mono=out.every((r,i)=>i===0||r[1]>=out[i-1][1]-0.5);
console.log('    hits at '+lo[0]+': '+lo[1]+'   hits at +'+hi[0]+': '+hi[1]+'   change '+(hi[1]-lo[1]));
console.log(mono&&hi[1]>lo[1]
  ? 'MATCH baseball IS per-man: doping the batters\' contact, power and eye moves hits monotonically'
  : 'PARTIAL the dose moves the numbers but not monotonically: '+JSON.stringify(out.map(r=>r[1])));
