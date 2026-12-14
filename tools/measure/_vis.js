const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
(async()=>{ const b=await chromium.launch();
 for(const [f,t] of [['football-coach-pro.html','Green Bay'],['soccer-coach.html','Arsenal']]){
  for(const m of ['full','key']){
   const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
   await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
   await p.evaluate(([tt,mm])=>{ newDynasty(tt,7,'T'); S.title=false; S.guide=false; S.highlights=mm; S.watchSpeed='rapid'; render() },[t,m]);
   for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
   let r=null;
   for(let i=0;i<120;i++){ await p.waitForTimeout(120);
     r=await p.evaluate(()=>{ if(typeof live==="undefined"||!live||live.done)return null;
       if(live.ask){ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} return {skip:1} }
       if(!((live.drives||[]).length))return {skip:1};
       const el=document.getElementById('lstats');
       if(!el)return {none:1};
       const det=el.closest('details');
       return { visible: el.getClientRects().length>0 && el.clientHeight>0, inDetails: !!det, detOpen: det?!!det.open:null,
                chars: (el.textContent||'').replace(/\s+/g,'').length } });
     if(!r||!r.skip)break }
   console.log('  '+DIST.padEnd(5)+' '+f.replace('-coach','').replace('.html','').padEnd(12)+' mode '+m.padEnd(5)+' '+JSON.stringify(r));
   await p.close();
  }
 }
 await b.close(); })();
