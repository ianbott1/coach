/* How big is position 4's NATURAL contribution? My sweep's +36 took Denver's blk from 0.146 to 2.954, about twenty
   times its natural value, so "+36 is six wins" is not a calibration figure. This prints the real spread. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('/private/tmp/claude-501/s/085514742691/scratchpad/frozen','football-coach-pro.html'),
  expose:['newDynasty','SEA','POS','attrOf','attrKeys','attrGrp','ATTRS','fbShapeOf','fbOn']});
A.newDynasty('Denver',5,'T');
const teams=Object.keys(A.SEA.roster||{});
const vals={};
teams.forEach(t=>{ const R=A.SEA.roster[t]; if(!R)return;
  const whole=A.fbShapeOf(R);
  /* the same roster with position 4 neutralised: his gap set to zero */
  const R2=R.slice(); const p=R[4];
  if(p){ const K=A.attrKeys(A.attrGrp(p)); R2[4]=Object.assign({},p,{at:K.map(()=>p.r),ar:p.r}) }
  const without=A.fbShapeOf(R2);
  Object.keys(whole.o).forEach(k=>{ (vals[k]=vals[k]||[]).push(whole.o[k]-without.o[k]) });
});
console.log('    position 4 contribution to each offensive term, across '+teams.length+' clubs:');
Object.keys(vals).forEach(k=>{ const v=vals[k], n=v.length, m=v.reduce((a,b)=>a+b,0)/n;
  const sd=Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/(n-1));
  console.log('      '+k.padEnd(5)+' mean '+m.toFixed(3).padStart(8)+'  SD '+sd.toFixed(3).padStart(7)
    +'  range '+Math.min(...v).toFixed(3)+' to '+Math.max(...v).toFixed(3)); });
