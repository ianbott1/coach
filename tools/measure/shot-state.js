/* Reproduce the exact moment tools/phone-shots.js captures '3-live', then report what is at the top of the
   screen and whether anything overlaps the field or the overlays drawn on it. No scrolling of our own: the
   app's own scroll is part of what the shot shows. */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||'.');
const G=[['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Seattle'],['soccer-coach.html','Arsenal'],['basketball-coach-pro.html','Boston']];
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of G){
  const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); p.on('dialog',d=>d.dismiss());
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(600);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
  for(let k=0;k<8;k++){ await p.evaluate(()=>{try{doAdvance()}catch(e){}}); await p.waitForTimeout(300); if(await p.evaluate(()=>!!live&&!live.done))break }
  /* phone-shots writes 3-live twice: the saved file is the SECOND, at tick 10 */
  for(let i=0;i<=10;i++){ await p.evaluate(()=>{ if(!live||live.done)return; if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() }); await p.waitForTimeout(300) }
  await p.waitForTimeout(350);
  const r=await p.evaluate(()=>{
    const nm=e=>e?e.tagName+(e.className?'.'+String(e.className).trim().split(/\s+/)[0]:''):'none';
    const m=document.getElementById('minibar'), sc=document.querySelector('.wscore');
    let F=null,FE=null; document.querySelectorAll('#app canvas').forEach(c=>{ const q=c.getBoundingClientRect();
      if(q.height>80&&q.bottom>0&&q.top<innerHeight&&(!F||q.height*q.width>F.height*F.width)){F=q;FE=c} });
    /* every leaf element whose rect sits inside the field: the overlays the page draws on the field */
    const overs=[];
    if(F){ const host=FE.closest('.watchwrap')||FE.parentElement||document.body;
      host.querySelectorAll('*').forEach(e=>{ if(e===FE||e.tagName==='CANVAS'||e.querySelector('*'))return;
        const q=e.getBoundingClientRect(); if(q.width<20||q.height<8)return;
        if(q.left<F.left-2||q.right>F.right+2||q.top<F.top-4||q.bottom>F.bottom+4)return;
        overs.push({t:(e.textContent||'').trim().slice(0,40),top:Math.round(q.top),bottom:Math.round(q.bottom),
          cls:nm(e), clippedAbove:q.top<0, underBar:!!(m&&m.classList.contains('on')&&q.top<m.getBoundingClientRect().bottom)}) }) }
    return { scrollY:Math.round(scrollY), vh:innerHeight,
      barOn:!!(m&&m.classList.contains('on')), barBottom:m?Math.round(m.getBoundingClientRect().bottom):null,
      wscore:sc?{top:Math.round(sc.getBoundingClientRect().top),bottom:Math.round(sc.getBoundingClientRect().bottom)}:null,
      field:F?{top:Math.round(F.top),bottom:Math.round(F.bottom)}:null,
      at5:nm(document.elementFromPoint(195,5)), at20:nm(document.elementFromPoint(195,20)),
      overs } });
  console.log('==== '+f);
  console.log('  scrollY='+r.scrollY+' barOn='+r.barOn+' barBottom='+r.barBottom+' wscore='+JSON.stringify(r.wscore)+' field='+JSON.stringify(r.field));
  console.log('  at y=5: '+r.at5+'   at y=20: '+r.at20);
  r.overs.forEach(o=>console.log(`  on-field overlay ${o.cls} "${o.t}" top=${o.top} bottom=${o.bottom} clippedAboveViewport=${o.clippedAbove} underBar=${o.underBar}`));
  if(!r.overs.length)console.log('  (no DOM overlay inside the field: anything on it is drawn on the canvas)');
  await ctx.close();
 }
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
