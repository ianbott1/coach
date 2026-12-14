const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve('dist','football-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Alabama',7,'T'); S.title=false; S.guide=false; render() });
 for(let i=0;i<4;i++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(500) }
 const s=await p.evaluate(()=>{ const W=SEA.weeks;
   return { weeksType:Object.prototype.toString.call(W), len:W&&W.length,
            firstType:W&&W[0]?Object.prototype.toString.call(W[0]):null,
            firstKeys:W&&W[0]?Object.keys(W[0]).slice(0,10):null } });
 console.log('  '+JSON.stringify(s));
 await b.close(); })();
