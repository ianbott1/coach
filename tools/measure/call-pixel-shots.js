/* Three honest shots at 390px of the thing Grokbot reported: the live screen with its controls, the same moment
   after a call has replaced it, and the armed button the fix puts up. */
const {chromium,devices}=require('playwright'); const path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const OUT=process.env.OUT||process.cwd();   // pass OUT: the shots are not for the repo
const TAG=process.env.TAG||'new';
const SEL="[data-speed],[data-whl],[data-hlm],.wbtn,[data-midplan],[data-midsub],[data-midact]";
(async()=>{ const b=await chromium.launch();
 const ctx=await b.newContext({...devices['iPhone 13']}); const pg=await ctx.newPage();
 await pg.goto('file://'+path.resolve(DIST,'soccer-coach.html')); await pg.waitForTimeout(250);
 await pg.evaluate(()=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty('Arsenal',5,'T');
   S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='normal'; render() });
 for(let k=0;k<8;k++){ await pg.evaluate(()=>doAdvance()); await pg.waitForTimeout(250);
   if(await pg.evaluate(()=>typeof live!=='undefined'&&!!live&&!live.done))break }
 let mem=[], done=false;
 for(let j=0;j<700&&!done;j++){
   const s=await pg.evaluate(S=>{ if(typeof live==='undefined'||!live||live.done)return {done:true};
     if(live.ask)return {ask:true};
     const es=[...document.querySelectorAll(S)].map(e=>{ const r=e.getBoundingClientRect();
       return {t:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,24),x:Math.round(r.left+r.width/2),
         y:Math.round(r.top+r.height/2),w:r.width,h:r.height} }).filter(e=>e.w&&e.h&&e.y>0&&e.y<innerHeight);
     return {ctl:es} },SEL);
   if(s.done)break;
   if(!s.ask){ if(s.ctl.length){ mem=s.ctl; await pg.screenshot({path:path.join(OUT,`1-live-${TAG}.png`)}) } await pg.waitForTimeout(60); continue }
   console.log(`${TAG}: the controls on screen when the call came: `+mem.map(c=>`"${c.t}" y=${c.y}`).join(', '));
   const hit=await pg.evaluate(ps=>{ for(const p of ps){ const e=document.elementFromPoint(p.x,p.y);
       const b=e&&e.closest&&e.closest('button'); if(b&&b.dataset&&b.dataset.call)
         return {p:p,call:String(b.dataset.call),t:(b.textContent||'').replace(/\s+/g,' ').trim().slice(0,30)} } return null },mem);
   if(!hit){ await pg.evaluate(()=>{ if(live&&live.ask)answerLive(live.ask.dp.opts[0][0]) }); await pg.waitForTimeout(150); mem=[]; continue }
   await pg.waitForTimeout(900);
   await pg.screenshot({path:path.join(OUT,`2-call-${TAG}.png`)});
   await pg.mouse.click(hit.p.x,hit.p.y); await pg.waitForTimeout(260);
   await pg.screenshot({path:path.join(OUT,`3-tapped-${TAG}.png`)});
   const after=await pg.evaluate(()=>({ask:!!(live&&live.ask)}));
   console.log(`${TAG}: the pixel of "${hit.p.t}" (${hit.p.x},${hit.p.y}) held "${hit.t}"; tapping it ${after.ask?'did not answer the call':'ANSWERED THE CALL'}`);
   done=true }
 await ctx.close(); await b.close() })();
