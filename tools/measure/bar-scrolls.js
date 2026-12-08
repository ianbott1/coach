/* Round 141, the decisive instrument. A fixed bar covers something at SOME scroll in every sport, so a scroll
   position I choose decides nothing. The only states that matter are the ones the app itself puts the page in,
   so this wraps the app's own scrolling (Element.scrollIntoView, window.scrollTo/scrollBy, scrollTop) and
   records, at the moment each one lands, what the bar is drawn over: the field, the call card, and the actual
   leaf elements under it WITH THEIR TEXT, which is the only form of "what is hidden" a player would recognise.
   Walks a whole game per sport in the sport's default Highlights mode.
     node tools/measure/bar-scrolls.js [distdir] [mode]                                                     */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||'.'); const MODE=process.argv[3]||'';
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],
         ['basketball-coach.html','Duke'],['basketball-coach-pro.html','Boston'],
         ['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
const HOOK=`
window.__log=[]; window.__armed=false;
function __snap(why,tgt){ if(!window.__armed)return; try{
  const m=document.getElementById('minibar'); const on=!!(m&&m.classList.contains('on'));
  const B=m?m.getBoundingClientRect():null;
  let F=null; document.querySelectorAll('#app canvas').forEach(c=>{const q=c.getBoundingClientRect();
    if(q.height>80&&q.bottom>0&&q.top<innerHeight&&(!F||q.height*q.width>F.height*F.width))F=q});
  const cb=document.querySelector('.callbox'), C=cb?cb.getBoundingClientRect():null;
  const sc=document.querySelector('.wscore'), S=sc?sc.getBoundingClientRect():null;
  const ov=R=>(R&&B)?Math.round(Math.min(B.bottom,R.bottom)-Math.max(B.top,R.top)):null;
  let hid=[];
  if(on&&B){ document.querySelectorAll('#app *').forEach(e=>{ if(e.querySelector('*'))return;
      const q=e.getBoundingClientRect(); if(q.width<16||q.height<6||q.right<0||q.left>innerWidth)return;
      if(q.top>=B.bottom||q.bottom<=B.top)return;
      const t=(e.textContent||'').trim(); if(!t)return;
      hid.push((e.tagName+(e.className?'.'+String(e.className).trim().split(/\\s+/)[0]:''))+' "'+t.slice(0,34)+'"') });
    hid=[...new Set(hid)].slice(0,6) }
  window.__log.push({why,tgt,y:Math.round(scrollY),on,barBottom:B?Math.round(B.bottom):null,
    field:F?[Math.round(F.top),Math.round(F.bottom)]:null, fieldOv:on?ov(F):null,
    card:C?[Math.round(C.top),Math.round(C.bottom)]:null, cardOv:on?ov(C):null,
    wscore:S?[Math.round(S.top),Math.round(S.bottom)]:null, hid});
}catch(e){} }
window.__snap=__snap;   /* addInitScript runs the hook inside a wrapper, so a bare function declaration is NOT
                           global: without this line the per-tick readings call undefined and the try/catch eats
                           it, leaving the denominator as the handful of app scrolls. That happened once here. */
const nm=e=>{ try{ return e&&e.tagName?e.tagName+(e.className?'.'+String(e.className).trim().split(/\\s+/)[0]:''):'?' }catch(x){return '?'} };
const SIV=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(){ const r=SIV.apply(this,arguments);
  setTimeout(()=>__snap('scrollIntoView',nm(this)),150); return r };
const STO=window.scrollTo.bind(window);
window.scrollTo=function(){ const r=STO.apply(null,arguments); setTimeout(()=>__snap('scrollTo','window'),150); return r };
const SBY=window.scrollBy.bind(window);
window.scrollBy=function(){ const r=SBY.apply(null,arguments); setTimeout(()=>__snap('scrollBy','window'),150); return r };
`;
(async()=>{ const b=await chromium.launch(); const all=[];
 for(const [f,team] of G){
  const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); p.on('dialog',d=>d.dismiss());
  await p.addInitScript(HOOK);
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  const mode=await p.evaluate(m=>{ if(m)S.highlights=m; S.watchSpeed='fast'; return (typeof hlMode==='function')?hlMode():(S.highlights||'key') },MODE);
  let got=false;
  for(let k=0;k<8;k++){ await p.evaluate(()=>{try{doAdvance()}catch(e){}}); await p.waitForTimeout(300); if(await p.evaluate(()=>!!live&&!live.done)){got=true;break} }
  if(!got){ console.log(`${f} [${mode}]: never reached a live game`); await ctx.close(); continue }
  await p.evaluate(()=>{window.__armed=true});
  /* a whole game, answering the calls as they come */
  let ticks=0; const t0=Date.now();
  while(ticks<500 && Date.now()-t0<180000){
    const done=await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return 0 });
    ticks++; await p.waitForTimeout(90);
    /* a reading every tick as well, so the denominator is every state the player passes through, not only the
       few the app scrolls in, and so the bar's own on/off rule can be checked against the scoreboard's rect */
    await p.evaluate(()=>{ try{ window.__snap('tick','-') }catch(e){} });
    if(done)break }
  await p.waitForTimeout(400);
  const log=await p.evaluate(()=>window.__log);
  all.push({f,mode,ticks,log});
  const on=log.filter(x=>x.on), fo=on.filter(x=>x.fieldOv>1), co=on.filter(x=>x.cardOv>1);
  /* the bar's own rule, checked rather than assumed: on exactly when the scoreboard it copies has gone */
  const wrongOn=log.filter(x=>x.wscore&&x.on&&x.wscore[1]>=4), wrongOff=log.filter(x=>x.wscore&&!x.on&&x.wscore[1]<0);
  if(wrongOn.length||wrongOff.length)console.log(`     BAR RULE: on while the scoreboard still showed ${wrongOn.length} times, off while it was gone ${wrongOff.length} times`);
  const scr=log.filter(x=>x.why!=='tick');
  console.log(`\n==== ${f} [${mode}]  ${ticks} ticks, ${log.length} readings (${scr.length} of them at an app scroll), bar on at ${on.length}`);
  console.log(`     bar over the field at ${fo.length} (worst ${fo.length?Math.max(...fo.map(x=>x.fieldOv)):0}px), over the call card at ${co.length} (worst ${co.length?Math.max(...co.map(x=>x.cardOv)):0}px)`);
  const seen=new Set();
  log.filter(x=>x.on&&x.hid.length).forEach(x=>{ const k=x.hid.join('|'); if(seen.has(k))return; seen.add(k);
    if(seen.size<=4)console.log(`     under the bar after ${x.why}(${x.tgt}): ${x.hid.join('   ')}`) });
  const off=log.filter(x=>!x.on&&x.wscore);
  if(off.length)console.log(`     with the bar OFF, .wscore sits at ${off[off.length-1].wscore[0]}..${off[off.length-1].wscore[1]} (visible means the bar is rightly off)`);
 }
 await b.close();
 const F=all.reduce((a,x)=>a+x.log.filter(y=>y.on&&y.fieldOv>1).length,0);
 const C=all.reduce((a,x)=>a+x.log.filter(y=>y.on&&y.cardOv>1).length,0);
 const N=all.reduce((a,x)=>a+x.log.filter(y=>y.on).length,0);
 const T=all.reduce((a,x)=>a+x.log.length,0);
 console.log(`\nSUMMARY ${DIST}: ${T} app scrolls over ${all.length} sports, bar on at ${N}; it covers the field at ${F} and the call card at ${C}`);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
