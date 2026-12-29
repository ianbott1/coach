/* The jump bar in a real browser, which the node test cannot reach: golden.js's shim returns [] from
   querySelectorAll, so the click handler is never bound there and a pill was never actually pressed.
   The bar is sticky at the top of the pane, so the thing this checks is the one that would be wrong in use:
   after pressing a pill, is the heading it points at visible BELOW the bar, rather than hidden under it?
   (scroll-margin-top on the headings is what makes that true, and CSS moves no golden.)
   Run at 390px, a phone, where the long offseason scroll was reported.
     node test/offnav-tap.js [dist]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=path.resolve(process.argv[2]||path.join(__dirname,'..','dist'));
const G=[['football-coach.html','Alabama'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Houston']];
(async()=>{ const b=await chromium.launch(); let bad=0,checks=0;
  const ok=(c,m)=>{ checks++; console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
  for(const [f,t] of G){
    const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
    const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(300);
    await p.evaluate(t=>{ newDynasty(t,5,'T'); S.title=false; S.guide=false; S.watchMode='never'; render() },t);
    let n=0; for(;n<400;n++){ const off=await p.evaluate(()=>{ simAdvance(); render(); if(S.off&&S.off.meet){ S.off.meet.done=1,S.off.full=1; render() } /* past the three meetings, as the skip does */ return !!S.off }); if(off)break }
    const got=await p.evaluate(()=>({off:!!S.off, pills:document.querySelectorAll('[data-offjump]').length}));
    ok(got.off&&got.pills>=3,`${f}: the offseason after ${n+1} advances, ${got.pills} pills in the bar`);
    if(!got.off||!got.pills){ await p.close(); continue }
    /* press every pill and measure where its heading lands against the bar's own bottom edge */
    const r=await p.evaluate(async()=>{ const out=[];
      const pills=[...document.querySelectorAll('[data-offjump]')];
      for(const q of pills){ window.scrollTo(0,0); document.documentElement.scrollTop=0; document.body.scrollTop=0;
        q.click(); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const bar=document.querySelector('.offnav'), tg=document.getElementById(q.dataset.offjump);
        if(!bar||!tg){ out.push({id:q.dataset.offjump,miss:1}); continue }
        const B=bar.getBoundingClientRect(), T=tg.getBoundingClientRect();
        out.push({id:q.dataset.offjump, lab:q.textContent, barBottom:Math.round(B.bottom), top:Math.round(T.top),
                  under:T.top<B.bottom-1, off:T.top<0||T.top>window.innerHeight }) }
      return out });
    const under=r.filter(x=>x.under), off=r.filter(x=>x.off), miss=r.filter(x=>x.miss);
    ok(!miss.length,`${f}: every pill found its heading (${r.length} pressed)`);
    ok(!under.length,`${f}: no heading lands under the bar${under.length?' ('+under.slice(0,3).map(x=>x.lab+' top '+x.top+' vs bar bottom '+x.barBottom).join('; ')+')':''}`);
    ok(!off.length,`${f}: every heading lands on screen${off.length?' ('+off.slice(0,3).map(x=>x.lab+' at '+x.top).join('; ')+')':''}`);
    ok(!errs.length,`${f}: no page error${errs.length?': '+errs[0]:''}`);
    await p.close();
  }
  await b.close();
  console.log(`${bad?'MISMATCH':'MATCH'} the jump bar scrolls to a heading you can read: ${checks} checks, ${bad} failed`);
  process.exit(bad?1:0) })();
