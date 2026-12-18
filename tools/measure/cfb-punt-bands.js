/* The same change gave college PUNTERS a rating, and FB_PS is consumed at football/50_drives.js:377 inside the
   punt's gauss. Verified rather than assumed: dose the punter and read the shift the game is handed. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('dist','football-coach.html'),
  expose:['newDynasty','U','NAMES','fbKickCtx','ENGINE_V']});
A.newDynasty('Alabama',7,'T');
const sp=A.U&&A.U.spec, other=A.NAMES.find(t=>t!=='Alabama');
const out=[];
[40,50,62,74,85].forEach(band=>{
  if(sp&&sp['Alabama']&&sp['Alabama'].P)sp['Alabama'].P.r=band;
  const kp=(typeof A.fbKickCtx==='function')?A.fbKickCtx('Alabama',other):undefined;
  out.push({band,punt:kp?kp.home[1]:null});
});
console.log('    engine '+A.ENGINE_V+': the punt yards the game is handed, by the punter\'s rating');
out.forEach(o=>console.log('      punter '+String(o.band).padStart(3)+': '+o.punt+' yards on the gross'));
const vals=out.map(o=>o.punt);
if(A.ENGINE_V>=60) console.log(new Set(vals).size===vals.length&&vals[2]===0
  ? 'MATCH the punter moves the punt, and an average punter (62) moves it by exactly 0'
  : 'MISMATCH '+JSON.stringify(vals));
else console.log(new Set(vals).size===1&&vals[0]===null
  ? 'MATCH the gate holds on engine '+A.ENGINE_V+': no punt context at all'
  : 'MISMATCH the gate leaks: '+JSON.stringify(vals));
