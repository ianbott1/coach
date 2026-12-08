/* Round 141 measurement: at 390px, wherever #minibar is on, what does it cover?
   Observation, not arithmetic: find the live field (the biggest canvas on screen), list every element whose
   rect sits inside that field's rect (the on-field overlays the page draws), and report which of them the bar
   overlaps and by how much, with their text. Also report the bar's overlap with the field itself.
     node barhide.js <distdir>                                                                               */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||'.');
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],
         ['basketball-coach.html','Duke'],['basketball-coach-pro.html','Boston'],
         ['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of G){
  const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
  p.on('dialog',d=>d.dismiss());
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(600);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
  let on=false;
  for(let k=0;k<10;k++){ await p.evaluate(()=>{try{doAdvance()}catch(e){}}); await p.waitForTimeout(300);
    if(await p.evaluate(()=>!!live&&!live.done)){ on=true; break } }
  if(!on){ console.log(`${f}: never reached a live game`); await ctx.close(); continue }
  /* tick until a field is actually drawn */
  for(let i=0;i<60;i++){ const got=await p.evaluate(()=>{ let big=0; document.querySelectorAll('#app canvas').forEach(c=>{const r=c.getBoundingClientRect(); if(r.height>big&&r.bottom>0&&r.top<innerHeight)big=r.height});
      if(big>80)return 1; if(live&&!live.done){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() } return 0 }); if(got)break; await p.waitForTimeout(100) }
  const r=await p.evaluate(async()=>{
    const out=[]; const max=document.documentElement.scrollHeight-innerHeight;
    for(let y=0;y<=Math.min(max,1200);y+=30){ window.scrollTo(0,y); await new Promise(s=>setTimeout(s,60));
      const m=document.getElementById('minibar'); if(!m||!m.classList.contains('on'))continue;
      const M=m.getBoundingClientRect();
      let F=null,FE=null; document.querySelectorAll('#app canvas').forEach(c=>{ const q=c.getBoundingClientRect();
        if(q.height>80&&q.bottom>0&&q.top<innerHeight&&(!F||q.height*q.width>F.height*F.width)){F=q;FE=c} });
      if(!F)continue;
      const fieldOver=Math.min(M.bottom,F.bottom)-Math.max(M.top,F.top);
      /* the overlays the page draws on top of the field: anything whose rect is inside the field's rect */
      const host=FE.parentElement&&FE.parentElement.parentElement||document.body;
      const hid=[];
      host.querySelectorAll('*').forEach(e=>{ if(e===FE||e.tagName==='CANVAS')return;
        const q=e.getBoundingClientRect(); if(q.width<20||q.height<8)return;
        if(q.left<F.left-2||q.right>F.right+2||q.top<F.top-2||q.bottom>F.bottom+2)return;   /* inside the field only */
        if(e.querySelector('*'))return;                                                     /* leaf elements, so a box is not counted twice */
        const ov=Math.min(M.bottom,q.bottom)-Math.max(M.top,q.top);
        if(ov>1)hid.push({t:(e.textContent||'').trim().slice(0,46),ov:Math.round(ov),h:Math.round(q.height)}) });
      out.push({y,fieldOver:Math.round(fieldOver),hid});
      if(out.length>=14)break }
    window.scrollTo(0,0); return out });
  const anyField=r.filter(x=>x.fieldOver>1), anyHid=r.filter(x=>x.hid.length);
  console.log(`${f}: bar on at ${r.length} scroll steps; over the field at ${anyField.length} (worst ${anyField.length?Math.max(...anyField.map(x=>x.fieldOver)):0}px); hiding an on-field overlay at ${anyHid.length}`);
  anyHid.slice(0,3).forEach(x=>console.log(`    y=${x.y}: `+x.hid.map(h=>`"${h.t}" ${h.ov}/${h.h}px`).join('  |  ')));
  await ctx.close();
 }
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
