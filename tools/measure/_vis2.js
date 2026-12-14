const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve('dist','football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 let r=null;
 for(let i=0;i<120;i++){ await p.waitForTimeout(120);
   r=await p.evaluate(()=>{ if(typeof live==="undefined"||!live||live.done)return null;
     if(live.ask){ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} return {skip:1} }
     if(!((live.drives||[]).length))return {skip:1};
     const el=document.getElementById('lstats'); if(!el)return {none:1};
     const chain=[]; let n=el;
     while(n&&n.id!=='app'){ chain.push(n.tagName.toLowerCase()+(n.className?('.'+String(n.className).split(' ').join('.')):'')+(n.tagName==='DETAILS'?('[open='+n.open+']'):'')); n=n.parentElement }
     const dets=[...document.querySelectorAll('details.livestats')].map(d=>({open:d.open,has:!!d.querySelector('#lstats')}));
     return { chain:chain.join(' < '), rect:el.getBoundingClientRect().height, disp:getComputedStyle(el).display,
              detailsCount:dets.length, dets } });
   if(!r||!r.skip)break }
 console.log('  '+JSON.stringify(r,null,1).slice(0,900));
 await p.screenshot({path:'dist/phone/_fullmode.png',fullPage:false});
 await b.close(); })();
