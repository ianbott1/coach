/* Does the ROSTER move a football drive? The earlier fb-roster-dose.js answered nothing twice over: it pinned Elo,
   which excluded the main channel, and its control was never wired, so it printed MISMATCH whatever was true.
   The real channel is ctx.sh, built from SEA.roster by fbShapeOf and turned into nine terms by fbDriveMod:
   td from the offence's Arm against the defence's Coverage, to from Accuracy and Hands, brk from Speed, gain from
   Blocking against the pass rush, sus from Strength. This doses ctx.sh itself, which is what playGame reads.
   The control is built in and ASSERTED: a dose that reaches must change the touchdown count. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const N=+(process.argv[2]||250);
const A=load({file:path.resolve('dist','football-coach-pro.html'),
  expose:['newDynasty','SEA','NAMES','ENGINE_V','playGame','gameCtx','RNG','strHash']});
A.newDynasty(A.NAMES[0],7,'T');
let sawSh=0, cells=0;
const cell=(dose)=>{
  let pf=0,pa=0,g=0,td=0,fg=0,to=0;
  for(let i=0;i<N;i++){
    const hm=A.NAMES[(i*7)%A.NAMES.length], aw=A.NAMES[(i*13+3)%A.NAMES.length];
    if(hm===aw)continue;
    let C=null; try{ C=A.gameCtx(hm,aw,A.SEA.year,0,A.SEA) }catch(e){ C=null }
    if(C&&C.sh&&C.sh.home&&C.sh.home.o){ sawSh++;
      /* ONE channel, OFFENCE only, small steps. Doping every channel on both sides by +-8 saturated fbDriveMod and
         gave a U-shape centred on zero (3147, 2184, 1173, 1630, 2266 touchdowns), because ctx.sh holds already-centred
         deviations and the coefficients are calibrated for a narrow band. The channel named in CH is the one tested. */
      if(dose!==0){ const Z=C.sh.home.o, k=process.env.CH||'arm';
        if(typeof Z[k]==='number')Z[k]+=dose; else { console.log('MISMATCH no channel named '+k+' in ctx.sh.home.o; it has '+Object.keys(Z).join(',')); process.exit(1) } } }
    const rng=new A.RNG(A.strHash('fbshape|'+i));
    const res=A.playGame(rng, A.SEA.elo[hm]||1500, A.SEA.elo[aw]||1500, 'balanced','balanced', C?{ctx:C}:undefined);
    if(!res)continue; g++; pf+=(res.h||0); pa+=(res.a||0);
    (res.drives||[]).forEach(d=>{ if(d.kind==='TD')td++; else if(d.kind==='FG')fg++; else if(d.kind==='INT'||d.kind==='FUM')to++ });
  }
  cells++;
  return {g,pf,pa,td,fg,to};
};
console.log('    pro football, engine '+A.ENGINE_V+': home offence\'s '+(process.env.CH||'arm')+' doped, same seeds, real Elo');
console.log('    dose     games  home pts  away pts  TD    FG    TO');
const out=[];
[-2,-1,0,1,2].forEach(d=>{ const o=cell(d); out.push([d,o.pf,o.td,o.to]);
  console.log('    '+String((d>0?'+':'')+d).padEnd(9)+String(o.g).padEnd(7)+String(o.pf).padEnd(10)+String(o.pa).padEnd(10)+String(o.td).padEnd(6)+String(o.fg).padEnd(6)+o.to) });
if(!sawSh){ console.log('MISMATCH no ctx.sh was ever present, so nothing was doped and this measures NOTHING'); process.exit(1) }
const moved=out.some(r=>r[1]!==out[0][1]||r[2]!==out[0][2]);
if(!moved){ console.log('MISMATCH ctx.sh was present in '+sawSh+' contexts but doping it changed nothing, which needs explaining before it is read as flat'); process.exit(1) }
const lo=out[0], hi=out[out.length-1];
console.log('    ctx.sh seen in '+sawSh+' contexts across '+cells+' cells, so the dose reached');
console.log('    points '+lo[1]+' -> '+hi[1]+'   touchdowns '+lo[2]+' -> '+hi[2]+'   turnovers '+lo[3]+' -> '+hi[3]);
const mono=out.every((r,i)=>i===0||r[2]>=out[i-1][2]);
console.log(mono
  ? 'MATCH the roster DOES drive the outcome: touchdowns rise monotonically with the side\'s shape'
  : 'PARTIAL the roster moves the outcome but not monotonically: '+JSON.stringify(out.map(r=>r[2])));
