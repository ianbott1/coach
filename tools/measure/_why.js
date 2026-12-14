const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch();
 for(const m of ['key','full']){
  const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  await p.goto('file://'+path.resolve('dist','football-coach-pro.html')); await p.waitForTimeout(500);
  await p.evaluate(mm=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights=mm; S.watchSpeed='rapid'; render() },m);
  for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
  let out=null;
  for(let i=0;i<60;i++){ await p.waitForTimeout(120);
    const r=await p.evaluate(()=>{ if(typeof live==="undefined"||!live||live.done)return null;
      if(live.ask){ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} return {skip:1} }
      if(!live.drives||!live.drives.length)return {skip:1};
      let sb=''; try{ sb=sportBox(Object.assign({},live.g,{drives:live.drives.slice(),h:liveH(),a:liveA(),hp:liveH(),ap:liveA(),live:true}))||'' }catch(e){ sb='THREW '+e.message }
      return { drives:live.drives.length, momentsOn:(typeof MOMENTS_ON!=="undefined")?!!MOMENTS_ON:'undef',
               statsLen:(typeof liveStatsHTML==="function")?liveStatsHTML().length:-1, sbLen:sb.length,
               inDom:!!document.querySelector('details.livestats'), lstats:!!document.getElementById('lstats'),
               appLen:document.getElementById('app').innerHTML.length } });
    if(!r)break; if(r.skip)continue; out=r; break }
  console.log('  mode '+m+': '+JSON.stringify(out));
  await p.close();
 }
 await b.close(); })();
