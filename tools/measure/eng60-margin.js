/* BROKEN, DO NOT TRUST ITS OUTPUT, 19 Dec 16:20. It calls playGame directly with no ctx, and
   basketball/50_game.js:480 reads `ENGINE_V>=60&&ctx&&ctx.nm43`, so an engine 60 site cannot fire here at all. A
   direct call is also not the path a season takes. Its "byte-identical margins at 59 and 60" conclusion is an
   artifact of that, and the real answer is the opposite: actorRoll is called 0 times at engine 59 and 83,112,797
   at engine 60, and a simmed season on one seed gives Boston 45-37 at 59 against 43-39 at 60. Fix this by driving
   the season (doAdvance) rather than calling playGame, or delete it.
   round 172. Engine 60 is reached 83 million times in a simmed basketball season and is still worth one win in 82.
   playGame there plays the real game out possession by possession (basketball/50_game.js:909 -> makeLiveGame), so
   the score is not coming from elo. That leaves gearing or cancellation, and this separates them:
     play the SAME fixture on the SAME dice at engine 59 and at engine 60, with one club's men at 80 and the
     other's at 40, and compare the MARGIN.
   A big margin at 60 and a small one at 59 means the per-game effect is real and the season dilutes it. Similar
   margins mean the gearing is simply too weak to matter.
     node tools/measure/eng60-margin.js [games] [page] [strong] [weak]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const N=Number(process.argv[2]||24), PAGE=process.argv[3]||'basketball-coach-pro.html';
const A=process.argv[4]||'Boston', B=process.argv[5]||'Atlanta';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([N,A,B])=>{
   const out={};
   const run=(engv)=>{
     newDynasty(A,5,'T'); S.title=false; S.guide=false; S.highlights='none';
     U.engV=engv; ENGINE_V=engv;
     const put=(t,v)=>{ [U.roster&&U.roster[t], SEA.roster&&SEA.roster[t], SEA.talent&&SEA.talent.roster&&SEA.talent.roster[t]]
       .forEach(R=>{ if(Array.isArray(R))R.forEach(p=>{ p.r=v; if(p.pot!=null)p.pot=v;
         if(p.at&&typeof p.at==='object')for(const k in p.at)if(typeof p.at[k]==='number')p.at[k]=v }) }) };
     put(A,80); put(B,40);
     const eH=rosterElo(U.roster[A]), eA=rosterElo(U.roster[B]);
     const margins=[];
     for(let i=0;i<N;i++){
       const rng=new RNG(1000+i);                    /* the SAME dice in both engines */
       const g=playGame(rng,eH,eA,'balanced','balanced',{});
       if(g&&g.h!=null&&g.a!=null)margins.push(g.h-g.a);
     }
     const mean=margins.reduce((x,y)=>x+y,0)/Math.max(1,margins.length);
     return {eng:ENGINE_V, n:margins.length, mean:mean, eH:Math.round(eH), eA:Math.round(eA),
             sample:margins.slice(0,8)};
   };
   try{ out.e59=run(59); out.e60=run(60) }catch(e){ return {err:e.message} }
   return out; }, [N,A,B]);
 if(r.err){ console.log('    FAIL '+r.err); await b.close(); return }
 const f=(x)=>`engine ${x.eng}: ${x.n} games, mean margin ${x.mean>=0?'+':''}${x.mean.toFixed(1)}  first few ${JSON.stringify(x.sample)}`;
 console.log(`    ${PAGE}: ${A} every man 80 (elo ${r.e59.eH}) v ${B} every man 40 (elo ${r.e59.eA}), same dice both engines`);
 console.log('    '+f(r.e59));
 console.log('    '+f(r.e60));
 const d=r.e60.mean-r.e59.mean;
 console.log(`    engine 60 changes the margin by ${d>=0?'+':''}${d.toFixed(1)} points a game`);
 console.log(`    ${Math.abs(d)>=4?'the per-game effect IS real, so the season is diluting it':'the gearing is simply too weak to matter at this rating gap'}`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
