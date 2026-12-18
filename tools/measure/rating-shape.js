/* actorRoll must return the SAME MEAN as the rate the engine already uses when both men are league-average, so it
   needs to know what league-average IS. Measured, not assumed: 50 would be a guess. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'football-coach-pro.html';
const A=load({file:path.resolve('dist',PAGE),expose:['newDynasty','SEA','S','NAMES','U']});
A.newDynasty(process.argv[3]||'Kansas City',7,'T');
const rs=[]; A.NAMES.forEach(t=>(A.SEA.roster[t]||[]).forEach(p=>{ if(p&&typeof p.r==='number')rs.push(p.r) }));
rs.sort((a,b)=>a-b);
const q=f=>rs[Math.floor(f*(rs.length-1))];
const mean=rs.reduce((a,b)=>a+b,0)/rs.length;
const sd=Math.sqrt(rs.reduce((a,b)=>a+(b-mean)*(b-mean),0)/rs.length);
console.log('    '+PAGE+': '+rs.length+' men');
console.log('      mean '+mean.toFixed(2)+'  sd '+sd.toFixed(2)+'  min '+rs[0]+'  max '+rs[rs.length-1]);
console.log('      deciles: '+[0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9].map(f=>q(f)).join(' '));
console.log('      MEANSIG '+mean.toFixed(2)+' SDSIG '+sd.toFixed(2));
