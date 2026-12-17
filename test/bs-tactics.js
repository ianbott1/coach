/* Baseball's tactics do something (round 165, engine 58). BS_SHK was read in bsTacShape and defined nowhere, so the
   function threw, its catch returned null, and tacEdge gave 0 for every option while the advice line gave "". This
   fails on the published build by design: at engine 57 the shape is null and every edge is 0.
     node test/bs-tactics.js [file.html]      last line: MATCH or MISMATCH
   tacOf builds a NEW object per call, so set SEA.tac to choose a tactic; mutating tacOf's result changes nothing.
   SEA.tac is enough HERE, where the edge is read without advancing. To carry a tactic THROUGH a season, set S.tac:
   99_app.js re-derives SEA.tac=S.tac||null on every advance, so SEA.tac alone is wiped by the first step (measured:
   three seasons on three tactics came out identical, with SEA.tac null at the end).
   and reports 0 for a working build. */
const path=require('path');const {load}=require('./harness.js');
const F=process.argv.slice(2).find(a=>a.endsWith('.html'))||path.join(path.resolve(process.env.DIST||path.join(__dirname,'..','dist')),'baseball-coach-pro.html');
const A=load({file:F,expose:['newDynasty','SEA','S','tacEdge','BS_TAC','tacOf','bsTacShape','bsTacFit','ENGINE_V']});
A.newDynasty(process.env.TEAM||'Boston',+(process.env.SEED||5),'T');
const my=A.S.myTeam; A.SEA.userTeam=my;
const V=A.ENGINE_V, on=V>=58;   /* gated at 58: ungating to 51 rewrote a live career's played season (test/bs-upgrade.js) */
let bad=0; const tally={}, ex={};
const chk=(k,c,m)=>{ tally[k]=(tally[k]||0)+1; if(!c){ bad++; ex[k]=ex[k]||{n:0,m:[]}; ex[k].n++; if(ex[k].m.length<3)ex[k].m.push(m) } };
const clubs=Object.keys(A.SEA.roster);
/* every club has a shape, and every field of it is a finite number */
clubs.forEach(t=>{ const S0=A.bsTacShape(A.SEA,t);
  chk(on?'every club has a tactical shape':'below 58 the shape is gated off, so a live career is untouched',on?!!S0:S0===null,`${t}: ${S0?'shape':'null'}`);
  if(S0)chk('every field of the shape is a finite number',Object.keys(S0).every(k=>typeof S0[k]==='number'&&isFinite(S0[k])),`${t}: ${JSON.stringify(S0)}`) });
/* a fitted option moves the edge off zero for somebody, and the spread is real */
const edges=[];
clubs.forEach(t=>{ const S0=A.bsTacShape(A.SEA,t); if(!S0)return;
  Object.keys(A.BS_TAC).forEach(k=>Object.keys(A.BS_TAC[k].opts).forEach(x=>{ const O=A.BS_TAC[k].opts[x]; if(!O.fit)return; edges.push(A.bsTacFit(S0,O)) })) });
if(on){
  chk('a fitted option is worth something to somebody',edges.some(v=>Math.abs(v)>0.02),`${edges.length} fits, largest ${edges.length?Math.max(...edges.map(Math.abs)).toFixed(3):'none'}`);
  /* NOT "all five bands fire": at the shipped /20 the two strongest never do, in the day this worked or now, which
     is a calibration gap recorded in RESUME and not a contract. What a DEAD system fails is this: advice fires at
     all, in both directions, over a real spread. */
  chk('advice fires in both directions across the league',(()=>{ const b=[0,0,0,0,0]; edges.forEach(v=>{ b[v>0.12?0:v>0.04?1:v<-0.12?4:v<-0.04?3:2]++ }); return (b[0]+b[1])>0&&(b[3]+b[4])>0 })(),`bands ${JSON.stringify((()=>{const b=[0,0,0,0,0];edges.forEach(v=>{b[v>0.12?0:v>0.04?1:v<-0.12?4:v<-0.04?3:2]++});return b})())}`);
  /* the user's own club: setting a fitted tactic changes tacEdge, and a balanced one does not */
  A.SEA.tac={plate:'bal',run:'bal'}; const base=A.tacEdge(A.SEA,my);
  chk('a balanced tactic asks nothing of the squad',base===0,`bal/bal gave ${base}`);
  let moved=0; Object.keys(A.BS_TAC).forEach(k=>Object.keys(A.BS_TAC[k].opts).forEach(x=>{ if(!A.BS_TAC[k].opts[x].fit)return;
    A.SEA.tac={plate:'bal',run:'bal'}; A.SEA.tac[k]=x; if(A.tacEdge(A.SEA,my)!==0)moved++ }));
  chk('a fitted tactic changes what the club is worth',moved>0,`${moved} of the fitted options moved the edge`);
} else {
  A.SEA.tac={plate:'bal',run:'bal'};
  let any=0; Object.keys(A.BS_TAC).forEach(k=>Object.keys(A.BS_TAC[k].opts).forEach(x=>{ A.SEA.tac={plate:'bal',run:'bal'}; A.SEA.tac[k]=x; if(A.tacEdge(A.SEA,my)!==0)any++ }));
  chk('below 58 no option moves the edge',any===0,`${any} options moved the edge`);
}
Object.keys(tally).sort().forEach(k=>{ const e=ex[k];
  console.log(`  ${e?'FAIL':'ok  '} ${k}: ${e?e.n+' of '+tally[k]+' off':tally[k]+' checked'}`);
  if(e)e.m.forEach(m=>console.log('     '+m)) });
console.log(`  engine ${V}, ${clubs.length} clubs, ${edges.length} club-options`);
if(!Object.keys(tally).length){ console.log('MISMATCH no check ran'); process.exit(1) }
console.log(bad?'MISMATCH baseball\'s tactics do not hold':'MATCH baseball\'s tactics do something');
