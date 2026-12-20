/* The flat-squad gate says engine 61 raises touchdowns, and the arithmetic says it cannot: N=ceil(dist/10),
   c=oTd^(1/N), the drive scores only if all N series convert, so P(TD)=c^N=oTd, and a flat squad makes every
   deviation zero so corr is exactly 1 and each down's chance is exactly d. One of the two is wrong.
   This isolates it: call fbPlayDrive directly with flat men and a KNOWN oTd and count how often it returns a TD.
   Equal to oTd means the engine is exact and the fault is in how rollDrive integrates it; above oTd means the
   fault is inside fbPlayDrive. */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','football-coach-pro.html'));
 await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{
   newDynasty('Kansas City',5,'T'); S.title=false; S.guide=false; S.highlights='none';
   const R=SEA.roster[S.myTeam]||[]; R.forEach(p=>{ if(p)p.r=60 });
   /* opp came from LEAGUE.teams before and was undefined, so fbPlayPool(a) returned null and fbPlayCtx gave
      undefined at 51_plays.js:96. SEA.roster's own keys are the teams that certainly have men. */
   const opp=Object.keys(SEA.roster||{}).find(t=>t!==S.myTeam);
   if(opp&&SEA.roster[opp])SEA.roster[opp].forEach(p=>{ if(p)p.r=60 });
   if(typeof fbPlayDrive!=='function')return {err:'fbPlayDrive not on the page'};
   /* ENGINE_V is a module-level `let` (core/20_engine.js:39), so window.ENGINE_V never reached it. atEngine(v,fn)
      at :544 is the supported way to force it. And fbPlayOn() reads FB_OFFMEN/FB_DEFMEN, which fbSpecSet fills. */
   if(typeof atEngine!=='function')return {err:'atEngine not on the page'};
   if(typeof fbSpecSet!=='function')return {err:'fbSpecSet not on the page'};
   if(typeof gameCtx!=='function')return {err:'gameCtx not on the page'};
   /* THE CTX MUST BE BUILT INSIDE atEngine: gameCtx sets pl via fbPlayCtx(h,a) (50_drives.js:682), and that is
      gated, so a ctx built at 59 carries no pl, fbPlaySet leaves FB_OFFMEN null and fbPlayOn() stays false. */
   let ctx=null;
   try{ atEngine(61,()=>{ ctx=gameCtx(S.myTeam,opp,SEA.year,SEA.step,SEA); fbSpecSet(ctx,true) }) }
   catch(e){ return {err:'setup threw: '+String(e&&e.message).slice(0,110)} }

   const out={rows:[]};
   out.engineInside=atEngine(61,()=>(typeof ENGINE_V!=='undefined'?ENGINE_V:'?'));
   out.playOn=atEngine(61,()=>(typeof fbPlayOn==='function'?!!fbPlayOn():'no fbPlayOn'));
   out.hasPl=!!(ctx&&ctx.pl);
   out.opp=opp||'(none)';
   out.pools=atEngine(61,()=>[!!fbPlayPool(S.myTeam),!!fbPlayPool(opp)].join('/'));
   const N=20000;
   [[25,0.2138],[40,0.1172],[60,0.2927]].forEach(([start,oTd])=>{
     ['balanced','safe'].forEach(aggr=>{
       const rng=new RNG(12345);
       let td=0, nul=0, ok=0;
       for(let i=0;i<N;i++){
         let res=null;
         try{ res=atEngine(61,()=>fbPlayDrive(rng,start,aggr,null,oTd,0.2,0.1)) }catch(e){ res=null }
         if(!res){ nul++; continue }
         ok++;
         if(res.kind==='TD')td++;
       }
       if(ok)out.rows.push([start,aggr,oTd,Math.round(td/ok*10000)/10000,ok,nul]);
     });
   });
   return out; });
 if(r.err){ console.log('    '+r.err) } else {
   console.log('    engine inside atEngine: '+r.engineInside+'   fbPlayOn(): '+r.playOn+'   ctx.pl: '+r.hasPl+'\n    opp: '+r.opp+'   pools mine/opp: '+r.pools);
   console.log('    start | aggr     | oTd asked | TD given  | gap      | SE     | drives | nulls');
   r.rows.forEach(([s,a,o,got,ok,nul])=>{
     const se=Math.sqrt(got*(1-got)/ok);
     console.log('      '+String(s).padStart(3)+'  | '+a.padEnd(8)+' |'+o.toFixed(4).padStart(10)
       +' |'+got.toFixed(4).padStart(10)+' |'+((got-o)*100).toFixed(2).padStart(9)+' |'
       +(se*100).toFixed(2).padStart(7)+' |'+String(ok).padStart(7)+' |'+String(nul).padStart(6));
   });
   console.log('    a gap of zero means the engine reproduces driveOdds exactly and the fault is in the integration');
 }
 await b.close(); })();
