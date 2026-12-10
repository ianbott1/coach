/* round 146: which weeks could a THIRD cup use? Soccer's 46 weeks already carry the league, the FA Cup and a
   European night, and a cup week is two advances on one step. Measured from the game's own plan, not reasoned.
     node tools/measure/cal-free.js      last line: FREE <n> weeks: <list> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const A=load({file:F,expose:['S','SEA','newDynasty','LEAGUE','CUP_ROUNDS','euroPlan','euroNights']});
A.newDynasty('Chelsea',5,'T');
const W=A.LEAGUE.weeks||46;
const cup=(A.CUP_ROUNDS||[]).map(r=>r.week);
const plan=A.SEA.euro&&A.SEA.euro.plan ? A.SEA.euro.plan : (A.euroPlan?A.euroPlan():null);
const euro=[];
if(plan){ (plan.league||[]).forEach(w=>euro.push(w)); (plan.ko||[]).forEach(R=>(R.legs||[]).forEach(w=>euro.push(w))) }
const used=new Set([].concat(cup,euro,[28]));
const free=[]; for(let w=1;w<W;w++)if(!used.has(w))free.push(w);
console.log('  season: '+W+' weeks');
console.log('  FA Cup   ('+cup.length+'): '+cup.join(', '));
console.log('  European ('+euro.length+'): '+euro.sort((a,b)=>a-b).join(', '));
console.log('  deadline week: 28');
console.log('  FREE for a third cup ('+free.length+'): '+free.join(', '));
/* a League Cup needs: R2, R3, R4, QF, SF (two legs), F = 7 nights, autumn into late winter */
const want=[['R2',6],['R3',12],['R4',18],['QF',24],['SF1',30],['SF2',34],['F',42]];
const pick=[]; want.forEach(([n,target])=>{
  const c=free.filter(w=>!pick.includes(w)).sort((a,b)=>Math.abs(a-target)-Math.abs(b-target))[0];
  if(c!=null)pick.push(c) });
console.log('  a 7-round League Cup could sit at: '+pick.sort((a,b)=>a-b).join(', ')+'  ('+pick.length+' of 7 placed)');
console.log('FREE '+free.length+' weeks');
