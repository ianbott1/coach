/* Does the box score fit a 390px phone? Measures horizontal overflow on the real screen, all seven.
   Same path as tools/phone-shots.js. DIST=<dir>. Prints a line per game and a verdict. */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','dist','site'));
const GAMES=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
let bad=0, seen=0;
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of GAMES){
  const tag=f.replace('.html','');
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(600);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  await p.waitForTimeout(400);
  await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
  for(let k=0;k<8;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(300); if(await p.evaluate(()=>!!live&&!live.done))break }
  for(let i=0;i<8000;i++){ const d=await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return 0 }); if(d)break }
  await p.evaluate(()=>{ if(live&&live.done&&typeof finishLive==='function')finishLive(); render() }); await p.waitForTimeout(400);
  const link=await p.evaluate(()=>!!document.querySelector('.hero .gplink'));
  if(!link){ console.log(`${tag}: NO GAME PAGE LINK (case not reached)`); await ctx.close(); continue }
  await p.click('.hero .gplink'); await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{
    const W=document.documentElement.clientWidth;
    const g=document.querySelector('.gpage'); if(!g)return {no:'no .gpage'};
    /* every element inside the game page whose box sticks out of the viewport, on either side */
    const out=[];
    g.querySelectorAll('*').forEach(e=>{
      const t=(e.textContent||'').trim(); if(!t) return;
      const c=e.getBoundingClientRect(); if(c.width===0||c.height===0) return;
      const over=Math.round(c.right-W), under=Math.round(-c.left);
      if(over>1||under>1) out.push({tag:e.tagName.toLowerCase(), cls:(e.className||'').toString().slice(0,24), over, under, txt:t.replace(/\s+/g,' ').slice(0,38)});
    });
    /* the widest scrolling container inside the game page */
    let worst={d:0,sel:''};
    g.querySelectorAll('table,div').forEach(e=>{ const d=e.scrollWidth-e.clientWidth; if(d>worst.d)worst={d, sel:e.tagName.toLowerCase()+'.'+(e.className||'').toString().split(' ')[0]} });
    return {W, n:out.length, worst, sample:out.slice(0,4)};
  });
  seen++;
  if(r.no){ console.log(`${tag}: ${r.no}`) }
  else { const flag=(r.n>0||r.worst.d>1); if(flag)bad++;
    console.log(`${tag}: viewport ${r.W}px, ${r.n} element(s) outside it, widest overflow ${r.worst.d}px in ${r.worst.sel||'-'}  ${flag?'CLIPPED':'fits'}`);
    r.sample.forEach(s=>console.log(`    ${s.over>1?'right +'+s.over:'left -'+s.under}px  <${s.tag} class="${s.cls}">  "${s.txt}"`)) }
  await ctx.close() }
 await b.close();
 console.log(`VERDICT ${bad} of ${seen} games clip the game page at 390px`); process.exit(0) })();
