/* 31 December 2026, from a first match played on a phone: the page scrolls itself to the picture, and in both footballs
   it stopped with the bottom 25px of the score showing and no strip, for the whole match. This leaves the page wherever
   the game puts it, on a new career's own settings, and asks at each look: is the whole score or the strip on screen?
   And is the strip clear of the picture, with no part of the score showing under it?
     DIST=<dir> node test/score-phone.js      last line: MATCH or MISMATCH (about 30 seconds) */
const {chromium,devices}=require('playwright'), path=require('path');
const dir=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['football-coach-pro.html','Kansas City','iPhone SE'],['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch(); let bad=0;
 await Promise.all(G.map(async([f,t,d])=>{ const p=await (await b.newContext({...devices[d||'iPhone 13']})).newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(dir,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ try{ localStorage.setItem('coach-guide-seen','{"__off":1}') }catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; S.watchSpeed='fast'; render() },t);
  for(let k=0;k<10;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(300); if(await p.evaluate(()=>!!live&&!live.done))break }
  let looks=0, scrolled=0, none=0, cut=0, slice=0, over=0;
  for(let i=0;i<60;i++){ await p.waitForTimeout(400);
   const r=await p.evaluate(()=>{ if(!live||live.done)return null; const sc=document.querySelector('.wscore'), m=document.getElementById('minibar'); if(!sc)return {};
    const R=sc.getBoundingClientRect(), on=!!m&&m.classList.contains('on'), B=on?m.getBoundingClientRect():null; let F=null;
    document.querySelectorAll('#app canvas').forEach(c=>{ const q=c.getBoundingClientRect(); if(q.height>80&&q.bottom>0&&(!F||q.height>F.height))F=q });
    const o={y:scrollY, none:!on&&R.bottom<=0, cut:!on&&R.top<0&&R.bottom>0, slice:on&&R.top<B.bottom&&R.bottom>B.bottom+1, over:on&&!!F&&F.top<B.bottom-1&&F.bottom>B.top};
    if(live.ask)answerLive(live.ask.dp.opts[0][0]); return o });
   if(!r)break; if(r.y==null)continue; looks++; if(r.y>0)scrolled++; none+=r.none; cut+=r.cut; slice+=r.slice; over+=r.over }
  /* and a player who scrolls is left alone: 40px down from where the page was put, it stays there */
  let moved=0, tried=0; for(let i=0;i<40&&!tried;i++){ const y=await p.evaluate(()=>{ if(!live||live.done)return -1; if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return 0 } if(scrollY<100)return 0; window.scrollBy(0,40); return scrollY });
   if(y<0)break; await p.waitForTimeout(300); if(!y)continue; const r=await p.evaluate(()=>live&&!live.done&&!live.ask?scrollY:null); if(r==null)continue; tried++; if(Math.abs(r-y)>1)moved++ }
  const fail=moved||!tried||none||cut||slice||over||scrolled<5||errs.length; if(fail)bad++;
  console.log(`${fail?'  FAIL':'  ok  '} ${f}${d?' ('+d+')':''}: ${looks} looks, ${scrolled} with the page scrolled to the picture; no score on screen ${none}, score cut off ${cut}, score showing under the strip ${slice}, strip over the picture ${over}; pulled back after a scroll ${moved} of ${tried}${errs.length?'; '+errs[0]:''}`) }));
 await b.close(); console.log(bad?`MISMATCH ${bad}`:'MATCH the whole score or the strip is on screen wherever the match leaves the page'); process.exit(bad?1:0) })();
