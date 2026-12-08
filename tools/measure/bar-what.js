/* What is the strip at the top of the live screen at 390px: #minibar, or the page's own scoreboard? */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||'.');
const G=[['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of G){
  const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); p.on('dialog',d=>d.dismiss());
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(600);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
  for(let k=0;k<10;k++){ await p.evaluate(()=>{try{doAdvance()}catch(e){}}); await p.waitForTimeout(300);
    if(await p.evaluate(()=>!!live&&!live.done))break }
  for(let i=0;i<60;i++){ const got=await p.evaluate(()=>{ let big=0; document.querySelectorAll('#app canvas').forEach(c=>{const r=c.getBoundingClientRect(); if(r.height>big&&r.bottom>0&&r.top<innerHeight)big=r.height});
      if(big>80)return 1; if(live&&!live.done){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() } return 0 }); if(got)break; await p.waitForTimeout(100) }
  const r=await p.evaluate(async()=>{
    const rows=[]; const max=document.documentElement.scrollHeight-innerHeight;
    for(let y=0;y<=Math.min(max,600);y+=60){ window.scrollTo(0,y); await new Promise(s=>setTimeout(s,80));
      const m=document.getElementById('minibar'), top=document.querySelector('.wtop'),
            sc=document.querySelector('.wscore');
      const cs=top?getComputedStyle(top):null;
      const e1=document.elementFromPoint(195,10), e2=document.elementFromPoint(195,40);
      const nm=e=>e?e.tagName+'.'+String(e.className||'').slice(0,22):'none';
      rows.push({y, bar:m?(m.className||'')+' '+Math.round(m.getBoundingClientRect().bottom):'NO #minibar',
        wtopPos:cs?cs.position:'-', wtopTop:top?Math.round(top.getBoundingClientRect().top):null,
        wscoreTop:sc?Math.round(sc.getBoundingClientRect().top):null,
        wscoreBottom:sc?Math.round(sc.getBoundingClientRect().bottom):null,
        at10:nm(e1), at40:nm(e2)}) }
    window.scrollTo(0,0);
    return {rows, scrollH:document.documentElement.scrollHeight, vh:innerHeight} });
  console.log('==== '+f+'  scrollHeight '+r.scrollH+' vh '+r.vh);
  r.rows.forEach(x=>console.log('  '+JSON.stringify(x)));
  await ctx.close();
 }
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
