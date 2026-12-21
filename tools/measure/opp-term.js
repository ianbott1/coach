/* round 172. Does the OPPONENT term reach a result, and on which path?
   planEdge = fit + shift + planVs. The default plan at engine 63 is picked from fit+shift only (cpuPlanOf's
   noiseless branch ignores the opponent), so the claim that the default stays beatable rests on planVs being
   worth something to a player who reads tonight's matchup. Measured 20 Dec: planVs is LARGER than the fit in
   four of five sports (nfl 2.08x, soccer 1.58x, hockey 1.66x, nba 1.54x, mlb 0.38x) and changes which plan you
   would pick in 32-52% of games.
   But every sport's play code gates it on humans[sd], and humans comes from opts.decide, which 80_season.js sets
   only when decideHook is present. So on a SIMMED game planVs is never played. 2x2, one instrument:
     choice  = blind  (argmax fit+shift, what the default does) | seeing (argmax fit+shift+planVs)
     path    = sim    (decideHook null)                         | watch  (decideHook set, humans true)
   PREDICTION registered before the run: seeing-minus-blind is ~0 or NEGATIVE on the sim path (it optimises an
   objective that is not played) and POSITIVE on the watch path, largest where planVs/fit is largest. Baseball is
   the negative control: planVs/fit 0.38 and the pick changes in 8% of games, so little should move even watched.
   PAGE=football-coach-pro.html TEAM=Arizona SEEDS=1,..,16 node tools/measure/opp-term.js */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const PAGE=process.env.PAGE||'football-coach-pro.html', TEAM=process.env.TEAM||'Arizona';
const SEEDS=(process.env.SEEDS||'1,2,3,4,5,6').split(',').map(Number);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const cells={}, ARMS=[['blind','sim'],['seeing','sim'],['blind','watch'],['seeing','watch']];
 for(const [CHOICE,PATH] of ARMS){ const k=CHOICE+'-'+PATH; cells[k]=[];
  for(const SEED of SEEDS){
   const r=await pg.evaluate(([SEED,CHOICE,PATH,TEAM])=>{
     newDynasty(TEAM,SEED,'T'); S.title=false; S.guide=false; S.highlights='none'; S.watchMode='never';
     S.uStart.engV=63; U.engV=63; S.plans={}; S.planNow=null; S.planDef=null; rebuild();
     S.title=false; S.guide=false;
     try{ plan='auto' }catch(e){} SEA.plan='auto';
     const me=S.myTeam; const used={}; let flips=0, calls=0;
     const C0=cpuPlanOf;
     cpuPlanOf=function(t,gap,human,opp){
       if(t!==me||!opp)return C0.apply(this,arguments);
       const f=pl=>sportPlanFit(me,pl), sh=pl=>planEdge(me,pl,gap||0)-sportPlanFit(me,pl), vs=pl=>planVs(me,opp,pl);
       const base=pl=>pl==='balanced'?0:f(pl)+sh(pl);
       const full=pl=>pl==='balanced'?0:f(pl)+sh(pl)+vs(pl);
       const pick=sc=>['balanced','safe','aggressive'].reduce((x,y)=>sc(y)>sc(x)?y:x);
       const bl=pick(base), se=pick(full); calls++; if(bl!==se)flips++;
       const out=CHOICE==='blind'?bl:se; used[out]=(used[out]||0)+1; return out;
     };
     /* the ONLY difference between the two paths: humans[sd], which 80_season sets from decideHook */
     if(PATH==='watch')SEA.decideHook=()=>"normal"; else SEA.decideHook=null;
     let g=0; while(g++<1200&&SEA.phase==='week'){ simAdvance() }
     cpuPlanOf=C0;
     return {rec:SEA.rec[me].slice(0,2), used:used, flipPct:calls?Math.round(100*flips/calls):0};
   }, [SEED,CHOICE,PATH,TEAM]);
   cells[k].push(r);
  } }
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const W={}; for(const k of Object.keys(cells)){ W[k]=cells[k].map(x=>x.rec[0]);
   const tot={}; cells[k].forEach(x=>Object.keys(x.used).forEach(p=>tot[p]=(tot[p]||0)+x.used[p]));
   console.log(`  ${k.padEnd(13)} wins ${W[k].join(',').padEnd(34)} mean ${mean(W[k]).toFixed(2)}  picks ${JSON.stringify(tot)}`); }
 const paired=(a,bb,lab)=>{ const d=a.map((x,i)=>x-bb[i]); const m=mean(d);
   const sd=Math.sqrt(d.reduce((s,x)=>s+(x-m)**2,0)/(d.length-1)), se=sd/Math.sqrt(d.length);
   console.log(`  ${lab}: ${m>=0?'+':''}${m.toFixed(2)} wins, ${se.toFixed(2)} SE, ratio ${Math.abs(m/se).toFixed(1)}  per-seed ${JSON.stringify(d)}`); return m };
 console.log('  --- does the opponent term reach the result? ---');
 const ds=paired(W['seeing-sim'],W['blind-sim'],'SIM   seeing over blind (predicted ~0 or negative)');
 const dw=paired(W['seeing-watch'],W['blind-watch'],'WATCH seeing over blind (predicted POSITIVE)');
 console.log(`  DOUBLE DISSOCIATION: watch minus sim = ${(dw-ds>=0?'+':'')}${(dw-ds).toFixed(2)} wins`);
 console.log(`  blind and seeing disagreed on ${cells['blind-sim'][0].flipPct}% of picks`);
 if(errs.length)console.log('  page error: '+errs[0]);
 await b.close(); })();
