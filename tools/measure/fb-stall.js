/* Where do failed drives die? The kick-or-punt decision keys off the stall yard, so if the engine puts failed
   drives further downfield than the calibrated gain model did, field goals rise with nothing else changing.
   Calling convention copied from tools/measure/fb-flat.js, not guessed. */
const {chromium}=require('playwright'), path=require('path');
const FILE=process.argv[2]||'football-coach-pro.html', TEAM=process.argv[3]||'Kansas City',
      OPP=process.argv[4]||'Denver', FLAT=+(process.argv[5]||60), N=+(process.argv[6]||20000);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist',FILE));
 await pg.waitForTimeout(300);
 const r=await pg.evaluate(([TEAM,OPP,FLAT,N])=>{
   newDynasty(TEAM,5,'T'); S.title=false; S.guide=false; S.highlights='none';
   const opp=NAMES.indexOf(OPP)>=0?OPP:NAMES.find(t=>t!==TEAM);
   [TEAM,opp].forEach(t=>{ (SEA.roster[t]||[]).forEach(p=>{ if(p)p.r=FLAT }) });
   const out=[];
   [59,61].forEach(V=>{
     U.engV=V; ENGINE_V=V;
     const ctx=gameCtx(TEAM,opp,SEA.year,SEA.step,SEA); fbSpecSet(ctx,true);
     const on=(typeof fbPlayOn==='function')?fbPlayOn():false;
     /* PROOF THE ENGINE IS CALLED. A column whose count is zero cannot be an engine column, and the
        byte-identical ladder runs would then mean nothing. Also records the oTd ARGUMENT received, which
        is what rollDrive really passes rather than the realized rate read off the output. */
     window.__eng=window.__eng||{};
     /* o.td AT BOTH ENGINES. The fbPlayDrive wrapper only fires when the engine is on, so the 0.2298 target was
        captured at 61 alone; if driveOdds itself differs at 59 the whole comparison is against the wrong number. */
     window.__od=window.__od||{};
     if(typeof driveOdds==='function'&&!driveOdds.__wrapped){
       const realOd=driveOdds;
       driveOdds=function(){ const o=realOd.apply(this,arguments);
         const t=window.__od[ENGINE_V]||(window.__od[ENGINE_V]={n:0,sum:0});
         if(o&&typeof o.td==='number'){ t.n++; t.sum+=o.td } return o };
       driveOdds.__wrapped=true;
     }
     window.__eng[V]=window.__eng[V]||{n:0,sum:0,td:0}; window.__eng[V].on=on;
     if(typeof fbPlayDrive==='function'&&!fbPlayDrive.__wrapped){
       const real=fbPlayDrive;
       fbPlayDrive=function(rng,startYd,aggr,sm,oTd,oFg,oTo){
         const t=window.__eng[ENGINE_V]||(window.__eng[ENGINE_V]={n:0,sum:0,td:0});
         t.n++; t.sum+=(+oTd||0);
         const res=real.apply(this,arguments);
         if(res&&res.kind==='TD')t.td++;
         return res };
       fbPlayDrive.__wrapped=true;
     }
     [[1500,1500,25,'balanced'],[1500,1500,60,'balanced'],[1700,1400,25,'aggressive'],[1400,1700,40,'safe']]
     .forEach(([oe,de,start,aggr])=>{
       const rng=new RNG(12345); const k={};
       let n=0, sum=0, sum2=0, lo=100, hi=0, td=0;
       for(let i=0;i<N;i++){ const res=rollDrive(rng,oe,de,start,aggr,null,null);
         k[res.kind]=(k[res.kind]||0)+1;
         if(res.kind==='TD'){ td++; continue }
         if(res.stall==null)continue;
         n++; sum+=res.stall; sum2+=res.stall*res.stall;
         if(res.stall<lo)lo=res.stall; if(res.stall>hi)hi=res.stall; }
       const mean=sum/n;
       out.push({V:V, on:on, row:start+' '+aggr, failed:n, mean:Math.round(mean*10)/10,
         sd:Math.round(Math.sqrt(Math.max(0,sum2/n-mean*mean))*10)/10,
         td:Math.round(td/N*10000)/10000,
         fg:Math.round((k.FG||0)/N*10000)/10000, punt:Math.round((k.PUNT||0)/N*10000)/10000});
     });
   });
   return out;
 },[TEAM,OPP,FLAT,N]);
 const OD=await pg.evaluate(()=>window.__od||{});
 Object.keys(OD).sort().forEach(V=>{ const t=OD[V];
   console.log('    engine '+V+': driveOdds o.td mean '+(t.n?(t.sum/t.n).toFixed(4):'n/a')+' over '+t.n+' calls') });
 const ENG=await pg.evaluate(()=>window.__eng||{});
 Object.keys(ENG).sort().forEach(V=>{ const t=ENG[V];
   console.log('    engine '+V+': fbPlayOn '+t.on+', fbPlayDrive called '+t.n+' times'
     +(t.n?', mean oTd argument '+(t.sum/t.n).toFixed(4)+', engine returned '+t.td+' TDs'
         :'   <-- ZERO CALLS, so this is NOT an engine column')) });
 console.log('    '+FILE+', flat '+FLAT+', drives from yard 25, balanced, '+N+' a row');
 /* pair each row across the two engines, which is the comparison that matters: engine-OFF realized against
    engine-ON realized. driveOdds's own o.fg is NOT the realized baseline, so comparing to it misreads the gap. */
 const rows={}; r.forEach(x=>{ (rows[x.row]=rows[x.row]||{})[x.V]=x });
 const se=(p,n)=>Math.sqrt(Math.max(0,p*(1-p)/n));
 Object.keys(rows).forEach(k=>{ const a=rows[k][59], b=rows[k][61]; if(!a||!b)return;
   const d=b.fg-a.fg, sed=Math.sqrt(se(a.fg,N)*se(a.fg,N)+se(b.fg,N)*se(b.fg,N));
   console.log('      '+k.padEnd(16)+' stall '+a.mean+' -> '+b.mean
     +'   fg '+a.fg+' -> '+b.fg+' ('+(d>=0?'+':'')+Math.round(d/a.fg*1000)/10+'%, '
     +Math.round(Math.abs(d)/sed*100)/100+' SE)   punt '+a.punt+' -> '+b.punt
     +'   td '+a.td+' -> '+b.td); });
 if(errs.length)console.log('    PAGE ERROR: '+errs[0]);
 await b.close(); })();
