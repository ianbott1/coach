const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve('dist','baseball-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Boston',7,'T'); S.title=false; S.guide=false; S.highlights='off'; render() });
 for(let i=0;i<4;i++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(400) }
 console.log('  '+JSON.stringify(await p.evaluate(()=>{ const W=SEA.weeks||[];
   const last=W[W.length-1];
   return { weeksLen:W.length, lastType:Object.prototype.toString.call(last),
            lastKeys:last&&typeof last==='object'?Object.keys(last).slice(0,8):null,
            sample:JSON.stringify(Array.isArray(last)?last[0]:last).slice(0,220) } })));
 await b.close(); })();
