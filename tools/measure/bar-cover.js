/* Round 141: does the fixed mini-bar cover anything the player needs, at the app's OWN resting scroll?
   Not at scroll offsets I choose: a fixed bar covers something at some manual offset in every sport, so the
   only honest question is where the app itself leaves the page. The app scrolls .callbox to block:"start"
   (99_app.js:177), which lands its top at 0 with the bar occupying 0..33.
   Reports, per sport and per Highlights mode the sport's own Settings row offers, at two ticks:
     bar bottom, the field's rect, the call card's rect, and the overlap of the bar with each.
     node tools/measure/bar-cover.js [distdir]                                                            */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||'.');
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],
         ['basketball-coach.html','Duke'],['basketball-coach-pro.html','Boston'],
         ['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
const read=p=>p.evaluate(()=>{
  const m=document.getElementById('minibar'), on=!!(m&&m.classList.contains('on'));
  const B=m?m.getBoundingClientRect():null;
  let F=null; document.querySelectorAll('#app canvas').forEach(c=>{ const q=c.getBoundingClientRect();
    if(q.height>80&&q.bottom>0&&q.top<innerHeight&&(!F||q.height*q.width>F.height*F.width))F=q });
  const cb=document.querySelector('.callbox'), C=cb?cb.getBoundingClientRect():null;
  const ov=(R)=>R?Math.round(Math.min(B.bottom,R.bottom)-Math.max(B.top,R.top)):null;
  return {on, barBottom:B?Math.round(B.bottom):null, scrollY:Math.round(scrollY),
    field:F?{top:Math.round(F.top),bottom:Math.round(F.bottom)}:null, fieldOv:on&&F?ov(F):null,
    card:C?{top:Math.round(C.top),bottom:Math.round(C.bottom)}:null, cardOv:on&&C?ov(C):null} });
(async()=>{ const b=await chromium.launch(); const rows=[];
 for(const [f,team] of G){
  /* which modes does this sport's own Settings row offer? read the buttons, do not assume */
  const ctx0=await b.newContext({...devices['iPhone 13']}); const p0=await ctx0.newPage(); p0.on('dialog',d=>d.dismiss());
  await p0.goto('file://'+path.resolve(DIST,f)); await p0.waitForTimeout(500);
  await p0.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  const modes=await p0.evaluate(()=>{ const h=document.getElementById('hlp'); if(h)h.click();
    return [...document.querySelectorAll('[data-hl]')].map(b=>b.dataset.hl) });
  await ctx0.close();
  for(const mode of modes.filter(m=>m!=='off')){
   const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); p.on('dialog',d=>d.dismiss());
   await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(500);
   await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
   await p.evaluate(m=>{ S.highlights=m; S.watchSpeed='fast' },mode);
   let got=false;
   for(let k=0;k<8;k++){ await p.evaluate(()=>{try{doAdvance()}catch(e){}}); await p.waitForTimeout(300); if(await p.evaluate(()=>!!live&&!live.done)){got=true;break} }
   if(!got){ rows.push({f,mode,tick:'-',note:'never reached a live game'}); await ctx.close(); continue }
   for(let i=0;i<=10;i++){ await p.evaluate(()=>{ if(!live||live.done)return; if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick() }); await p.waitForTimeout(260);
     if(i===3||i===10){ await p.waitForTimeout(350); const r=await read(p); rows.push({f,mode,tick:i,...r}) } }
   await ctx.close();
  }
 }
 await b.close();
 let worstF=0,worstC=0,nF=0,nC=0;
 rows.forEach(r=>{ if(r.note){ console.log(`${r.f} [${r.mode}] ${r.note}`); return }
   const fo=r.fieldOv, co=r.cardOv;
   if(fo>1){nF++; if(fo>worstF)worstF=fo} if(co>1){nC++; if(co>worstC)worstC=co}
   console.log(`${r.f.padEnd(26)} [${String(r.mode).padEnd(5)}] t${String(r.tick).padStart(2)} bar=${r.on?'on ':'off'} bottom=${r.barBottom} field=${r.field?r.field.top+'..'+r.field.bottom:'none'} overField=${fo==null?'-':fo} card=${r.card?r.card.top+'..'+r.card.bottom:'none'} overCard=${co==null?'-':co}`) });
 console.log(`\nSUMMARY: the bar covers the field in ${nF} of ${rows.length} states (worst ${worstF}px) and the call card in ${nC} (worst ${worstC}px)`);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
