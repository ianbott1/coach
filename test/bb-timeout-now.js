/* A timeout called while a stretch is being watched stops that stretch (31 December 2026, Ian: "I called a timeout but it never appeared until after time had expired"). The engine half: "act:to@k" for the stretch on the
   screen asks at trip k, everything before it is the game that was being watched, a timeout is spent, the rest is played, and the same calls give the same game. A game nobody calls one in is untouched.
     DIST=<dir> node test/bb-timeout-now.js */
const path=require('path'), {load}=require('./harness'); let bad=0; const ok=(c,m)=>{ if(!c){ bad++; if(bad<14)console.log('  FAIL',m) } }, J=JSON.stringify;
for(const [pg,tm] of [['basketball-coach-pro','Boston'],['basketball-coach','Duke']]){
  const A=load({file:path.join(path.resolve(process.env.DIST||path.join(__dirname,'..','dist')),pg+'.html'),expose:['newDynasty','SEA','RNG','makeLiveGame','gameCtx','impactDefault']}); A.newDynasty(tm,5,'T'); const N=Object.keys(A.SEA.roster), R0=A.SEA.roster[tm];

  const play=(sd,opp,pm,ans)=>{ const e=A.makeLiveGame(new A.RNG(sd),1600,1600,'balanced','balanced',{home:true,away:false},null,A.gameCtx(tm,opp,A.SEA.year,1,A.SEA),pm||[]); e.plog=true; let z,g=0; const Q=[], P=[]; while(!(z=e.next()).done&&g++<300)if(z.ask){ if(z.ask.k==='tomine')P.push({d:e.partial(),n:Q.length}); const v=ans?ans(z.ask,Q.length):A.impactDefault(z.ask); Q.push([z.ask.k,v]); e.reply(v) } return {e,z,Q,P,D:e.drives} };
  let n=0, late=0, clock=0, moved=0, none=0; const T0=Date.now();
  for(let i=0;i<60&&Date.now()-T0<25000;i++){ const opp=N[i%N.length], sd=9000+i*31, B=play(sd,opp), S=B.D.length, s=i%2?Math.min(7,S-1):i%S, L=B.D[s].pl.length, k=1+(i*7)%(L-1), pick=(a,q)=>a.k==='tomine'?a.opts[(i%(a.opts.length-1))][0]:A.impactDefault(a), W=play(sd,opp,[[s,'home','act:to@'+k]],pick), P=W.P[0];
    if(!P){ none++; continue } n++; if(s===7)late++; if(P.d&&P.d.tp)clock++;
    ok(P.d&&P.d.seg===s,'asked in stretch '+(P.d&&P.d.seg)+' not '+s); ok(P.d&&P.d.pl.length>=k&&P.d.pl.length<=k+3,'asked at trip '+(P.d&&P.d.pl.length)+' not '+k); ok(P.d&&P.d.pl.every((q,j)=>J(q)===J(B.D[s].pl[j])),'what was seen has changed');
    for(let j=0;j<s;j++)ok(W.D[j].sh===B.D[j].sh&&W.D[j].sa===B.D[j].sa,'an earlier stretch moved');
    ok(W.D[s].pl.length>=P.d.pl.length&&W.D[s].pl.slice(0,P.d.pl.length).every((q,j)=>J(q)===J(P.d.pl[j])),'the rest does not follow on'); ok(W.D[s].ev.some(v=>v.k==='to'&&v.mine&&v.pi===P.d.pl.length),'no timeout in the run of play'); const own=W.D[s].nm&&P.d.nm?P.d.nm.every((x,j)=>x===W.D[s].nm[j]):true; ok(own,'other men after the call than before it');
    if(W.z.h!==B.z.h||W.z.a!==B.z.a)moved++; const a=W.Q.map(q=>q[1]); let q=0; const R=play(sd,opp,[[s,'home','act:to@'+k]],()=>a[q++]); ok(R.z.h===W.z.h&&R.z.a===W.z.a&&J(R.D)===J(W.D),'the same calls, another game'); }
  console.log(`${pg}: ${n} timeouts called mid-stretch (${late} in the last, ${clock} of those on the clock), ${none} not reached; the result was another one in ${moved}`); ok(n>=20&&late>=8&&clock>=2,'too few') }
console.log(bad?'MISMATCH '+bad:'MATCH a timeout is called when it is called'); process.exit(bad?1:0);
