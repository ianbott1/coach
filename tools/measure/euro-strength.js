/* BUILD 1's GO/NO-GO. European ties are resolved by dice on club Elo (euroScore); a watchable tie must run
   through makeLiveGame, which is fed talent.eff + home advantage + plan edge (80_season.js matchupElo).
   Nobody has measured whether those two scales agree for the 31 continental clubs, and ARCHITECTURE already
   records that the player scale once made Bayern Munich weaker than a sixth-tier amateur side.
   So: fit on the clubs that carry BOTH numbers (the English ones), then play the live engine against the dice
   at the same gap and see whether a user club gets about as far either way. */
const fs=require('fs'),path=require('path'),os=require('os');
const R='/Users/ianbott/football-coach-new';
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
const f=path.join(DIST,'soccer-coach.html'), tmp=path.join(os.tmpdir(),'es-'+process.pid+'.html');
const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('window.scrollTo=()=>{}'); api.newDynasty('Arsenal',5,'T');
for(let i=0;i<10;i++)ev('doAdvance()');   // a few weeks in, so talent.eff has moved off its base

/* 1. the two scales, on the clubs that have both */
const both=JSON.parse(ev(`JSON.stringify((()=>{ const w=Math.min(SEA.step,LEAGUE.weeks), out=[];
  NAMES.filter(t=>DIVS[CONF[t]]&&DIVS[CONF[t]].tier===1).forEach(t=>{
    out.push({t:t, elo:(SEA.elo&&SEA.elo[t]!=null)?SEA.elo[t]:null, eff:SEA.talent.eff(t,w)}) });
  return out })())`));
const ok2=both.filter(x=>x.elo!=null&&isFinite(x.eff));
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const mE=mean(ok2.map(x=>x.elo)), mF=mean(ok2.map(x=>x.eff));
const sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)*(x-m))))};
const sE=sd(ok2.map(x=>x.elo)), sF=sd(ok2.map(x=>x.eff));
const cov=mean(ok2.map(x=>(x.elo-mE)*(x.eff-mF))), r=cov/(sE*sF||1);
console.log(`  the ${ok2.length} top-tier English clubs carry both numbers:`);
console.log(`    league Elo   mean ${mE.toFixed(0)}  sd ${sE.toFixed(0)}`);
console.log(`    talent.eff   mean ${mF.toFixed(0)}  sd ${sF.toFixed(0)}`);
console.log(`    correlation ${r.toFixed(3)};  eff ~= ${(sF/sE).toFixed(3)}*elo + ${(mF-(sF/sE)*mE).toFixed(0)}`);
const A=sF/sE, B=mF-(sF/sE)*mE;   // the fit: Elo -> talent scale

/* 2. what the continental clubs would be worth, mapped and unmapped */
const cont=JSON.parse(ev(`JSON.stringify(((LEAGUE.euro&&LEAGUE.euro.names)||[]).filter(t=>NAMES.indexOf(t)<0)
  .map(t=>({t:t,elo:euroElo(SEA,t)})))`));
const lo=Math.min(...cont.map(x=>x.elo)), hi=Math.max(...cont.map(x=>x.elo));
console.log(`  ${cont.length} continental clubs: Elo ${lo} to ${hi}`);
console.log(`    passed RAW into the live engine they would read ${lo.toFixed(0)} to ${hi.toFixed(0)} on a scale whose English mean is ${mF.toFixed(0)}`);
console.log(`    mapped through the fit they read ${(A*lo+B).toFixed(0)} to ${(A*hi+B).toFixed(0)}`);

/* 3. does the live engine at the mapped gap agree with the dice at the Elo gap? */
const N=Number(process.env.N||60);
function liveRun(h,a){ let W=0,D=0,L=0,gf=0,ga=0;
  for(let i=0;i<N;i++){ const r=JSON.parse(ev(`JSON.stringify((()=>{ const e=makeLiveGame(new RNG(${1000+i*7}),${h},${a},'balanced','balanced',true);
    let k=0,res=null; while(k++<800){ const q=e.next(); if(q.done){res=q; break} if(q.ask)e.reply(q.ask.opts?q.ask.opts[0]:0) }
    const d=e.drives||[]; const last=d.length?d[d.length-1]:null;
    return {h:(last&&last.sh)||0,a:(last&&last.sa)||0} })())`));
    gf+=r.h; ga+=r.a; if(r.h>r.a)W++; else if(r.h===r.a)D++; else L++ }
  return {W:W,D:D,L:L,gf:(gf/N).toFixed(2),ga:(ga/N).toFixed(2)} }
function diceRun(eH,eA){ let W=0,D=0,L=0,gf=0,ga=0;
  for(let i=0;i<N;i++){ const r=JSON.parse(ev(`JSON.stringify((()=>{ const rng=new RNG(${2000+i*11});
    const x=euroScore(rng,${eH},${eA}); return {h:x[0],a:x[1]} })())`));
    gf+=r.h; ga+=r.a; if(r.h>r.a)W++; else if(r.h===r.a)D++; else L++ }
  return {W:W,D:D,L:L,gf:(gf/N).toFixed(2),ga:(ga/N).toFixed(2)} }
const myEff=Number(ev(`SEA.talent.eff(${JSON.stringify('Arsenal')},Math.min(SEA.step,LEAGUE.weeks))`));
const myElo=Number(ev(`euroElo(SEA,${JSON.stringify('Arsenal')})`));
console.log(`  Arsenal: talent.eff ${myEff.toFixed(0)}, league Elo ${myElo.toFixed(0)}`);
let bad=0;
[cont[0],cont[Math.floor(cont.length/2)],cont[cont.length-1]].forEach(c=>{
  const live=liveRun(myEff, A*c.elo+B), dice=diceRun(myElo, c.elo);
  console.log(`  v ${c.t} (Elo ${c.elo}):`);
  console.log(`      live engine, mapped:  ${live.W}W ${live.D}D ${live.L}L, goals ${live.gf}-${live.ga}`);
  console.log(`      the dice today:       ${dice.W}W ${dice.D}D ${dice.L}L, goals ${dice.gf}-${dice.ga}`);
  const dW=Math.abs(live.W-dice.W)/N, dG=Math.abs(live.gf-dice.gf);
  if(dW>0.20||dG>0.60){ bad++; console.log(`      THEY DO NOT TRACK: win rate differs by ${(dW*100).toFixed(0)} points, goals by ${dG.toFixed(2)}`) }
  else console.log(`      they track (win rate within ${(dW*100).toFixed(0)} points, goals within ${dG.toFixed(2)})`) });
console.log(bad?`MISMATCH ${bad} of 3 pairings do not track: the mapping needs refitting before Build 1`
  :`MATCH the live engine at the fitted mapping tracks the dice, so Build 1 can use it`);
