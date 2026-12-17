const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('dist','soccer-coach.html'),
  expose:['newDynasty','SEA','CONF','DIVS','NAMES']});
A.newDynasty('Aston Villa',5,'T');
const t=n=>{ const d=A.DIVS[A.CONF[n]]; return d?d.tier:'?' };
['Carlisle United','Coventry City','Ipswich Town','Aston Villa'].forEach(n=>{
  const inNames=A.NAMES.indexOf(n)>=0;
  console.log('    '+n.padEnd(16)+' in NAMES: '+inNames+'   division: '+(A.CONF[n]||'-')+'   tier: '+t(n));
});
const tiers={}; A.NAMES.forEach(n=>{ const k=String(t(n)); tiers[k]=(tiers[k]||0)+1 });
console.log('    clubs per tier in the pyramid: '+JSON.stringify(tiers));
