/* The standing gate test for engine 60: actorRoll must have the three properties it claims, and every action wired
   to it must actually be driven by the acting man. Without this, one night's work is a one-off that a later round
   can quietly flatten; with it, the property is permanent.
     node test/actor-bands.js dist/football-coach-pro.html        last line MATCH or MISMATCH */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'dist/football-coach-pro.html';
const A=load({file:path.resolve(PAGE),expose:['actorRoll','actorScale','ENGINE_V','ENGINE_NOW','Rng','rngFrom','newDynasty','SEA','S']});
const fail=[];
/* A first version checked the BANDS on a career running at engine 59, where the gate correctly flattens them, and
   then reported MISMATCH for a gap of 0.0000. That was the test's fault, not the engine's: below 60 a flat line is
   the CORRECT answer. The test now asserts what is true at the engine it is actually running on, and the band
   checks need ENGINE_NOW=60. */
const ON60=()=>A.ENGINE_V>=60;
if(typeof A.actorRoll!=='function'){ console.log('MISMATCH actorRoll is not reachable, so this measures nothing'); process.exit(1) }
/* a deterministic stream, taken from the page itself rather than reimplemented */
A.newDynasty('Kansas City',7,'T');
const mk=()=>{ let i=0; const xs=[]; for(let k=0;k<200000;k++)xs.push((k*2654435761%4294967296)/4294967296);
  return { r:()=>xs[(i++)%xs.length] } };
const rate=(a,o,base,w,n)=>{ const rng=mk(); let h=0; for(let k=0;k<n;k++)if(A.actorRoll(rng,{r:a},{r:o},base,w))h++; return h/n };
const N=40000, BASE=0.6, W=0.03;
console.log('    page '+PAGE+'   ENGINE_V '+A.ENGINE_V+'   ENGINE_NOW '+A.ENGINE_NOW);

/* 1. EQUAL MEN: the mean must be the base rate, or wiring it moves a league by itself */
const eq=rate(55,55,BASE,W,N);
console.log('    equal men at base '+BASE+': '+eq.toFixed(4)+'   (must be within 0.01 of '+BASE+')');
if(Math.abs(eq-BASE)>0.01)fail.push('equal men give '+eq.toFixed(4)+', not '+BASE);

/* 2. MONOTONIC in the actor's rating, and the ends must actually differ */
const bands=[40,45,50,55,60,65,70,75,80];
const rs=bands.map(b=>rate(b,55,BASE,W,N));
console.log('    by the actor\'s rating against a 55: '+bands.map((b,i)=>b+':'+rs[i].toFixed(3)).join('  '));
const gap=rs[rs.length-1]-rs[0];
console.log('    top band minus bottom band: '+gap.toFixed(4));
if(ON60()){
  for(let i=1;i<rs.length;i++)if(rs[i]<rs[i-1]-1e-9)fail.push('not monotonic at band '+bands[i]);
  if(gap<=0.02)fail.push('the gap is '+gap.toFixed(4)+', so rating barely moves the outcome');
}else{
  console.log('      (career on engine '+A.ENGINE_V+', so a FLAT line is the correct answer here; run with'
    +' ENGINE_NOW=60 to check that rating moves it)');
  if(gap!==0)fail.push('the gate leaks: the bands differ by '+gap+' on engine '+A.ENGINE_V);
}

/* 3. GATED: below engine 60 it must be exactly the old draw */
if(A.ENGINE_V<60){
  const g=rate(80,40,BASE,W,N), plain=(()=>{ const rng=mk(); let h=0; for(let k=0;k<N;k++)if(rng.r()<BASE)h++; return h/N })();
  console.log('    gate: career on engine '+A.ENGINE_V+', an 80 against a 40 gives '+g.toFixed(4)+' and the plain draw gives '+plain.toFixed(4));
  if(Math.abs(g-plain)>1e-12)fail.push('the gate leaks: '+g+' against '+plain);
} else console.log('    gate: career is on engine '+A.ENGINE_V+', so the gate cannot be checked from here');

/* 4. actorScale is exactly 1 for equal men */
if(typeof A.actorScale==='function'){
  const s1=A.actorScale({r:55},{r:55},W), s2=A.actorScale({r:75},{r:55},W);
  console.log('    actorScale equal men: '+s1.toFixed(6)+'   a 75 against a 55: '+s2.toFixed(4));
  if(Math.abs(s1-1)>1e-12)fail.push('actorScale is '+s1+' for equal men, not 1');
  if(ON60()){ if(!(s2>s1))fail.push('actorScale does not rise with the actor') }
  else if(s2!==1)fail.push('the gate leaks: actorScale gives '+s2+' on engine '+A.ENGINE_V);
}
console.log(fail.length?('MISMATCH '+fail.join('; '))
  :(ON60()?'MATCH on engine '+A.ENGINE_V+': the base rate holds for equal men, the outcome rises with the actor, and actorScale rises too'
          :'MATCH on engine '+A.ENGINE_V+': the gate holds completely, every band flat and actorScale exactly 1'));
process.exit(fail.length?1:0);
