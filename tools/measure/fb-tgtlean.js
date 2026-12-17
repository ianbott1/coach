/* The honest question, at last on the right path. On engine 44+ the drive clip weights each receiving slot by
   RCW[j]*fbTgtLean(p): the slot's base weight TIMES the man's own route running and hands. So the engine already
   reads the man. This measures how much: fbTgtLean across every receiving-capable man in the league, against his
   rating, plus what the spread means for the share. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','football-coach-pro.html'),
  expose:['newDynasty','SEA','fbTgtLean','attrOf','POS','ENGINE_V']});
A.newDynasty('Denver',5,'T');
if(typeof A.fbTgtLean!=='function'){ console.log('    fbTgtLean is not exposed; cannot measure'); process.exit(1) }
const pts=[];
Object.keys(A.SEA.roster||{}).forEach(t=>{ const R=A.SEA.roster[t]||[];
  [1,2,3].forEach(i=>{ for(let k=0;k<4;k++){ const p=R[i+k*A.POS.length]; if(!p||p.r==null)return;
    let v=null; try{ v=A.fbTgtLean(p) }catch(e){}
    if(v!=null&&isFinite(v))pts.push({r:p.r,v:v}) } }) });
if(pts.length<40){ console.log('    only '+pts.length+' men measured'); process.exit(1) }
const n=pts.length, mr=pts.reduce((s,p)=>s+p.r,0)/n, mv=pts.reduce((s,p)=>s+p.v,0)/n;
let sxy=0,sxx=0,syy=0; pts.forEach(p=>{ sxy+=(p.r-mr)*(p.v-mv); sxx+=(p.r-mr)**2; syy+=(p.v-mv)**2 });
const corr=sxy/Math.sqrt(sxx*syy), slope=sxy/sxx;
const lo=pts.filter(p=>p.r<55), hi=pts.filter(p=>p.r>75);
const m=v=>v.length?v.reduce((s,p)=>s+p.v,0)/v.length:0;
console.log('    engine '+A.ENGINE_V+', '+n+' receiving men across 32 clubs');
console.log('    fbTgtLean: mean '+mv.toFixed(3)+'  (the multiplier on a slot\'s base target weight)');
console.log('    CORRELATION with rating: '+corr.toFixed(4)+'   slope '+slope.toFixed(4)+' per rating point');
console.log('    men under 55 rating: mean lean '+m(lo).toFixed(3)+' ('+lo.length+' men)');
console.log('    men over  75 rating: mean lean '+m(hi).toFixed(3)+' ('+hi.length+' men)');
console.log('    so a man 20 rating points better is targeted about '+((1+slope*20/mv)*100-100).toFixed(1)+'% more often');
console.log('    VERDICT: '+(corr>0.3?'the engine ALREADY sends the ball to the better man':
  corr>0.1?'a weak but real rating effect':'rating does NOT drive who is thrown to'));
